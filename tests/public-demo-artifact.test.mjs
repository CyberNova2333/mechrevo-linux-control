// SPDX-License-Identifier: AGPL-3.0-only
// MECHREVO Linux Control — see LICENSE and LICENSE-ADDITIONAL_TERMS-zh-CN.md.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { sha256,listFiles } from "../scripts/public-demo-contract.mjs";
import { verifyArtifact } from "../scripts/verify-public-demo.mjs";
const directory=process.env.PUBLIC_DEMO_TEST_SITE;
assert.ok(directory,"PUBLIC_DEMO_TEST_SITE must point at an actual complete built artifact");
const original=new Map(listFiles(directory).map((path)=>[path,readFileSync(join(directory,path))]));
const sourceSha=JSON.parse(original.get("source-receipt.json")).sourceCommit;
function reader(files) { return async(path)=>{assert.ok(files.has(path));return files.get(path);}; }
function replaceContent(files,path,bytes) {
  files.set(path,Buffer.from(bytes));
  const manifest=JSON.parse(files.get("publication-files.json"));
  const entry=manifest.files.find((value)=>value.path===path);
  entry.size=files.get(path).length;entry.sha256=sha256(files.get(path));
  files.set("publication-files.json",Buffer.from(JSON.stringify(manifest)));
}
const options={sourceSha,allowDirty:process.env.PUBLIC_DEMO_ALLOW_DIRTY==="true"};

test("the exact built artifact satisfies its complete list, provenance and boundary",async()=>{
  const result=await verifyArtifact(reader(original),{...options,localPaths:[...original.keys()]});
  assert.equal(result.ok,true);
});
test("a changed byte is rejected even when the fixed source identity is unchanged",async()=>{
  const files=new Map(original);files.set("index.html",Buffer.concat([files.get("index.html"),Buffer.from("changed")]));
  await assert.rejects(verifyArtifact(reader(files),options),/size|digest/);
});
test("an extra file cannot enter a local publication artifact",async()=>{
  await assert.rejects(verifyArtifact(reader(original),{...options,localPaths:[...original.keys(),"private.txt"]}),/allowlist/);
});
test("native capability injection is rejected even with a matching file digest",async()=>{
  const files=new Map(original);const js=[...files.keys()].find((p)=>p.endsWith(".js"));
  replaceContent(files,js,files.get(js).toString()+";globalThis.__TAURI_INTERNALS__;");
  await assert.rejects(verifyArtifact(reader(files),options),/forbidden runtime capability/);
});
test("a changed source list or wrong source SHA cannot masquerade as the fixed release",async()=>{
  const files=new Map(original);const receipt=JSON.parse(files.get("source-receipt.json"));
  receipt.sourceFiles[0].sha256="0".repeat(64);
  replaceContent(files,"source-receipt.json",JSON.stringify(receipt));
  await assert.rejects(verifyArtifact(reader(files),options),/source revision/);
  await assert.rejects(verifyArtifact(reader(original),{...options,sourceSha:"0".repeat(40)}));
});
