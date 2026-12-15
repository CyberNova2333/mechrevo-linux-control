// SPDX-License-Identifier: Apache-2.0
// This file is part of MECHREVO Linux Control and is licensed under Apache-2.0 (see LICENSE and NOTICE).

fn main() {
    println!("cargo:rerun-if-changed=../dist");
    println!("cargo:rerun-if-changed=../dist/index.html");
    tauri_build::build()
}
