<p align="center">
  <a href="https://jshow.org" target="_blank">
    <img width="100" src="https://jshow.org/images/jshow.png" alt="jShow logo" />
  </a>
</p>

<h1 align="center">eslint-config-jshow</h1>

<p align="center">
  <a href="./README.md">English</a> | 简体中文
</p>

ESLint 10 Flat Config 预设。所有环境均注册 `eslint-plugin-jshow`，默认开启五条规则。`jshow/forbid-import` 由项目显式开启。

## 安装

```bash
pnpm add -D eslint@^10 eslint-config-jshow typescript-eslint@^8 prettier@^3
pnpm add -D @typescript/native@npm:typescript@^7 typescript@npm:@typescript/typescript6@^6.0.2
```

原生编译器提供 TypeScript 7 的 `tsc`，ESLint 解析器使用 TypeScript 6 兼容 API。

## 使用方式

在项目根目录的 `eslint.config.mjs` 中导出所需环境的配置数组。

```js
import react from 'eslint-config-jshow/react';

export default react;
```

| 子路径 | 继承 | 主要检查 |
| --- | --- | --- |
| `/typescript` | `@eslint/js`、`typescript-eslint` 推荐配置 | ES2020、Vitest 和 Jest 全局变量，jShow 规则 |
| `/browser` | TypeScript | 浏览器全局变量和 `no-alert` |
| `/node` | TypeScript | Node.js 全局变量、内置模块导入顺序 |
| `/react` | Browser | React、Hooks 和 JSX 导入顺序 |
| `/vue` | Browser | Vue 模板解析、Composition API 和 `<script setup>` |

包根入口导出含五个预设、`globals` 和异步 `prettier` 函数的对象。运行 `pnpm exec eslint .` 检查项目。

### 在 monorepo 中限定作用范围

用 ESLint 的 `extends` 将预设限定到指定目录，同时保留预设内部的文件匹配条件。

```js
import { defineConfig } from 'eslint/config';
import node from 'eslint-config-jshow/node';
import react from 'eslint-config-jshow/react';

export default defineConfig([
  { files: ['apps/web/**/*.{ts,tsx}'], extends: [react] },
  { files: ['packages/scripts/**/*.ts'], extends: [node] }
]);
```

### 按需启用 Prettier

将 `prettier(cwd)` 的结果追加到环境预设之后。它从指定位置查找 Prettier 配置，关闭冲突规则并启用 `prettier/prettier`。

```js
import node from 'eslint-config-jshow/node';
import prettier from 'eslint-config-jshow/prettier';

export default [...node, ...(await prettier(import.meta.dirname))];
```

## 共享 TypeScript 配置

在项目的 `tsconfig.json` 中继承此预设，即可使用 ESNext 目标和 NodeNext 模块解析。预设支持 JavaScript 源文件、声明输出和旧式装饰器元数据。Vite 项目若只用 `tsc` 检查类型，可将 `module` 设为 `ESNext`、`noEmit` 设为 `true`。

```json
{
  "extends": "eslint-config-jshow/tsconfig.base.json"
}
```

## 许可证

[MIT](../../LICENSE) © jShow
