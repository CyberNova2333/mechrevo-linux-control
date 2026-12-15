# MECHREVO Linux Control 人员署名、AI 工具、代码与资产许可综合清单

**标准文件名：** `ASSETS_LICENSES.md`<br>
**项目名称：** `MECHREVO Linux Control`<br>
**开发、维护或联合推出主体：** `CyberNova`<br>
**上游仓库地址：** `https://github.com/CyberNova2333/mechrevo-linux-control`<br>
**所对应的仓库版本及发行物：** `main` 分支（基于提交 `e019198` 及本次 `Apache-2.0` / `GPL-2.0-only` 许可调整工作树）<br>
**记录覆盖范围及尚未核实部分：** 已核实本仓库全部受 Git 跟踪源码，包括用户态 Rust 守护/助手/CLI/Tauri 2 与 Vue 3 桌面控制中心（`watercooling-daemon/`、`session-daemon/`、`system-daemon/`、`iteglow-cli/`、`ui-tauri/`）、`iteglow/`（源自 Jean Elsner 的 MIT 键盘灯效控制实现及 CyberNova 扩展）、公开界面样例构建与验证脚本（`scripts/`、`licenses/public-demo/`）、1 个生产 Linux 内核模块 C 源码文件（`system/mechrevo-turbo-driver/mechrevo_turbo_lease.c`，`GPL-2.0-only`，独立 `.ko` 不与用户态链接，随附 `licenses/GPL-2.0.txt`），以及仓内图标与文档。未核实范围：宿主 Linux 发行版提供的 GTK4/Adwaita/BlueZ/Python/WebKitGTK 运行库与 Linux 内核头文件（不随本仓库分发）。

**清单最后更新日期：** `2026-12-15`

**项目主软件许可证：** [Apache License 2.0 (`Apache-2.0`)](./LICENSE)（署名与边界声明见 [NOTICE](./NOTICE)；历史已发布版本曾按当时的 `AGPL-3.0-only` 及其附加条款公开分发，本次调整不溯及撤销既有版本已授予的有效许可）

> **填写状态：本清单已依据本仓库实际文件、Git 提交历史与各上游/依赖原始许可文本核实填写。** 本清单如实记录已核实范围与未覆盖范围，不扩大或缩减任何上游有效许可证授予的权利，也不向第三方材料追加额外限制。

**法律效力与载体说明**

1. 本清单记录事实及授权依据，不由登记、标签、Git 字段或 `meta.json` 自行产生版权或转让权限。
2. 与实际采用材料有关、依法或依有效许可应保留的版权、许可、免责、`NOTICE` 和合理署名，仍须按该依据保留；原许可要求完整文本或特定位置、方式的，链接和摘要不能代替。
3. 仓库内既有的 `LICENSE`、`NOTICE`、`iteglow/LICENSE`、`licenses/` 及 `THIRD_PARTY_NOTICES.txt` 等文件继续按各自适用范围保留并在此索引；不因采用本清单而删减应保留原文。

**状态标签说明**

| 中文标签 | 英文等效标签 | 记录对象及效力边界 |
| --- | --- | --- |
| `[许可：已确认]` | `[License: Confirmed]` | 记录可核实的实际权利人或其有效授权代表就特定材料及版本按对应组件许可证（用户态及文档 `Apache-2.0`、内核模块 `GPL-2.0-only`）授权的事实。 |
| `[许可：待核实归属/范围]` | `[License: Pending verification]` | 经自动化记录检测到但尚待维护者核实具体材料范围与授权声明的贡献记录；不推定超出原提交有效授权范围之外的许可。 |
| `[许可：遵循原上游许可证]` | `[License: Original upstream license governs]` | 用于第三分区的原上游及第三方材料，说明列名不改变其原始许可适用边界。 |

## 一、本项目人类作者与贡献者 (Project Human Authors & Contributors)

依据当前可核实的 Git 历史、仓库权利记录与 `meta.json`，分别记录本项目维护者、原作者与上游历史贡献者的真实角色。`Author`、`Committer`、`Co-authored-by` 与版权持有人并不当然相同。

### 1.1 主体、角色与贡献记录

