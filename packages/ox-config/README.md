# oxlint-config-jshow

Oxlint presets that combine native checks with `eslint-plugin-jshow`. The preset loads its own copy of the plugin through `jsPlugins`.

```sh
pnpm add -D oxlint@^1.97.0 oxlint-config-jshow
```

Choose a preset in `oxlint.config.ts`. This example also enables the optional import boundary rule.

```ts
import { defineConfig } from 'oxlint';
import react from 'oxlint-config-jshow/react';

export default defineConfig({
  extends: [react],
  rules: { 'jshow/forbid-import': 'error' }
});
```

| Entry | Inherits | Checks |
| --- | --- | --- |
| Package root or `/typescript` | — | Oxlint’s `correctness` category, TypeScript checks and five jShow rules |
| `/browser` | TypeScript | Browser globals and restricted browser APIs |
| `/node` | TypeScript | Node globals, restrictions on global `module` and `require`, path checks and import order |
| `/react` | Browser | React Hooks, JSX keys and React import order |
| `/vue` | Browser | Vue script rules and Vue import order |

Run `pnpm exec oxlint .` to check the project. Add `--fix` to apply available fixes.

Oxlint checks Vue script blocks. All presets disable `jshow/unused-import` and `jshow/unused-variable` in `.vue` files to preserve bindings used only in templates.
