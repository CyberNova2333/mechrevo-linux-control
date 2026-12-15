// SPDX-License-Identifier: Apache-2.0
// This file is part of MECHREVO Linux Control and is licensed under Apache-2.0 (see LICENSE and NOTICE).

use mechrevo_system_daemon::profile_helper::run_cli;
use serde_json::{json, Value};
use std::process::ExitCode;

fn main() -> ExitCode {
    let args: Vec<String> = std::env::args().skip(1).collect();
    match run_cli(&args) {
        Ok(Value::Null) => ExitCode::SUCCESS,
        Ok(val) => {
            println!("{val}");
            ExitCode::SUCCESS
        }
        Err(err) => {
            println!("{}", json!({"error": err}));
            ExitCode::FAILURE
        }
    }
}
