//! iJipu 共享资源目录（`%LOCALAPPDATA%\iJipuData`）的卸载与一次性迁移。
//!
//! 为什么独立于主程序：音色库和模型包不能因为卸载爱记谱就一起消失，
//! 卸载器必须知道每个资源装了哪些文件，并且只删自己清单里的文件。

use serde::{Deserialize, Serialize};
use std::path::{Path, PathBuf};

pub const DATA_DIR_NAME: &str = "iJipuData";

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Manifest {
    #[serde(default = "default_schema")]
    pub schema_version: u32,
    pub id: String,
    pub display_name: String,
    #[serde(default)]
    pub version: String,
    #[serde(default)]
    pub publisher: String,
    pub uninstall_key: String,
    #[serde(default)]
    pub files: Vec<String>,
}

fn default_schema() -> u32 { 1 }

fn local_app_data() -> Result<PathBuf, String> {
    std::env::var_os("LOCALAPPDATA")
        .map(PathBuf::from)
        .ok_or_else(|| "找不到 LOCALAPPDATA".to_string())
}

fn roaming_app_data() -> Option<PathBuf> {
    std::env::var_os("APPDATA").map(PathBuf::from)
}

pub fn data_root() -> Result<PathBuf, String> {
    Ok(local_app_data()?.join(DATA_DIR_NAME))
}

fn valid_id(id: &str) -> Result<(), String> {
    if id.is_empty() || id.len() > 80 {
        return Err(format!("资源 id 非法：{id}"));
    }
    if !id.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'_' || b == b'-') {
        return Err(format!("资源 id 非法：{id}"));
    }
    Ok(())
}

fn manifest_path(root: &Path, id: &str) -> PathBuf {
    root.join("manifests").join(format!("{id}.manifest.json"))
}

fn safe_relative_file(file: &str) -> bool {
    let p = Path::new(file);
    if p.is_absolute() || file.contains("..") || file.contains(':') || file.starts_with('/') || file.starts_with('\\') {
        return false;
    }
    let mut parts = p.components();
    let Some(std::path::Component::Normal(first)) = parts.next() else { return false };
    let first = first.to_string_lossy();
    matches!(first.as_ref(), "soundfonts" | "tools" | "models")
}

fn remove_empty_parents(root: &Path, dir: &Path) {
    let mut cur = dir.to_path_buf();
    while cur.starts_with(root) && cur != root {
        if cur.ends_with("bin") || cur.ends_with("manifests") {
            break;
        }
        match std::fs::remove_dir(&cur) {
            Ok(()) => {}
            Err(_) => break,
        }
        let Some(parent) = cur.parent() else { break };
        cur = parent.to_path_buf();
    }
}

pub fn uninstall_resource(id: &str) -> Result<(), String> {
    valid_id(id)?;
    let root = data_root()?;
    let mp = manifest_path(&root, id);
    if !mp.is_file() {
        let _ = remove_uninstall_registry(id, &format!("iJipuAsset-{id}"));
        return Ok(());
    }
    let manifest: Manifest = serde_json::from_slice(
        &std::fs::read(&mp).map_err(|e| format!("读清单失败：{e}"))?,
    )
    .map_err(|e| format!("清单格式错误：{e}"))?;
    valid_id(&manifest.id)?;
    for rel in &manifest.files {
        if !safe_relative_file(rel) {
            return Err(format!("清单包含不安全路径：{rel}"));
        }
        let p = root.join(rel);
        if p.is_file() {
            std::fs::remove_file(&p).map_err(|e| format!("删除 {} 失败：{e}", p.display()))?;
        }
        if let Some(parent) = p.parent() {
            remove_empty_parents(&root, parent);
        }
    }
    std::fs::remove_file(&mp).map_err(|e| format!("删除清单失败：{e}"))?;
    remove_uninstall_registry(&manifest.id, &manifest.uninstall_key)?;
    Ok(())
}

#[cfg(windows)]
fn remove_uninstall_registry(id: &str, key_name: &str) -> Result<(), String> {
    use winreg::enums::HKEY_CURRENT_USER;
    use winreg::RegKey;
    let _ = id;
    if key_name.is_empty() || key_name.contains('\\') {
        return Ok(());
    }
    let hkcu = RegKey::predef(HKEY_CURRENT_USER);
    let path = format!("Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\{key_name}");
    let _ = hkcu.delete_subkey_all(path);
    Ok(())
}

#[cfg(not(windows))]
fn remove_uninstall_registry(_id: &str, _key_name: &str) -> Result<(), String> { Ok(()) }

