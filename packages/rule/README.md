<p align="center">
	<a href="https://jshow.org" target="_blank">
		<img width="100" src="https://jshow.org/images/jshow.png" alt="jShow logo" />
	</a>
</p>
<h1 align="center">eslint-plugin-jshow</h1>

<p align="center">
	English | <a href="./README_CN.md">简体中文</a>
</p>

Six ESLint rules for class member accessibility, import boundaries, sorting and unused bindings. The jShow ESLint and Oxlint presets register the plugin. To select individual rules in your own ESLint 10 flat config, use the setup below.

## Usage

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

Run `pnpm exec eslint .` for diagnostics. Add `--fix` to apply enabled fixes. The ESM default export and CommonJS entry share declarations with types for each rule.

## explicit-member-accessibility

Checks accessibility modifiers on class members. Policies can be set per member kind. The parameter property check applies to `readonly` constructor parameters.

| Option | Default | Meaning |
| --- | --- | --- |
| `accessibility` | `'explicit'` | Require an explicit modifier. Use `'no-public'` to remove explicit `public` or `'off'` to skip the check. |
| `staticAccessibility` | `'no-accessibility'` | Remove accessibility modifiers from static members. Also accepts `'explicit'` and `'off'`. |
| `fixWith` | `'protected'` | Modifier to insert when one is missing. Also accepts `'public'` and `'private'`. |
| `ignoredNames` | `[]` | Skip the listed member names. |
| `overrides` | `{ constructors: 'no-public' }` | Set a strategy or an object with `accessibility`, `fixWith` and `ignoredNames` for `constructors`, `parameterProperties`, `properties`, `accessors` or `methods`. |

## forbid-import

Enable this rule explicitly to check static imports, type imports, re-exports and statically resolvable dynamic imports. For a dynamic template with an unknown target, it checks any written suffix.

The importing file’s nearest `package.json` defines the package boundary. Relative paths and every target of a matching tsconfig `paths` entry (including inherited mappings) must stay within that package, accounting for symlinks and nested packages. Node built-ins, package self-references and declared or installed dependencies are allowed. Aliases defined only in Vite or `package.json#imports` are reported.

| Option | Default | Meaning |
| --- | --- | --- |
| `forbidExts` | `['ts', 'js']` | Match written suffixes, ignoring case, queries and fragments. Both `'vue'` and `'.vue'` work. Use `[]` to disable only this check. Both `import './Button'` and a dependency name such as `decimal.js` pass the extension check. |
| `ignoreFiles` | `[]` | Skip the rule when the importing file matches any glob. Patterns can be absolute or relative to the linter’s working directory, e.g. `src/generated/**`. |

## sort-import

Groups imports with one blank line between groups. The default order is `node:`-prefixed imports, side effects, third-party modules, `@/` aliases, parent paths and sibling paths.

| Option | Default | Meaning |
| --- | --- | --- |
| `autoFix` | `true` | Set to `false` to report ordering or spacing issues without fixing them. |
| `order` | `'asc'` | Sort paths within each pattern in ascending or descending (`'desc'`) order. |
| `groups` | The six groups above | Arrays of regex strings. The first matching pattern wins. Unmatched imports go last. |
| `clusters` | `0` per group | Within-group spacing. Use `0` for compact imports, `1` for a blank line after an import and `2` for a blank line before and after. |

## sort-export

Sorts consecutive `export { … } from` and `export * from` declarations, and can merge named re-exports from the same module. Set `order` to `'asc'` (default) or `'desc'`. This rule accepts `'always'` (default) or `'off'` for `autoFix`.

## unused-import

Removes unused import specifiers. The fix removes the entire statement when all its specifiers are unused.

- `autoFix` defaults to `'always'`. Set it to `'off'` for diagnostics only.
- `ignoredNames` defaults to `['^_']` and accepts names or regex strings to skip.
- `ignoreJSDoc` defaults to `true`. Set it to `false` to count JSDoc references as uses.

## unused-variable

Checks unused variables and destructured bindings. See [unused-import](#unused-import) for `autoFix` and `ignoredNames`. With the default `ignoreFunction: true`, the rule skips ordinary variables initialized with function expressions, calls or `await`. Set it to `false` to include them. This option does not affect destructured bindings.

## Sponsorship

[Patreon](https://www.patreon.com/jshow) · [Open Collective](https://opencollective.com/jshow)

## License

[MIT](../../LICENSE)

**Copyright (c) 2022 jShow.org**
