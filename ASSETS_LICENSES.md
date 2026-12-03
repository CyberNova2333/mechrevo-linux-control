# MECHREVO Linux Control 人员署名、AI 工具、代码与资产许可综合清单

**标准文件名：** `ASSETS_LICENSES.md`  
**配套模板版本：** v1.6.7-r4  
**项目名称：** `MECHREVO Linux Control`  
**开发、维护或联合推出主体：** `CyberNova`  
**上游仓库地址：** `https://github.com/CyberNova2333/mechrevo-linux-control`  
**所对应的仓库版本及发行物：** `main` 分支（基于提交 `a833255` 及本次 v1.6.7-r4 合规更新工作树）  
**记录覆盖范围及尚未核实部分：** 已核实本仓库全部受 Git 跟踪源码，包括 `iteglow/`（源自 Jean Elsner 的 MIT 键盘灯效控制实现及 CyberNova 扩展）、3 个独立 Linux 内核模块 C 源码文件（`GPL-2.0-only`，独立 `.ko` 不与用户态链接，已补齐 `licenses/GPL-2.0.txt`）、`research/firmware-link-20261115/nvidia-source/` 中 2 个 NVIDIA MIT 参考源码文件，以及仓内图标与审计截图。未核实范围：宿主 Linux 发行版提供的 GTK4/Adwaita/BlueZ/Python 运行库与 Linux 内核头文件（不随本仓库分发）。  
**清单最后更新日期：** `2026-12-03`
**配套附加条款：** [中文完整文本](./LICENSE-ADDITIONAL_TERMS-zh-CN.md)；[英文参考译文](./LICENSE-ADDITIONAL_TERMS-en.md)；[工程实施指南](./IMPLEMENTATION-GUIDE.zh-en.md)

> **填写状态：本清单已依据本仓库实际文件、Git 提交历史与各上游/字体原始许可文本核实填写。** 四个分区的排列与配套附加条款 v1.6.7-r4 第 3.2、7.1 款一致；本清单如实记录已核实范围与未覆盖范围，不扩大或缩减任何上游有效许可证授予的权利，也不以列名方式向第三方材料追加限制。

**法律效力与载体说明**

1. 本清单记录事实及授权依据，不由登记、标签、Git 字段或 `meta.json` 自行产生版权、转让、代表权限或同意；真实声明的效力与覆盖范围依附加条款第 1.2、1.7—1.9 款判断。
2. 下游可依第 3.7 款改用其他合规载体，无须沿用本文件格式或工作流。与实际采用材料有关、依法或依有效许可应保留的版权、许可、免责、`NOTICE` 和合理署名，仍须按该依据保留；原许可要求完整文本或特定位置、方式的，链接和摘要不能代替。纯工具记录、一般致谢和审计字段的边界见第 3.5—3.6 款。
3. 仓库内既有的 `AUTHORS`、`NOTICE`、`COPYING`、`LICENSE`、`LICENSE.TXT`、`THIRD_PARTY.md`、`THIRD_PARTY_NOTICES.md`、`UPSTREAM.md`、`licenses/` 及 `LICENSES/` 等文件继续原样保留并在此索引；不因采用本清单而删减应保留原文。

工程实践参考见 `IMPLEMENTATION-GUIDE.zh-en.md`（非规范性指南，不增设许可条件）。

**状态标签说明**

| 中文标签 | 英文等效标签 | 记录对象及效力边界 |
| --- | --- | --- |
| `[附加条款：已明确同意]` | `[Additional terms: Express agreement recorded]` | 记录可核实的实际权利人或其有效授权代表就特定材料、条款及版本作出的明确同意。须分别核实附加要求和第 9.5—9.6 款附加许可的覆盖范围；同意其中一项不自动证明同意另一项。 |
| `[附加条款：未发表意见]` | `[Additional terms: No recorded position]` | 本项目现有记录尚无该主体对相关材料适用相应条款的可核实明确意见。不表示拒绝、曾被单独征询、放弃权利或在其他场合从未表达意见；原有效许可、既有附加条款或例外仍依实际内容适用。 |
| `[附加条款：不适用（遵循原上游许可证）]` | `[Additional terms: Not applicable (original upstream license governs)]` | 用于第三分区的原上游及第三方材料，说明列名不使其纳入本项目新增附加要求，也不代表其权利人授予本项目第 9.5 款豁免。适用的原许可及组合义务仍须履行。 |