#[derive(Debug, Clone, Serialize)]
pub struct MigrateReport {
    pub dry_run: bool,
    pub moved: Vec<String>,
    pub skipped: Vec<String>,
    pub manifests: Vec<String>,
    pub registry: Vec<String>,
    pub warnings: Vec<String>,
}

impl MigrateReport {
    fn new(dry_run: bool) -> Self {
        Self { dry_run, moved: vec![], skipped: vec![], manifests: vec![], registry: vec![], warnings: vec![] }
    }
}

fn move_or_dedup(src: &Path, dst: &Path, report: &mut MigrateReport) -> Result<(), String> {
    if !src.is_file() {
        return Ok(());
    }
    if dst.is_file() {
        let same = std::fs::metadata(src).ok().map(|m| m.len()) == std::fs::metadata(dst).ok().map(|m| m.len());
        if same {
            report.skipped.push(format!("目标已存在且大小相同，保留旧文件：{}", src.display()));
        } else {
            report.skipped.push(format!("目标已存在且大小不同，保留旧文件：{}", src.display()));
        }
        return Ok(());
    }
    if report.dry_run {
        report.moved.push(format!("{} -> {}", src.display(), dst.display()));
        return Ok(());
    }
    if let Some(parent) = dst.parent() {
        std::fs::create_dir_all(parent).map_err(|e| format!("建目录 {} 失败：{e}", parent.display()))?;
    }
    if std::fs::rename(src, dst).is_err() {
        std::fs::copy(src, dst).map_err(|e| format!("复制 {} 失败：{e}", src.display()))?;
        std::fs::remove_file(src).map_err(|e| format!("移走旧文件 {} 失败：{e}", src.display()))?;
    }
    report.moved.push(format!("{} -> {}", src.display(), dst.display()));
    Ok(())
}

