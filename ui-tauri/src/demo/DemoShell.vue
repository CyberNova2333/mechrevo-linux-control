<!-- SPDX-License-Identifier: AGPL-3.0-only -->
<!-- MECHREVO Linux Control — see LICENSE and LICENSE-ADDITIONAL_TERMS-zh-CN.md. -->
<script setup lang="ts">
import { onMounted, onUnmounted, shallowRef } from "vue";
import App from "../App.vue";
import { subscribeActions, type DemoAction } from "./feedback";

declare const __DEMO_SOURCE_COMMIT__: string;
const source = __DEMO_SOURCE_COMMIT__;
const sourceUrl = "https://github.com/CyberNova2333/mechrevo-linux-control/tree/" + source;
const action = shallowRef<DemoAction>({ sequence: 0, message: "正在载入原创样例…" });
let unsubscribe: (() => void) | undefined;
onMounted(() => { unsubscribe = subscribeActions((next) => { action.value = next; }); });
onUnmounted(() => { unsubscribe?.(); });
function reset() { window.location.reload(); }
</script>

<template>
  <div class="demo-shell">
    <header class="demo-banner">
      <div>
        <strong>公开样例 · 仅本页生效</strong>
        <p>复用真实控制界面；温度、设备、日志均为原创固定样例。操作不会连接硬件、扫描蓝牙或执行系统命令，刷新后重置。</p>
        <span lang="en">Interactive UI with original sample data. No device access. Changes reset on reload.</span>
      </div>
      <div class="demo-links">
        <button type="button" @click="reset">重置全部样例</button>
        <a :href="sourceUrl" target="_blank" rel="noopener noreferrer">源码 {{ source.slice(0, 12) }}</a>
        <a href="./THIRD_PARTY_NOTICES.txt">许可与署名</a>
      </div>
    </header>
    <div class="demo-feedback" role="status" aria-live="polite" :data-sequence="action.sequence">{{ action.message }}</div>
    <div class="demo-application"><App /></div>
    <footer class="demo-footer">
      CyberNova · MECHREVO Linux Control · 独立开源项目，与机械革命官方无隶属或背书关系。
      <a href="./LICENSE">GNU AGPLv3</a> · <a href="./LICENSE-ADDITIONAL_TERMS-zh-CN.md">项目附加条款</a> ·
      <a href="./LICENSE-ADDITIONAL_TERMS-en.md" lang="en">Additional terms</a> ·
      <a href="./source-receipt.json">来源回执</a> · <a :href="sourceUrl + '/README.md'" target="_blank" rel="noopener noreferrer">原生安装说明</a>
    </footer>
  </div>
</template>
