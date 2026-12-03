// SPDX-License-Identifier: AGPL-3.0-only
// MECHREVO Linux Control — see LICENSE and LICENSE-ADDITIONAL_TERMS-zh-CN.md.

/** Native/browser defaults. Access stays inside each call so existing callers catch failures. */
export const preferences = {
  getItem(key: string): string | null { return localStorage.getItem(key); },
  setItem(key: string, value: string): void { localStorage.setItem(key, value); },
};

export async function copyLogText(text: string): Promise<string> {
  await navigator.clipboard.writeText(text);
  return "已复制日志到剪贴板";
}
