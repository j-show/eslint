<p align="center">
  <a href="https://jshow.org" target="_blank">
    <img width="100" src="https://jshow.org/images/jshow.png" alt="jShow logo" />
  </a>
</p>

<h1 align="center">eslint-config-jshow</h1>

<p align="center">
  English | <a href="./README_CN.md">简体中文</a>
</p>

---

## Overview

`eslint-config-jshow` is the opinionated Flat Config preset powering every jShow project. It layers:

- `@eslint/js` + `@typescript-eslint` recommended rules for modern TypeScript.
- Prettier alignment (`eslint-config-prettier` + `eslint-plugin-prettier`) so formatting fights stay out of lint results.
- `eslint-plugin-jshow` for explicit member accessibility, deterministic import/export ordering, and unused import/variable enforcement with safe autofixes.
- `eslint-plugin-unused-imports` to keep legacy `unused-imports/*` rules available when consumers still rely on them.

All presets expose `Linter.Config[]` arrays that can be spread directly inside an `eslint.config.js`.

---

## Available presets

| Import Path | Target | Includes |
| --- | --- | --- |
| `eslint-config-jshow/typescript` | Base TypeScript | Core TypeScript rules, Prettier integration, globals for ES2020 + Vitest/Jest, `jshow/*` rules (including `jshow/sort-import` / `jshow/sort-export`), unused import removal. |
| `eslint-config-jshow/browser` | Browsers | Base TypeScript + browser globals (`window`, `document`), JSX parser options, `no-alert` hardening. |
| `eslint-config-jshow/node` | Node.js & tooling | Base TypeScript + Node globals, relaxed CLI patterns, `jshow/sort-import` groups preferring `node:` built-ins, Node-specific safety rules. |
| `eslint-config-jshow/react` | React + JSX | Browser preset + `eslint-plugin-react` + `eslint-plugin-react-hooks`, auto-detected React version, JSX-specific import groups, sensible relaxations (`react/react-in-jsx-scope` off, etc.). |
| `eslint-config-jshow/vue` | Vue 3 | Browser preset + `eslint-plugin-vue` flat recommendations, `vue-eslint-parser`, Vue globals, `<script setup>` friendly overrides. |

Each preset stays compatible with ESLint 10's flat config through the internal `buildCompat` helper.

---

## Installation

```bash
pnpm add -D eslint@^10 eslint-config-jshow typescript-eslint@^8 prettier@^3
pnpm add -D @typescript/native@npm:typescript@^7 typescript@npm:@typescript/typescript6@^6.0.2
```

The native compiler provides TypeScript 7's `tsc`. The ESLint parser uses the TypeScript 6 compatibility API.

---

## Shared TypeScript configuration

Extend the published preset in your `tsconfig.json` to target ESNext with NodeNext module resolution. It supports JavaScript inputs, declaration output and legacy decorator metadata. For Vite projects that only use `tsc` for type checking, set `module` to `ESNext` and `noEmit` to `true`.

```json
{
  "extends": "eslint-config-jshow/tsconfig.base.json"
}
```

## Usage

Create `eslint.config.js` and spread whichever preset you need:

```js
// eslint.config.js
import tsPreset from 'eslint-config-jshow/typescript';

export default [...tsPreset];
```

### Browser / React / Vue apps

```js
import reactPreset from 'eslint-config-jshow/react';

export default [
  ...reactPreset,
  {
    // optional project overrides
    settings: { 'import/resolver': { typescript: true } },
    rules: {
      'react/jsx-max-depth': ['warn', { max: 6 }]
    }
  }
];
```

### Node.js packages

```js
import nodePreset from 'eslint-config-jshow/node';

export default [
  ...nodePreset,
  {
    files: ['scripts/**/*.ts'],
    rules: {
      'no-console': 'off'
    }
  }
];
```

### Mixing presets in a monorepo

Different workspaces can reuse the same `eslint.config.js` by conditionally spreading presets:

```js
import tsPreset from 'eslint-config-jshow/typescript';
import reactPreset from 'eslint-config-jshow/react';
import nodePreset from 'eslint-config-jshow/node';

export default [
  ...tsPreset,
  ...reactPreset.map(cfg => ({
    ...cfg,
    files: ['apps/web/**/*.{ts,tsx}']
  })),
  ...nodePreset.map(cfg => ({
    ...cfg,
    files: ['packages/scripts/**/*.ts']
  }))
];
```

> Tip: because every preset is an array, you can spread them multiple times with different `files` globs, which is handy for monorepos.

### Prettier (async helper)

The package exports `eslint-config-jshow/prettier` as an **async function** that resolves `.prettierrc` (and friends) from `cwd`, then returns a `Linter.Config[]` fragment with `prettier/prettier` enabled. Use top-level `await` in `eslint.config.js`:

```js
import prettierPreset from 'eslint-config-jshow/prettier';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const cwd = dirname(fileURLToPath(import.meta.url));
const prettierConfigs = await prettierPreset(cwd);

export default [...otherPresets, ...prettierConfigs];
```

---

## Recommended scripts

Add these entries to your `package.json`:

```jsonc
{
  "scripts": {
    "lint": "eslint . --report-unused-disable-directives --max-warnings=0",
    "lint:fix": "npm run lint -- --fix"
  }
}
```

---

## Local development

This package is built with Vite. When hacking on the configuration itself:

1. Run `pnpm install` at the repository root.
2. Edit files under `packages/config/src`.
3. Execute `pnpm -F eslint-config-jshow build` (or `pnpm build:config` from the root) to refresh the `dist/` output.
4. To try the published preset, run `pnpm install --frozen-lockfile` and `pnpm lint` in either standalone example.

---

## License

[MIT](../../LICENSE) © jShow

