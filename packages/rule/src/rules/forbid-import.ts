import fs from 'node:fs';
import { isBuiltin } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { AST_NODE_TYPES } from '@typescript-eslint/types';
import { ASTUtils, ESLintUtils, type TSESTree } from '@typescript-eslint/utils';

import {
  createFilesMatcher,
  createPathsMatcher,
  getTsconfig,
  parseTsconfig,
  type TsConfigResult
} from 'get-tsconfig';

/** `jshow/forbid-import` 的规则选项。 */
export interface ForbidImportOption {
  /**
   * 检查导入路径中显式写出的扩展名。默认禁止 `['ts', 'js']`。
   * 自定义列表会替换默认值，扩展名可带前导点，匹配时忽略大小写。
   * 传入 `[]` 只关闭扩展名检查。
   */
  forbidExts?: string[];
  /**
   * 跳过整条规则的源文件 glob 列表，默认为 `[]`。
   * 相对模式以 ESLint 工作目录为基准，例如 `src/generated/**`。
   */
  ignoreFiles?: string[];
}

type MessageId = 'forbiddenExtension' | 'outsidePackage' | 'unknownAlias';

const name = 'forbid-import';
const defaultExtensions = ['ts', 'js'];

/** 从起始目录向上查找，返回最近包含指定文件的祖先目录（含起始目录），找不到时返回 `null`。 */
const findUp = (start: string, file: string): string | null => {
  let directory = start;
  for (;;) {
    if (fs.existsSync(path.join(directory, file))) return directory;
    const parent = path.dirname(directory);
    if (parent === directory) return null;
    directory = parent;
  }
};

/** 解析已有路径中的符号链接，并保留尚未创建的路径段，以便检查新文件的包边界。 */
const physicalPath = (target: string): string => {
  if (fs.existsSync(target)) return fs.realpathSync(target);
  const parent = path.dirname(target);
  return parent === target
    ? target
    : path.join(physicalPath(parent), path.basename(target));
};

const isWithin = (root: string, target: string): boolean => {
  const relative = path.relative(root, target);
  return (
    relative !== '..' &&
    !relative.startsWith('..' + path.sep) &&
    !path.isAbsolute(relative)
  );
};

const packageNameOf = (specifier: string): string => {
  const parts = specifier.split('/');
  return parts.slice(0, specifier.startsWith('@') ? 2 : 1).join('/');
};

/** 按 `paths` 的精确名称或单个通配符识别已声明的别名。 */
const matchesAlias = (pattern: string, specifier: string): boolean => {
  const star = pattern.indexOf('*');
  if (star < 0) return specifier === pattern;
  return (
    specifier.length >= pattern.length - 1 &&
    specifier.startsWith(pattern.slice(0, star)) &&
    specifier.endsWith(pattern.slice(star + 1))
  );
};

/**
 * 优先采用解析器当前使用的 TypeScript 项目。否则从源文件向上查找最近的 tsconfig，
 * 并在其项目引用中查找收录该文件的配置。
 * @param filename - 正在检查的源文件的绝对路径。
 * @param project - 解析器提供的 `configFilePath`，仅在值为字符串时使用。
 * @returns 命中的项目配置，未命中引用时回退到最近的 tsconfig，无配置时返回 `null`。
 */
const projectConfig = (
  filename: string,
  project: unknown
): TsConfigResult | null => {
  if (typeof project === 'string')
    return { path: project, config: parseTsconfig(project) };
  const nearest = getTsconfig(path.dirname(filename));
  if (!nearest?.config.references?.length) return nearest;

  const seen = new Set([nearest.path]);
  const findReference = (config: TsConfigResult): TsConfigResult | null => {
    for (const ref of config.config.references ?? []) {
      const target = path.resolve(path.dirname(config.path), ref.path);
      const file = fs.statSync(target, { throwIfNoEntry: false })?.isDirectory()
        ? path.join(target, 'tsconfig.json')
        : target;
      if (seen.has(file) || !fs.existsSync(file)) continue;
      seen.add(file);
      const child = { path: file, config: parseTsconfig(file) };
      if (createFilesMatcher(child)(filename)) return child;
      const nested = findReference(child);
      if (nested) return nested;
    }
    return null;
  };
  return findReference(nearest) ?? nearest;
};

