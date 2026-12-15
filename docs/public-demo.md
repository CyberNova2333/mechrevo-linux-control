# 公开界面样例

公开入口为 `https://mechrevo-linux-control.cbnv.me/`。站点复用 `ui-tauri/src/App.vue` 与原有六个页面，浏览器展示原创固定设备、遥测、灯光、情景和服务样例。所有动作只改变当前页面内存；刷新重置，不访问真实硬件、蓝牙、系统服务、文件、剪贴板或用户持久化偏好。页面持续显示样例标识与动作反馈。原生安装与真实设备使用方式仍见 [README](../README.md)。

## 两种入口

普通 `cd ui-tauri && pnpm build` 继续使用原 `index.html`、`src/main.ts`、Tauri `invoke` API。主题和日志复制仅抽出小型 `src/api/browser-capabilities.ts`，保留原先存储/剪贴板调用、成功文字与异常传播，由原调用位置处理失败。

只有 `vite build --mode public-demo` 使用 `demo.html` 与 `src/demo/main.ts`。构建插件根据 importer 解析出的精确路径，将两个原生能力模块替换为样例实现，不能用同名的其他模块误匹配。构建模块图拒绝 Tauri、`src-tauri` 和原生能力入口；完整产物验证同时拒绝原生桥、持久化存储、剪贴板与程序化网络入口。CSP 禁止连接、Worker、frame 和内联脚本；样式保留 Naive UI 所需内联规则。

样例 API 覆盖与原 API 相同的调用表面，通过 TypeScript 校验。性能模式、灯效与矩阵、策略、预设、服务状态和水冷连接使用复制后的内存状态，未知操作或真实设备地址被拒绝。服务名称、PID、设备名与日志明确为样例。温度和负载是固定示意，不模拟实时传感器。进程联动规则只可编辑保存，不监控或运行进程。原生页面中“硬件”“保存”“扫描”等词在本入口均处于持续可见的样例语境。

## 构建和来源

在已安装冻结依赖的检出中执行：

```sh
pnpm --dir ui-tauri install --frozen-lockfile
pnpm --dir ui-tauri build
node --test tests/public-demo.test.mjs
node scripts/build-public-demo.mjs --output /absolute/outside/repository/demo --source-sha FULL_HEAD_SHA
```

输出目录必须在仓库外且不存在。发布构建拒绝未提交源码。只有本地审阅可显式加 `--allow-dirty`，回执记录 `sourceDirty: true`，该产物不得发布。

`source-receipt.json` 记录源码 commit、输入文件摘要、由输入列表计算的 revision、样例状态与关闭的能力。`publication-files.json` 记录除它自身外的全部公开文件大小/摘要；工作流另保存 manifest 原字节 SHA-256。所有发布文件须匹配固定文件或 Vite JS/CSS 文件规则，不打包研究目录、系统组件、原始设备数据、node_modules 或本机证据。

```sh
node scripts/verify-public-demo.mjs --directory /absolute/demo --source-sha FULL_HEAD_SHA --source-root /absolute/checkout
node scripts/verify-public-demo.mjs --url https://mechrevo-linux-control.cbnv.me/ --source-sha FULL_HEAD_SHA --manifest-sha TRUSTED_MANIFEST_SHA256
```

验证固定 URL 时禁止重定向，每个响应（含响应体）有 15 秒预算和 4 MiB 上限。比较 commit、revision、manifest 摘要及每个声明文件；不以 cache-bust 代替固定入口。

## 浏览器门禁

`scripts/check-public-demo-browser.mjs` 使用已安装的 Playwright Core，可通过 `PLAYWRIGHT_MODULE` 指定模块、`BROWSER_EXECUTABLE` 指定浏览器。真实鼠标/触控操作覆盖六页、性能模式、灯光表单/矩阵、情景保存、样例服务/日志、水冷样例、主题、重置和横屏；记录 JS 错误、资源失败、越界请求和被禁止的能力访问。禁用 JavaScript 时保留用途与许可链接。该门禁不代表物理电脑、传感器、EC、USB、蓝牙或系统服务验收。

## 发布

`.github/workflows/public-demo.yml` 仅手动 main 运行，`source_sha` 必须为本次 workflow、检出 HEAD 和远端 main 的同一完整 SHA；`publish` 默认 false。正式发布要求该 SHA 的原 `checks.yml` push 全流程成功，仍保留 Rust、Clippy、历史 Python 与多格式打包门禁。公开流程重新构建原生前端、执行契约/浏览器/产物门禁，部署前再次比较远端 main。独立部署 job 才有 Pages 写入/OIDC 权限；发布后核对固定线上全部文件。

`public-demo/CNAME` 为已核对 DNS 的自定义域名。Pages 配置、证书与固定 HTTPS 内容均须实测后才记为已上线；主页 `demoUrl` 只在这些条件满足后登记。此项目不在中央文档快照批准清单，样例不会修改该清单。

## 本项目许可边界

三份项目许可与署名文件（`LICENSE`、`NOTICE`、`ASSETS_LICENSES.md`）原样随产物提供。构建从实际浏览器模块图确定依赖及其精确版本，将上游随包 LICENSE/COPYING/NOTICE 原文汇总到 `THIRD_PARTY_NOTICES.txt`，对应列表为 `runtime-dependencies.json`。第三方代码按其原有效许可提供，不受本项目 Apache-2.0 声明改变其原有许可。Lucide 包保留完整 ISC/其所含原始声明；ResizeObserver 的 Apache-2.0 原文保留；其余以实际清单为准。没有打包字体文件。

现有 css-render、plugin-bem、vue3-ssr 的 0.15.14 npm 包缺少许可证文件，补充同一上游精确 tag commit `4fd3b95ecedb17bffafabc00e93ce6eab843e716` 的根 MIT 原文。vdirs 0.1.8 npm 包与已审上游快照没有 LICENSE 或版权声明；保留原 package.json（SHA-256 `b85d094321ef6404248ae11689005484fcffb646bb3b3afe1348337f98f13761`）中 MIT/author 声明，并把标准 MIT 正文明确标为补充参考文本。不会声称其为包自带 LICENSE、编造 copyright 年份/主体或某 tag 对应 0.1.8 源码。仅该精确包元数据允许这一例外；其他缺失/变化继续构建失败。具体来源见 [许可补充索引](../licenses/public-demo/sources.json)。

Playwright Core 1.66.0-alpha-2026-11-18 仅在临时测试环境中使用，不加入生产依赖、不打入站点。首次失败与后续修复的日志保留在维护者的私有证据目录；公开站点只包含完成验证的固定产物。
