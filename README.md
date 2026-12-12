<p align="center">
  <a href="https://jshow.org" target="_blank">
    <img width="100" src="https://jshow.org/images/jshow.png" alt="jShow logo" />
  </a>
</p>

<h1 align="center">jshow-eslint</h1>

<p align="center">
  English | <a href="./README_CN.md">简体中文</a>
</p>

---

## Overview

`jshow-eslint` is the official ESLint monorepo maintained by the jShow team. It ships:

- `eslint-config-jshow`: a heavily curated Flat Config preset with custom plugins and runtime-specific flavors.
- `eslint-plugin-jshow`: companion rules that enforce explicit member accessibility, deterministic import/export ordering, and aggressive unused-code cleanup.
- `examples/react` & `examples/vue`: standalone apps demonstrating the published React and Vue lint presets.

The pnpm workspace contains the two libraries under `packages/*`. Each example is an independent application.

---

## Package Highlights

| Package | Description |
| --- | --- |
| [`packages/config`](./packages/config) | Flat Config entry point with TypeScript, Browser, Node, React, and Vue presets. Automatically wires `eslint-plugin-jshow`, Prettier alignment, the in-house `jshow/sort-import` / `jshow/sort-export` rules, and unused import/variable policies. |
| [`packages/rule`](./packages/rule) | Custom ESLint rules for import boundaries, import/export ordering, member accessibility and unused code. |

## Available Rules

### `jshow/explicit-member-accessibility`

Requires explicit accessibility modifiers on class properties and methods. Supports automatic fixing with configurable default modifiers.

**Options:**
- `accessibility`: `'off' | 'explicit' | 'no-public'` - Global accessibility strategy
- `fixWith`: `'public' | 'protected' | 'private'` - Default modifier when auto-fixing
- `ignoredNames`: `string[]` - List of member names to ignore
- `staticAccessibility`: `'off' | 'explicit' | 'no-accessibility'` - Strategy for static members
- `overrides`: Object with per-member-type overrides

### `jshow/forbid-import`

Enable this rule explicitly in your project's flat config. It forbids `.ts` and `.js` file extensions by default. Override the list with `forbidExts`. Relative paths and tsconfig path aliases must stay inside the importing package. Use npm package names for dependencies. Use `ignoreFiles` to skip source files by glob. It defaults to `[]`.

```js
import typescriptConfig from 'eslint-config-jshow/typescript';

export default [
  ...typescriptConfig,
  { rules: { 'jshow/forbid-import': ['error', { ignoreFiles: ['src/generated/**'] }] } }
];
```

### `jshow/sort-import`

Enforces sorted import declarations with configurable groups and spacing.

**Options:**
- `autoFix`: `'off' | 'always'` - Enable automatic import sorting
- `order`: `'asc' | 'desc'` - Sort order within groups
- `groups`: `string[][]` - Array of regex patterns for grouping imports
- `clusters`: `number[]` - Spacing strategy for each group (0=compact, 1=line after, 2=line before and after)

### `jshow/sort-export`

Enforces sorted export declarations with configurable order.

**Options:**
- `autoFix`: `'off' | 'always'` - Enable automatic export sorting
- `order`: `'asc' | 'desc'` - Sort order

### `jshow/unused-import`

Detects and removes unused imports. Supports JSDoc reference checking.

**Options:**
- `autoFix`: `'off' | 'always'` - Enable automatic removal (default: `'always'`)
- `ignoredNames`: `string[]` - Patterns to ignore (supports regex strings like `'^_'`). Default: `['^_']`
- `ignoreJSDoc`: `boolean` - Whether to ignore JSDoc references (default: `true`)

### `jshow/unused-variable`

Detects and removes unused variable declarations, including destructured bindings. The fixer intelligently removes the smallest necessary range to keep code syntactically valid.

**Options:**
- `autoFix`: `'off' | 'always'` - Enable automatic removal (default: `'always'`)
- `ignoredNames`: `string[]` - Patterns to ignore (supports regex strings like `'^_'`). Default: `['^_']`
- `ignoreFunction`: `boolean` - Whether to ignore function variables (default: `true`). Note: destructured variables are always checked regardless of this option.

---

## Why jshow-eslint?

- **Battle-tested defaults** – Extends `@eslint/js`, `@typescript-eslint`, and Prettier recommendations plus jShow's internal conventions.
- **Multi-runtime coverage** – One dependency configures browser, Node.js, React, and Vue projects while keeping naming plus import/export order consistent.
- **Plugin included** – `eslint-plugin-jshow` is bundled automatically, so consumers don't manage extra dependencies or versions.
- Pull requests targeting `master` lint the standalone React and Vue examples with their locked npm dependencies.
- The React preset runs the existing `react/*` rules on ESLint 10 through `@eslint/compat`. The package manager may report a peer warning because `eslint-plugin-react@7.37.5` declares support through ESLint 9.
- **Performance optimized** – Rules are implemented with performance in mind, using `Set` for O(1) lookups and efficient algorithms for large codebases.
- **Well-documented** – Comprehensive JSDoc comments and detailed README files in both English and Chinese.

---

## Quick Start

1. **Install dependencies**

   ```bash
   pnpm add -D eslint@^10 eslint-config-jshow typescript-eslint@^8 prettier@^3
   pnpm add -D @typescript/native@npm:typescript@^7 typescript@npm:@typescript/typescript6@^6.0.2
   ```

