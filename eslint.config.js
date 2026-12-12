/**
 * 仓库根 ESLint Flat 配置：Node 预设 + 异步 Prettier 对齐片段 + 本仓库专用的 `jshow/sort-import` 分组。
 *
 * `prettier` 为异步工厂，需顶层 `await` 以读取项目 Prettier 配置后再注入 `prettier/prettier` 规则。
 *
 * @module eslint.config
 */
import jshowConfig from 'eslint-config-jshow';

const prettierConfigs = await jshowConfig.prettier(process.cwd());
const syntaxRestrictions = jshowConfig.node
  .map(config => config.rules?.['no-restricted-syntax'])
  .findLast(Array.isArray);
const scriptExtension = /^#?[^?#]*\.(?:[cm]?[jt]s|[jt]sx)(?:[?#].*)?$/;
const relativePrefix = /^\.{1,2}\x2f/;
const indexSuffix = /^[^?#]*\x2findex(?:[?#].*)?$/;
const relativeIndex = /^\.{1,2}\x2f(?:[^?#]*\x2f)?index(?:[?#].*)?$/;

export default [
  ...jshowConfig.node,
  ...prettierConfigs,
  {
    files: ['**/*.{ts,tsx,mts,cts}'],
    rules: {
      '@typescript-eslint/no-require-imports': 'error',
      'no-restricted-globals': [
        'error',
        'module',
        'exports',
        'require',
        '__dirname',
        '__filename'
      ],
      'no-restricted-syntax': [
        'error',
        ...(syntaxRestrictions?.slice(1) ?? []),
        {
          selector: [
            ...[scriptExtension, relativeIndex].map(
              pattern =>
                `:matches(ImportDeclaration, ExportNamedDeclaration, ExportAllDeclaration, ImportExpression, TSImportType) > Literal[value=${pattern}]`
            ),
            `ImportExpression > TemplateLiteral > TemplateElement[tail=true][value.cooked=${scriptExtension}]`,
            `ImportExpression > TemplateLiteral:has(TemplateElement:first-child[value.cooked=${relativePrefix}]) > TemplateElement[tail=true][value.cooked=${indexSuffix}]`
          ].join(', '),
          message:
            'Omit script extensions and the index filename in relative directory imports.'
        },
        {
          selector: 'TSExportAssignment, TSImportEqualsDeclaration',
          message: 'Use ECMAScript import and export syntax.'
        }
      ]
    }
  },
  {
    ignores: ['**/dist/**', '**/build/**', 'examples/**']
  }
];
