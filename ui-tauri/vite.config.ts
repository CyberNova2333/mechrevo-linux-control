// SPDX-License-Identifier: Apache-2.0
// This file is part of MECHREVO Linux Control and is licensed under Apache-2.0 (see LICENSE and NOTICE).
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { resolve } from "node:path";
import { publicDemoPlugin } from "./public-demo.vite.mjs";

const host = process.env.TAURI_DEV_HOST;

export default defineConfig(({ mode }) => {
  const demo = mode === "public-demo";
  const source = process.env.DEMO_SOURCE_COMMIT ?? "";
  if (demo && !/^[a-f0-9]{40}$/.test(source)) throw new Error("Demo requires an exact source commit");
  return {
  ...(demo ? { base: "./", define: { __DEMO_SOURCE_COMMIT__: JSON.stringify(source) } } : {}),
  plugins: demo ? [publicDemoPlugin(), vue()] : [vue()],
  clearScreen: false,
  server: {
    port: 1420,
    strictPort: true,
    host: host || false,
    hmr: host
      ? {
          protocol: "ws",
          host,
          port: 1421,
        }
      : undefined,
    watch: {
      ignored: ["**/src-tauri/**"],
    },
  },
  build: {
    ...(demo ? { modulePreload: false, rollupOptions: { input: resolve(import.meta.dirname, "demo.html") } } : {}),
    target: ["es2021", "chrome105", "safari15"],
    minify: "esbuild",
    sourcemap: false,
  },
  };
});
