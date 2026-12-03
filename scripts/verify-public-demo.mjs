// SPDX-License-Identifier: AGPL-3.0-only
// MECHREVO Linux Control — see LICENSE and LICENSE-ADDITIONAL_TERMS-zh-CN.md.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import { PROJECT, REPOSITORY, STATIC_FILES, sha256, listFiles, sourceRecords, allowedArtifactPath, parseOptions } from "./public-demo-contract.mjs";

const MAX_FILE_BYTES = 4 * 1024 * 1024;
function parse(bytes) { return JSON.parse(bytes.toString("utf8")); }
export async function verifyArtifact(read, {sourceSha, manifestSha, allowDirty = false, localPaths, root} = {}) {
  assert.match(sourceSha ?? "",/^[a-f0-9]{40}$/,"exact source SHA required");
  const raw = await read("publication-files.json");
  if (manifestSha) assert.equal(sha256(raw),manifestSha,"trusted manifest digest");
  const manifest = parse(raw);
  assert.equal(manifest.schemaVersion,1); assert.equal(manifest.project,PROJECT);
  assert.equal(manifest.sourceCommit,sourceSha); assert.match(manifest.revision,/^[a-f0-9]{64}$/);
  assert.ok(Array.isArray(manifest.files) && manifest.files.length >= STATIC_FILES.length && manifest.files.length <= 32);
  const paths = manifest.files.map((entry)=>entry.path);
  assert.equal(new Set(paths).size,paths.length,"unique publication paths");
  assert.deepEqual([...paths].sort(),paths,"sorted manifest");
  for (const path of STATIC_FILES) assert.ok(paths.includes(path),"required file: " + path);
  if (localPaths) assert.deepEqual([...paths,"publication-files.json"].sort(),[...localPaths].sort(),"complete artifact allowlist");
  let total=0; const files = new Map();
  for (const entry of manifest.files) {
    assert.ok(allowedArtifactPath(entry.path),"unexpected file: " + entry.path);
    assert.ok(Number.isInteger(entry.size) && entry.size >= 0 && entry.size <= MAX_FILE_BYTES);
    total+=entry.size; assert.ok(total<=16*1024*1024,"bounded artifact");
    assert.match(entry.sha256,/^[a-f0-9]{64}$/);
    const bytes = await read(entry.path);
    assert.equal(bytes.length,entry.size,"size: " + entry.path);
    assert.equal(sha256(bytes),entry.sha256,"digest: " + entry.path);
    files.set(entry.path,bytes);
  }
  assert.equal(files.get("CNAME").toString("utf8"),"mechrevo-linux-control.cbnv.me\n");
  const receipt = parse(files.get("source-receipt.json"));
  assert.equal(receipt.schemaVersion,1); assert.equal(receipt.project,PROJECT);
  assert.equal(receipt.repository,REPOSITORY); assert.equal(receipt.sourceCommit,sourceSha);
  assert.equal(receipt.revision,manifest.revision);
  assert.equal(typeof receipt.sourceDirty,"boolean");
  if (!allowDirty) assert.equal(receipt.sourceDirty,false,"release must use clean source");
  assert.deepEqual(receipt.capabilities,{nativeBridge:false,hardware:false,network:false,persistentStorage:false,clipboard:false});
  assert.equal(receipt.state,"original-in-page-sample");
  assert.equal(sha256(JSON.stringify(receipt.sourceFiles)),receipt.revision,"source revision");
  if (root) assert.deepEqual(receipt.sourceFiles,sourceRecords(root),"actual build source bytes");
  const graph=parse(files.get("runtime-dependencies.json"));
  assert.equal(graph.schemaVersion,1);
  for (const path of ["ui-tauri/src/App.vue","ui-tauri/src/demo/main.ts","ui-tauri/src/demo/api.ts","ui-tauri/src/demo/browser-capabilities.ts"]) {
    assert.ok(graph.sourceModules.includes(path),"shared UI / demo entry missing: " + path);
  }
  assert.ok(!graph.sourceModules.some((path)=>/src\/api\/|src-tauri/.test(path)),"native adapter excluded");
  assert.ok(graph.packages.length>0 && !graph.packages.some((entry)=>entry.name.startsWith("@tauri-apps/")));
  const notice=files.get("THIRD_PARTY_NOTICES.txt").toString("utf8");
  for (const item of graph.packages) assert.ok(notice.includes(item.name+"@"+item.version),"missing dependency notice");
  const html=files.get("index.html").toString("utf8");
  assert.ok(html.includes(sourceSha)); assert.match(html,/connect-src 'none'/); assert.match(html,/<noscript>/);
  assert.doesNotMatch(html,/<script(?![^>]*\bsrc=)[^>]*>/i,"no inline bootstrap");
  assert.doesNotMatch(html,/http-equiv=["']refresh|CNAME/i);
  for (const [path,bytes] of files) {
    if (!path.endsWith(".js")) continue;
    assert.doesNotMatch(bytes.toString("utf8"),/__TAURI(?:_INTERNALS)?__|\blocalStorage\b|\bsessionStorage\b|\bindexedDB\b|navigator\.clipboard|\bWebSocket\b|\bXMLHttpRequest\b|\bfetch\s*\(/,"forbidden runtime capability in " + path);
  }
  return {ok:true,sourceCommit:sourceSha,revision:manifest.revision,manifestSha256:sha256(raw),files:paths.length,bytes:total};
}
export async function verifyDirectory(directory, options) {
  const root=resolve(directory);
  return verifyArtifact(async(path)=>readFileSync(join(root,path)),{...options,localPaths:listFiles(root)});
}
export async function readPublicFile(base,path) {
  const controller=new AbortController(); const timer=setTimeout(()=>controller.abort(),15000);
  let reader;
  try {
    const response=await fetch(new URL(path,base),{redirect:"error",signal:controller.signal,headers:{Accept:"*/*"}});
    if (!response.ok) throw new Error("HTTP "+response.status+" for "+path);
    reader=response.body.getReader(); const chunks=[];let size=0;
    while(true) {
      const {done,value}=await reader.read(); if(done) break;
      size+=value.byteLength;
      if(size>MAX_FILE_BYTES) throw new Error("Oversize public file: "+path);
      chunks.push(Buffer.from(value));
    }
    return Buffer.concat(chunks);
  } finally { clearTimeout(timer); if(reader) await reader.cancel().catch(()=>{}); }
}
if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const options=parseOptions(process.argv.slice(2),["--directory","--url","--source-sha","--manifest-sha","--source-root"],["--allow-dirty"]);
  if(Boolean(options["--directory"])===Boolean(options["--url"])) throw new Error("Choose one directory or fixed URL");
  const config={sourceSha:options["--source-sha"],manifestSha:options["--manifest-sha"],allowDirty:options["--allow-dirty"]===true,root:options["--source-root"]};
  let result;
  if(options["--url"]) {
    assert.ok(["https://cybernova2333.github.io/mechrevo-linux-control/","https://mechrevo-linux-control.cbnv.me/"].includes(options["--url"]),"only project fixed publication URLs");
    assert.match(config.manifestSha ?? "",/^[a-f0-9]{64}$/,"live verification needs trusted manifest digest");
    assert.equal(config.allowDirty,false);
    result=await verifyArtifact((path)=>readPublicFile(options["--url"],path),config);
  } else result=await verifyDirectory(options["--directory"],config);
  console.log(JSON.stringify({...result,...(options["--url"]?{url:options["--url"]}:{})},null,2));
}