## 一、本项目人类作者与贡献者 (Project Human Authors & Contributors)

依据当前可核实的 Git 历史、仓库权利记录与 `meta.json`，分别记录本项目维护者、原作者与上游历史贡献者的真实角色。`Author`、`Committer`、`Co-authored-by` 与版权持有人并不当然相同。

### 1.1 主体、角色与贡献记录

| 记录编号 | 姓名、笔名或组织名称及真实角色 | Git 或平台账户关联 | 实际贡献及材料范围 | 提交、PR 或其他事实依据 | 附加条款意见状态及授权记录编号 |
| --- | --- | --- | --- | --- | --- |
| `P-01` | CyberNova（项目维护者、原作者、版权持有人、许可人；Git 角色：Committer, Author） | `https://github.com/CyberNova2333` / `295488275+CyberNova2333@users.noreply.github.com` | 本仓库由 CyberNova 原创编写的 Python 控制台、蓝牙水冷/EC/功耗模块、`iteglow/` 中新增与修改代码、系统服务脚本、应用图标及文档（`AGPL-3.0-only`）；**明确除外**：由 CyberNova 针对 Linux 内核接口编写的 3 个内核驱动 C 源码文件（`system/mechrevo-turbo-driver/mechrevo_turbo_lease.c`、`research/experimental-turbo/mechrevo_turbo.c`、`research/custom-gpu-20261115/table-probe/mechrevo_gpu_table_probe.c`）单独采用 **`GPL-2.0-only`**（见 `licenses/GPL-2.0.txt`），不适用 `AGPL-3.0-only` 或附加条款 | 本仓库 Git 完整提交历史（至 `a833255`）及根目录 `meta.json` | `[附加条款：已明确同意]`（见 `AUTH-01`） |

### 1.2 授权事实与范围索引

下表严格分别记录“附加要求的覆盖范围”与“第 9.5—9.6 款附加许可的覆盖范围”；同意其中一项不自动推定同意另一项，且任何声明均仅及于声明人享有合法权限的材料范围。

| 授权记录编号及关联主体 | 实际声明主体与代表权限依据 | 材料、提交及版本范围 | 附加要求的覆盖范围 | 第 9.5—9.6 款附加许可的覆盖范围 | 声明、有效许可或证明依据 |
| --- | --- | --- | --- | --- | --- |
| `AUTH-01`；`P-01` | CyberNova（本人，对其原创受版权保护材料享有完整版权与许可权限） | 本仓库由 CyberNova 原创编写的 Python 控制台、蓝牙水冷/EC/功耗模块、`iteglow/` 中新增与修改代码、系统服务脚本、应用图标及文档（`AGPL-3.0-only`）；**明确除外**：由 CyberNova 针对 Linux 内核接口编写的 3 个内核驱动 C 源码文件（`system/mechrevo-turbo-driver/mechrevo_turbo_lease.c`、`research/experimental-turbo/mechrevo_turbo.c`、`research/custom-gpu-20261115/table-probe/mechrevo_gpu_table_probe.c`）单独采用 **`GPL-2.0-only`**（见 `licenses/GPL-2.0.txt`），不适用 `AGPL-3.0-only` 或附加条款（至当前提交 `a833255` 及后续由本人提交并标明适用的版本） | 已明确同意适用 `LICENSE-ADDITIONAL_TERMS-zh-CN.md` **v1.6.7-r4** 全部附加要求（第 7(b)/(c)/(d) 条） | 已明确授权适用 `LICENSE-ADDITIONAL_TERMS-zh-CN.md` **v1.6.7-r4** 第 9.5—9.6 款有条件的附加许可豁免（仅限于本人享有权利的原创部分，不代第三人授予） | 仓库根目录 `meta.json`（`additionalTermsConsent.CyberNova = true`）及仓库公开发布记录 |

### 1.3 应保留的项目材料声明

