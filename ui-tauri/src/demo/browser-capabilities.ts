// SPDX-License-Identifier: AGPL-3.0-only
// MECHREVO Linux Control — see LICENSE and LICENSE-ADDITIONAL_TERMS-zh-CN.md.

import { reportAction } from "./feedback";
const values = new Map<string, string>();
const keys = new Set(["mechrevo-theme-pref", "mechrevo-os-theme-cache"]);
export const preferences = {
  getItem(key: string): string | null { return values.get(key) ?? null; },
  setItem(key: string, value: string): void {
    if (!keys.has(key)) throw new Error("演示仅支持本页主题偏好");
    values.set(key, value);
  },
};

export async function copyLogText(_text: string): Promise<string> {
  reportAction("样例日志已保留在当前文本区，可手动选中");
  return "演示日志可在上方手动选中；未访问剪贴板";
}
