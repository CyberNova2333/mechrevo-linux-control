// SPDX-License-Identifier: AGPL-3.0-only
// MECHREVO Linux Control — see LICENSE and LICENSE-ADDITIONAL_TERMS-zh-CN.md.

import { mkdtempSync, mkdirSync, existsSync, readFileSync, writeFileSync, renameSync, rmSync, copyFileSync } from "node:fs";
import { resolve, dirname, join, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync, spawnSync } from "node:child_process";
import assert from "node:assert/strict";
import { PROJECT, REPOSITORY, LICENSE_FILES, sha256, listFiles, sourceRecords, allowedArtifactPath, parseOptions } from "./public-demo-contract.mjs";
import { verifyDirectory } from "./verify-public-demo.mjs";

export async function buildPublicDemo({output,sourceSha,allowDirty=false}) {
  const root=resolve(dirname(fileURLToPath(import.meta.url)),"..");
  assert.match(sourceSha ?? "",/^[a-f0-9]{40}$/,"exact source SHA required");
  const head=execFileSync("git",["rev-parse","HEAD"],{cwd:root,encoding:"utf8"}).trim();
  assert.equal(head,sourceSha,"source SHA must equal checked-out HEAD");
  const sourceDirty=execFileSync("git",["status","--porcelain","--untracked-files=all"],{cwd:root,encoding:"utf8"}).trim().length>0;
  if(sourceDirty && !allowDirty) throw new Error("Uncommitted source cannot be released");
  assert.ok(output,"explicit output directory required");
  const target=resolve(output);
  assert.ok(target!==root && !target.startsWith(root+"/"),"artifact must be outside source tree");
  if(existsSync(target)) throw new Error("Refusing to overwrite output: "+target);
  mkdirSync(dirname(target),{recursive:true});
  const stage=mkdtempSync(join(dirname(target),"."+basename(target)+".build-"));
  const sourceFiles=sourceRecords(root);
  const revision=sha256(JSON.stringify(sourceFiles));
  try {
    const build=spawnSync("pnpm",["exec","vite","build","--mode","public-demo","--outDir",stage],{
      cwd:join(root,"ui-tauri"),env:{...process.env,DEMO_SOURCE_COMMIT:sourceSha},stdio:["ignore","pipe","pipe"],encoding:"utf8",maxBuffer:4*1024*1024,timeout:120000,
    });
    process.stderr.write(build.stdout ?? ""); process.stderr.write(build.stderr ?? "");
    if(build.status!==0) throw new Error("Public Vite build failed: "+(build.error?.message??build.status));
    renameSync(join(stage,"demo.html"),join(stage,"index.html"));
    const html=readFileSync(join(stage,"index.html"),"utf8");
    writeFileSync(join(stage,"index.html"),html.replace("</head>",'  <meta name="source-commit" content="'+sourceSha+'" />\n</head>'));
    for(const name of LICENSE_FILES) copyFileSync(join(root,name),join(stage,name));
    writeFileSync(join(stage,".nojekyll"),"");
    copyFileSync(join(root,"public-demo/CNAME"),join(stage,"CNAME"));
    const receipt={schemaVersion:1,project:PROJECT,repository:REPOSITORY,sourceCommit:sourceSha,sourceDirty,
      revision,state:"original-in-page-sample",
      capabilities:{nativeBridge:false,hardware:false,network:false,persistentStorage:false,clipboard:false},sourceFiles};
    writeFileSync(join(stage,"source-receipt.json"),JSON.stringify(receipt,null,2)+"\n");
    const paths=listFiles(stage);
    for(const path of paths) if(!allowedArtifactPath(path)) throw new Error("Unapproved build file: "+path);
    const files=paths.map((path)=>{const bytes=readFileSync(join(stage,path));return {path,size:bytes.length,sha256:sha256(bytes)};});
    writeFileSync(join(stage,"publication-files.json"),JSON.stringify({schemaVersion:1,project:PROJECT,sourceCommit:sourceSha,revision,files},null,2)+"\n");
    assert.deepEqual(sourceRecords(root),sourceFiles,"source changed during build");
    const result=await verifyDirectory(stage,{sourceSha,allowDirty,root});
    if(existsSync(target)) throw new Error("Output appeared during build");
    renameSync(stage,target);
    return {...result,sourceDirty,output:target};
  } finally { rmSync(stage,{recursive:true,force:true}); }
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const args=parseOptions(process.argv.slice(2),["--output","--source-sha"],["--allow-dirty"]);
  console.log(JSON.stringify(await buildPublicDemo({output:args["--output"],sourceSha:args["--source-sha"],allowDirty:args["--allow-dirty"]===true}),null,2));
}
