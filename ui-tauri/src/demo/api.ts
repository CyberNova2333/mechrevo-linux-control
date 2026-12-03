// SPDX-License-Identifier: AGPL-3.0-only
// MECHREVO Linux Control — see LICENSE and LICENSE-ADDITIONAL_TERMS-zh-CN.md.

import type {
  GraphicsProfile, KeyboardHwInfo, LightingPolicyConfig, LightingSavedParams,
  LiveTelemetry, ManagedServiceItem, PerformanceStatus, ProfileBundle,
  ProfilesConfig, Rgb, SystemInfo, TuningConfig, WaterCoolingConfig, WaterCoolingSnapshot,
} from "../types/hardware";
import { reportAction } from "./feedback";
type NativeApi = typeof import("../api/tauri").api;

const SAMPLE_MAC = "02:00:00:00:00:01";
const KEYBOARD_MODES = ["off", "solid", "matrix", "breathing", "wave", "sine", "interlace", "diagonal", "reactive", "rainbow", "ripple", "marquee", "raindrop", "aurora", "spark"];
const BAR_MODES = ["off", "static", "breathing", "wave", "marquee", "neon", "runner"];
function fail(message: string): never { throw new Error("演示：" + message); }
function number(value: number, min: number, max: number): void {
  if (!Number.isFinite(value) || value < min || value > max) fail("样例参数超出允许范围");
}
function oneOf(value: string, choices: readonly string[]): void {
  if (!choices.includes(value)) fail("不支持此样例操作");
}
function rgb(value: Rgb): void {
  if (!Array.isArray(value) || value.length !== 3) fail("RGB 必须为三通道");
  value.forEach((n) => number(n, 0, 255));
}
/** JSON copy also accepts Vue reactive objects; no caller retains a mutable state reference. */
function copy<T>(value: T): T {
  const text = JSON.stringify(value);
  if (text.length > 65536) fail("样例数据过大");
  return JSON.parse(text) as T;
}
function validateLighting(device: "keyboard" | "lightbar", value: LightingSavedParams): void {
  if (value.mode !== undefined) oneOf(value.mode, device === "keyboard" ? KEYBOARD_MODES : BAR_MODES);
  if (value.brightness !== undefined) number(value.brightness, 0, device === "keyboard" ? 50 : 100);
  if (value.speed !== undefined) number(value.speed, 0, 10);
  if (value.direction !== undefined) number(value.direction, 0, 4);
  if (value.color) rgb(value.color);
  if (value.colors) { if (value.colors.length > 7) fail("调色板过长"); value.colors.forEach(rgb); }
  if (value.matrix) { if (value.matrix.length !== 126) fail("键盘样例矩阵必须为 126 格"); value.matrix.forEach(rgb); }
}
function validateTuning(value: TuningConfig): void {
  number(value.pl1, 5, 200); number(value.pl2, value.pl1, 250);
  for (const curve of [value.cpu_fan, value.gpu_fan]) {
    if (!Array.isArray(curve) || curve.length !== 11) fail("风扇样例需要 11 个节点");
    curve.forEach((n) => number(n, 0, 100));
  }
  if (value.gpu_ctgp !== undefined) number(value.gpu_ctgp, 50, 175);
  if (value.gpu_db !== undefined) number(value.gpu_db, 0, 25);
}
function validateProfile(profile: ProfileBundle): void {
  if (profile.performance) {
    oneOf(profile.performance.mode, ["office", "balanced", "turbo", "custom"]);
    if (profile.performance.turbo) oneOf(profile.performance.turbo, ["quiet", "extreme"]);
    if (profile.performance.tuning) validateTuning(profile.performance.tuning);
  }
  if (profile.lighting?.keyboard) validateLighting("keyboard", profile.lighting.keyboard);
  if (profile.lighting?.lightbar) validateLighting("lightbar", profile.lighting.lightbar);
  if (profile.lighting?.logo) {
    oneOf(profile.lighting.logo.mode, ["solid", "breathing", "rainbow"]);
    number(profile.lighting.logo.brightness, 0, 100); rgb(profile.lighting.logo.color);
  }
}

