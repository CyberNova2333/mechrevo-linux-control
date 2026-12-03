// SPDX-License-Identifier: AGPL-3.0-only
// MECHREVO Linux Control — see LICENSE and LICENSE-ADDITIONAL_TERMS-zh-CN.md.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import vm from "node:vm";
import { resolveDemoAlias, publicDemoPlugin } from "../ui-tauri/public-demo.vite.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(resolve(root, "ui-tauri/package.json"));
const ts = require("typescript");
function loadTS(path, imports = {}, globals = {}) {
  const code = ts.transpileModule(readFileSync(resolve(root,path),"utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const exports = {};
  vm.runInNewContext(code, { exports, require(name) {
    if (!Object.hasOwn(imports,name)) throw new Error("Unexpected runtime import: " + name);
    return imports[name];
  }, ...globals }, { filename: path, timeout: 2000 });
  return exports;
}
function client() {
  const actions = [];
  const { createDemoClient } = loadTS("ui-tauri/src/demo/api.ts", { "./feedback": { reportAction() {} } });
  return { api: createDemoClient((message) => actions.push(message)), actions };
}
const plain = (value) => JSON.parse(JSON.stringify(value));

test("demo API has the exact native callable surface without importing the native bridge", () => {
  const calls = [];
  const native = loadTS("ui-tauri/src/api/tauri.ts", { "@tauri-apps/api/core": { invoke: (...args) => { calls.push(args); return Promise.resolve(); } } }).api;
  const { api } = client();
  assert.deepEqual(Object.keys(api).sort(), Object.keys(native).sort());
  native.getSystemInfo(); native.setPerformanceMode("office"); native.waterCoolingRequest({ op: "status" });
  assert.deepEqual(plain(calls), [["get_system_info"], ["set_performance_mode",{mode:"office"}], ["watercooling_request",{req:{op:"status"}}]]);
});

test("native preference and clipboard defaults preserve values, success text and thrown errors", async () => {
  const values = new Map(); const copies = [];
  const native = loadTS("ui-tauri/src/api/browser-capabilities.ts", {}, {
    localStorage: { getItem: (key) => values.get(key) ?? null, setItem: (key,value) => values.set(key,value) },
    navigator: { clipboard: { writeText: async (value) => { copies.push(value); } } },
  });
  native.preferences.setItem("theme","dark");
  assert.equal(native.preferences.getItem("theme"),"dark");
  assert.equal(await native.copyLogText("one\ntwo"),"已复制日志到剪贴板");
  assert.deepEqual(copies,["one\ntwo"]);
  const error = new Error("blocked");
  const denied = loadTS("ui-tauri/src/api/browser-capabilities.ts", {}, {
    localStorage: { getItem() { throw error; }, setItem() { throw error; } },
    navigator: { clipboard: { writeText: async () => { throw error; } } },
  });
  assert.throws(() => denied.preferences.getItem("theme"), (e) => e === error);
  assert.throws(() => denied.preferences.setItem("theme","light"), (e) => e === error);
  await assert.rejects(denied.copyLogText("a"), (e) => e === error);
});

test("alias only matches the two exact production capability files", () => {
  assert.equal(resolveDemoAlias("./api/tauri",resolve(root,"ui-tauri/src/App.vue")),resolve(root,"ui-tauri/src/demo/api.ts"));
  assert.equal(resolveDemoAlias("../api/browser-capabilities",resolve(root,"ui-tauri/src/pages/ServicesPage.vue")),resolve(root,"ui-tauri/src/demo/browser-capabilities.ts"));
  assert.equal(resolveDemoAlias("./api/tauri",resolve(root,"unrelated/App.vue")),null);
  assert.equal(resolveDemoAlias("@tauri-apps/api/core",resolve(root,"ui-tauri/src/App.vue")),null);
  assert.equal(resolveDemoAlias("./api/tauri-other",resolve(root,"ui-tauri/src/App.vue")),null);
});

test("performance updates stay in one isolated client and return detached state", async () => {
  const a=client(),b=client();
  await a.api.setPerformanceMode("office");
  const result=await a.api.getPerformanceStatus(); result.status.mode="tampered";
  assert.equal((await a.api.getPerformanceStatus()).status.mode,"office");
  assert.equal((await b.api.getPerformanceStatus()).status.mode,"balanced");
  await assert.rejects(a.api.setPerformanceMode("shell"),/演示/);
  assert.equal((await a.api.getPerformanceStatus()).status.mode,"office");
  assert.match(a.actions.at(-1),/office/);
});

test("lighting matrix, power convention and rejected input preserve committed sample state", async () => {
  const {api}=client();
  const matrix=await api.getMatrixPreset("gradient",[100,200,255]);
  assert.equal(matrix.length,126); assert.equal((await api.pollKeyboardHw()).power,0);
  await api.applyLighting("keyboard",{mode:"matrix",matrix,brightness:20});
  matrix[0][0]=255;
  assert.equal((await api.getLightingState("keyboard")).saved.matrix[0][0],0);
  await assert.rejects(api.applyLighting("keyboard",{mode:"matrix",matrix:[]}),/126/);
  assert.equal((await api.getLightingState("keyboard")).saved.matrix.length,126);
  await api.allLightsOff();
  assert.equal((await api.pollKeyboardHw()).power,1);
  assert.equal((await api.pollKeyboardHw()).mode_name,"off");
  assert.equal((await api.getLogoStatus()).hardware.logo_enabled,false);
});

test("profile capture and apply change sample settings; process rules never execute", async () => {
  const {api,actions}=client();
  await api.setPerformanceMode("office");
  const bundle=await api.captureCurrentProfile("original",true,true);
  const config=await api.getProfilesConfig();
  config.profiles.original=bundle;
  config.rules=[{name:"sample",enabled:true,match:["sample-app"],profile:"original"}];
  await api.saveProfilesConfig(config);
  await api.setPerformanceMode("balanced");
  await api.applyProfileBundle((await api.getProfilesConfig()).profiles.original);
  assert.equal((await api.getPerformanceStatus()).status.mode,"office");
  assert.ok(actions.some((message)=>message.includes("不会监控真实进程")));
  config.profiles.bad={performance:{mode:"shell"}};
  await assert.rejects(api.saveProfilesConfig(config),/演示/);
  assert.equal(Object.hasOwn((await api.getProfilesConfig()).profiles,"bad"),false);
});

test("service controls and logs are limited to original sample units", async () => {
  const {api}=client(); const [item]=await api.listServices();
  assert.equal(item.main_pid,0);
  await api.controlService(item.unit,"stop");
  assert.equal((await api.listServices())[0].running,false);
  await api.controlService(item.unit,"restart");
  assert.equal((await api.listServices())[0].restarts,1);
  assert.match((await api.getServiceLogs(item.unit)).warning,/未读取/);
  await assert.rejects(api.controlService("sshd.service","stop"),/预置样例/);
  await assert.rejects(api.controlService(item.unit,"exec"),/不支持/);
});

test("water sample scan, connection, settings and emergency-stop never need Bluetooth", async () => {
  const {api}=client();
  assert.equal((await api.waterCoolingRequest({op:"status"})).connected,false);
  const scan=await api.waterCoolingRequest({op:"scan"});
  const mac=scan.devices[0].address;
  await api.waterCoolingRequest({op:"connect",mac});
  const config=await api.getWaterCoolingLocalConfig(); config.preset="silent";
  const saved=await api.waterCoolingRequest({op:"set_config",config});
  assert.equal(saved.applied.pump_volt,7);
  assert.equal((await api.waterCoolingRequest({op:"emergency_stop"})).applied.pump_volt,0);
  await assert.rejects(api.waterCoolingRequest({op:"connect",mac:"AA:BB:CC:DD:EE:FF"}),/预置样例/);
  await assert.rejects(api.waterCoolingRequest({op:"exec",command:"id"}),/不支持/);
  assert.equal((await api.waterCoolingRequest({op:"disconnect"})).connected,false);
});

test("demo theme and log feedback work with no storage, clipboard or browser globals", async () => {
  const messages=[];
  const create=()=>loadTS("ui-tauri/src/demo/browser-capabilities.ts",{"./feedback":{reportAction:(s)=>messages.push(s)}});
  const a=create(); a.preferences.setItem("mechrevo-theme-pref","dark");
  assert.equal(a.preferences.getItem("mechrevo-theme-pref"),"dark");
  assert.equal(create().preferences.getItem("mechrevo-theme-pref"),null);
  assert.match(await a.copyLogText("sample"),/未访问剪贴板/);
  assert.equal(messages.length,1);
});

test("demo input omits native bootstrap and persists a truthful no-JavaScript disclosure", () => {
  const html=readFileSync(resolve(root,"ui-tauri/demo.html"),"utf8");
  assert.match(html,/connect-src 'none'/);
  assert.match(html,/未|不连接设备/);
  assert.match(html,/<noscript>/);
  assert.doesNotMatch(html,/localStorage|src\/main\.ts|@tauri/);
  const native=readFileSync(resolve(root,"ui-tauri/index.html"),"utf8");
  assert.match(native,/localStorage\.getItem/);
  assert.match(native,/src="\/src\/main\.ts"/);
});

test("bundle guard rejects a native adapter even if a consumer would tree-shake it", () => {
  const plugin=publicDemoPlugin();
  assert.throws(()=>plugin.generateBundle.call({
    getModuleIds:()=>[resolve(root,"ui-tauri/src/api/tauri.ts")],
    emitFile(){throw new Error("must fail before emission");},
  },{},{}),/Native capability reached/);
});

test("license exceptions reject changed vdirs metadata and unrelated missing licenses", () => {
  const temp=mkdtempSync(resolve(tmpdir(),"mechrevo-license-test-"));
  try {
    const directory=resolve(temp,"node_modules/vdirs");mkdirSync(directory,{recursive:true});
    const meta={name:"vdirs",version:"0.1.8",license:"MIT",author:"different"};
    writeFileSync(resolve(directory,"package.json"),JSON.stringify(meta));
    const plugin=publicDemoPlugin();
    const context={getModuleIds:()=>[resolve(directory,"index.js")],emitFile(){throw new Error("must fail before emission");}};
    assert.throws(()=>plugin.generateBundle.call(context,{},{}),/vdirs metadata differs/);
    writeFileSync(resolve(directory,"package.json"),JSON.stringify({name:"unreviewed",version:"1.0.0",license:"MIT"}));
    assert.throws(()=>plugin.generateBundle.call(context,{},{}),/no complete license/);
  } finally {rmSync(temp,{recursive:true,force:true});}
});

test("sample presets differ meaningfully and water values do not depend on object key order", async () => {
  const {api}=client();
  const patterns=await Promise.all(["gaming","wasd_fps","zones","rainbow_grid","gradient"].map((p)=>api.getMatrixPreset(p,[0,200,255])));
  assert.equal(new Set(patterns.map((p)=>JSON.stringify(p))).size,5);
  assert.deepEqual(plain(patterns[1][45]),[0,200,255]); // W
  assert.deepEqual(plain(patterns[1][0]),[8,12,20]);
  const config=await api.getWaterCoolingLocalConfig();
  await api.waterCoolingRequest({op:"connect",mac:config.mac});
  config.strategy="manual";config.manual={fan_duty:45,pump_duty:70,pump_volt:8};
  const result=await api.waterCoolingRequest({op:"set_config",config});
  assert.deepEqual(plain(result.applied),{pump_volt:8,pump_duty:70,fan_duty:45});
  config.strategy="ec_follow";
  assert.equal((await api.waterCoolingRequest({op:"set_config",config})).applied.pump_volt,0);
});