| 记录编号 | 姓名、笔名或组织名称及真实角色 | Git 或平台账户关联 | 实际贡献及材料范围 | 提交、PR 或其他事实依据 | 许可状态及授权记录编号 |
| --- | --- | --- | --- | --- | --- |
| `P-01` | CyberNova（项目维护者、原作者、版权持有人、许可人；Git 角色：Committer, Author） | `https://github.com/CyberNova2333` / `295488275+CyberNova2333@users.noreply.github.com` | 本仓库由 CyberNova 原创编写的 Rust 守护进程与 CLI（`watercooling-daemon/`、`session-daemon/`、`system-daemon/`、`iteglow-cli/`）、Tauri 2/Vue 3 桌面界面与公开样例（`ui-tauri/`、`scripts/`）、Python 控制台及 `iteglow/` 中新增与修改代码、系统服务脚本、应用图标及文档（`Apache-2.0`）；**明确除外**：由 CyberNova 针对 Linux 内核接口编写的生产内核驱动 C 源码文件 `system/mechrevo-turbo-driver/mechrevo_turbo_lease.c` 单独保持 **`GPL-2.0-only`**（见 `licenses/GPL-2.0.txt`），不适用 `Apache-2.0` | 本仓库 Git 完整提交历史及根目录 `meta.json` | `[许可：已确认]`（见 `AUTH-01`） |

### 1.2 授权事实与范围索引

| 授权记录编号及关联主体 | 实际声明主体与代表权限依据 | 材料、提交及版本范围 | 用户态与文档许可覆盖范围 | 内核模块许可覆盖范围 | 声明、有效许可或证明依据 |
| --- | --- | --- | --- | --- | --- |
| `AUTH-01`；`P-01` | CyberNova（本人，对其原创受版权保护材料享有完整版权与许可权限） | 本仓库由 CyberNova 原创编写的全部用户态软件源码、构建/打包脚本、公开样例、图标与文档，以及独立 Linux 内核模块源码（自本次 `Apache-2.0` / `GPL-2.0-only` 调整提交起；历史已发布提交保留当时既有有效许可） | 用户态组件、脚本、前端与文档均按 **`Apache-2.0`**（`LICENSE` 与 `NOTICE`）提供 | 生产 Linux 内核模块 `system/mechrevo-turbo-driver/mechrevo_turbo_lease.c` 保持 **`GPL-2.0-only`**（`MODULE_LICENSE("GPL")`，`licenses/GPL-2.0.txt`） | 仓库根目录 `LICENSE`、`NOTICE`、`meta.json`（`"license": "Apache-2.0"`）及仓库公开发布记录 |

### 1.3 应保留的项目材料声明

| 对应材料或主体编号 | 应保留的具体版权、许可或合理署名内容及依据 | 实际承载文件或界面 | 适用范围与允许的调整方式 |
| --- | --- | --- | --- |
| `P-01` | Apache License 2.0 完整原文、项目 `NOTICE` 声明及源文件 SPDX 头（依据 Apache-2.0 第 4 条） | `LICENSE`、`NOTICE`、`ASSETS_LICENSES.md` 及各第一方源文件 SPDX 头 | 适用于本项目全部用户态代码、构建脚本、公开界面样例与文档（`Apache-2.0`） |
| `P-01`（多许可内核模块边界） | 独立 Linux 内核模块标注 `SPDX-License-Identifier: GPL-2.0` 与 `MODULE_LICENSE("GPL")`，与用户态通过 `/dev/mechrevo-turbo` 字符设备、sysfs/WMI 边界交互，不发生链接 | `system/mechrevo-turbo-driver/mechrevo_turbo_lease.c` 及 `licenses/GPL-2.0.txt` | 独立编译为 Linux `.ko` 内核模块，严格遵循 `GPL-2.0-only` |

## 二、AI Agent 与自动化辅助工具 (AI Agents & Automated Assistants)

本分区记录工程中实际使用的 AI 辅助工具和相关技术账户。AI 工具、模型或机器人账户不作为独立的版权许可授权主体。

