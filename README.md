<p align="center">
  <a href="https://jshow.org" target="_blank">
    <img width="100" src="https://jshow.org/images/jshow.png" alt="jShow logo" />
  </a>
</p>

<h1 align="center">jshow-eslint</h1>

<p align="center">
  English | <a href="./README_CN.md">简体中文</a>
</p>

Choose a package for your project's linter.

| Package | Use it for |
| --- | --- |
| [eslint-config-jshow](packages/config/README.md) | ESLint 10 flat config for TypeScript, browsers, Node.js, React and Vue, with optional Prettier integration. |
| [oxlint-config-jshow](packages/ox-config/README.md) | Native Oxlint checks and environment presets that load the jShow rules through `jsPlugins`. |
| [eslint-plugin-jshow](packages/rule/README.md) | Registering individual jShow rules in your own ESLint config. |

## Available Rules

Both preset packages register the plugin.

- <a id="jshowexplicit-member-accessibility"></a>[explicit-member-accessibility](packages/rule/README.md#explicit-member-accessibility) — Check class member accessibility.
- <a id="jshowforbid-import"></a>[forbid-import](packages/rule/README.md#forbid-import) — Check import extensions, aliases and package boundaries. Enable explicitly.
- <a id="jshowsort-import"></a>[sort-import](packages/rule/README.md#sort-import) — Sort imports by group and path.
- <a id="jshowsort-export"></a>[sort-export](packages/rule/README.md#sort-export) — Sort consecutive re-exports.
- <a id="jshowunused-import"></a>[unused-import](packages/rule/README.md#unused-import) — Detect unused imports.
- <a id="jshowunused-variable"></a>[unused-variable](packages/rule/README.md#unused-variable) — Detect unused variables and destructured bindings.

## Local development

The root workspace contains only `packages/*`. For supported Node.js and pnpm versions, see [package.json](package.json). From the repository root, build both ESLint packages and run the rule unit tests.

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm --filter eslint-plugin-jshow test --run
```

The Oxlint presets ship as ESM source. After changing a preset, run `pnpm --filter oxlint-config-jshow test` against the plugin built above. For the plugin’s ESM, CommonJS and declaration checks, see the [verification commands](AGENTS.md#按改动验证).

## Examples

Each example is independent of the root workspace and has its own lockfile.

| Example | Packages exercised |
| --- | --- |
| [React](examples/react) / [Vue](examples/vue) | ESLint presets from npm. Both examples use `@eslint/compat` to run the locked preset’s rules on ESLint 10. |
| [Oxlint](examples/oxlint) | The local `oxlint-config-jshow/react` preset and built `eslint-plugin-jshow`, with `jshow/forbid-import` enabled. Install the root dependencies and run `pnpm build:rule` before first use or after plugin changes. |

```sh
cd examples/react  # or examples/vue or examples/oxlint
pnpm install --frozen-lockfile
pnpm lint
```

## Releasing to npm

In GitHub Actions, manually dispatch the workflow on `master` to release the next patch version of its package.

| Workflow | npm package | Version commit |
| --- | --- | --- |
| `release-eslint` | `eslint-plugin-jshow` | `chore: release plugin <version>` |
| `release-config` | `eslint-config-jshow` | `chore: release config <version>` |
| `release-oxconfig` | `oxlint-config-jshow` | `chore: release oxconfig <version>` |

Both presets pin the plugin version recorded on `master`. Publish plugin changes first. The Oxlint workflow installs its tarball in a fresh project and runs Oxlint with `jshow/forbid-import` enabled before pushing the version commit. If the npm upload fails, choose **Re-run failed jobs** to publish the saved tarball for the same version.

The existing `GIT_TOKEN` must be able to push version commits to `master`. In each npm package's Trusted Publisher settings, allow direct publishing from `j-show/eslint` using its workflow filename from the table, including the `.yml` extension. [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/)

## License

[MIT](./LICENSE) © jShow

---

Questions or issues? Open an issue at <https://github.com/j-show/eslint/issues>.
