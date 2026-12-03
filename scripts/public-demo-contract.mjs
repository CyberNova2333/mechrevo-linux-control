// SPDX-License-Identifier: AGPL-3.0-only
// MECHREVO Linux Control — see LICENSE and LICENSE-ADDITIONAL_TERMS-zh-CN.md.

import { createHash } from "node:crypto";
import { lstatSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

export const PROJECT = "mechrevo-linux-control";
export const REPOSITORY = "https://github.com/CyberNova2333/" + PROJECT;
export const LICENSE_FILES = ["LICENSE","LICENSE-ADDITIONAL_TERMS-zh-CN.md","LICENSE-ADDITIONAL_TERMS-en.md","IMPLEMENTATION-GUIDE.zh-en.md","ASSETS_LICENSES.md"];
export const STATIC_FILES = ["CNAME",".nojekyll","index.html","source-receipt.json","runtime-dependencies.json","THIRD_PARTY_NOTICES.txt",...LICENSE_FILES];
export const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
export function listFiles(root, prefix = "") {
  const result = [];
  for (const name of readdirSync(join(root,prefix)).sort()) {
    const path = prefix ? prefix + "/" + name : name;
    const info = lstatSync(join(root,path));
    if (info.isSymbolicLink()) throw new Error("Symlink is not publishable: " + path);
    if (info.isDirectory()) result.push(...listFiles(root,path));
    else if (info.isFile()) result.push(path);
    else throw new Error("Non-regular file: " + path);
  }
  return result;
}
export function sourceRecords(root) {
  const paths = [...LICENSE_FILES,"README.md","docs/public-demo.md",
    "ui-tauri/package.json","ui-tauri/pnpm-lock.yaml","ui-tauri/tsconfig.json","ui-tauri/vite.config.ts",
    "ui-tauri/public-demo.vite.mjs","ui-tauri/demo.html","public-demo/CNAME",
    "scripts/public-demo-contract.mjs","scripts/build-public-demo.mjs","scripts/verify-public-demo.mjs",
    "scripts/check-public-demo-browser.mjs","tests/public-demo.test.mjs","tests/public-demo-artifact.test.mjs",
    ".github/workflows/public-demo.yml",
    ...listFiles(join(root,"ui-tauri/src")).map((path) => "ui-tauri/src/" + path),
    ...listFiles(join(root,"licenses/public-demo")).map((path) => "licenses/public-demo/" + path),
  ].sort();
  return paths.map((path) => {
    const full=join(root,path);
    if (!lstatSync(full).isFile() || lstatSync(full).isSymbolicLink()) throw new Error("Non-regular source input: "+path);
    const bytes=readFileSync(full); return {path,size:bytes.length,sha256:sha256(bytes)};
  });
}
export function allowedArtifactPath(path) {
  return STATIC_FILES.includes(path) || /^assets\/[A-Za-z0-9_-]+\.(?:js|css)$/.test(path);
}
export function parseOptions(args, names, flags = []) {
  const result = {};
  for (let i=0;i<args.length;i++) {
    const name=args[i];
    if (Object.hasOwn(result,name)) throw new Error("Duplicate option " + name);
    if (flags.includes(name)) result[name]=true;
    else if (names.includes(name) && args[i+1] && !args[i+1].startsWith("--")) result[name]=args[++i];
    else throw new Error("Unknown or incomplete option " + name);
  }
  return result;
}
