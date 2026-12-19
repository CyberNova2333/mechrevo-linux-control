<p align="center">
  <img src="iteglow/data/mechrevo-control.svg" alt="MECHREVO Linux Control" width="84" height="84" />
</p>

<h1 align="center">MECHREVO Linux Control (<code>mechrevo-linux-control</code>)</h1>

<p align="center">
  <strong>简体中文</strong> | <a href="README.en.md">English</a>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-Apache--2.0-blue.svg" alt="License: Apache-2.0" /></a>
  <a href="#核心功能模块"><img src="https://img.shields.io/badge/Runtime-100%25%20Rust%20%2B%20Tauri%202-DE542C.svg" alt="100% Rust + Tauri 2" /></a>
  <a href="#核心功能模块"><img src="https://img.shields.io/badge/UI-Vue%203%20%2B%20Naive%20UI%20%2B%20TS-42B883.svg" alt="Vue 3 + Naive UI + TypeScript" /></a>
  <a href="licenses/GPL-2.0.txt"><img src="https://img.shields.io/badge/Kernel-C%20Module%20(GPL--2.0--only)-4A86CF.svg" alt="C Kernel Module (GPL-2.0-only)" /></a>
</p>

<p align="center">
  <a href="https://github.com/CyberNova2333/mechrevo-linux-control">项目主页</a> · <a href="#核心功能模块">核心功能模块</a> · <a href="#快速测试与-cli-使用">快速测试与 CLI</a> · <a href="#开源协议-license">开源协议</a>
</p>

面向机械革命 **YAOSHI Series (`XxAF55xx` / BIOS `N.1.33MRO91`)** 的完整 Linux 本地硬件控制中心、外置蓝牙水冷控制栈、EC/WMI 固件性能调校与 NVIDIA/ACPI 休眠修复套件。

## 浏览器界面样例

