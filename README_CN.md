<p align="center">
  <a href="https://jshow.org" target="_blank">
    <img width="100" src="https://jshow.org/images/jshow.png" alt="jShow logo" />
  </a>
</p>

<h1 align="center">jshow-eslint</h1>

<p align="center">
  <a href="./README.md">English</a> | 简体中文
</p>

---

## 概览

`jshow-eslint` 是 jShow 团队维护的 ESLint 单体仓库，提供：

- `eslint-config-jshow`：高度定制的 Flat Config 预设，集成自研插件并按运行时拆分不同风味。
- `eslint-plugin-jshow`：涵盖显式访问修饰符、导入/导出排序与未使用代码清理的规则集。
- `examples/react` 与 `examples/vue`：独立项目，展示已发布的 React 和 Vue 预设在实际源码中的用法。

pnpm 工作区只包含 `packages/*` 下的两个库。每个示例都是独立应用。

---

## 核心包

| Package | 说明 |
| --- | --- |
| [`packages/config`](./packages/config) | Flat Config 入口，内置 TypeScript、Browser、Node、React、Vue 预设，并自动启用 `eslint-plugin-jshow`、Prettier 对齐、自研 `jshow/sort-import` / `jshow/sort-export` 以及未使用导入/变量策略。 |
| [`packages/rule`](./packages/rule) | 自研 ESLint 插件，提供导入边界、导入与导出排序、成员可见性和未使用代码检查。 |

## 可用规则

### `jshow/explicit-member-accessibility`

要求类成员和方法显式声明访问修饰符。支持自动修复，可配置默认修饰符。

**配置选项：**
- `accessibility`: `'off' | 'explicit' | 'no-public'` - 全局访问修饰符策略
- `fixWith`: `'public' | 'protected' | 'private'` - 自动修复时使用的默认修饰符
- `ignoredNames`: `string[]` - 要忽略的成员名称列表
- `staticAccessibility`: `'off' | 'explicit' | 'no-accessibility'` - 静态成员的策略
- `overrides`: 对象，可按成员类型（constructors、methods、properties 等）单独配置

### `jshow/forbid-import`

在项目的 Flat Config 中显式启用。默认禁止导入路径以 `.ts` 或 `.js` 结尾，`forbidExts` 可覆盖此列表。相对路径和 `tsconfig` 的 `paths` 别名必须指向当前包内，其他包通过 npm 包名导入。可用 `ignoreFiles` 按 glob 跳过源文件，默认值为 `[]`。

```js
import typescriptConfig from 'eslint-config-jshow/typescript';

export default [
  ...typescriptConfig,
  { rules: { 'jshow/forbid-import': ['error', { ignoreFiles: ['src/generated/**'] }] } }
];
```

### `jshow/sort-import`

强制导入语句按配置的分组和间距排序。

**配置选项：**
- `autoFix`: `'off' | 'always'` - 是否启用自动排序
- `order`: `'asc' | 'desc'` - 组内排序方向
- `groups`: `string[][]` - 正则表达式数组，用于分组导入
- `clusters`: `number[]` - 每个分组的间距策略（0=紧凑，1=每行后空一行，2=每行前后各空一行）

### `jshow/sort-export`

强制导出语句按配置的顺序排序。

**配置选项：**
- `autoFix`: `'off' | 'always'` - 是否启用自动排序
- `order`: `'asc' | 'desc'` - 排序方向

### `jshow/unused-import`

检测并移除未使用的导入。支持 JSDoc 引用检查。

**配置选项：**
- `autoFix`: `'off' | 'always'` - 是否启用自动移除（默认：`'always'`）
- `ignoredNames`: `string[]` - 要忽略的模式（支持正则表达式字符串，如 `'^_'`）。默认：`['^_']`
- `ignoreJSDoc`: `boolean` - 是否忽略 JSDoc 中的引用（默认：`true`）

### `jshow/unused-variable`

