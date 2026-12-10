// SPDX-License-Identifier: AGPL-3.0-only
// This file is part of MECHREVO Linux Control and is licensed under GNU AGPLv3 with Additional Terms (see LICENSE and LICENSE-ADDITIONAL_TERMS-zh-CN.md; ref: LICENSE-ADDITIONAL_TERMS-en.md).
//! Preserve nvidia-powerd activation across sleep, only with healthy resumed AML.

use mechrevo_system_daemon::common::{run_command_timeout, trusted_file, trusted_metadata};
use std::fs::{self, OpenOptions};
use std::io::Write;
use std::os::unix::fs::OpenOptionsExt;
use std::path::Path;
use std::process::ExitCode;
use std::time::Duration;

const MARKER: &str = "/run/mechrevo-powerd-was-active";
const UNIT: &str = "nvidia-powerd.service";

fn run_rc(program: &str, args: &[&str]) -> i32 {
    run_command_timeout(program, args, Duration::from_secs(20))
        .map(|o| o.code)
        .unwrap_or(1)
}

fn write_marker(contents: &[u8]) -> Result<(), String> {
    let mut file = OpenOptions::new()
        .write(true)
        .create(true)
        .truncate(true)
        .mode(0o600)
        .custom_flags(libc::O_NOFOLLOW | libc::O_CLOEXEC)
        .open(MARKER)
        .map_err(|e| format!("Failed to open marker: {e}"))?;
    file.write_all(contents)
        .map_err(|e| format!("Failed to write marker: {e}"))
}

fn run_phase(phase: &str) -> Result<(), String> {
    let marker = Path::new(MARKER);
    match phase {
        "pre" => {
            if run_rc("/usr/bin/systemctl", &["is-active", "--quiet", UNIT]) == 0 {
                write_marker(b"active\n")?;
                if run_rc("/usr/bin/systemctl", &["stop", UNIT]) != 0 {
                    return Err("Failed to stop powerd before sleep".to_string());
                }
            } else {
                // Never let a stale marker from an earlier failed cycle
                // restart powerd after this sleep.
                match fs::remove_file(marker) {
                    Ok(()) => {}
                    Err(e) if e.kind() == std::io::ErrorKind::NotFound => {}
                    Err(e) => return Err(format!("Failed to clear stale marker: {e}")),
                }
                println!("powerd was inactive; will remain inactive after sleep");
            }
            Ok(())
        }
        "post" => {
            if !marker.exists() {
                return Ok(());
            }
            let contents = trusted_file(marker, true, 64)?;
            if contents != b"active\n" && contents != b"active" {
                match fs::remove_file(marker) {
                    Ok(()) => {}
                    Err(e) if e.kind() == std::io::ErrorKind::NotFound => {}
                    Err(e) => return Err(format!("Failed to clear stale marker: {e}")),
                }
                eprintln!("stale powerd marker ignored; powerd state unchanged");
                return Ok(());
            }
            trusted_metadata(
                Path::new("/usr/local/libexec/mechrevo-acpi-check"),
                false,
            )?;
            let healthy = run_rc(
                "/usr/local/libexec/mechrevo-acpi-check",
                &["--capture", "--summary"],
            ) == 0;
            if !healthy {
                // Overwrite the marker so a later post in this cycle can never
                // mistake it for "active"; fails closed either way.
                if let Err(err) = write_marker(b"blocked\n") {
                    eprintln!("warning: failed to mark powerd blocked: {err}");
                }
                eprintln!("ACPI check failed; powerd remains stopped. Normal reboot required.");
                return Ok(());
            }
            if run_rc("/usr/bin/systemctl", &["--no-block", "start", UNIT]) != 0 {
                // Resume already happened; do not fail sleep.target teardown.
                eprintln!("warning: failed to queue powerd restart; marker kept for retry");
                return Ok(());
            }
            match fs::remove_file(marker) {
                Ok(()) => {}
                Err(e) if e.kind() == std::io::ErrorKind::NotFound => {}
                Err(e) => eprintln!("warning: failed to clear powerd marker: {e}"),
            }
            Ok(())
        }
        _ => Err("Usage: mechrevo-powerd-sleep pre|post".to_string()),
    }
}

fn main() -> ExitCode {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let res = if args.len() != 1 {
        Err("Usage: mechrevo-powerd-sleep pre|post".to_string())
    } else {
        run_phase(&args[0])
    };
    match res {
        Ok(()) => ExitCode::SUCCESS,
        Err(err) => {
            eprintln!("{err}");
            ExitCode::FAILURE
        }
    }
}