[打开公开样例](https://mechrevo-linux-control.cbnv.me/) · [样例与发布说明](docs/public-demo.md)

复用本项目真实 Vue/Naive UI 六页界面，使用原创固定设备、温度、灯光、情景和服务数据。界面操作只改变本页内存，刷新即重置；不连接硬件、扫描蓝牙、运行系统命令或读取个人文件。真实电脑控制仍需按下方说明安装原生应用。页面保留源码和项目/第三方许可入口。

## 核心功能模块

### 1. Tauri 2 桌面控制中心与原生 Rust CLI (`ui-tauri/` + `iteglow-cli/`)
- **Tauri 2 + Vue 3 / Naive UI / TypeScript 原生桌面界面 (`ui-tauri/` → `mechrevo-control-gui`)**：复刻官方机械革命控制中心信息架构，支持跟随系统 / 浅色 / 深色三态主题切换（基于 XDG Desktop Portal / gsettings / KDE 探测并同步原生窗口标题栏），零 Python 依赖直连 ITE 8291/8233 USB HID、水冷 Rust 守护 AF_UNIX Socket 与 Polkit 授权硬件边界，完整覆盖**控制台主页实时硬件遥测、性能与散热调校、RGB 灯光控制（101 键单键矩阵 / 海岸灯带 / 后盖 Logo / 睡眠供电策略）、冰河分体水冷、情景预设与联动、后台服务管理与 journald 实时日志**六大页面。
- **原生 Rust 命令行工具 (`iteglow-cli/` → `iteglow`)**：零 Python 依赖实现全部 `doctor / list / set / off / restore / pin / profile / cooler / gui` 子命令，`.deb` / `.rpm` / `.AppImage` 发行包无需 Python 运行时（仓库仍保留 `iteglow/` 原型源码及历史兼容性测试）。
- **键盘背光 & 机身灯带（ITE 8291 / 8233 USB HID）**：支持 101 键单键自定义矩阵（[keymap.py](iteglow/src/iteglow/keymap.py)）、全区灯效与自动播放/按键触发状态同步，使用桌面对等 udev 规则与 `ZoneTransaction` 分区锁（[zone_lock.py](iteglow/src/iteglow/zone_lock.py)）。
- **独立后盖 Logo 灯控制**：EC 掩码安全写入，支持常亮自选色、七色呼吸、七彩渐变、25% 步进亮度与关闭（[logo.py](iteglow/src/iteglow/logo.py)），内嵌实时发光预览。
- **自动灯光、热键同步与情景联动（`session-daemon/` 异步 Rust 守护进程）**：支持插电 / 电池分设亮度与空闲熄灯（[lighting_policy.py](iteglow/src/iteglow/lighting_policy.py) / [session-daemon/src/policy.rs](session-daemon/src/policy.rs)）、`Fn+F6`/`Fn+F7`（WMI `0xC1`）亮度状态同步（[session-daemon/src/hotkey.rs](session-daemon/src/hotkey.rs)），以及基于当前用户应用进程的 opt-in 情景预设切换（[profiles.py](iteglow/src/iteglow/profiles.py) / [session-daemon/src/profiles.rs](session-daemon/src/profiles.rs)），物理模式键 `0xB0` 切换时自动让步；用户级服务 [iteglow-session-restore.service](system/iteglow-session-restore.service) 由单线程异步 `tokio` + `zbus` 原生二进制 `iteglow-sessiond` 承载（常驻内存约 1.5–2.2 MB，与现有分区锁 `ZoneTransaction` 与状态文件完全兼容）。

### 2. 外置蓝牙水冷控制与守护 (`watercooling*` / `watercooling-daemon/`)
- **实机验证协议**：针对 `CoolingSystem LCT22002`（固件 `2.0.0.4`）/ `LCT21001` 的非配对 BlueZ GATT 传输（[watercooling_ble.py](iteglow/src/iteglow/watercooling_ble.py) / [watercooling-daemon/src/ble.rs](watercooling-daemon/src/ble.rs)），禁用易失败的 SMP 配对、支持瞬时 `0x3e` 断链 3 次自动重试、兼容扫描 `InProgress` 与 `AlreadyConnected` 接管、`ATT 0x0e` 瞬时容错与 `>=100ms` UART 发送节流。
- **异步 Rust 守护进程 (`watercooling-daemon/`)**：基于单线程异步 `tokio` + `zbus` 重构的 `iteglow-watercoolingd`（常驻内存约 1.5–2.6 MB，100% 兼容现有 AF_UNIX JSON IPC 与 `~/.config/iteglow/watercooling.json`），`ping`/`status` 走无阻塞快照快路径，具备结构化 `journald` 日志与唤醒/断连指数退避重连，并随附蓝牙防掉线配置（[81-bt-ax211-no-autosuspend.rules](system/81-bt-ax211-no-autosuspend.rules)、[bluez-le-timeout.conf.example](system/bluez-le-timeout.conf.example)）。
- **泵扇驱动与双区灯效**：支持 `0x1C` 水泵供电（`0/7/8/11/12V` + 占空比）、`0x1B` 风扇占空比、`0x19 00 01` 待机（`GoToSleepLC`），并基于 `0x1E` + `0x33`（风扇锁存/同步开关）实现双区协同或分色控制（`sync` / `body_only` / `freeze` / `split`）。
- **多重安全保护**：`FlowSafetyMonitor` 持续监控 `meter_state` 流量信号，干转或断流超时即锁定停泵；用户级守护进程（[iteglow-watercooling.service](system/iteglow-watercooling.service)）默认关闭自动连接（`auto_connect: False`），监听 `logind` `PrepareForSleep` / `PrepareForShutdown` 在睡眠前自动停泵并发送待机指令。
- **EC/WMI 只读协同 telemetry**：[profile_helper.rs](system-daemon/src/profile_helper.rs) 新增只读采集 `0x7A4 / 0x7C7 / 0x7C8 / 0x7E6 / 0x7E7 / 0xD48`，通过 `/run/mechrevo-watercooler-ec.json`（`0644`）发布给水冷服务（不修改 `EC 0x7C7` 或内核桥接模块）。

### 3. 固件性能档位、功耗调校与狂暴调度 (`system/` / `system-daemon/`)
- **固定档位切换**：办公（绿）、均衡（蓝）、狂暴（紫）、自定义（白）模式切换，严格受限于主机 DMI/BIOS/状态校验与 `EC 0x7A5` 高温风扇安全保护。
- **有界功耗与风扇曲线调校**：支持 CPU 功耗上限 `25–75 W`（PL1/PL2 同步）、受限验证范围内的 GPU 基础功耗（`65–115 W`）/ Dynamic Boost（`5–25 W`）及 11 段 CPU/GPU 独立风扇曲线；切换模式、按下机身模式键或睡眠前自动完整回退还原。
- **全量原生 Rust 系统助手与守护 (`system-daemon/`)**：`system/mechrevo-turbo-driver/mechrevo_turbo_lease.c` 协同官方 `nvidia-powerd` 触发静音狂暴 / 高能狂暴联合功率调度，以 **6.8.x 系列门禁 + 驱动源码版本(srcversion) + 模块权限/vermagic 校验** 绑定已验收内核系列（**6.8.x / BIOS N.1.33MRO91**）；全部 8 个 root 系统服务与一次性钩子（`mechrevo-turbod`、`mechrevo-profile-guardd`、`mechrevo-profile-helper`、`mechrevo-acpi-check`、`mechrevo-powerd-sleep`、`mechrevo-turbo-helper`、`mechrevo-turbo-lifecycle`、`mechrevo-nvidia-hibernate-patch`）均已由零异步依赖的原生 Rust 二进制承载，常驻内存仅 0.7–1.5 MB，Polkit 性能/Logo 轮询耗时从 ~57 ms 降至 ~8 ms。
- **显卡模式** 在控制中心的「性能与散热调校」页选择仅核显、混合按需或独显优先。需要 Intel 与 NVIDIA 两块显卡和系统提供的 `prime-select`。页面显示已配置的 PRIME 模式。确认更改并完成管理员授权后，保存工作并自行重启以使用新配置。
- 可选的免密性能助手规则仅适用于本机活动会话中的 `sudo` 或 `wheel` 组成员。通用发行包保留管理员认证。该规则只授权固件性能助手。显卡配置通过独立的 `pkexec /usr/bin/prime-select` 调用授权。

### 系统组件安装（发行包 companion archive）

`BUILD_SYSTEM_BUNDLE=1` 生成的 `mechrevo-system-daemon-*.tar.gz` 包含：Rust 二进制（`libexec/`）、systemd 单元与 drop-in（`systemd/`、`systemd/dropins/`）、DKMS 源码与 `dkms.conf`（`dkms/`）、验收清单示例、NVIDIA DKMS/D-Bus/powerd 配置（`config/`）以及 Polkit 规则。安装时按目录映射到 `/usr/local/libexec`、`/etc/systemd/system`、`/etc`，DKMS 源复制到 `/usr/src/mechrevo-turbo-lease-0.1` 后执行 `dkms add/build/install`；验收清单必须以 `root:root 0600` 安装并填入 `modinfo -F srcversion mechrevo_turbo_lease`。归档根目录的 `install-system.sh` 会完成目录映射、`daemon-reload`、`dkms add/build/install` 并 `enable` 全部六个 unit（`mechrevo-acpi-baseline`、`mechrevo-profile-guard`、`mechrevo-profile-sleep`、`mechrevo-turbo`、`mechrevo-turbo-sleep`、`mechrevo-powerd-sleep`）；激活清单仍需按示例与实机证据手工生成（`root:root 0600`）。升级提示：旧版 v1 睡眠记录会被拒绝，重启后 `/run` 自动清空，或手动删除 `/run/mechrevo-turbo-sleep.json`。

### 4. NVIDIA 休眠挂起修复与 ACPI 睡眠安全守卫 (`system/`)
- `mechrevo-nvidia-hibernate-patch` + `nvidia-dkms-hibernate-shutdown.patch`：通过 DKMS 挂钩绕过休眠关机阶段 `nv_pci_remove_helper` 异常问题。
- `mechrevo-powerd-sleep` + `mechrevo-acpi-check`：睡眠前后停用与唤醒健康校验，防止过期 ACPI 映射影响唤醒后 GPU 动态加速预算。

---

## 快速测试与 CLI 使用

```bash
# 在临时用户目录中运行全部 Python 与 GTK4 测试
./tests/run-python.sh -v

# 运行全部 Rust 守护进程、系统助手、CLI 与 Tauri 2 桌面界面构建测试
(cd watercooling-daemon && cargo test && cargo build --release)
(cd session-daemon && cargo test && cargo build --release)
(cd system-daemon && cargo test && cargo build --release)
(cd iteglow-cli && cargo test && cargo build --release)
(cd ui-tauri && pnpm install --frozen-lockfile && pnpm build && cargo test --manifest-path src-tauri/Cargo.toml && cargo build --release --manifest-path src-tauri/Cargo.toml)

# 构建零 Python 依赖的 .deb / .rpm / Type-2 .AppImage 发行包（产物输出至 dist/）
# Ubuntu/Debian 构建前置依赖：Python 3.11+（读取版本清单）、libwebkit2gtk-4.1-dev libgtk-3-dev libayatana-appindicator3-dev librsvg2-dev libdbus-1-dev pkg-config rpm squashfs-tools dpkg-dev
# 如需同时打包 root 系统守护伴侣归档 (mechrevo-system-daemon-*.tar.gz)，附加 BUILD_SYSTEM_BUNDLE=1
FETCH_APPIMAGE_RUNTIME=1 STRICT_ALL=1 ./packaging/build-packages.sh

# 启动桌面控制中心与原生 Rust CLI
mechrevo-control-gui
iteglow doctor
iteglow cooler status
iteglow cooler ec-status
iteglow cooler scan
```

在 GitHub Actions 的「构建与发版」中，`tag` 可填写本次要发布的版本，例如 `1.0.0` 或 `v1.0.0`。正式发布时，两种写法都会生成 `v1.0.0` 标签和 `1.0.0` 发行包。留空时优先使用所选 Git 标签，在分支上则使用清单版本。默认勾选的 `dry_run` 用于构建演练，正式发布时取消勾选。

> 安全约束与架构细节详见仓库内 [docs/lighting-policy.md](docs/lighting-policy.md)、[system/mechrevo-turbo-backend.md](system/mechrevo-turbo-backend.md) 与 [system/mechrevo-custom-gpu-backend.md](system/mechrevo-custom-gpu-backend.md)。

---

## 开源协议 (License)

- 本项目用户态控制台、Rust 守护进程、命令行工具、`iteglow/` 二次开发增量代码、系统服务脚本、公开界面样例与文档总体采用 **Apache License 2.0 (`Apache-2.0`)** 开源发布，完整协议文本见根目录 [LICENSE](LICENSE)，项目声明与署名保留见 [NOTICE](NOTICE)。
- 兼容组件与多许可边界声明：
  - `iteglow/` 目录基于上游 **MIT License** 的 [iteglow](https://github.com/JeanElsner/iteglow)（保留 [iteglow/LICENSE](iteglow/LICENSE)）进行深度二次开发，并将补丁同步至 [system/iteglow-0.3.2-mechrevo.patch](system/iteglow-0.3.2-mechrevo.patch)。
  - `system/mechrevo-turbo-driver/mechrevo_turbo_lease.c` 为独立 Linux 内核模块源码，保持 **`GPL-2.0-only`**（`MODULE_LICENSE("GPL")`；完整文本见 [licenses/GPL-2.0.txt](licenses/GPL-2.0.txt)），仅通过字符设备 `/dev/mechrevo-turbo` 与 sysfs/WMI 边界交互，不与用户态程序链接。
  - `licenses/public-demo/` 保留公开界面样例所需第三方前端依赖（MIT）的补充声明与原文索引。
  - 历史已发布版本曾按当时的 `AGPL-3.0-only` 及其附加条款公开发布；本次许可证调整不溯及撤销此前已发行版本依法授予的有效许可。
- 人员署名、AI 辅助工具、上游/第三方代码及独立资产综合清单见 [`ASSETS_LICENSES.md`](ASSETS_LICENSES.md)。
