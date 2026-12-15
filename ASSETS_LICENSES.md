# MECHREVO Linux Control 人员署名、AI 工具、代码与资产许可清单

**标准文件名：** `ASSETS_LICENSES.md`<br>
**项目名称：** `MECHREVO Linux Control`<br>
**开发与维护主体：** `CyberNova`<br>
**上游仓库地址：** `https://github.com/CyberNova2333/mechrevo-linux-control`<br>
**记录覆盖范围：** 已核实本仓库全部受 Git 跟踪源码，包括用户态 Rust 守护/助手/CLI/Tauri 2 与 Vue 3 桌面控制中心（`watercooling-daemon/`、`session-daemon/`、`system-daemon/`、`iteglow-cli/`、`ui-tauri/`）、`iteglow/`（源自 Jean Elsner 的 MIT 键盘灯效控制实现及 CyberNova 扩展）、公开界面样例构建与验证脚本（`scripts/`、`licenses/public-demo/`）、1 个生产 Linux 内核模块 C 源码文件（`system/mechrevo-turbo-driver/mechrevo_turbo_lease.c`，`GPL-2.0-only`，独立 `.ko` 不与用户态链接，随附 `licenses/GPL-2.0.txt`），以及仓内图标与文档。宿主 Linux 发行版提供的 GTK4/Adwaita/BlueZ/Python/WebKitGTK 运行库与 Linux 内核头文件不随本仓库分发。<br>
**项目主软件许可证：** [Apache License 2.0 (`Apache-2.0`)](./LICENSE)（署名与边界声明见 [NOTICE](./NOTICE)；历史已发布版本曾按当时的 `AGPL-3.0-only` 及其附加条款公开分发，本次调整不溯及撤销既有版本已授予的有效许可）

1. 本清单如实记录项目贡献者、辅助工具、上游依赖及静态资产的来源与有效许可，不扩大或缩减任何上游有效许可证授予的权利，也不向第三方材料追加限制。
2. 仓库内既有的 `LICENSE`、`NOTICE`、`iteglow/LICENSE`、`licenses/` 及 `THIRD_PARTY_NOTICES.txt` 等文件继续按各自适用范围保留并在此索引。

## 一、项目维护者与主要作者 (Project Maintainers & Authors)

| 记录编号 | 姓名或组织名称及角色 | Git 或平台账户关联 | 贡献与适用许可证范围 | 事实依据 |
| --- | --- | --- | --- | --- |
| `P-01` | CyberNova（项目维护者、原作者、版权持有人；Git 角色：Committer, Author） | `https://github.com/CyberNova2333` / `295488275+CyberNova2333@users.noreply.github.com` | 本仓库用户态 Rust 守护进程与 CLI（`watercooling-daemon/`、`session-daemon/`、`system-daemon/`、`iteglow-cli/`）、Tauri 2/Vue 3 桌面界面与公开样例（`ui-tauri/`、`scripts/`）、Python 控制台及 `iteglow/` 新增与修改代码、系统服务脚本、应用图标及文档采用 **`Apache-2.0`**（`LICENSE` 与 `NOTICE`）；Linux 内核驱动 C 源码文件 `system/mechrevo-turbo-driver/mechrevo_turbo_lease.c` 单独保持 **`GPL-2.0-only`**（`MODULE_LICENSE("GPL")`、`licenses/GPL-2.0.txt`），通过字符设备 `/dev/mechrevo-turbo` 与 sysfs/WMI 边界交互，不与用户态程序链接 | 本仓库 Git 提交历史及 `meta.json` |

## 二、AI 编程辅助工具 (AI Assistants)

本分区记录工程中实际使用的 AI 辅助工具；AI 工具与技术账户不作为独立的版权或开源许可主体。

| 工具记录编号及名称 | 技术账户或环境标识 | 使用上下文与协助范围 | 关联维护者 |
| --- | --- | --- | --- |
| `T-01`；gemini-code-assist | `200291788+gemini-code-assist@users.noreply.github.com`（https://github.com/apps/gemini-code-assist） | 在人类维护者指令、审阅与提交操作下参与代码草拟、重构、文档整理、测试与审查辅助（Git `Co-authored-by`） | `P-01` CyberNova |
| `T-02`；Codex | `199175422+chatgpt-codex-connector[bot]@users.noreply.github.com`（https://github.com/apps/chatgpt-codex-connector） | 在人类维护者指令与审阅下参与工程辅助（Git `Co-authored-by`） | `P-01` CyberNova |
| `T-03`；ChatGPT | `noreply@openai.com` | 在人类维护者指令与审阅下参与公开界面样例、工程实现与审查辅助（Git `Co-authored-by`） | `P-01` CyberNova |
| `T-04`；DeepSeek | `noreply@deepseek.com` | 在人类维护者指令与审阅下参与工程辅助（Git `Co-authored-by`） | `P-01` CyberNova |

