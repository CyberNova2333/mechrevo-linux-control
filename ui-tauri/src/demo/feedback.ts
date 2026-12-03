// SPDX-License-Identifier: AGPL-3.0-only
// MECHREVO Linux Control — see LICENSE and LICENSE-ADDITIONAL_TERMS-zh-CN.md.

export interface DemoAction { sequence: number; message: string; }
let current: DemoAction = { sequence: 0, message: "原创固定样例已载入；所有操作仅影响本页内存。" };
const listeners = new Set<(action: DemoAction) => void>();

export function reportAction(message: string): void {
  current = { sequence: current.sequence + 1, message: "演示：" + message + "（未操作真实设备）" };
  for (const listener of listeners) listener({ ...current });
}

export function subscribeActions(listener: (action: DemoAction) => void): () => void {
  listeners.add(listener);
  listener({ ...current });
  return () => { listeners.delete(listener); };
}