| 工具记录编号及工具类别或名称 | 技术账户、机器人或环境标识 | 经核实的使用、控制或提交上下文 | 辅助范围及相关提交或材料 | 实际主体或组件记录关联 | 核实情况与必要说明 |
| --- | --- | --- | --- | --- | --- |
| `T-01`；gemini-code-assist（AI 编程辅助工具） | `200291788+gemini-code-assist@users.noreply.github.com`（https://github.com/apps/gemini-code-assist） | 在人类维护者（`P-01` CyberNova）指令、审阅与提交操作下参与工程辅助（Git 字段角色：Co-authored-by） | 代码草拟、重构、文档整理、测试编写与代码审查辅助（以 Git 历史 `Co-authored-by` / 工具记录为准） | `P-01`（工具本身非版权许可授权主体） | 已核实 Git 历史中存在该工具签名记录；工具及技术账户本身非独立授权主体，权属与许可按实际人类权利人及有效许可判断 |
| `T-02`；Codex（AI 编程辅助工具） | `199175422+chatgpt-codex-connector[bot]@users.noreply.github.com`（https://github.com/apps/chatgpt-codex-connector） | 在人类维护者指令、审阅与提交操作下参与工程辅助（Git 字段角色：Co-authored-by） | 见本仓库 Git 提交历史 `Co-authored-by` / 工具记录 | 待关联实际人类主体（工具本身非版权许可授权主体） | 由工作流自 Git 历史自动登记；工具本身不作为独立版权或授权主体 |
| `T-03`；ChatGPT（AI 编程辅助工具） | `noreply@openai.com` | 在人类维护者指令、审阅与提交操作下参与工程辅助（Git 字段角色：Co-authored-by） | 见本仓库 Git 提交历史 `Co-authored-by` / 工具记录 | 待关联实际人类主体（工具本身非版权许可授权主体） | 由工作流自 Git 历史自动登记；工具本身不作为独立版权或授权主体 |
| `T-04`；DeepSeek（AI 编程辅助工具） | `noreply@deepseek.com` | 在人类维护者指令、审阅与提交操作下参与工程辅助（Git 字段角色：Co-authored-by） | 见本仓库 Git 提交历史 `Co-authored-by` / 工具记录 | 待关联实际人类主体（工具本身非版权许可授权主体） | 由工作流自 Git 历史自动登记；工具本身不作为独立版权或授权主体 |

## 三、上游基线、依赖与第三方代码组件（含原始作者与贡献者） (Upstream Baselines, Dependencies & Third-Party Code Components)

本分区登记本仓库实际引入、分叉、快照化、内嵌或作为关键依赖使用的上游与第三方代码组件。组件未出现在 Git 提交历史中，不减少其权利人已有权利或应保留声明。

### 3.1 代码组件与原始作者主清单

| 组件编号及名称 | 类型与实际引入方式 | 仓库位置、发行物位置或调用关系 | 上游来源及所采用版本、提交或归档标识 | 原始作者、版权持有人及相关贡献署名出处 | 实际核实范围与备注 |
| --- | --- | --- | --- | --- | --- |
| `C-01`；iteglow（键盘灯效控制基础实现） | 直接引入并扩展的第三方源码组件（无上游 Git 历史） | `iteglow/`（核心基础文件 `src/iteglow/{__init__,__main__,cli,devices,effects}.py` 等） | https://github.com/JeanElsner/iteglow | Jean Elsner（`Copyright (c) 2026 Jean Elsner`，见 `iteglow/LICENSE`） | 已核实 `iteglow/LICENSE` 原文保留完整；CyberNova 扩展与修改部分在对应文件头明示分层归属 |

### 公开界面样例的依赖与使用范围

公开界面样例直接复用 `ui-tauri/` 真实界面，第一方新增适配器、样例数据、构建/验证脚本与文档按本项目 `Apache-2.0` 许可提供；ChatGPT（现有 `T-03`）在维护者授权下辅助实现与审查，不视为独立权利主体。不分发 Tauri 原生桥、原生守护、内核或真实设备数据。

构建从实际浏览器模块图产生 `runtime-dependencies.json`，将精确依赖版本的完整 LICENSE/COPYING/NOTICE 保留为 `THIRD_PARTY_NOTICES.txt`。冻结依赖包括 Vue 3.5.46 及其 runtime/reactivity/shared、Naive UI 2.45.3、Lucide Vue 0.511.0、css-render 及两个插件 0.15.14、ResizeObserver 3.4.0、async-validator 4.2.5、date-fns 4.4.0、date-fns-tz 3.2.0、evtd 0.2.4、lodash-es 4.18.1、seemly 0.3.10、treemate 0.3.11、vdirs 0.1.8、vooks 0.2.12、vueuc 0.4.66 和 @emotion/hash 0.8.0。Lucide 原文保留 ISC 及 Feather/MIT 来源版权声明；ResizeObserver 保留 Apache-2.0；其余按各包实际 MIT 声明及完整原文。上述第三方材料均遵循其原上游许可证。