## 三、上游基线、依赖与第三方代码组件 (Upstream Baselines, Dependencies & Third-Party Components)

### 3.1 代码组件清单

| 组件编号及名称 | 引入方式 | 仓库或产物位置 | 上游来源 | 原始版权与署名出处 | 备注 |
| --- | --- | --- | --- | --- | --- |
| `C-01`；iteglow（键盘灯效控制基础实现） | 直接引入并扩展的第三方源码组件（无上游 Git 历史） | `iteglow/`（核心基础文件 `src/iteglow/{__init__,__main__,cli,devices,effects}.py` 等） | https://github.com/JeanElsner/iteglow | Jean Elsner（`Copyright (c) 2026 Jean Elsner`，见 `iteglow/LICENSE`） | 完整保留 `iteglow/LICENSE` 原文；CyberNova 新增与修改部分在对应文件头明示适用 `Apache-2.0` |

### 3.2 公开界面样例的依赖与使用边界

公开界面样例直接复用 `ui-tauri/` 真实界面，第一方新增适配器、样例数据、构建/验证脚本与文档按本项目 `Apache-2.0` 许可提供；不分发 Tauri 原生桥、原生守护、内核或真实设备数据。

构建从实际浏览器模块图产生 `runtime-dependencies.json`，将精确依赖版本的完整 LICENSE/COPYING/NOTICE 原文保留为 `THIRD_PARTY_NOTICES.txt`。冻结依赖包括 Vue 3.5.46 及其 runtime/reactivity/shared、Naive UI 2.45.3、Lucide Vue 0.511.0、css-render 及两个插件 0.15.14、ResizeObserver 3.4.0、async-validator 4.2.5、date-fns 4.4.0、date-fns-tz 3.2.0、evtd 0.2.4、lodash-es 4.18.1、seemly 0.3.10、treemate 0.3.11、vdirs 0.1.8、vooks 0.2.12、vueuc 0.4.66 和 @emotion/hash 0.8.0。Lucide 原文保留 ISC 及 Feather/MIT 来源版权声明；ResizeObserver 保留 Apache-2.0；其余按各包实际 MIT 声明及完整原文。所有第三方材料继续遵循各自原上游许可证。

已核实 css-render 0.15.14、@css-render/plugin-bem 0.15.14 和 @css-render/vue3-ssr 0.15.14 npm 包遗漏许可文件，补入上游同版本 tag commit `4fd3b95ecedb17bffafabc00e93ce6eab843e716` 的完整根 MIT 原文；具体 package.json 来源和原文位置见 [补充索引](licenses/public-demo/sources.json)。vdirs 0.1.8 包只声明 MIT/author 07akioni、未附 LICENSE 或 copyright；[原包 metadata](licenses/public-demo/vdirs-0.1.8-package.json) 按 SHA-256 精确绑定，[说明与标准 MIT 补充参考文本](licenses/public-demo/vdirs-0.1.8-NOTICE.txt) 如实记录缺失状态，不编造版权年份/主体或 0.1.8 源码 tag。该例外只适用于完全相同的包 metadata；其他缺失继续拒绝构建。

Playwright Core `1.66.0-alpha-2026-11-18`（Microsoft Corporation，Apache-2.0，原 LICENSE/NOTICE 保留在测试安装包）仅用于维护者/CI 临时真实浏览器验收，不进入生产锁文件和公开站点。Vite、TypeScript、pnpm 等构建工具不随浏览器产物分发。

### 3.3 原始许可、本地修改与声明索引

| 组件编号 | 原始许可证与原文位置 | 本地修改部分适用许可 | 组合与声明保留方式 |
| --- | --- | --- | --- |
| `C-01` | MIT（`iteglow/LICENSE`） | CyberNova 在 `iteglow/` 中新增与修改部分（见文件头声明）按 `Apache-2.0` 提供；原始 MIT 部分保持原授权 | MIT 与 `Apache-2.0` 兼容组合；完整保留 `iteglow/LICENSE` 及文件头上游声明并在 `NOTICE` 索引 |

## 四、独立美术、字体与项目标识资产 (Independent Artwork, Fonts & Project Identifier Assets)

| 资产编号与名称 | 文件路径与来源 | 作者 / 版权持有人 | 适用许可证与文本位置 | 说明与可替换性 |
| --- | --- | --- | --- | --- |
| `A-01`；MECHREVO Linux Control 应用图标 | `iteglow/data/mechrevo-control.svg`（原创矢量图标） | CyberNova | `Apache-2.0`（`LICENSE` 与 `NOTICE`） | 桌面控制台默认图标，随桌面入口打包与显示，可自由替换 |

- 本项目名称 `MECHREVO Linux Control` 中提及 `MECHREVO / 机械革命` 仅用于真实说明本开源控制工具所适配的硬件机型，与机械革命（MECHREVO）官方无任何隶属、授权或背书关系。
- 本仓库当前不含 SIL OFL 1.1 字体或 CC BY-SA 独立静态资产。