| 对应材料或主体编号 | 应保留的具体版权、许可或合理署名内容及依据 | 实际承载文件或界面 | 适用范围与允许的调整方式 |
| --- | --- | --- | --- |
| `P-01` | GNU AGPLv3 完整原文、附加条款 v1.6.7-r4、合理署名与项目来源声明（依据 AGPLv3 第 4–7 条及附加条款第三条） | `LICENSE`、`LICENSE-ADDITIONAL_TERMS-zh-CN.md`、`LICENSE-ADDITIONAL_TERMS-en.md`、`ASSETS_LICENSES.md` 及各原创源文件 SPDX 头 | 适用于本项目第一方 AGPLv3 适用材料；下游可依附加条款第 3.7 款改用等效合规载体 |
| `P-01`（多许可内核模块边界） | 3 个独立 Linux 内核模块 C 文件均标注 `SPDX-License-Identifier: GPL-2.0`，与 Python 用户态通过设备节点/sysfs/ioctl 交互，不发生静态或动态链接（依附加条款第 7.4–7.5 款严格分界） | `system/mechrevo-turbo-driver/mechrevo_turbo_lease.c`、`research/experimental-turbo/mechrevo_turbo.c`、`research/custom-gpu-20261115/table-probe/mechrevo_gpu_table_probe.c` 及 `licenses/GPL-2.0.txt` | 独立编译为 Linux `.ko` 内核模块，严格遵循 GPL-2.0-only |

## 二、AI Agent 与自动化辅助工具 (AI Agents & Automated Assistants)

本分区记录工程中实际使用的 AI 辅助工具和相关技术账户。依据附加条款第 1.4、1.8 款，本分区不将工具、模型或机器人账户视为独立的版权许可授权主体，也不对工具本身赋予附加条款同意状态。

| 工具记录编号及工具类别或名称 | 技术账户、机器人或环境标识 | 经核实的使用、控制或提交上下文 | 辅助范围及相关提交或材料 | 实际主体或组件记录关联 | 核实情况与必要说明 |
| --- | --- | --- | --- | --- | --- |
| `T-01`；gemini-code-assist（AI 编程辅助工具） | `200291788+gemini-code-assist@users.noreply.github.com`（https://github.com/apps/gemini-code-assist） | 在人类维护者（`P-01` CyberNova）指令、审阅与提交操作下参与工程辅助（Git 字段角色：Co-authored-by） | 代码草拟、重构、文档整理、测试编写与代码审查辅助（以 Git 历史 `Co-authored-by` / 工具记录为准） | `P-01`（工具本身非版权许可授权主体） | 已核实 Git 历史中存在该工具签名记录；工具及技术账户本身不标注附加条款同意状态，权属与许可依附加条款第 1.4、1.8 款按实际人类权利人及有效许可判断 |
| `T-02`；Codex（AI 编程辅助工具） | `199175422+chatgpt-codex-connector[bot]@users.noreply.github.com`（https://github.com/apps/chatgpt-codex-connector） | 在人类维护者指令、审阅与提交操作下参与工程辅助（Git 字段角色：Co-authored-by） | 见本仓库 Git 提交历史 `Co-authored-by` / 工具记录 | 待关联实际人类主体（工具本身非版权许可授权主体） | 由工作流自 Git 历史自动登记；工具本身不标注附加条款同意状态，依 v1.6.7-r4 第 1.4、1.8 款处理 |
| `T-03`；ChatGPT（AI 编程辅助工具） | `noreply@openai.com` | 在人类维护者指令、审阅与提交操作下参与工程辅助（Git 字段角色：Co-authored-by） | 见本仓库 Git 提交历史 `Co-authored-by` / 工具记录 | 待关联实际人类主体（工具本身非版权许可授权主体） | 由工作流自 Git 历史自动登记；工具本身不标注附加条款同意状态，依 v1.6.7-r4 第 1.4、1.8 款处理 |
| `T-04`；DeepSeek（AI 编程辅助工具） | `noreply@deepseek.com` | 在人类维护者指令、审阅与提交操作下参与工程辅助（Git 字段角色：Co-authored-by） | 见本仓库 Git 提交历史 `Co-authored-by` / 工具记录 | 待关联实际人类主体（工具本身非版权许可授权主体） | 由工作流自 Git 历史自动登记；工具本身不标注附加条款同意状态，依 v1.6.7-r4 第 1.4、1.8 款处理 |

## 三、上游基线、依赖与第三方代码组件（含原始作者与贡献者） (Upstream Baselines, Dependencies & Third-Party Code Components)

本分区登记本仓库实际引入、分叉、快照化、内嵌或作为关键依赖使用的上游与第三方代码组件。组件未出现在 Git 提交历史中，不减少其权利人已有权利或应保留声明。

### 3.1 代码组件与原始作者主清单

