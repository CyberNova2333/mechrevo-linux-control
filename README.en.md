<p align="center">
  <img src="iteglow/data/mechrevo-control.svg" alt="MECHREVO Linux Control" width="84" height="84" />
</p>

<h1 align="center">MECHREVO Linux Control (<code>mechrevo-linux-control</code>)</h1>

<p align="center">
  <strong>English</strong> | <a href="README.md">简体中文</a>
</p>

A complete Linux local hardware control center for the MECHREVO YAOSHI series, covering the external Bluetooth water-cooling stack, EC/WMI firmware performance tuning, and NVIDIA/ACPI sleep-repair utilities.

## Interface Demo

[Open the public demo](https://mechrevo-linux-control.cbnv.me/) · [Demo and release notes](docs/public-demo.md)

The demo reuses the project's real Vue/Naive UI six-page interface with original fixed device, temperature, lighting, scenario, and service data. Actions only change in-memory state and reset on refresh; the page does not connect to hardware, scan Bluetooth, run system commands, or read personal files. Real hardware control still requires installing the native application as described below.

## Core Modules

- **Tauri 2 desktop control center and native Rust CLI** (`ui-tauri/` + `iteglow-cli/`): desktop UI covering telemetry, performance and cooling tuning, RGB lighting, water cooling, profiles, background services, and journald logs, plus the zero-Python `iteglow` CLI with `doctor / list / set / off / restore / pin / profile / cooler / gui` commands.
- **External Bluetooth water cooling** (`watercooling*` / `watercooling-daemon/`): Rust daemon and control tooling for the Bluetooth-connected external water-cooling unit.
- **Firmware performance profiles and power tuning** (`system/` / `system-daemon/`): EC/WMI firmware performance mode, power limit, fan curve, and turbo scheduling controls.
- **NVIDIA sleep repair and ACPI safeguards** (`system/`): suspend/resume guards and health checks preventing stale ACPI mappings from affecting GPU boost after wake.

## Quick Tests and CLI Usage

```bash
# Run all Python and GTK4 tests in a temporary user directory
./tests/run-python.sh -v

# Run all Rust daemons, helpers, CLI, and Tauri 2 desktop build tests
(cd watercooling-daemon && cargo test && cargo build --release)
(cd session-daemon && cargo test && cargo build --release)
(cd system-daemon && cargo test && cargo build --release)
(cd iteglow-cli && cargo test && cargo build --release)
(cd ui-tauri && pnpm install --frozen-lockfile && pnpm build && cargo test --manifest-path src-tauri/Cargo.toml && cargo build --release --manifest-path src-tauri/Cargo.toml)

# Build zero-Python .deb / .rpm / Type-2 .AppImage packages into dist/
# Ubuntu/Debian prerequisites: Python 3.11+, libwebkit2gtk-4.1-dev, libgtk-3-dev, libayatana-appindicator3-dev, librsvg2-dev, libdbus-1-dev, pkg-config, rpm, squashfs-tools, dpkg-dev
# Add BUILD_SYSTEM_BUNDLE=1 to also package the root system-daemon companion archive
FETCH_APPIMAGE_RUNTIME=1 STRICT_ALL=1 ./packaging/build-packages.sh

# Launch the desktop control center and native Rust CLI
mechrevo-control-gui
iteglow doctor
iteglow cooler status
iteglow cooler ec-status
iteglow cooler scan
```

For security constraints and architecture details, see [docs/lighting-policy.md](docs/lighting-policy.md), [system/mechrevo-turbo-backend.md](system/mechrevo-turbo-backend.md), and [system/mechrevo-custom-gpu-backend.md](system/mechrevo-custom-gpu-backend.md).

## License

- User-space control center, Rust daemons, CLI, incremental `iteglow/` changes, system service scripts, public demo, and documentation are released under **Apache License 2.0 (`Apache-2.0`)**; see [LICENSE](LICENSE) and [NOTICE](NOTICE).
- Upstream and multi-license boundaries:
  - `iteglow/` is based on upstream MIT-licensed [iteglow](https://github.com/JeanElsner/iteglow) (see [iteglow/LICENSE](iteglow/LICENSE)); patches are tracked in [system/iteglow-0.3.2-mechrevo.patch](system/iteglow-0.3.2-mechrevo.patch).
  - The standalone Linux kernel module `system/mechrevo-turbo-driver/mechrevo_turbo_lease.c` remains **`GPL-2.0-only`** (see [licenses/GPL-2.0.txt](licenses/GPL-2.0.txt)).
  - `licenses/public-demo/` retains third-party frontend dependency notices (MIT) for the public demo.
  - Previously published releases remain under the licenses granted at their release time.
- See [ASSETS_LICENSES.md](ASSETS_LICENSES.md) for attribution, AI assistance, upstream, and asset details.
