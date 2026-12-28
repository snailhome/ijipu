#![windows_subsystem = "windows"]
use std::process::ExitCode;

fn main() -> ExitCode {
    let args: Vec<String> = std::env::args().skip(1).collect();
    if args.len() < 2 || args[0] != "uninstall" {
        return ExitCode::from(2);
    }
    match ijipu_resource::uninstall_resource(&args[1]) {
        Ok(()) => ExitCode::SUCCESS,
        Err(e) => {
            if let Ok(root) = ijipu_resource::data_root() {
                let _ = std::fs::create_dir_all(&root);
                let _ = std::fs::write(root.join("uninstall-error.log"), format!("{} {}\n", args[1], e));
            }
            ExitCode::from(1)
        }
    }
}