interface PackageManifest {
  name?: string;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
  optionalDependencies?: Record<string, string>;
}

/**
 * 为一个导入文件创建路径检查函数。相对路径以该文件所在目录为基准。
 * 命中 tsconfig 别名时，逐一检查显式配置的目标路径是否都在包内。
 * @param cwd - 找不到所属包的 `package.json` 时采用的包边界。
 * @returns 检查函数返回违规消息 ID 或 `null`。完整的 npm 包名返回 `packageName`，
 * 使 `decimal.js` 这样的包名可以跳过文件后缀检查。
 * @throws 读取或解析所属包清单、项目配置失败时，错误会传给 ESLint。
 */
const importPolicy = (filename: string, cwd: string, project: unknown) => {
  const directory = path.dirname(filename);
  const owner = findUp(directory, 'package.json');
  const logicalRoot = owner ?? cwd;
  const root = physicalPath(logicalRoot);
  const manifest: PackageManifest = owner
    ? JSON.parse(
        fs
          .readFileSync(path.join(owner, 'package.json'), 'utf8')
          .replace(/^\uFEFF/, '')
      )
    : {};
  const packages = new Set([
    manifest.name,
    ...Object.keys(manifest.dependencies ?? {}),
    ...Object.keys(manifest.devDependencies ?? {}),
    ...Object.keys(manifest.peerDependencies ?? {}),
    ...Object.keys(manifest.optionalDependencies ?? {})
  ]);
  const config = projectConfig(filename, project);
  const match = config && createPathsMatcher(config);
  const patterns = Object.keys(config?.config.compilerOptions?.paths ?? {});

  /** 检查原路径和解析符号链接后的实际位置，并将嵌套 `package.json` 视为独立包的边界。 */
  const outside = (target: string): boolean => {
    const real = physicalPath(target);
    if (
      !isWithin(root, real) ||
      (!isWithin(logicalRoot, target) && !isWithin(root, target))
    )
      return true;
    const folder = fs.statSync(real, { throwIfNoEntry: false })?.isDirectory()
      ? real
      : path.dirname(real);
    const nested = findUp(folder, 'package.json');
    return nested !== null && nested !== root;
  };

  return (
    specifier: string
  ): 'packageName' | 'outsidePackage' | 'unknownAlias' | null => {
    if (/^\.{1,2}(?:[/\\]|$)/.test(specifier) || path.isAbsolute(specifier)) {
      const target = path.resolve(directory, specifier);
      return outside(target) ? 'outsidePackage' : null;
    }

    const candidates = match?.(specifier) ?? [];
    if (patterns.some(pattern => matchesAlias(pattern, specifier))) {
      return candidates.some(outside) ? 'outsidePackage' : null;
    }
    // 兼容 baseUrl 下按原名存在的路径。
    const baseUrlTarget = candidates.find(target => fs.existsSync(target));
    if (baseUrlTarget) return outside(baseUrlTarget) ? 'outsidePackage' : null;
    if (isBuiltin(specifier)) return null;
    const pkg = packageNameOf(specifier);
    if (
      /^(?:@[^/]+\/)?[\w-][\w.-]*$/.test(pkg) &&
      (packages.has(pkg) ||
        findUp(directory, path.join('node_modules', pkg, 'package.json')))
    ) {
      packages.add(pkg);
      if (specifier === pkg) return 'packageName';
      return isWithin(
        root,
        path.resolve(root, '.' + specifier.slice(pkg.length))
      )
        ? null
        : 'outsidePackage';
    }
    return 'unknownAlias';
  };
};

const create: ESLintUtils.RuleCreateAndOptions<
  [ForbidImportOption],
  MessageId
