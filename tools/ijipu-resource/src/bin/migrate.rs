fn main() {
    let dry_run = std::env::args().any(|a| a == "--dry-run");
    match ijipu_resource::migrate(dry_run) {
        Ok(r) => {
            println!("iJipu 共享资源迁移{}", if r.dry_run { "（预演）" } else { "" });
            println!("移动 {} 个文件，跳过 {} 个", r.moved.len(), r.skipped.len());
            for x in &r.moved { println!("  移动 {x}"); }
            for x in &r.skipped { println!("  跳过 {x}"); }
            for x in &r.manifests { println!("  清单 {x}"); }
            for x in &r.registry { println!("  注册表 {x}"); }
            for x in &r.warnings { println!("  警告 {x}"); }
        }
        Err(e) => {
            eprintln!("迁移失败：{e}");
            std::process::exit(1);
        }
    }
}
