# 仓库协作约定

- 先核对问题前提与缺失信息。说明保持简洁，流程或结构优先用文本图。
- 仅在用户明确指定时创建分支。修改代码或脚本时，同步更新 README 与 AGENTS，删除过时说明。
- 修改发布流程时，按 [发布到 npm](README_CN.md#发布到-npm) 核对包名、手动入口与提交信息。版本提交只包含目标包的 `package.json`，发布时转换的依赖和元数据只进入 tarball。
- 根工作区只包含 `packages/*`，库改动用 `pnpm build` 和 `pnpm test` 验证。两个独立示例从 npm 安装已发布的预设，各自在示例目录运行 `pnpm install --frozen-lockfile` 和 `pnpm lint`。
- 独立函数和回调统一使用箭头函数，需要具名引用时赋给 `const`。TypeScript 中使用 ESM 导入和再导出。包内脚本使用相对路径，省略扩展名和目录入口的 `index`，资源文件保留后缀。
- `jshow/forbid-import` 由使用项目显式开启，只检查导入中写出的扩展名。用独立包测试 tsconfig 显式映射、依赖包和跨包路径。`ignoreFiles` 按导入方文件匹配，默认 `[]`。调整规则选项时同步维护属性 JSDoc 和规则包 README。
- `packages/config/tsconfig.base.json` 是发布给用户的 NodeNext 预设。工作区专用的 Vite 编译选项放在根 `tsconfig.json`，示例各自维护配置。
- 两个包各自配置 Vite。发布的 ESM 入口和内部模块统一使用 `.mjs`，CommonJS 使用 `.cjs`。规则包按源码模块输出，两种入口共用 `unplugin-dts` 逐文件生成的 `.d.ts`。构建后运行 `pnpm --filter eslint-plugin-jshow test:dist`，验证每个入口能独立加载各规则，并用 TypeScript 7 检查两种导入。预设包的声明维护在 `packages/config/public/`。
- Actions 使用 Node.js 24 和 pnpm 12。根 `engines.pnpm` 声明本地支持范围，依赖覆盖规则维护在 `pnpm-workspace.yaml`。
