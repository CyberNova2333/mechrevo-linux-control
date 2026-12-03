// SPDX-License-Identifier: AGPL-3.0-only
// MECHREVO Linux Control — see LICENSE and LICENSE-ADDITIONAL_TERMS-zh-CN.md.

import assert from "node:assert/strict";
import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { parseOptions } from "./public-demo-contract.mjs";

const args=parseOptions(process.argv.slice(2),["--directory","--url","--source-sha","--report"]);
assert.equal(Boolean(args["--directory"]) !== Boolean(args["--url"]),true,"directory or URL required");
assert.match(args["--source-sha"] ?? "",/^[a-f0-9]{40}$/);
const reportDir=path.resolve(args["--report"] ?? "");
assert.ok(args["--report"],"report directory required");
await fs.mkdir(reportDir,{recursive:false});
const module=process.env.PLAYWRIGHT_MODULE;
assert.ok(module,"PLAYWRIGHT_MODULE must identify the installed test-only package");
const {chromium}=await import(pathToFileURL(path.resolve(module)).href);
let server; let url=args["--url"];
if(args["--directory"]) {
  const directory=path.resolve(args["--directory"]);
  server=http.createServer(async(request,response)=>{
    try {
      const pathname=decodeURIComponent(new URL(request.url,"http://localhost").pathname);
      const requested=pathname==="/"?"/index.html":pathname;
      const file=path.resolve(directory,"."+requested);
      if(!file.startsWith(directory+path.sep)) throw new Error("outside artifact");
      const type=file.endsWith(".html")?"text/html":file.endsWith(".js")?"text/javascript":file.endsWith(".css")?"text/css":file.endsWith(".json")?"application/json":"text/plain";
      response.setHeader("Content-Type",type+"; charset=utf-8");
      response.end(await fs.readFile(file));
    } catch { response.statusCode=404;response.end("Not found"); }
  });
  await new Promise((resolve,reject)=>{server.once("error",reject);server.listen(0,"127.0.0.1",resolve);});
  url="http://127.0.0.1:"+server.address().port+"/";
}
assert.ok(url);
const report={sourceCommit:args["--source-sha"],url,startedAt:new Date().toISOString(),cases:[],ok:false};
const browser=await chromium.launch({headless:true,...(process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:{})});
report.browserVersion=browser.version();
function traps() {
  const calls=[];
  Object.defineProperty(window,"__demoForbiddenCalls",{value:calls});
  const reject=(name)=>{calls.push(name);throw new Error("Forbidden demo capability: "+name);};
  for(const key of ["localStorage","sessionStorage","indexedDB","__TAURI_INTERNALS__","__TAURI__"]) {
    Object.defineProperty(window,key,{configurable:true,get(){return reject(key);}});
  }
  for(const key of ["clipboard","bluetooth","usb","serial","hid"]) {
    Object.defineProperty(navigator,key,{configurable:true,get(){return reject(key);}});
  }
  for(const key of ["fetch","XMLHttpRequest","WebSocket","EventSource","Worker","SharedWorker"]) {
    Object.defineProperty(window,key,{configurable:true,value:function(){return reject(key);}});
  }
  Object.defineProperty(navigator,"sendBeacon",{configurable:true,value:()=>reject("sendBeacon")});
}
async function checkLayout(page,label,touch) {
  const geometry=await page.evaluate(()=>{
    const main=document.querySelector(".workspace-body")?.getBoundingClientRect();
    const sidebar=document.querySelector(".n-layout-sider")?.getBoundingClientRect();
    return {scrollWidth:document.documentElement.scrollWidth,innerWidth:innerWidth,
      mainTop:main?.top,mainLeft:main?.left,mainRight:main?.right,sidebarHeight:sidebar?.height,documentHeight:document.documentElement.scrollHeight};
  });
  assert.ok(geometry.scrollWidth<=geometry.innerWidth+1,label+" horizontal overflow: "+JSON.stringify(geometry));
  if(touch) {
    assert.ok(geometry.sidebarHeight<180,label+" navigation must not fill an empty page: "+JSON.stringify(geometry));
    assert.ok(geometry.mainLeft>=0 && geometry.mainRight<=geometry.innerWidth+1,label+" workspace must fit the viewport: "+JSON.stringify(geometry));
  }
  assert.ok(await page.locator(".demo-feedback").isVisible(),label+" sample feedback remains visible");
  return geometry;
}
async function runInteractive(name,viewport,touch) {
  const context=await browser.newContext({viewport,hasTouch:touch,colorScheme:"light",locale:"zh-CN"});
  await context.addInitScript(traps);
  const page=await context.newPage();page.setDefaultTimeout(12000);
  const result={name,viewport,steps:[],errors:[],failedRequests:[],externalRequests:[],layouts:[],ok:false};
  report.cases.push(result);
  const origin=new URL(url).origin;
  page.on("pageerror",(error)=>result.errors.push(error.message));
  page.on("requestfailed",(request)=>result.failedRequests.push({url:request.url(),error:request.failure()?.errorText}));
  page.on("request",(request)=>{if(new URL(request.url()).origin!==origin)result.externalRequests.push(request.url());});
  const act=async(locator)=>{await locator.scrollIntoViewIfNeeded();if(touch)await locator.tap();else await locator.click();};
  const feedback=async(text)=>{await page.waitForFunction((text)=>document.querySelector(".demo-feedback")?.textContent.includes(text),text);};
  const navigate=async(label)=>{await act(page.locator(".n-menu-item").filter({hasText:label}).first());};
  try {
    await page.goto(url,{waitUntil:"networkidle"});
    assert.equal(await page.locator('meta[name="source-commit"]').getAttribute("content"),args["--source-sha"]);
    await page.locator(".mode-card").first().waitFor();
    result.layouts.push({page:"home",...await checkLayout(page,"home",touch)});
    await page.screenshot({path:path.join(reportDir,name+"-home.png"),fullPage:true});

    await navigate("性能调校");
    await act(page.locator(".mode-card").filter({hasText:"办公模式"}).first());
    await feedback("office");
    assert.match(await page.locator(".mode-card.active").innerText(),/办公/);
    result.steps.push("real input changes the shared performance page and updates sample status");
    result.layouts.push({page:"performance",...await checkLayout(page,"performance",touch)});

    await navigate("灯光控制");
    await act(page.getByRole("button",{name:"单键自定义",exact:true}));
    await act(page.getByRole("button",{name:"全部熄灭",exact:true}));
    await feedback("样例键盘");
    const key=page.locator(".keycap").filter({hasText:/^Q$/}).first();
    const before=await key.locator(".keycap-led").getAttribute("style");
    await act(key);
    await feedback("样例键盘");
    await page.waitForFunction((before)=>{
      const button=[...document.querySelectorAll(".keycap")].find((e)=>e.textContent.trim()==="Q");
      return button?.querySelector(".keycap-led")?.getAttribute("style")!==before;
    },before);
    result.steps.push("real "+(touch?"touch":"mouse")+" paints a key in the existing 101-key matrix");
    result.layouts.push({page:"lighting",...await checkLayout(page,"lighting",touch)});
    await page.screenshot({path:path.join(reportDir,name+"-lighting.png"),fullPage:true});

    await navigate("情景预设");
    await page.getByPlaceholder("预设名称（如 coding / fps）").fill("demo-review");
    await page.getByPlaceholder("备注说明（可选）").fill("原创本页样例");
    await act(page.getByRole("button",{name:"捕获保存",exact:true}));
    await feedback("保存样例预设");
    assert.ok((await page.locator(".workspace-body").innerText()).includes("demo-review"));
    await act(page.getByRole("button",{name:"立即应用预设",exact:true}));
    await feedback("应用样例情景");
    result.steps.push("real text input captures and applies an original in-page profile");
    result.layouts.push({page:"profiles",...await checkLayout(page,"profiles",touch)});

    await navigate("冰河水冷");
    await act(page.getByRole("button",{name:/扫描/}).first());
    await feedback("未扫描蓝牙");
    await act(page.getByRole("button",{name:/^连接/}).first());
    await feedback("connect");
    assert.ok((await page.locator(".workspace-body").innerText()).includes("蓝牙已连接"));
    await act(page.getByRole("button",{name:/紧急停泵/}).first());
    await feedback("emergency_stop");
    result.steps.push("sample water device scan/connect/stop uses page state without Bluetooth");
    result.layouts.push({page:"watercooling",...await checkLayout(page,"watercooling",touch)});

    await navigate("后台服务");
    await act(page.getByRole("button",{name:"停止",exact:true}).first());
    await feedback("stop");
    await act(page.getByRole("button",{name:"启动",exact:true}).first());
    await feedback("start");
    await act(page.getByRole("button",{name:"日志",exact:true}).first());
    await page.locator(".log-pre").waitFor();
    assert.match(await page.locator(".log-pre").innerText(),/sample/);
    await act(page.getByRole("button",{name:"复制",exact:true}));
    await feedback("未操作真实设备");
    assert.match(await page.locator(".demo-feedback").innerText(),/样例日志/);
    await page.screenshot({path:path.join(reportDir,name+"-logs.png"),fullPage:true});
    await page.keyboard.press("Escape");
    await page.locator(".n-drawer").waitFor({state:"hidden"});
    result.steps.push("sample service stop/start and in-page logs work without systemd or clipboard");
    result.layouts.push({page:"services",...await checkLayout(page,"services",touch)});

    await act(page.locator(".topbar-right").getByRole("button",{name:"自动",exact:true}));
    await act(page.getByText("深色模式",{exact:true}));
    await page.waitForFunction(()=>document.documentElement.dataset.theme==="dark");
    result.steps.push("shared theme control updates only in-page preference");
    if(touch) {
      await page.setViewportSize({width:844,height:390});
      result.layouts.push({page:"landscape",...await checkLayout(page,"landscape",true)});
      await page.screenshot({path:path.join(reportDir,name+"-landscape.png"),fullPage:true});
    }
    result.forbiddenCallsBeforeReset=await page.evaluate(()=>[...window.__demoForbiddenCalls]);
    assert.deepEqual(result.forbiddenCallsBeforeReset,[]);
    await act(page.getByRole("button",{name:"重置全部样例",exact:true}));
    await page.waitForLoadState("networkidle");
    await page.waitForFunction(()=>document.documentElement.dataset.theme==="light");
    await navigate("情景预设");
    assert.ok(!(await page.locator(".workspace-body").innerText()).includes("demo-review"));
    result.forbiddenCallsAfterReset=await page.evaluate(()=>[...window.__demoForbiddenCalls]);
    assert.deepEqual(result.forbiddenCallsAfterReset,[]);
    result.steps.push("reload resets the saved sample profile and theme without persistent storage");
    assert.deepEqual(result.errors,[]);assert.deepEqual(result.failedRequests,[]);assert.deepEqual(result.externalRequests,[]);
    result.ok=true;
  } catch(error) {
    result.failure=error.stack??String(error);
    await page.screenshot({path:path.join(reportDir,name+"-failure.png"),fullPage:true}).catch(()=>{});
    await fs.writeFile(path.join(reportDir,name+"-failure.txt"),await page.locator("body").innerText().catch(()=>"" ));
    throw error;
  } finally { await context.close(); }
}
try {
  await runInteractive("desktop",{width:1440,height:1000},false);
  await runInteractive("touch-storage-denied",{width:390,height:844},true);
  const context=await browser.newContext({viewport:{width:390,height:844},javaScriptEnabled:false});
  try {
    const page=await context.newPage();await page.goto(url);
    assert.match(await page.locator("noscript").innerText(),/不连接设备/);
    assert.ok(await page.locator('noscript a[href="./LICENSE"]').isVisible());
    await page.screenshot({path:path.join(reportDir,"no-javascript.png"),fullPage:true});
    report.cases.push({name:"no-javascript",ok:true,steps:["purpose and license remain readable without scripts"]});
  } finally { await context.close(); }
  report.ok=true;
} catch(error) { report.failure=error.stack??String(error);process.exitCode=1; }
finally {
  await browser.close();if(server)await new Promise((resolve)=>server.close(resolve));
  report.finishedAt=new Date().toISOString();
  await fs.writeFile(path.join(reportDir,"report.json"),JSON.stringify(report,null,2)+"\n");
  console.log(JSON.stringify(report,null,2));
}