fn move_dir_files(src_dir: &Path, dst_dir: &Path, only_names: Option<&[&str]>, report: &mut MigrateReport) {
    let Ok(rd) = std::fs::read_dir(src_dir) else { return };
    for entry in rd.flatten() {
        let p = entry.path();
        if !p.is_file() {
            continue;
        }
        let name = entry.file_name().to_string_lossy().to_string();
        if let Some(names) = only_names {
            if !names.contains(&name.as_str()) {
                continue;
            }
        }
        if !report.dry_run {
            let _ = std::fs::create_dir_all(dst_dir);
        }
        if let Err(e) = move_or_dedup(&p, &dst_dir.join(&name), report) {
            report.warnings.push(e);
        }
    }
    if !report.dry_run && src_dir.is_dir() {
        let _ = std::fs::remove_dir(src_dir);
    }
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct LegacyManifest {
    #[serde(rename = "type")]
    kind: String,
    id: String,
    name: String,
    file: String,
    license: Option<String>,
    resource_version: Option<String>,
}

#[cfg(windows)]
fn read_reg_string(key_name: &str, value: &str) -> Option<String> {
    use winreg::enums::{HKEY_CURRENT_USER, KEY_READ};
    use winreg::RegKey;
    let hkcu = RegKey::predef(HKEY_CURRENT_USER);
    let path = format!("Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\{key_name}");
    let key = hkcu.open_subkey_with_flags(path, KEY_READ).ok()?;
    key.get_value(value).ok()
}

#[cfg(windows)]
fn repoint_uninstall_registry(id: &str, key_name: &str, fallback_name: &str, version: &str, publisher: &str, report: &mut MigrateReport) -> Result<(), String> {
    use winreg::enums::{HKEY_CURRENT_USER, KEY_READ, KEY_WRITE};
    use winreg::RegKey;
    if key_name.is_empty() || key_name.contains('\\') {
        return Err(format!("卸载键名非法：{key_name}"));
    }
    let root = data_root()?;
    let helper = root.join("bin").join("ijipu-resource.exe");
    if !helper.is_file() {
        return Err(format!("共享卸载器不存在：{}", helper.display()));
    }
    let hkcu = RegKey::predef(HKEY_CURRENT_USER);
    let path = format!("Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\{key_name}");
    let key = match hkcu.open_subkey_with_flags(&path, KEY_READ | KEY_WRITE) {
        Ok(k) => k,
        Err(_) => return Ok(()),
    };
    let display = key.get_value::<String, _>("DisplayName").unwrap_or_else(|_| fallback_name.to_string());
    let ver = key.get_value::<String, _>("DisplayVersion").unwrap_or_else(|_| version.to_string());
    let pub_name = key.get_value::<String, _>("Publisher").unwrap_or_else(|_| publisher.to_string());
    let files = vec![
        ("DisplayName", display.clone()),
        ("DisplayVersion", ver),
        ("Publisher", pub_name),
        ("InstallLocation", root.display().to_string()),
        ("DisplayIcon", format!("{},0", helper.display())),
        ("UninstallString", format!("\"{}\" uninstall {}", helper.display(), id)),
        ("QuietUninstallString", format!("\"{}\" uninstall {} --quiet", helper.display(), id)),
    ];
    if report.dry_run {
        report.registry.push(format!("重写卸载项 {key_name} -> {id}"));
        return Ok(());
    }
    for (k, v) in files {
        key.set_value(k, &v).map_err(|e| format!("写注册表 {k} 失败：{e}"))?;
    }
    let _ = key.set_value("NoModify", &1u32);
    let _ = key.set_value("NoRepair", &1u32);
    report.registry.push(format!("重写卸载项 {key_name} -> {id}"));
    Ok(())
}

#[cfg(not(windows))]
fn read_reg_string(_key_name: &str, _value: &str) -> Option<String> { None }

#[cfg(not(windows))]
fn repoint_uninstall_registry(_id: &str, _key_name: &str, _fallback_name: &str, _version: &str, _publisher: &str, _report: &mut MigrateReport) -> Result<(), String> { Err("仅支持 Windows".into()) }

fn write_manifest(root: &Path, manifest: &Manifest, report: &mut MigrateReport) -> Result<(), String> {
    let p = manifest_path(root, &manifest.id);
    if report.dry_run {
        report.manifests.push(p.display().to_string());
        return Ok(());
    }
    std::fs::create_dir_all(p.parent().unwrap()).map_err(|e| format!("建清单目录失败：{e}"))?;
    let txt = serde_json::to_string_pretty(manifest).map_err(|e| e.to_string())?;
    std::fs::write(&p, txt).map_err(|e| format!("写清单 {} 失败：{e}", p.display()))?;
    report.manifests.push(p.display().to_string());
    Ok(())
}

pub fn migrate(dry_run: bool) -> Result<MigrateReport, String> {
    let mut report = MigrateReport::new(dry_run);
    let local = local_app_data()?;
    let root = data_root()?;
    let old_install = local.join("iJipu");
    let old_install_dir = read_reg_string("iJipu", "InstallDir")
        .map(PathBuf::from)
        .unwrap_or_else(|| old_install.clone());
    let appdata = roaming_app_data();

    if !dry_run {
        std::fs::create_dir_all(root.join("bin")).map_err(|e| format!("建共享目录失败：{e}"))?;
        let exe_dir = std::env::current_exe().ok().and_then(|p| p.parent().map(Path::to_path_buf));
        if let Some(dir) = exe_dir {
            let src_helper = dir.join("ijipu-resource.exe");
            if src_helper.is_file() {
                std::fs::copy(&src_helper, root.join("bin").join("ijipu-resource.exe"))
                    .map_err(|e| format!("安装共享卸载器失败：{e}"))?;
            }
        }
    }
    if !root.join("bin").join("ijipu-resource.exe").is_file() && !dry_run {
        return Err("迁移程序旁边缺少 ijipu-resource.exe".into());
    }

    // 旧音色库/工具目录 → 共享目录
    let mut sf_sources: Vec<PathBuf> = vec![old_install.join("soundfonts")];
    if old_install_dir != old_install {
        sf_sources.push(old_install_dir.join("soundfonts"));
    }
    if let Some(a) = &appdata {
        sf_sources.push(a.join("com.ijipu.app").join("soundfonts"));
    }
    for src in sf_sources {
        if src.is_dir() {
            move_dir_files(&src, &root.join("soundfonts"), None, &mut report);
        }
    }
    let mut tool_sources = vec![old_install.join("tools")];
    if old_install_dir != old_install {
        tool_sources.push(old_install_dir.join("tools"));
    }
    for src in tool_sources {
        if src.is_dir() {
            move_dir_files(&src, &root.join("tools"), None, &mut report);
        }
    }

    // 旧资源清单/独立卸载器 → 共享清单 + 共享卸载器
    let old_roots = {
        let mut v = vec![old_install.clone()];
        if old_install_dir != old_install {
            v.push(old_install_dir.clone());
        }
        v
    };
    for old_root in &old_roots {
        let Ok(rd) = std::fs::read_dir(old_root) else { continue };
        for entry in rd.flatten() {
            let name = entry.file_name().to_string_lossy().to_string();
            if !(name.starts_with("assets.") && name.ends_with(".manifest.json")) {
                continue;
            }
            let path = entry.path();
            let old: LegacyManifest = match serde_json::from_slice(&std::fs::read(&path).unwrap_or_default()) {
                Ok(v) => v,
                Err(e) => {
                    report.warnings.push(format!("旧清单无法解析 {}：{e}", path.display()));
                    continue;
                }
            };
            if valid_id(&old.id).is_err() {
                report.warnings.push(format!("旧清单 id 非法，跳过：{}", old.id));
                continue;
            }
            let key_name = format!("iJipuAsset-{}", old.id);
            let type_cn = if old.kind == "Tool" { "工具" } else { "音色库" };
            let display = read_reg_string(&key_name, "DisplayName")
                .unwrap_or_else(|| format!("爱记谱・iJipu {type_cn}・{}", old.name));
            let version = read_reg_string(&key_name, "DisplayVersion")
                .or(old.resource_version)
                .unwrap_or_default();
            let publisher = read_reg_string(&key_name, "Publisher").unwrap_or_else(|| "蜗牛🐌".into());
            let mut files = vec![old.file];
            if let Some(lic) = old.license {
                files.push(lic);
            }
            let m = Manifest {
                schema_version: 1,
                id: old.id.clone(),
                display_name: display,
                version: version.clone(),
                publisher: publisher.clone(),
                uninstall_key: key_name.clone(),
                files,
            };
            write_manifest(&root, &m, &mut report)?;
            if let Some(old_uninst) = path.file_name().and_then(|_| name.strip_prefix("assets.")).and_then(|s| s.strip_suffix(".manifest.json")) {
                let old_uninst_path = old_root.join(format!("uninst-iJipu-{old_uninst}.exe"));
                if old_uninst_path.is_file() && !dry_run {
                    let _ = std::fs::remove_file(old_uninst_path);
                }
            }
            if !dry_run {
                let _ = std::fs::remove_file(&path);
            }
            if let Err(e) = repoint_uninstall_registry(&old.id, &key_name, &m.display_name, &version, &publisher, &mut report) {
                report.warnings.push(e);
            }
        }
    }

    // BP 模型 → models/bp
    if let Some(a) = &appdata {
        let old_models = a.join("com.ijipu.bp").join("models");
        if old_models.is_dir() {
            move_dir_files(
                &old_models,
                &root.join("models").join("bp"),
                Some(&["htdemucs_ft_vocals.onnx", "onnxruntime.dll", "model.version"]),
                &mut report,
            );
            let old_uninst = old_models.join("uninstall-model.exe");
            if old_uninst.is_file() && !dry_run {
                let _ = std::fs::remove_file(old_uninst);
                let _ = std::fs::remove_dir(&old_models);
            }
        }
        let key_name = "ijipu-bp-sep-model";
        let has_reg = read_reg_string(key_name, "DisplayName").is_some();
        if has_reg || root.join("models").join("bp").join("htdemucs_ft_vocals.onnx").is_file() {
            let display = read_reg_string(key_name, "DisplayName")
                .unwrap_or_else(|| "爱扒谱・iJipu BP 模型包・分离模型".into());
            let version = read_reg_string(key_name, "DisplayVersion").unwrap_or_else(|| "1.0.0".into());
            let publisher = read_reg_string(key_name, "Publisher").unwrap_or_else(|| "iJipu BP".into());
            let m = Manifest {
                schema_version: 1,
                id: "ijipu-bp-sep-model".into(),
                display_name: display.clone(),
                version: version.clone(),
                publisher: publisher.clone(),
                uninstall_key: key_name.into(),
                files: vec![
                    "models/bp/htdemucs_ft_vocals.onnx".into(),
                    "models/bp/onnxruntime.dll".into(),
                    "models/bp/model.version".into(),
                ],
            };
            write_manifest(&root, &m, &mut report)?;
            if has_reg {
                if let Err(e) = repoint_uninstall_registry(&m.id, key_name, &display, &version, &publisher, &mut report) {
                    report.warnings.push(e);
                }
            }
        }
    }

    if !dry_run {
        #[cfg(windows)]
        {
            use winreg::enums::HKEY_CURRENT_USER;
            use winreg::RegKey;
            let hkcu = RegKey::predef(HKEY_CURRENT_USER);
            let _ = hkcu.delete_subkey_all("Software\\iJipu\\ResourceUninstallers");
        }
    }
    Ok(report)
}
