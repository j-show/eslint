<p align="center">
	<a href="https://jshow.org" target="_blank">
		<img width="100" src="https://jshow.org/images/jshow.png" alt="jShow logo" />
	</a>
</p>
<h1 align="center">eslint-plugin-jshow</h1>

<p align="center">
	<a href="./README.md">English</a> | 简体中文
</p>

六条 ESLint 规则，涵盖类成员可见性、导入边界、排序和未使用的绑定。`eslint-config-jshow` 和 `oxlint-config-jshow` 已注册该插件。使用自己的 ESLint 10 Flat Config 时，可按以下方式选择规则。

## 使用方式

```sh
pnpm add -D eslint@^10 eslint-plugin-jshow typescript-eslint@^8 typescript@npm:@typescript/typescript6@^6.0.2
```

```js
// eslint.config.mjs
import jshow from 'eslint-plugin-jshow';
import tseslint from 'typescript-eslint';

export default [{
  files: ['**/*.{ts,tsx}'],
  languageOptions: { parser: tseslint.parser },
  plugins: { jshow },
  rules: {
    'jshow/sort-import': ['error', { autoFix: false }],
    'jshow/forbid-import': ['error', { ignoreFiles: ['src/generated/**'] }]
  }
}];
```

运行 `pnpm exec eslint .` 报告问题，添加 `--fix` 应用已启用的修复。插件提供 ESM 默认导出和 CommonJS 入口，两者共用包含具体规则类型的声明。

## explicit-member-accessibility

检查类成员的访问修饰符。可以按成员类别调整策略。构造函数的参数属性检查仅作用于 `readonly` 参数。

| 选项 | 默认值 | 含义 |
| --- | --- | --- |
| `accessibility` | `'explicit'` | 要求显式修饰符。`'no-public'` 移除显式的 `public`，`'off'` 跳过检查。 |
| `staticAccessibility` | `'no-accessibility'` | 默认移除静态成员的访问修饰符，也接受 `'explicit'` 和 `'off'`。 |
| `fixWith` | `'protected'` | 补全访问修饰符时使用的值，也接受 `'public'` 和 `'private'`。 |
| `ignoredNames` | `[]` | 跳过指定名称的成员。 |
| `overrides` | `{ constructors: 'no-public' }` | 可按 `constructors`、`parameterProperties`、`properties`、`accessors` 或 `methods` 指定策略，或传入含 `accessibility`、`fixWith`、`ignoredNames` 的对象。 |

## forbid-import

显式启用后，检查静态导入、类型导入、再导出和可静态求值的动态导入。动态模板的目标未知时，只检查其中写明的后缀。

导入文件最近的 `package.json` 定义包边界。相对路径及 tsconfig `paths` 匹配的每个目标（含继承的映射）都须留在包内，检查会解析符号链接并识别嵌套包。允许 Node 内置模块、包自身及已声明或已安装的依赖。仅在 Vite 或 `package.json#imports` 中定义的别名会报错。

| 选项 | 默认值 | 含义 |
| --- | --- | --- |
| `forbidExts` | `['ts', 'js']` | 只匹配路径中写出的后缀，忽略大小写、查询参数和片段。`'vue'` 与 `'.vue'` 等效。`[]` 仅关闭后缀检查。`import './Button'` 和依赖包名 `decimal.js` 均可通过后缀检查。 |
| `ignoreFiles` | `[]` | 导入方文件命中任一 glob 时跳过整条规则。支持绝对路径，也支持相对于 lint 工作目录的模式，如 `src/generated/**`。 |

## sort-import

按组排列导入，组间保留一个空行。默认顺序为带 `node:` 前缀的导入、副作用导入、第三方模块、`@/` 别名、上级目录、当前目录。

| 选项 | 默认值 | 含义 |
| --- | --- | --- |
| `autoFix` | `true` | 设为 `false` 时只报告顺序或空行问题。 |
| `order` | `'asc'` | 每个模式内按路径升序或降序（`'desc'`）排列。 |
| `groups` | 上述六组 | 正则字符串的二维数组，按第一个命中的模式分组，未匹配项放在最后。 |
| `clusters` | 每组 `0` | 组内间距。`0` 紧凑，`1` 在导入后留空行，`2` 在导入前后留空行。 |

## sort-export

对连续的 `export { … } from` 和 `export * from` 语句排序，可合并来自同一模块的具名再导出。`order` 默认 `'asc'`，也可设为 `'desc'`。此规则的 `autoFix` 接受 `'always'`（默认）和 `'off'`。

## unused-import

移除未引用的导入项。整条语句的导入项都未使用时，修复会移除该语句。

- `autoFix` 默认为 `'always'`，设为 `'off'` 时只报告问题。
- `ignoredNames` 默认为 `['^_']`，可用名称或正则字符串排除导入项。
- `ignoreJSDoc` 默认为 `true`，设为 `false` 时将 JSDoc 中的引用计为使用。

## unused-variable

检查未使用的变量与解构绑定。`autoFix` 和 `ignoredNames` 同 [unused-import](#unused-import)。`ignoreFunction` 默认为 `true`，跳过由函数表达式、调用或 `await` 初始化的普通变量。设为 `false` 可包含这些变量。该选项只作用于普通变量。

## 赞助

[Patreon](https://www.patreon.com/jshow) · [Open Collective](https://opencollective.com/jshow)

## 许可证

[MIT](../../LICENSE)

**Copyright (c) 2022 jShow.org**