>['create'] = (context, [option]) => {
  const filename = path.resolve(context.cwd, context.physicalFilename);
  if (option.ignoreFiles?.length) {
    const relative = path.relative(context.cwd, filename);
    const ignored = option.ignoreFiles.some(pattern =>
      path.matchesGlob(
        path.isAbsolute(pattern) ? filename : relative,
        path.normalize(pattern)
      )
    );
    if (ignored) return {};
  }

  const forbidden = (option.forbidExts ?? defaultExtensions).map(
    ext => '.' + ext.replace(/^\./, '').toLowerCase()
  );
  let classify: ReturnType<typeof importPolicy>;

  const checkExtension = (node: TSESTree.Node, specifier: string) => {
    const extension = forbidden.find(ext =>
      specifier.toLowerCase().endsWith(ext)
    );
    if (extension)
      context.report({
        node,
        messageId: 'forbiddenExtension',
        data: { extension }
      });
  };

  /**
   * 对可静态求值的模块路径检查包边界、别名和后缀。
   * 模板插值无法求值时，仅检查模板中写明的后缀，如 `./views/${name}.ts`。
   */
  const check = (node: TSESTree.Node | null) => {
    if (!node) return;
    const value =
      node.type === AST_NODE_TYPES.Literal
        ? node.value
        : ASTUtils.getStaticValue(node, context.sourceCode.getScope(node))
            ?.value;
    if (typeof value !== 'string') {
      if (node.type === AST_NODE_TYPES.TemplateLiteral) {
        const pattern = node.quasis
          .map(part => part.value.cooked ?? part.value.raw)
          .join('*');
        checkExtension(node, pattern.replace(/(?!^)[?#].*$/, ''));
      }
      return;
    }
    // 保留别名开头的 #，移除资源查询和片段。
    let specifier = value.replace(/(?!^)[?#].*$/, '');
    if (specifier.startsWith('file:')) {
      try {
        specifier = fileURLToPath(specifier);
      } catch {
        context.report({
          node,
          messageId: 'outsidePackage',
          data: { specifier: value }
        });
        return;
      }
    }
    if (!specifier || specifier.includes('\0')) {
      context.report({
        node,
        messageId: 'unknownAlias',
        data: { specifier: value }
      });
      return;
    }
    classify ??= importPolicy(
      filename,
      context.cwd,
      context.sourceCode.parserServices?.program?.getCompilerOptions()
        .configFilePath
    );
    const result = classify(specifier);
    if (result === 'packageName') return;
    checkExtension(node, specifier);
    if (result)
      context.report({ node, messageId: result, data: { specifier: value } });
  };

  return {
    ImportDeclaration: node => check(node.source),
    ImportExpression: node => check(node.source),
    TSImportType: node => check(node.source),
    ExportNamedDeclaration: node => check(node.source),
    ExportAllDeclaration: node => check(node.source)
  };
};

/** 检查导入和再导出的模块路径。项目通过 Flat Config 显式启用此规则。 */
const rule = ESLintUtils.RuleCreator(
  ruleName => `https://github.com/j-show/eslint#jshow${ruleName}`
)({
  name,
  meta: {
    type: 'problem',
    docs: {
      description:
        'Check import extensions, package boundaries and tsconfig aliases'
    },
    messages: {
      forbiddenExtension:
        'Omit the forbidden extension "{{extension}}" from this import.',
      outsidePackage:
        'Import "{{specifier}}" points outside the current package.',
      unknownAlias:
        'Import "{{specifier}}" must name a package or an alias configured in tsconfig.'
    },
    schema: [
      {
        type: 'object',
        properties: {
          forbidExts: {
            type: 'array',
            items: { type: 'string', minLength: 1 },
            uniqueItems: true
          },
          ignoreFiles: {
            type: 'array',
            items: { type: 'string', minLength: 1 }
          }
        },
        additionalProperties: false
      }
    ]
  },
  defaultOptions: [{ forbidExts: defaultExtensions, ignoreFiles: [] }],
  create
});

export default { name, rule } as const;