export function createDemoClient(notify: (message: string) => void = () => {}): NativeApi {
  let graphics: GraphicsProfile = "on-demand";
  let performance: PerformanceStatus = {
    mode: "balanced", switchable: true, reason: "原创固定样例，非硬件读取",
    ec_mode: "balanced", tuning_active: false, tuning_recovery_pending: false, tuning: null,
    gpu_tuning_supported: true, gpu_tuning_range: [50, 175], gpu_db_range: [0, 25],
    fan_safety_protect: true, smart_balance_supported: true, smart_balance_enabled: true, wmi_bound: true,
    turbo: { available: true, active: false, variant: "quiet", round_adapter: true, combined_supported: true, read_rc: 0 },
  };
  const tuningDefaults: TuningConfig = {
    pl1: 55, pl2: 90, cpu_fan: [40,40,40,45,50,55,60,70,80,90,100],
    gpu_fan: [40,40,40,45,50,55,60,70,80,90,100], gpu_ctgp: 100, gpu_db: 15,
  };
  const lighting: Record<"keyboard" | "lightbar", LightingSavedParams> = {
    keyboard: { mode: "solid", color: [0, 200, 255], brightness: 25, speed: 5, direction: 1 },
    lightbar: { mode: "static", color: [136, 80, 255], brightness: 50, speed: 5, direction: 1 },
  };
  let keyboardOn = true;
  let logo = { mode: "solid", brightness: 50, color: [0, 200, 255] as Rgb };
  let logoOn = true;
  let policy: LightingPolicyConfig = {
    version: 1, enabled: true, power_enabled: true, idle_minutes: 10,
    brightness: { keyboard: { ac: 25, dc: 10 }, lightbar: { ac: 50, dc: 20 }, logo: { ac: 50, dc: 20 } },
  };
  const templates: Record<string, ProfileBundle> = {
    sample_focus: { label: "原创样例 · 专注", performance: { mode: "office" }, lighting: { keyboard: { mode: "solid", color: [80,160,255], brightness: 15 }, lightbar: { mode: "off" } } },
    sample_create: { label: "原创样例 · 创作", performance: { mode: "balanced" }, lighting: { keyboard: { mode: "wave", brightness: 25, speed: 4 }, lightbar: { mode: "static", color: [160,80,255], brightness: 50 } } },
  };
  let profiles: ProfilesConfig = {
    version: 1, auto_switch_enabled: false, restore_previous: true, cooldown_seconds: 5,
    profiles: { sample_focus: copy(templates.sample_focus) }, rules: [],
  };
  const services: ManagedServiceItem[] = [
    ["sample-watercooling.service", "水冷样例服务", "daemon"],
    ["sample-session.service", "会话样例服务", "daemon"],
    ["sample-turbo.service", "性能样例服务", "daemon"],
    ["sample-profile.service", "情景样例服务", "daemon"],
    ["sample-resume.service", "恢复样例钩子", "hook"],
  ].map(([unit, title, kind]) => ({
    unit, title, summary: "原创本页样例，不代表正在运行的系统服务", binary: "sample-only",
    scope: "user", kind: kind as "daemon" | "hook", installed: true, load_state: "loaded",
    active_state: kind === "daemon" ? "active" : "inactive", sub_state: kind === "daemon" ? "running" : "dead",
    enabled_state: "enabled", enabled: true, running: kind === "daemon", main_pid: 0,
    memory_bytes: kind === "daemon" ? 2097152 : null, restarts: 0,
    active_since: "2026-12-03 08:00:00 UTC (sample)", unit_type: kind === "daemon" ? "simple" : "oneshot",
    fragment_path: "(in-page sample)",
  }));
  let water: WaterCoolingConfig = {
    version: 1, auto_connect: false, mac: SAMPLE_MAC, strategy: "preset", preset: "balanced",
    manual: { pump_volt: 8, pump_duty: 60, fan_duty: 50 },
    curve: { hysteresis_c: 3, points: [
      { temp_c: 45, pump_volt: 7, pump_duty: 60, fan_duty: 40 },
      { temp_c: 65, pump_volt: 8, pump_duty: 70, fan_duty: 55 },
      { temp_c: 80, pump_volt: 11, pump_duty: 90, fan_duty: 85 },
    ] },
    led: { mode: "static", color: [0,200,255], fan_policy: "sync", fan_color: [0,200,255] },
    flow_protection: true, sleep_on_disconnect: true,
  };
  let connected = false;
  let stopped = false;
  function keyboard(): KeyboardHwInfo {
    const item = lighting.keyboard;
    return { power: keyboardOn ? 0 : 1, mode: KEYBOARD_MODES.indexOf(item.mode ?? "solid"),
      mode_name: keyboardOn ? item.mode ?? "solid" : "off", speed: item.speed ?? 5, brightness: item.brightness ?? 25,
      direction: item.direction ?? 1, ui_direction: item.direction ?? 1 };
  }
  function waterSnapshot(): WaterCoolingSnapshot {
    const presets = { stop: [0,0,0], silent: [7,60,40], balanced: [8,60,50], performance: [11,60,60], turbo: [11,90,90], max: [12,100,100] };
    const point = water.curve.points[0]; // Fixed sample temperature is below the first curve node.
    const p = water.strategy === "manual" ? [water.manual.pump_volt, water.manual.pump_duty, water.manual.fan_duty]
      : water.strategy === "smart_curve" ? [point.pump_volt, point.pump_duty, point.fan_duty]
      : water.strategy === "ec_follow" ? [0, 0, 0] : presets[water.preset];
    const active = connected && !stopped;
    return copy({ connected, sleeping: false, flow_tripped: false, device_name: "原创水冷样例",
      device_mac: SAMPLE_MAC, fw_version: "sample-1", reason: "固定原创样例，未扫描蓝牙",
      meter_state: active ? 2 : null, temp_c: active ? 38 : null,
      applied: { pump_volt: active ? p[0] : 0, pump_duty: active ? p[1] : 0, fan_duty: active ? p[2] : 0 },
      ec: { ec_available: false, wmi_available: false }, config: water });
  }
  function service(unit: string): ManagedServiceItem {
    const item = services.find((candidate) => candidate.unit === unit);
    if (!item) fail("仅支持预置样例服务");
    return item;
  }
  function setMode(mode: string): void {
    oneOf(mode, ["office", "balanced", "turbo", "custom"]);
    performance.mode = mode; performance.ec_mode = mode; performance.tuning_active = mode === "custom";
    performance.tuning = mode === "custom" ? copy(tuningDefaults) : null;
    if (performance.turbo) performance.turbo.active = false;
  }
  function applyProfile(profile: ProfileBundle): void {
    validateProfile(profile);
    if (profile.performance) {
      setMode(profile.performance.mode);
      if (profile.performance.tuning) { performance.tuning = copy(profile.performance.tuning); performance.tuning_active = true; }
      if (profile.performance.turbo && performance.turbo) {
        performance.turbo.active = true; performance.turbo.variant = profile.performance.turbo;
      }
    }
    if (profile.lighting?.keyboard) { lighting.keyboard = copy(profile.lighting.keyboard); keyboardOn = lighting.keyboard.mode !== "off"; }
    if (profile.lighting?.lightbar) lighting.lightbar = copy(profile.lighting.lightbar);
    if (profile.lighting?.logo) { logo = copy(profile.lighting.logo); logoOn = true; }
  }
  const api: NativeApi = {
    async getSystemInfo(): Promise<SystemInfo> {
      return { sys_vendor: "原创样例", board_name: "DEMO Notebook", bios_version: "sample-1", kernel: "sample",
        hid_devices: ["原创虚拟键盘", "原创虚拟灯带"], version: "0.4.0 · 样例",
        daemons: { watercooling: services[0].running, session_restore: services[1].running, turbo: services[2].running, profile_guard: services[3].running } };
    },
    async getSystemTheme() { return "light"; },
    async setWindowTheme(mode) { oneOf(mode, ["light","dark","system"]); notify("已切换样例主题"); },
    async getLiveTelemetry(): Promise<LiveTelemetry> {
      return { cpu: { model: "原创 CPU 样例", usage_pct: 18, temp_c: 48, freq_mhz: 2400, max_freq_mhz: 4800, cores: 8 },
        gpu: { available: true, name: "原创 GPU 样例", temp_c: 42, usage_pct: 12, power_w: 28, clock_mhz: 900, vram_used_mb: 2048, vram_total_mb: 8192 },
        memory: { used_gb: 8, total_gb: 32, usage_pct: 25 },
        storage: { used_gb: 128, total_gb: 1024, usage_pct: 12.5, nvme_temp_c: 36 },
        power: { ac_online: true, battery_pct: 80, battery_status: "固定样例" }, ec_cooler: null };
    },
    async listServices() { return copy(services); },
    async controlService(unit, action) {
      const item = service(unit); oneOf(action, ["start","stop","restart","enable","disable"]);
      if (action === "enable" || action === "disable") { item.enabled = action === "enable"; item.enabled_state = item.enabled ? "enabled" : "disabled"; }
      else { item.running = action !== "stop"; item.active_state = item.running ? "active" : "inactive"; item.sub_state = item.running ? "running" : "dead"; if (action === "restart") item.restarts++; }
      notify("已更新样例服务 " + item.title + " / " + action);
      return { ok: true, service: copy(item) };
    },
    async getServiceLogs(unit, lines = 80) {
      const item = service(unit); number(lines, 1, 150);
      return { unit, title: item.title, warning: "以下为原创样例日志，未读取 journal 或设备文件。",
        lines: ["[sample 08:00:00] 原创演示载入", "[sample 08:00:01] " + item.title + "：" + item.active_state, "[sample 08:00:02] 所有状态仅保存在当前页面"] };
    },
    async allLightsOff() {
      keyboardOn = false; lighting.lightbar = { ...lighting.lightbar, mode: "off" }; logoOn = false;
      notify("已在样例中关闭三区灯光");
      return { turned_off: ["样例键盘","样例灯带","样例 Logo"], errors: [] };
    },
    async getLightingState(device) {
      oneOf(device, ["keyboard","lightbar"]);
      return { device, available: true, bmax: device === "keyboard" ? 50 : 100, saved: copy(lighting[device]), hardware: device === "keyboard" ? keyboard() : null };
    },
    async applyLighting(device, params) {
      oneOf(device, ["keyboard","lightbar"]); validateLighting(device, params);
      lighting[device] = copy(params); if (device === "keyboard") keyboardOn = params.mode !== "off";
      notify("已更新样例" + (device === "keyboard" ? "键盘" : "灯带") + "配色");
      return { ok: true, hardware: device === "keyboard" ? keyboard() : null };
    },
    async pollKeyboardHw() { return keyboard(); },
    async getMatrixPreset(preset, accent) {
      oneOf(preset, ["gaming","wasd_fps","zones","rainbow_grid","gradient"]); rgb(accent);
      return Array.from({ length: 126 }, (_, i): Rgb => {
        const row = Math.floor(i / 21), col = i % 21;
        const wasd = [45, 65, 66, 67].includes(i);
        if (preset === "wasd_fps") return wasd ? [...accent] : [8, 12, 20];
        if (preset === "gaming") return wasd ? [255, 100, 80] : row === 0 ? [...accent] : [24, 48, 72];
        if (preset === "zones") return row === 0 ? [160, 80, 255] : col >= 15 ? [40, 210, 160] : [...accent];
        if (preset === "rainbow_grid") return [0, 2, 4].map((phase) => Math.round(128 + 127 * Math.sin(col / 4 + row / 2 + phase))) as Rgb;
        return accent.map((value) => Math.round(value * col / 20)) as Rgb;
      });
    },
    async getLogoStatus() { return { hardware: { logo_enabled: logoOn, ...copy(logo) }, prefs: copy(logo) }; },
    async applyLogo(mode, brightness, color) {
      oneOf(mode, ["solid","breathing","rainbow"]); number(brightness, 0, 100); rgb(color);
      logo = { mode, brightness, color: copy(color) }; logoOn = true;
      notify("已更新样例 Logo 灯效"); return { logo_enabled: true, ...copy(logo) };
    },
    async setLogoEnabled(enabled) { logoOn = Boolean(enabled); notify("已切换样例 Logo 开关"); return { logo_enabled: logoOn, ...copy(logo) }; },
    async getLightingPolicy() { return copy(policy); },
    async saveLightingPolicy(config) {
      const next = copy(config); if (next.version !== 1) fail("未知样例策略版本"); number(next.idle_minutes, 1, 120);
      for (const [device, values] of Object.entries(next.brightness)) {
        oneOf(device, ["keyboard","lightbar","logo"]); number(values.ac,0,device === "keyboard" ? 50 : 100); number(values.dc,0,device === "keyboard" ? 50 : 100);
      }
      policy = next; notify("已保存样例灯光策略"); return copy(policy);
    },
    async getProfilesConfig() { return copy(profiles); },
    async saveProfilesConfig(config) {
      const next = copy(config);
      if (next.version !== 1 || Object.keys(next.profiles).length > 16 || next.rules.length > 16) fail("样例预设数量或版本无效");
      number(next.cooldown_seconds, 0, 300);
      for (const [name, profile] of Object.entries(next.profiles)) {
        if (!name || name.length > 80 || /[/\\]/.test(name) || ["__proto__","constructor","prototype"].includes(name)) fail("无效样例预设名称");
        validateProfile(profile);
      }
      for (const rule of next.rules) {
        if (!Object.hasOwn(next.profiles, rule.profile) || !Array.isArray(rule.match) || rule.match.length > 16) fail("样例联动规则引用无效");
      }
      profiles = next; notify("已保存样例预设与规则；不会监控真实进程"); return copy(profiles);
    },
    async getBuiltinTemplates() { return copy(templates); },
    async captureCurrentProfile(label, includeLighting, includePerformance) {
      const result: ProfileBundle = {};
      if (label) result.label = label.slice(0,200);
      if (includeLighting) result.lighting = { keyboard: copy(lighting.keyboard), lightbar: copy(lighting.lightbar), logo: copy(logo) };
      if (includePerformance) result.performance = { mode: performance.mode as "office" | "balanced" | "turbo" | "custom", ...(performance.tuning ? { tuning: copy(performance.tuning) } : {}) };
      notify("已捕获当前样例状态"); return result;
    },
    async applyProfileBundle(profile) {
      applyProfile(copy(profile)); notify("已应用样例情景预设");
      return { lighting: Object.keys(profile.lighting ?? {}), performance: profile.performance?.mode ?? null, warnings: ["仅更新本页样例"] };
    },
    async getGraphicsProfile() { return graphics; },
    async setGraphicsProfile(mode) { oneOf(mode, ["intel","on-demand","nvidia"]); graphics = mode; notify("已更新样例显卡档位；无需注销"); return graphics; },
    async getPerformanceStatus() { return { status: copy(performance), prefs: copy(performance.tuning ?? tuningDefaults) }; },
    async setPerformanceMode(mode) { setMode(mode); notify("已更新样例性能档位：" + mode); return copy(performance); },
    async setTurboVariant(variant) {
      oneOf(variant, ["quiet","extreme","off"]);
      if (performance.turbo) { performance.turbo.active = variant !== "off"; performance.turbo.variant = variant; }
      if (variant !== "off") { performance.mode = "turbo"; performance.ec_mode = "turbo"; }
      notify("已更新样例狂暴档位：" + variant); return copy(performance);
    },
    async applyPerformanceTuning(config) {
      validateTuning(config); performance.tuning = copy(config); performance.tuning_active = true; performance.mode = "custom";
      notify("已更新样例功耗与风扇曲线"); return copy(performance);
    },
    async resetPerformanceTuning() { setMode("balanced"); notify("已重置样例性能调校"); return copy(performance); },
    async getWaterCoolingLocalConfig() { return copy(water); },
    async waterCoolingRequest<T = WaterCoolingSnapshot>(req: Record<string, unknown>): Promise<T> {
      const op = String(req.op); oneOf(op, ["status","scan","connect","disconnect","reset_fault","emergency_stop","set_config"]);
      if (op === "scan") { notify("已列出预置水冷样例，未扫描蓝牙"); return { devices: [{ name: "原创水冷样例", address: SAMPLE_MAC, rssi: -45 }] } as T; }
      if (op === "connect") { if (req.mac !== SAMPLE_MAC) fail("仅支持预置样例地址"); connected = true; stopped = false; }
      if (op === "disconnect") connected = false;
      if (op === "emergency_stop") stopped = true;
      if (op === "reset_fault") stopped = false;
      if (op === "set_config") {
        const next = copy(req.config as WaterCoolingConfig);
        if (next.version !== 1 || next.mac !== SAMPLE_MAC) fail("仅支持预置水冷样例");
        oneOf(next.strategy, ["preset","manual","smart_curve","ec_follow"]);
        oneOf(next.preset, ["stop","silent","balanced","performance","turbo","max"]);
        oneOf(next.led.mode, ["off","static","breathing","colorful","breathing_colorful","mode4"]);
        oneOf(next.led.fan_policy, ["sync","body_only","freeze","split"]); rgb(next.led.color); rgb(next.led.fan_color);
        if (next.curve.points.length < 2 || next.curve.points.length > 12) fail("温控样例节点数量无效");
        for (const p of [next.manual, ...next.curve.points]) { number(p.pump_volt,0,12); number(p.pump_duty,0,100); number(p.fan_duty,0,100); }
        water = next; stopped = false;
      }
      if (op !== "status") notify("已更新水冷样例：" + op);
      return waterSnapshot() as T;
    },
  };
  return api;
}

export const api = createDemoClient(reportAction);