2. **Create `eslint.config.js`**

   ```js
   import reactConfig from 'eslint-config-jshow/react';

   export default [...reactConfig];
   ```

   Swap `react` with `browser`, `node`, `vue`, or `typescript` for the base TypeScript preset.

   **Available presets:**
   - `eslint-config-jshow/typescript` - Base TypeScript configuration
   - `eslint-config-jshow/browser` - Browser environment (extends typescript)
   - `eslint-config-jshow/node` - Node.js environment (extends typescript)
   - `eslint-config-jshow/react` - React applications (extends browser)
   - `eslint-config-jshow/vue` - Vue 3 applications (extends browser)

3. **Run ESLint**

   ```bash
   pnpm exec eslint . --report-unused-disable-directives --max-warnings=0
   ```

### Prettier integration

`eslint-config-jshow` exposes an async `prettier(cwd)` helper that resolves your Prettier config and appends `eslint-config-prettier` plus `eslint-plugin-prettier`. Spread it after your lint presets and use a top-level `await` (Node.js loads `eslint.config.js` as an ES module):

```js
import jshowConfig from 'eslint-config-jshow';

const prettierConfigs = await jshowConfig.prettier(process.cwd());

export default [...jshowConfig.node, ...prettierConfigs];
```

## Configuration Examples

### TypeScript Project

```js
import typescriptConfig from 'eslint-config-jshow/typescript';

export default [...typescriptConfig];
```

### React Project

```js
import reactConfig from 'eslint-config-jshow/react';

export default [...reactConfig];
```

### Vue Project

```js
import vueConfig from 'eslint-config-jshow/vue';

export default [...vueConfig];
```

### Custom Configuration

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

## Repository Scripts

| Command | Description |
| --- | --- |
| `pnpm exec tsc` | Type-check the workspace Vite and Vitest configuration files with TypeScript 7. |
| `pnpm build` | Cleans previous outputs then builds `eslint-plugin-jshow` and `eslint-config-jshow` sequentially. |
| `pnpm build:rule` / `pnpm build:config` | Each package runs `vite build` once. The plugin writes each rule’s `.mjs`, `.cjs` and `.d.ts` files to `dist/rules/`. The config package copies its declarations from `packages/config/public/`. |
| `pnpm test:rule` | Executes the Vitest-based RuleTester suite for the plugin. |
| `pnpm --filter eslint-plugin-jshow test:dist` | After building, load each plugin bundle in isolation and type-check both import styles with TypeScript 7. |

Use arrow functions for standalone functions and callbacks. Bind them to `const` when a name is needed. In TypeScript source, use ESM imports and re-exports without script extensions. Import directory entries by directory name, for example `./rules`. Vite resolves these paths. Keep extensions for resources such as `.vue`, `.css` and `.json`. The published packages support both default imports and direct `require()` on the supported Node.js versions. Use `module: "NodeNext"` for typed CommonJS consumers.

---

## Examples

- `examples/react` – A Tic-Tac-Toe style React + TypeScript app that stresses JSX, hooks, and component patterns.
- `examples/vue` – A Vue 3 `<script setup>` demo that validates composition-API behavior and Vue-specific globals.

Run ESLint directly in either example using pnpm 11 or newer:

```sh
cd examples/react  # or examples/vue
pnpm install --frozen-lockfile
pnpm lint
```

Each app installs its preset from npm. The locked `eslint-config-jshow@1.0.16` declares ESLint 9 support and imports `@eslint/js` without declaring it. The examples install `@eslint/js` explicitly and use `fixupConfigRules` from `@eslint/compat` to run the published rules on ESLint 10.

---

## Development Workflow

GitHub Actions uses Node.js 24 and pnpm 12. The library workspace’s dependency catalog and overrides are in `pnpm-workspace.yaml`.

1. `pnpm install`
2. Modify sources under `packages/config` or `packages/rule`.
3. `pnpm build` to refresh distributable outputs.
4. Run `pnpm test` for the rules. Follow [Examples](#examples) to lint the standalone applications.

---

## Releasing to npm

In GitHub Actions, select a workflow and choose **Run workflow** on `master`. Each run increments the selected package's patch version.

| Workflow | npm package | Version commit |
| --- | --- | --- |
| `release-eslint` | `eslint-plugin-jshow` | `chore: release plugin <version>` |
| `release-config` | `eslint-config-jshow` | `chore: release config <version>` |

The config package pins the plugin version recorded on `master`. If both packages need a release, publish the plugin first. If the npm upload fails, choose **Re-run failed jobs** to publish the saved tarball for the same version.

The existing `GIT_TOKEN` must be able to push version commits to `master`. In each npm package's Trusted Publisher settings, allow direct publishing from `j-show/eslint` with the matching workflow filename, `release-eslint.yml` or `release-config.yml`. [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/)

---

## Directory Layout

```
├── packages/
│   ├── config/   # eslint-config-jshow sources
│   └── rule/     # eslint-plugin-jshow sources
├── scripts/      # Shared build utilities
├── examples/     # React/Vue demos
├── dist/         # Build outputs (gitignored)
├── eslint.config.js
├── pnpm-workspace.yaml
└── ...
```

---

## License

[MIT](./LICENSE) © jShow

---

Questions or issues? Open an issue at <https://github.com/j-show/eslint/issues>.