| 组件编号及名称 | 类型与实际引入方式 | 仓库位置、发行物位置或调用关系 | 上游来源及所采用版本、提交或归档标识 | 原始作者、版权持有人及相关贡献署名出处 | 实际核实范围与备注 |
| --- | --- | --- | --- | --- | --- |
| `C-01`；iteglow（键盘灯效控制基础实现） | 直接引入并扩展的第三方源码组件（无上游 Git 历史） | `iteglow/`（核心基础文件 `src/iteglow/{__init__,__main__,cli,devices,effects}.py` 等） | https://github.com/JeanElsner/iteglow | Jean Elsner（`Copyright (c) 2026 Jean Elsner`，见 `iteglow/LICENSE`） | 已核实 `iteglow/LICENSE` 原文保留完整；CyberNova 扩展与修改部分在对应文件头明示分层归属 |
| `C-02`；NVIDIA open-gpu-kernel-modules 参考片段 | 研究参考源码文件（静态摘录，不编入生产程序） | `research/firmware-link-20261115/nvidia-source/client_resource.c`、`ctrl0000system.h` | https://github.com/NVIDIA/open-gpu-kernel-modules | NVIDIA CORPORATION & AFFILIATES（`Copyright (c) 1993-2025` / `2005-2025 NVIDIA CORPORATION & AFFILIATES`） | 已核实文件头部均带完整 `SPDX-License-Identifier: MIT` 与 MIT 许可全文；仅存放在 `research/` 作协议研究参考 |

### 公开界面样例的依赖与使用范围

2026-12-03 新增的公开样例直接复用 `ui-tauri/` 真实界面，第一方新增适配器、样例数据、构建/验证脚本与文档按本项目第一方许可提供；ChatGPT（现有 `T-03`）在维护者授权下辅助实现与审查，不视为独立权利主体。未新增生产依赖或字体文件，不分发 Tauri、原生守护、内核、研究目录或真实设备数据。

构建从实际浏览器模块图产生 `runtime-dependencies.json`，将精确依赖版本的完整 LICENSE/COPYING/NOTICE 保留为 `THIRD_PARTY_NOTICES.txt`。本轮冻结依赖包括 Vue 3.5.46 及其 runtime/reactivity/shared、Naive UI 2.45.3、Lucide Vue 0.511.0、css-render 及两个插件 0.15.14、ResizeObserver 3.4.0、async-validator 4.2.5、date-fns 4.4.0、date-fns-tz 3.2.0、evtd 0.2.4、lodash-es 4.18.1、seemly 0.3.10、treemate 0.3.11、vdirs 0.1.8、vooks 0.2.12、vueuc 0.4.66 和 @emotion/hash 0.8.0。Lucide 原文保留 ISC 及 Feather/MIT 来源版权声明；ResizeObserver 保留 Apache-2.0；其余按各包实际 MIT 声明及完整原文。上述第三方材料均为 [附加条款：不适用（遵循原上游许可证）]。

已核实 css-render 0.15.14、@css-render/plugin-bem 0.15.14 和 @css-render/vue3-ssr 0.15.14 npm 包遗漏许可文件，补入上游同版本 tag commit `4fd3b95ecedb17bffafabc00e93ce6eab843e716` 的完整根 MIT 原文；具体 package.json 来源和原文位置见 [补充索引](licenses/public-demo/sources.json)。vdirs 0.1.8 包只声明 MIT/author 07akioni、未附 LICENSE 或 copyright；[原包 metadata](licenses/public-demo/vdirs-0.1.8-package.json) 按 SHA-256 精确绑定，[说明与标准 MIT 补充参考文本](licenses/public-demo/vdirs-0.1.8-NOTICE.txt) 如实记录缺失状态，不编造版权年份/主体或 0.1.8 源码 tag。该例外只适用于完全相同的包 metadata；其他缺失继续拒绝构建。

Playwright Core `1.66.0-alpha-2026-11-18`（Microsoft Corporation，Apache-2.0，原 LICENSE/NOTICE 保留在测试安装包）仅用于维护者/CI 临时真实浏览器验收，不进入生产锁文件和公开站点。Vite、TypeScript、pnpm 等构建工具不随浏览器产物分发。

### 3.2 原始许可、本地修改与组合边界