检测并移除未使用的变量声明，包括解构绑定。修复器会智能地删除最小必要范围，确保代码语法仍然有效。

**配置选项：**
- `autoFix`: `'off' | 'always'` - 是否启用自动移除（默认：`'always'`）
- `ignoredNames`: `string[]` - 要忽略的模式（支持正则表达式字符串，如 `'^_'`）。默认：`['^_']`
- `ignoreFunction`: `boolean` - 是否忽略函数变量（默认：`true`）。注意：解构变量无论此选项如何设置都会被检查。

---

## 为什么选择 jshow-eslint？

- **实战默认值**：在 `@eslint/js`、`@typescript-eslint` 与 Prettier 之上叠加团队经验。
- **多运行时覆盖**：一次安装即可兼容浏览器、Node.js、React、Vue，保持统一的命名与 import/export 排序。
- **插件即服务**：`eslint-plugin-jshow` 随配置自动加载，无需额外版本管理。
- 目标分支为 `master` 的 PR 会在两个独立示例中安装各自锁定的 npm 依赖并运行 lint。
- React 预设通过 `@eslint/compat` 在 ESLint 10 上运行现有 `react/*` 规则。`eslint-plugin-react@7.37.5` 声明的 ESLint 支持范围止于 9，安装时可能提示 peer 版本不匹配。
- **性能优化**：规则实现注重性能，使用 `Set` 实现 O(1) 查找，适合大型代码库。
- **文档完善**：提供详细的 JSDoc 注释和中英文 README 文档。

---

## 快速上手

1. **安装依赖**

   ```bash
   pnpm add -D eslint@^10 eslint-config-jshow typescript-eslint@^8 prettier@^3
   pnpm add -D @typescript/native@npm:typescript@^7 typescript@npm:@typescript/typescript6@^6.0.2
   ```

2. **创建 `eslint.config.js`**

   ```js
   import reactConfig from 'eslint-config-jshow/react';

   export default [...reactConfig];
   ```

   将 `react` 替换为 `browser`、`node`、`vue` 或 `typescript` 即可。

   **可用预设：**
   - `eslint-config-jshow/typescript` - TypeScript 基础配置
   - `eslint-config-jshow/browser` - 浏览器环境（基于 typescript）
   - `eslint-config-jshow/node` - Node.js 环境（基于 typescript）
   - `eslint-config-jshow/react` - React 应用（基于 browser）
   - `eslint-config-jshow/vue` - Vue 3 应用（基于 browser）

3. **运行 ESLint**

   ```bash
   pnpm exec eslint . --report-unused-disable-directives --max-warnings=0
   ```

### Prettier 集成

`eslint-config-jshow` 提供异步工厂 `prettier(cwd)`：会读取项目 Prettier 配置并追加 `eslint-config-prettier` 与 `eslint-plugin-prettier`。在 `eslint.config.js` 中于其他预设之后展开，并使用顶层 `await`（Node 将配置文件视为 ES 模块）：

```js
import jshowConfig from 'eslint-config-jshow';

const prettierConfigs = await jshowConfig.prettier(process.cwd());

export default [...jshowConfig.node, ...prettierConfigs];
```

## 配置示例

### TypeScript 项目

```js
import typescriptConfig from 'eslint-config-jshow/typescript';

export default [...typescriptConfig];
```

### React 项目

```js
import reactConfig from 'eslint-config-jshow/react';

export default [...reactConfig];
```

### Vue 项目

```js
import vueConfig from 'eslint-config-jshow/vue';

export default [...vueConfig];
```

### 自定义配置

```js
import typescriptConfig from 'eslint-config-jshow/typescript';

export default [
  ...typescriptConfig,
  {
    rules: {
      'jshow/sort-import': [
        'error',
        {
          groups: [
            ['^node:'],
            ['^@?[a-zA-Z]'],
            ['^@/'],
            ['^\\.\\./'],
            ['^\\./']
          ]
        }
      ]
    }
  }
];
```

---

## 仓库脚本

