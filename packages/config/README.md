<p align="center">
  <a href="https://jshow.org" target="_blank">
    <img width="100" src="https://jshow.org/images/jshow.png" alt="jShow logo" />
  </a>
</p>

<h1 align="center">eslint-config-jshow</h1>

<p align="center">
  English | <a href="./README_CN.md">简体中文</a>
</p>

Flat config presets for ESLint 10. All environments register `eslint-plugin-jshow` and enable five rules by default. Enable `jshow/forbid-import` explicitly for import boundaries.

## Installation

```bash
pnpm add -D eslint@^10 eslint-config-jshow typescript-eslint@^8 prettier@^3
pnpm add -D @typescript/native@npm:typescript@^7 typescript@npm:@typescript/typescript6@^6.0.2
```

The native compiler provides TypeScript 7's `tsc`. The ESLint parser uses the TypeScript 6 compatibility API.

## Usage

Export the config array for your environment from `eslint.config.mjs` in the project root.

```js
import react from 'eslint-config-jshow/react';

export default react;
```

| Subpath | Inherits | Main checks |
| --- | --- | --- |
| `/typescript` | Recommended configs from `@eslint/js` and `typescript-eslint` | ES2020, Vitest and Jest globals, jShow rules |
| `/browser` | TypeScript | Browser globals and `no-alert` |
| `/node` | TypeScript | Node.js globals and built-in import order |
| `/react` | Browser | React, Hooks and JSX import order |
| `/vue` | Browser | Vue template parsing, Composition API and `<script setup>` |

The package root exports an object with the five presets, `globals` and the async `prettier` helper. Run `pnpm exec eslint .` to check the project.

### Scope presets in a monorepo

Use ESLint’s `extends` to apply each preset to a directory while retaining its internal file patterns.

```js
import { defineConfig } from 'eslint/config';
import node from 'eslint-config-jshow/node';
import react from 'eslint-config-jshow/react';

export default defineConfig([
  { files: ['apps/web/**/*.{ts,tsx}'], extends: [react] },
  { files: ['packages/scripts/**/*.ts'], extends: [node] }
]);
```

### Optional Prettier integration

Append the result of `prettier(cwd)` after the environment preset. It resolves your Prettier config, disables conflicting rules and enables `prettier/prettier`.

```js
import node from 'eslint-config-jshow/node';
import prettier from 'eslint-config-jshow/prettier';

export default [...node, ...(await prettier(import.meta.dirname))];
```

## Shared TypeScript configuration

Extend the published preset in your `tsconfig.json` to target ESNext with NodeNext module resolution. It supports JavaScript inputs, declaration output and legacy decorator metadata. For Vite projects that only use `tsc` for type checking, set `module` to `ESNext` and `noEmit` to `true`.

```json
{
  "extends": "eslint-config-jshow/tsconfig.base.json"
}
```

## License

[MIT](../../LICENSE) © jShow