| 组件编号 | 原始部分的有效许可证及完整文本位置 | 本地新增或修改部分及其有效授权 | 构建、链接或交互方式与适用边界 | 原始材料的附加条款状态 |
| --- | --- | --- | --- | --- |
| `C-01` | MIT（`iteglow/LICENSE`） | CyberNova 在 `iteglow/` 中新增与修改部分（见文件头声明）按 `AGPL-3.0-only`（含附加条款）提供；原始 MIT 部分保持原授权 | MIT 与 `AGPL-3.0-only` 兼容组合；保留上游 MIT 版权与许可全文 | [附加条款：不适用（遵循原上游许可证）] |
| `C-02` | MIT（内嵌于各文件头部完整原文） | 无本地修改（原样研究参考） | 独立研究参考文件，不参与主程序构建或链接；MIT 与 `AGPL-3.0-only` 兼容 | [附加条款：不适用（遵循原上游许可证）] |

### 3.3 需保留的许可、NOTICE 与版权声明索引

| 组件编号 | 声明类别及原始出处 | 实际随附或提供位置 | 原许可要求保留的内容和适用范围 | 载体安排说明 |
| --- | --- | --- | --- | --- |
| `C-01` | MIT 版权与许可全文 | `iteglow/LICENSE` 及对应修改文件头部上游声明 | 再分发源码或打包产物时完整保留 Jean Elsner 的 MIT 版权与许可声明 | 同目录完整保留 `iteglow/LICENSE` |
| `C-02` | SPDX 版权与 MIT 许可全文 | `research/firmware-link-20261115/nvidia-source/{client_resource.c,ctrl0000system.h}` 头部 | 保留原文件头部完整版权与 MIT 许可声明 | 随原文件头部完整保留 |

## 四、独立美术、字体与项目标识资产 (Independent Artwork, Fonts & Project Identifier Assets)

本分区登记可独立识别的美术图形、Logo、图标、字体及其他静态资产，依附加条款第 7.6—7.8 款及第八条区分许可与使用边界。

### 4.1 资产、来源与许可清单

| 资产编号、名称及类别 | 实际文件、来源与所采用版本 | 作者、版权持有人及可核实依据 | 实际有效许可证或具体授权及完整文本位置 | 是否为项目标识、随包方式及替换情况 | 适用范围、修改与尚待核实事项 |
| --- | --- | --- | --- | --- | --- |
| `A-01`；MECHREVO Linux Control 应用图标 | `iteglow/data/mechrevo-control.svg`；本项目原创矢量图标 | CyberNova | AGPL-3.0-only（`LICENSE`，适用附加条款第五、八条） | 是（桌面控制台默认图标）；随应用桌面入口安装；可替换 | 依据附加条款第五条与第八条随桌面控制台打包、安装与显示 |
| `A-02`；硬件寄存器核验与 GUI 界面审计截图 | `research/**/*.png`；本项目实测截图资产 | CyberNova | AGPL-3.0-only（`LICENSE`） | 否（非项目标识）；仅随研究文档归档，不打入运行程序 | 随研究与审计记录归档分发 |

### 4.2 字体与其他资产的专门条件记录

以下版权声明与保留字体名称（RFN）均**逐字核对自本仓库实际随附的许可原文文件**，不从品牌名或文件名推定。

| 资产编号 | 实际保留的版权、许可及署名资料 | 保留字体名称或其他专门条件 | 本地修改及其许可要求 | 实际提供或展示方式 |
| --- | --- | --- | --- | --- |
| 无 | 本仓库当前不含 SIL OFL 1.1 字体或 CC BY-SA 独立静态资产 | 无 | 无 | 后续新增字体或专门许可资产时按实际许可原文补录 |

### 4.3 项目标识与既有许可边界

本项目名称 `MECHREVO Linux Control` 中提及 `MECHREVO / 机械革命` 仅用于真实说明本开源控制工具所适配的硬件机型，本项目与机械革命（MECHREVO）官方无任何隶属、授权或背书关系；默认图标 `iteglow/data/mechrevo-control.svg` 独立可替换。

引用附加条款第八条（含第 8.2 款）时，完整保留资产独立性、实际权利人授权、可替换性、许可相容性及不追溯收回既有版本有效授权（第 7.8、9.3 款）等全部前提条件，不单独摘录或扩大限制。

---

本清单记录事实与许可索引，不增设原有效许可证未规定的条件，也不要求下游沿用相同文件名、分区或自动化工作流；下游载体调整依附加条款第 3.7 款处理。
