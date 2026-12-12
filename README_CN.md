<p align="center">
  <a href="https://jshow.org" target="_blank">
    <img width="100" src="https://jshow.org/images/jshow.png" alt="jShow logo" />
  </a>
</p>

<h1 align="center">jshow-eslint</h1>

<p align="center">
  <a href="./README.md">English</a> | 简体中文
</p>

按项目使用的 lint 工具选择包。

| 包 | 用途 |
| --- | --- |
| [eslint-config-jshow](packages/config/README_CN.md) | ESLint 10 Flat Config，提供 TypeScript、浏览器、Node.js、React 和 Vue 预设，以及可选的 Prettier 集成。 |
| [oxlint-config-jshow](packages/ox-config/README.md) | Oxlint 原生规则与环境预设，通过 `jsPlugins` 加载 jShow 规则。 |
| [eslint-plugin-jshow](packages/rule/README_CN.md) | 在自己的 ESLint 配置中注册插件，按需启用规则。 |

## 可用规则

两个预设包都已注册插件。

- <a id="jshowexplicit-member-accessibility"></a>[explicit-member-accessibility](packages/rule/README_CN.md#explicit-member-accessibility) — 检查类成员访问修饰符。
- <a id="jshowforbid-import"></a>[forbid-import](packages/rule/README_CN.md#forbid-import) — 检查导入后缀、别名与包边界，由项目显式启用。
- <a id="jshowsort-import"></a>[sort-import](packages/rule/README_CN.md#sort-import) — 按组和路径排列导入。
- <a id="jshowsort-export"></a>[sort-export](packages/rule/README_CN.md#sort-export) — 排列连续的再导出语句。
- <a id="jshowunused-import"></a>[unused-import](packages/rule/README_CN.md#unused-import) — 检查未使用的导入。
- <a id="jshowunused-variable"></a>[unused-variable](packages/rule/README_CN.md#unused-variable) — 检查未使用的变量和解构绑定。

## 本地开发

根工作区只包含 `packages/*`，本地 Node.js 与 pnpm 版本要求见 [package.json](package.json)。在仓库根目录构建两个 ESLint 包并运行规则单测。

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm --filter eslint-plugin-jshow test --run
```

Oxlint 预设直接发布 ESM 文件。修改预设后，用上一步构建的插件运行 `pnpm --filter oxlint-config-jshow test`。检查插件的 ESM、CommonJS 入口和类型声明见[按改动验证](AGENTS.md#按改动验证)。

## 示例项目

示例独立于根工作区，各自维护锁文件。

| 示例 | 实际加载的包 |
| --- | --- |
| [React](examples/react) / [Vue](examples/vue) | 从 npm 安装 ESLint 预设，用 `@eslint/compat` 将锁定版本的规则适配到 ESLint 10。 |
| [Oxlint](examples/oxlint) | 使用本地 `oxlint-config-jshow/react` 和构建好的 `eslint-plugin-jshow`，显式开启 `jshow/forbid-import`。首次使用或修改插件后，先在根目录安装依赖并运行 `pnpm build:rule`。 |

```sh
cd examples/react  # 或 examples/vue、examples/oxlint
pnpm install --frozen-lockfile
pnpm lint
```

## 发布到 npm

在 GitHub Actions 中选择对应工作流，在 `master` 上手动触发一次补丁版本发布。

| 工作流 | npm 包 | 版本提交信息 |
| --- | --- | --- |
| `release-eslint` | `eslint-plugin-jshow` | `chore: release plugin <version>` |
| `release-config` | `eslint-config-jshow` | `chore: release config <version>` |
| `release-oxconfig` | `oxlint-config-jshow` | `chore: release oxconfig <version>` |

两个预设均锁定 `master` 中记录的插件版本。插件有改动时先发布插件。Oxlint 工作流会在独立项目中安装 tarball，显式开启 `jshow/forbid-import` 并运行 Oxlint，通过后才推送版本提交。如果 npm 上传失败，选择 **Re-run failed jobs** 可用相同版本的归档重试。

已有的 `GIT_TOKEN` 需要具备向 `master` 推送版本提交的权限。在各 npm 包的 Trusted Publisher 设置中，允许 `j-show/eslint` 对应工作流直接发布，文件名使用上表工作流名称加 `.yml`。[npm 可信发布文档](https://docs.npmjs.com/trusted-publishers/)

## 许可证

[MIT](./LICENSE) © jShow

---

如需提问或反馈，请前往 <https://github.com/j-show/eslint/issues>。
