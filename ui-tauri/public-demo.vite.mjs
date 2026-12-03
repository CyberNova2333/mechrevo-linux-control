// SPDX-License-Identifier: AGPL-3.0-only
// MECHREVO Linux Control — see LICENSE and LICENSE-ADDITIONAL_TERMS-zh-CN.md.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const uiRoot = dirname(fileURLToPath(import.meta.url));
export const demoAliases = new Map([
  [resolve(uiRoot, "src/api/tauri.ts"), resolve(uiRoot, "src/demo/api.ts")],
  [resolve(uiRoot, "src/api/browser-capabilities.ts"), resolve(uiRoot, "src/demo/browser-capabilities.ts")],
]);
export function resolveDemoAlias(source, importer) {
  if (!importer || !source.startsWith(".")) return null;
  const target = resolve(dirname(importer.split("?")[0]), source);
  return demoAliases.get(target) ?? demoAliases.get(target + ".ts") ?? null;
}
function packageRoot(id) {
  let path = dirname(id);
  while (path.includes("node_modules")) {
    if (existsSync(join(path, "package.json"))) {
      const meta = JSON.parse(readFileSync(join(path,"package.json"),"utf8"));
      if (typeof meta.name === "string" && typeof meta.version === "string") return path;
    }
    const parent = dirname(path);
    if (parent === path) break;
    path = parent;
  }
  throw new Error("Cannot identify bundled package: " + id);
}
export function publicDemoPlugin() {
  return {
    name: "mechrevo-public-demo-boundary",
    enforce: "pre",
    resolveId(source, importer) { return resolveDemoAlias(source, importer); },
    generateBundle(_options, bundle) {
      const ids = [...this.getModuleIds()].map((id) => id.split("?")[0]).filter((id) => !id.startsWith("\0"));
      const packages = new Map();
      const sourceModules = new Set();
      for (const id of ids) {
        if (/@tauri-apps|src-tauri|[/\\]src[/\\]api[/\\](?:tauri|browser-capabilities)\.ts$/.test(id)) {
          throw new Error("Native capability reached public bundle: " + id);
        }
        if (id.includes("/node_modules/")) {
          const root = packageRoot(id);
          const meta = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
          const key = meta.name + "@" + meta.version;
          if (packages.has(key)) continue;
          const licenseFiles = readdirSync(root).filter((name) => /^(?:licen[cs]e|copying|notice)(?:[.\-_].*)?$/i.test(name)).sort();
          const texts = licenseFiles.map((name) => ({ name, text: readFileSync(join(root, name), "utf8") }));
          if (!licenseFiles.some((name) => /^(?:licen[cs]e|copying)/i.test(name))) {
            const supplementRoot = resolve(uiRoot, "../licenses/public-demo");
            const supplements = JSON.parse(readFileSync(join(supplementRoot,"sources.json"),"utf8")).supplements;
            const supplement = supplements[key];
            if (!supplement || meta.license !== "MIT") throw new Error("Bundled dependency has no complete license: " + key);
            if (key === "vdirs@0.1.8") {
              const metadata = readFileSync(join(root,"package.json"));
              if (createHash("sha256").update(metadata).digest("hex") !== supplement.packageJsonSha256 ||
                  !metadata.equals(readFileSync(join(supplementRoot,supplement.metadata)))) {
                throw new Error("vdirs metadata differs from the reviewed license declaration");
              }
              texts.push({ name: supplement.metadata, text: metadata.toString("utf8") });
            } else if (!["css-render@0.15.14","@css-render/plugin-bem@0.15.14","@css-render/vue3-ssr@0.15.14"].includes(key)) throw new Error("Unreviewed license supplement");
            texts.push({ name: supplement.file, text: readFileSync(join(supplementRoot,supplement.file),"utf8") });
          }
          packages.set(key, { name: meta.name, version: meta.version, license: meta.license ?? "See full text", texts });
        } else if (id.startsWith(uiRoot + "/src/")) {
          sourceModules.add("ui-tauri/" + relative(uiRoot, id));
        }
      }
      for (const value of Object.values(bundle)) {
        if (value.type === "chunk" && (value.imports.some((id) => !Object.hasOwn(bundle, id)) || value.dynamicImports.some((id) => !Object.hasOwn(bundle, id)))) {
          throw new Error("Public bundle contains an external module");
        }
      }
      const entries = [...packages.values()].sort((a,b) => a.name.localeCompare(b.name, "en"));
      this.emitFile({ type: "asset", fileName: "runtime-dependencies.json", source: JSON.stringify({
        schemaVersion: 1, sourceModules: [...sourceModules].sort(),
        packages: entries.map(({ name,version,license,texts }) => ({ name,version,license,licenseFiles: texts.map((v) => v.name) })),
      }, null, 2) + "\n" });
      this.emitFile({ type: "asset", fileName: "THIRD_PARTY_NOTICES.txt", source:
        "MECHREVO Linux Control public demo\nOnly dependencies included in the browser module graph are listed below.\nOriginal licenses apply; project additional terms do not relicense third-party code.\n\n" +
        entries.map((entry) => "===== " + entry.name + "@" + entry.version + " =====\n" +
          entry.texts.map((item) => "--- " + item.name + " ---\n" + item.text).join("\n\n")).join("\n\n") + "\n" });
    },
  };
}