| 命令 | 说明 |
| --- | --- |
| `pnpm exec tsc` | 使用 TypeScript 7 检查工作区的 Vite 和 Vitest 配置。 |
| `pnpm build` | 清理旧产物后依次构建 `eslint-plugin-jshow` 与 `eslint-config-jshow`。 |
| `pnpm build:rule` / `pnpm build:config` | 两个包各运行一次 `vite build`。规则包将每条规则的 `.mjs`、`.cjs` 和 `.d.ts` 文件写入 `dist/rules/`。预设包从 `packages/config/public/` 复制声明。 |
| `pnpm test:rule` | 使用 Vitest RuleTester 套件验证插件规则。 |
| `pnpm --filter eslint-plugin-jshow test:dist` | 构建后分别加载独立的规则包入口，并用 TypeScript 7 检查两种导入方式。 |

独立函数和回调使用箭头函数，需要通过名称引用时赋给 `const`。TypeScript 源码使用 ESM 导入和再导出，由 Vite 解析。脚本路径省略扩展名，目录入口直接写目录名，如 `./rules`。Vue 组件、样式和 JSON 资源保留扩展名。发布包在支持的 Node.js 版本上同时提供默认导入和直接 `require()`。CommonJS 项目做类型检查时使用 `module: "NodeNext"`。

---

## 示例项目

- `examples/react`：井字棋 Demo，聚焦 React + TypeScript + JSX 规则行为。
- `examples/vue`：Vue 3 `<script setup>` Demo，强调组合式 API 与 Vue 特定全局。

使用 pnpm 11 及以上版本，在任一示例目录直接运行 ESLint：

```sh
cd examples/react  # 或 examples/vue
pnpm install --frozen-lockfile
pnpm lint
```

两个示例各自从 npm 安装预设。锁定的 `eslint-config-jshow@1.0.16` 声明支持 ESLint 9，且导入了未声明的依赖 `@eslint/js`。示例显式安装 `@eslint/js`，并用 `@eslint/compat` 的 `fixupConfigRules` 在 ESLint 10 下运行已发布的规则。

---

## 开发流程

GitHub Actions 使用 Node.js 24 和 pnpm 12。两个库的共享依赖版本和覆盖规则维护在 `pnpm-workspace.yaml`。

1. `pnpm install`
2. 在 `packages/config` 或 `packages/rule` 中修改源码。
3. `pnpm build` 生成最新 `dist/`。
4. 运行 `pnpm test` 验证规则，按[示例项目](#示例项目)运行应用的 lint。

---

## 发布到 npm

在 GitHub Actions 中选择工作流，点击 **Run workflow** 并选择 `master`。每次运行将目标包的补丁版本加一。

| 工作流 | npm 包 | 版本提交信息 |
| --- | --- | --- |
| `release-eslint` | `eslint-plugin-jshow` | `chore: release plugin <version>` |
| `release-config` | `eslint-config-jshow` | `chore: release config <version>` |

配置包依赖 `master` 中记录的插件版本。两个包都要更新时，请先发布插件。如果 npm 上传失败，选择 **Re-run failed jobs** 可用相同版本的归档重试。

已有的 `GIT_TOKEN` 需要具备向 `master` 推送版本提交的权限。两个 npm 包的 Trusted Publisher 设置需要分别允许 `j-show/eslint` 的 `release-eslint.yml` 和 `release-config.yml` 直接发布。[npm 可信发布文档](https://docs.npmjs.com/trusted-publishers/)

---

## 目录结构

```
├── packages/
│   ├── config/   # eslint-config-jshow
│   └── rule/     # eslint-plugin-jshow
├── scripts/      # 构建脚本与工具
├── examples/     # React/Vue 示例
├── dist/         # 构建输出（已忽略）
├── eslint.config.js
├── pnpm-workspace.yaml
└── ...
```

---

## 许可证

[MIT](./LICENSE) © jShow

---

如需提问或反馈，请前往 <https://github.com/j-show/eslint/issues>。