已核实 css-render 0.15.14、@css-render/plugin-bem 0.15.14 和 @css-render/vue3-ssr 0.15.14 npm 包遗漏许可文件，补入上游同版本 tag commit `4fd3b95ecedb17bffafabc00e93ce6eab843e716` 的完整根 MIT 原文；具体 package.json 来源和原文位置见 [补充索引](licenses/public-demo/sources.json)。vdirs 0.1.8 包只声明 MIT/author 07akioni、未附 LICENSE 或 copyright；[原包 metadata](licenses/public-demo/vdirs-0.1.8-package.json) 按 SHA-256 精确绑定，[说明与标准 MIT 补充参考文本](licenses/public-demo/vdirs-0.1.8-NOTICE.txt) 如实记录缺失状态，不编造版权年份/主体或 0.1.8 源码 tag。该例外只适用于完全相同的包 metadata；其他缺失继续拒绝构建。

Playwright Core `1.66.0-alpha-2026-11-18`（Microsoft Corporation，Apache-2.0，原 LICENSE/NOTICE 保留在测试安装包）仅用于维护者/CI 临时真实浏览器验收，不进入生产锁文件和公开站点。Vite、TypeScript、pnpm 等构建工具不随浏览器产物分发。

### 3.2 原始许可、本地修改与组合边界

| 组件编号 | 原始部分的有效许可证及完整文本位置 | 本地新增或修改部分及其有效授权 | 构建、链接或交互方式与适用边界 | 许可边界说明 |
| --- | --- | --- | --- | --- |
| `C-01` | MIT（`iteglow/LICENSE`） | CyberNova 在 `iteglow/` 中新增与修改部分（见文件头声明）按 `Apache-2.0` 提供；原始 MIT 部分保持原授权 | MIT 与 `Apache-2.0` 兼容组合；保留上游 MIT 版权与许可全文 | `[许可：遵循原上游许可证]` |

### 3.3 需保留的许可、NOTICE 与版权声明索引

| 组件编号 | 声明类别及原始出处 | 实际随附或提供位置 | 原许可要求保留的内容和适用范围 | 载体安排说明 |
| --- | --- | --- | --- | --- |
| `C-01` | MIT 版权与许可全文 | `iteglow/LICENSE` 及对应修改文件头部上游声明 | 再分发源码或打包产物时完整保留 Jean Elsner 的 MIT 版权与许可声明 | 同目录完整保留 `iteglow/LICENSE` 并索引至 `NOTICE` |

## 四、独立美术、字体与项目标识资产 (Independent Artwork, Fonts & Project Identifier Assets)

本分区登记可独立识别的美术图形、Logo、图标、字体及其他静态资产的许可与使用边界。

### 4.1 资产、来源与许可清单

| 资产编号、名称及类别 | 实际文件、来源与所采用版本 | 作者、版权持有人及可核实依据 | 实际有效许可证或具体授权及完整文本位置 | 是否为项目标识、随包方式及替换情况 | 适用范围、修改与尚待核实事项 |
| --- | --- | --- | --- | --- | --- |
| `A-01`；MECHREVO Linux Control 应用图标 | `iteglow/data/mechrevo-control.svg`；本项目原创矢量图标 | CyberNova | Apache-2.0（`LICENSE` 与 `NOTICE`） | 是（桌面控制台默认图标）；随应用桌面入口安装；可替换 | 随桌面控制台打包、安装与显示 |

### 4.2 字体与其他资产的专门条件记录

以下版权声明与保留字体名称（RFN）均**逐字核对自本仓库实际随附的许可原文文件**，不从品牌名或文件名推定。

| 资产编号 | 实际保留的版权、许可及署名资料 | 保留字体名称或其他专门条件 | 本地修改及其许可要求 | 实际提供或展示方式 |
| --- | --- | --- | --- | --- |
| 无 | 本仓库当前不含 SIL OFL 1.1 字体或 CC BY-SA 独立静态资产 | 无 | 无 | 后续新增字体或专门许可资产时按实际许可原文补录 |

### 4.3 项目标识与既有许可边界

本项目名称 `MECHREVO Linux Control` 中提及 `MECHREVO / 机械革命` 仅用于真实说明本开源控制工具所适配的硬件机型，本项目与机械革命（MECHREVO）官方无任何隶属、授权或背书关系；默认图标 `iteglow/data/mechrevo-control.svg` 独立可替换。
