// SPDX-License-Identifier: Apache-2.0
// This file is part of MECHREVO Linux Control and is licensed under Apache-2.0 (see LICENSE and NOTICE).

use mechrevo_system_daemon::lifecycle::run_live;
use serde_json::json;
use std::process::ExitCode;

fn main() -> ExitCode {
    let args: Vec<String> = std::env::args().skip(1).collect();
    if args.len() != 1 || !matches!(args[0].as_str(), "prepare" | "pre" | "post") {
        println!(
            "{}",
            json!({"ok": false, "error": "Usage: mechrevo-turbo-lifecycle prepare|pre|post"})
        );
        return ExitCode::FAILURE;
    }
    match run_live(&args[0]) {
        Ok(res) => {
            println!("{}", json!({"ok": true, "result": res}));
            ExitCode::SUCCESS
        }
        Err(err) => {
            println!("{}", json!({"ok": false, "error": err}));
            ExitCode::FAILURE
        }
    }
}
