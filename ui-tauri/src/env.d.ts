// SPDX-License-Identifier: Apache-2.0
// This file is part of MECHREVO Linux Control and is licensed under Apache-2.0 (see LICENSE and NOTICE).
/// <reference types="vite/client" />

declare module "*.vue" {
  import type { DefineComponent } from "vue";
  const component: DefineComponent<Record<string, unknown>, Record<string, unknown>, unknown>;
  export default component;
}
