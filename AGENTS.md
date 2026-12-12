# 仓库协作约定

- 先核对问题前提与缺失信息。说明保持简洁，流程或结构优先用文本图。
- 仅在用户明确指定时创建分支。修改代码或脚本时，同步更新 README 与 AGENTS，删除过时说明。

## 源码与工具链

- 独立函数和回调使用箭头函数，需要具名引用时赋给 `const`。TypeScript 源码使用 ESM 导入和再导出。包内脚本用相对路径，省略扩展名和目录入口的 `index`，Vue 组件、样式和 JSON 保留后缀。
- 根工作区只包含 `packages/*`。修改共享版本或依赖覆盖时编辑 [pnpm-workspace.yaml](pnpm-workspace.yaml)。本地工具版本遵循根 [package.json](package.json) 的 `engines`，Actions 统一用 Node.js 24 和 pnpm 12。
- 调整 TypeScript 时，在根目录和受影响的项目运行 `pnpm exec tsc --version` 确认版本为 7.x，并保留 ESLint 10 解析器和 Vue 工具使用的 TypeScript 6.x API。工作区的 Vite 编译选项放在根 [tsconfig.json](tsconfig.json)，对外发布的 [TypeScript 预设](packages/config/tsconfig.base.json) 使用 NodeNext，示例各自维护配置。

## 按改动验证

库有改动时，先按[本地开发](README_CN.md#本地开发)在根目录安装依赖、构建并运行规则单测。再按改动范围追加以下检查。

- 修改 [forbid-import](packages/rule/README_CN.md#forbid-import) 时，保持由项目显式启用。扩展名只检查导入中写出的后缀，`ignoreFiles` 按导入方文件匹配，默认 `[]`。用独立包覆盖 tsconfig 别名、依赖包和跨包路径，修改选项时同步更新属性 JSDoc 和规则包 README。
- 调整 **ESLint 构建入口**时，两个包分别维护 Vite 配置，ESM 和 CommonJS 各自输出可独立加载的 `.mjs` 和 `.cjs`。规则包按模块输出，两种格式共用 `unplugin-dts` 生成的 `.d.ts`。预设包的声明维护在 [packages/config/public/](packages/config/public/)。
- 验证**规则包产物**时，构建后从根目录运行以下命令，分别检查两种格式的运行时入口，以及 NodeNext 下的导入类型、规则名和选项。

  ```sh
  node --test packages/rule/test/dist.test.mjs
  pnpm exec tsc --ignoreConfig --module NodeNext --strict --skipLibCheck --noEmit packages/rule/test/types/plugin.mts
  ```

- 修改 `packages/config` 的 ESLint 预设时，在同一次改动中同步 `packages/ox-config` 的对应预设，覆盖规则的新增、修改和删除。按仓库锁定的 Oxlint 版本核对支持情况，排除不支持的规则或选项。若默认配置、已启用的类别（如 `correctness`）或父预设已提供相同的严重级别、选项和文件范围，省略或删除重复声明，只保留必要的覆盖。
- 调整 [Oxlint 预设](packages/ox-config/README.md) 时，保留直接发布的 ESM 入口，通过 `jsPlugins` 从预设包解析插件。构建规则包后，从根目录运行 `pnpm --filter oxlint-config-jshow test` 验证规则范围和诊断。
- 验证实际项目用法时，按[独立示例](README_CN.md#示例项目)选择 npm 预设或本地插件产物，在受影响的示例目录运行 lint。
- 修改发布工作流时，按[发布到 npm](README_CN.md#发布到-npm)核对手动入口、目标包和提交信息。三个工作流共用 [prepare-release](.github/actions/prepare-release/action.yml) 和同一并发组。版本提交只包含目标包的 `package.json`，依赖与元数据的发布转换只进入 tarball。Oxlint 预设的 tarball 使用 npm 上的插件验证。
