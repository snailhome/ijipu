/**
 * cli_host.rs — 命令行（`@ijipu/cli`）的**能力宿主**：Windows 命名管道服务端（adj875）
 *
 * 为什么需要它（决策见 `docs/CLI-AND-COMMAND-PLAN.md` §九「二次裁决」）：
 *   CLI 的文本类命令（format/lint/info/render -t svg|midi …）**完全不碰应用**，直接调引擎 ✓；
 *   但 `render -t png|jpg|pdf`（canvas/字体/分页）与 `play -t wav`（AudioContext + 音色库）
 *   **只在应用里有**。所以应用对外只暴露**能力**（`rasterize` / `synthesize`），不暴露「命令」✗。
 *   两条通道：
 *     ① 应用**在跑** ⇒ **命名管道**（本文件）：CLI 连上来要能力，应用算完把结果回传；
 *        音频（synthesize）已接线（2026-12-24）：管道线程把 MIDI 经 Tauri 事件交给**运行中的主窗口**，
 *        主窗口用与界面导出完全同一套 SpessaSynth 离线渲染出 WAV，再分块写回临时文件；
 *     ② 应用**没跑** ⇒ CLI 起**一次性子进程**（`cli_video.rs` 的视频出片走这条）。
 *
 * 管道名**单一口径**（CLI 侧必须用同一条规则拼，否则会像 Obsidian 那次一样"连不上"，
 * 见其 forum 案例：管道名按显示名/账户名不一致 ⇒ 客户端永远找不到）：
 *     `\\.\pipe\ijipu-cli-<USERNAME>`（环境变量 `USERNAME`；取不到时用 `default`）
 *
 * 协议（**一行一个 JSON**，UTF-8；`id` 原样回传，便于客户端配对）：
 *     请求：`{"id":1,"method":"ping"}`
 *     成功：`{"id":1,"ok":true,"result":{…}}`
 *     失败：`{"id":1,"ok":false,"error":"…"}`   ← **如实报错，绝不假装成功** ✗
 *     合成：`{"id":1,"method":"synthesize","midi":"<base64 MIDI>"}`
 *           成功 `result.wavPath` = 临时 WAV 路径（调用方复制到输出后自己删临时文件）；
 *           失败 `error` = 中文原因。
 *
 * 安全口径（2026-12-24 改）：**默认开启**（用户实报：桌面端开着、能正常播放，但 CLI 导出 WAV
 * 却说"当前环境没有该能力" ⇒ 管道必须默认就在听，否则这条链永远走不通）。
 * 需要关闭时给 `IJIPU_CLI_HOST=0`（或 `false`）；旧的 `IJIPU_CLI_HOST=1` / `--cli-host` 仍接受。
 * 管道用**默认安全描述符**（创建者 + SYSTEM/Administrators）⇒ 只允许**同一用户**连接；
 * 且只认下面这张**方法白名单**，未知方法一律拒绝。
 */
use std::path::PathBuf;
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::mpsc::Sender;
use std::sync::{Condvar, Mutex, OnceLock};
use std::time::Duration;
use tauri::{AppHandle, Emitter};

/// 交给前端去合成的任务（同一时刻只允许一个：CLI 一条命令跑完才退出）
struct ActiveJob {
    job: u64,
    path: PathBuf,
    file: std::fs::File,
    bytes: u64,
}

/// 前端页面已装好监听（`cli_host_ready` 命令置位）
static FRONTEND_READY: Mutex<bool> = Mutex::new(false);
static FRONTEND_READY_CV: Condvar = Condvar::new();
/// 管道线程要用的应用句柄（`start_if_enabled` 时写入）
static APP: OnceLock<AppHandle> = OnceLock::new();
/// 合成任务号（进程内单调递增）
static JOB_SEQ: AtomicU64 = AtomicU64::new(1);
/// 当前正在合成的任务
static ACTIVE: Mutex<Option<ActiveJob>> = Mutex::new(None);
/// 本次合成结束时把结果交回管道线程
static FINISH: Mutex<Option<Sender<Result<PathBuf, String>>>> = Mutex::new(None);

/// 管道线程最多等前端多久（长曲子离线渲染要时间；超过就如实报错，不无限挂着）
const SYNTH_TIMEOUT_SECS: u64 = 600;

/// 能力宿主**是否开启**（默认开；`IJIPU_CLI_HOST=0`/`false` 可关）
fn enabled_by_env_or_arg() -> bool {
    if let Ok(v) = std::env::var("IJIPU_CLI_HOST") {
        let v = v.trim();
        if v == "0" || v.eq_ignore_ascii_case("false") {
            return false;
        }
    }
    // 其余（未设 / `1` / `true` / 其它值）一律开启；`--cli-host` 旧开关无需再写也照样开
    let _ = std::env::args_os().any(|a| a == "--cli-host");
    true
}

/// 管道名（**单一口径**：CLI 侧必须按同一规则拼，见文件头注释）
pub fn pipe_name() -> String {
    let user = std::env::var("USERNAME")
        .ok()
        .filter(|s| !s.trim().is_empty())
        .unwrap_or_else(|| "default".to_string());
    format!(r"\\.\pipe\ijipu-cli-{}", user)
}

/// `cli_host_ready`：前端装好事件监听后调用（之后管道线程才敢把合成请求发出去）
pub fn mark_ready() {
    let mut g = FRONTEND_READY.lock().unwrap_or_else(|p| p.into_inner());
    *g = true;
    FRONTEND_READY_CV.notify_all();
}

/// 等前端就绪（最多 `timeout`）；`true` = 已就绪
fn wait_ready(timeout: Duration) -> bool {
    let g = FRONTEND_READY.lock().unwrap_or_else(|p| p.into_inner());
    if *g {
        return true;
    }
    let (g, _) = FRONTEND_READY_CV
        .wait_timeout_while(g, timeout, |r| !*r)
        .unwrap_or_else(|p| p.into_inner());
    *g
}

/// 处理一条请求（**纯函数**：便于单测，也是"方法白名单"的唯一落点）
pub fn handle_line(line: &str) -> String {
    let req: serde_json::Value = match serde_json::from_str(line) {
        Ok(v) => v,
        Err(e) => return reply(&serde_json::Value::Null, None, Some(format!("请求不是合法 JSON：{e}"))),
    };
    let id = req.get("id").cloned().unwrap_or(serde_json::Value::Null);
    let method = req.get("method").and_then(|m| m.as_str()).unwrap_or("");
    match method {
        // 连通性自检（CLI 用它判断"应用在不在跑"）
        "ping" => reply(&id, Some(serde_json::json!({ "pong": true, "proto": 1 })), None),
        // 能力自检。⚠ 位图仍**如实报 false**（还没接线）；音频已接线（运行中的主窗口合成）
        // （注：这里用 `//` 而非块注释 —— Rust 块注释**可嵌套**，注释里出现路径通配会把后续代码吞掉，
        //   已踩一次：`E-2026-392`。）
        "capabilities" => reply(
            &id,
            Some(serde_json::json!({
                "raster": false,
                "audio": true,
                "reason": "音频（WAV）已接线：管道把 MIDI 交给运行中的 iJipu 主窗口用音色库合成；位图渲染尚未接线"
            })),
            None,
        ),
        // 音频：把请求转给运行中的主窗口（前端）合成。
        // 缺参数先拦（不管宿主起没起），这样错误文案才说得清到底缺什么
        "synthesize" => {
            if req.get("midi").and_then(|m| m.as_str()).filter(|s| !s.is_empty()).is_none() {
                reply(&id, None, Some("synthesize 缺少 midi（base64）".to_string()))
            } else {
                match APP.get() {
                    Some(app) => synthesize_reply(app, &id, &req),
                    None => reply(&id, None, Some("能力宿主还没启动（桌面端主窗口尚未就绪）".to_string())),
                }
            }
        }
        // 位图：**明确报"还没接"**，而不是假装成功 ✗
        "rasterize" => reply(
            &id,
            None,
            Some("rasterize 尚未接线：位图渲染的转交通道还没接通（本版只接通了 synthesize）".to_string()),
        ),
        "" => reply(&id, None, Some("缺少 method".to_string())),
        other => reply(&id, None, Some(format!("未知方法：{other}（白名单：ping / capabilities / rasterize / synthesize）"))),
    }
}

/// 回包**统一格式**（成功/失败二选一；`result` 与 `error` 不会同时出现）
fn reply(id: &serde_json::Value, result: Option<serde_json::Value>, error: Option<String>) -> String {
    let mut obj = serde_json::Map::new();
    obj.insert("id".to_string(), id.clone());
    match (result, error) {
        (Some(r), _) => {
            obj.insert("ok".to_string(), serde_json::Value::Bool(true));
            obj.insert("result".to_string(), r);
        }
        (None, Some(e)) => {
            obj.insert("ok".to_string(), serde_json::Value::Bool(false));
            obj.insert("error".to_string(), serde_json::Value::String(e));
        }
        // 两者都没给 = 编程错误：仍然给出**结构完整**的回包（不 panic ✗）
        (None, None) => {
            obj.insert("ok".to_string(), serde_json::Value::Bool(false));
            obj.insert("error".to_string(), serde_json::Value::String("内部错误：回包既无 result 也无 error".to_string()));
        }
    }
    let mut s = serde_json::Value::Object(obj).to_string();
    s.push('\n');
    s
}

/// `synthesize` 的管道侧处理：把 MIDI（base64）经事件交给运行中的主窗口合成，等它回结果。
///
/// 阻塞是刻意的：管道连接线程本来就是"一条请求处理完再读下一条"，没有并发要图。
fn synthesize_reply(app: &AppHandle, id: &serde_json::Value, req: &serde_json::Value) -> String {
    let Some(midi) = req.get("midi").and_then(|m| m.as_str()).filter(|s| !s.is_empty()) else {
        return reply(id, None, Some("synthesize 缺少 midi（base64）".to_string()));
    };
    // 等前端把监听挂好（主窗口启动后几秒内就会就绪；最多等 20 秒）
    if !wait_ready(Duration::from_secs(20)) {
        return reply(
            id,
            None,
            Some("桌面端窗口还没准备好：请等 iJipu 主界面加载完成后再试（刚启动的话，稍等几秒重跑同一条命令）".to_string()),
        );
    }
    let job = JOB_SEQ.fetch_add(1, Ordering::SeqCst);
    let path = job_wav_path(job);
    let file = match std::fs::File::create(&path) {
        Ok(f) => f,
        Err(e) => return reply(id, None, Some(format!("建临时文件失败 {}：{e}", path.display()))),
    };
    let (tx, rx) = std::sync::mpsc::channel::<Result<PathBuf, String>>();
    // 同一时刻只允许一个合成任务：后到的如实报"忙"，不能覆盖正在等的那个（否则前一个要干等到超时）
    {
        let mut g = ACTIVE.lock().unwrap_or_else(|p| p.into_inner());
        if g.is_some() {
            drop(g);
            drop(file);
            let _ = std::fs::remove_file(&path);
            return reply(id, None, Some("桌面端正在合成另一个 WAV，请等它完成后再试".to_string()));
        }
        *g = Some(ActiveJob {
            job,
            path: path.clone(),
            file,
            bytes: 0,
        });
        *FINISH.lock().unwrap_or_else(|p| p.into_inner()) = Some(tx);
    }
    let payload = serde_json::json!({ "job": job, "midi": midi });
    if let Err(e) = app.emit("ijipu://cli-host-request", payload) {
        clear_active();
        let _ = std::fs::remove_file(&path);
        return reply(id, None, Some(format!("没能把合成请求交给桌面端窗口：{e}")));
    }
    match rx.recv_timeout(Duration::from_secs(SYNTH_TIMEOUT_SECS)) {
        Ok(Ok(p)) => reply(id, Some(serde_json::json!({ "wavPath": p.display().to_string() })), None),
        Ok(Err(msg)) => reply(id, None, Some(msg)),
        Err(_) => {
            // 超时：清掉任务与半成品（前端之后再来回报会得到"任务不存在"，无妨）
            clear_active();
            let _ = std::fs::remove_file(&path);
            reply(
                id,
                None,
                Some(format!(
                    "桌面端合成超过 {} 分钟没有完成（可能卡住或窗口已关闭）；已放弃本次导出",
                    SYNTH_TIMEOUT_SECS / 60
                )),
            )
        }
    }
}

/// 临时 WAV 的路径（系统临时目录；调用方复制到输出后负责删除）
fn job_wav_path(job: u64) -> PathBuf {
    std::env::temp_dir().join(format!("ijipu-cli-wav-{}-{job}.wav", std::process::id()))
}

/// 清掉当前任务与投递口（超时/发事件失败时用）
fn clear_active() {
    ACTIVE.lock().unwrap_or_else(|p| p.into_inner()).take();
    FINISH.lock().unwrap_or_else(|p| p.into_inner()).take();
}

/// 取出并移除当前任务（`job` 必须对得上）
fn take_active(job: u64) -> Result<ActiveJob, String> {
    let mut g = ACTIVE.lock().unwrap_or_else(|p| p.into_inner());
    match g.as_ref() {
        Some(a) if a.job == job => Ok(g.take().expect("刚检查过是 Some")),
        _ => Err(format!("合成任务 {job} 不存在或已结束")),
    }
}

/// 把结果交给正在等它的管道线程
fn finish_send(result: Result<PathBuf, String>) {
    let tx = FINISH.lock().unwrap_or_else(|p| p.into_inner()).take();
    if let Some(tx) = tx {
        let _ = tx.send(result);
    }
}

/// `cli_host_audio_chunk`：前端分块写临时 WAV（返回累计字节数）
pub fn audio_chunk(job: u64, b64: &str) -> Result<u64, String> {
    let data = base64_decode(b64).ok_or_else(|| "音频数据不是合法 base64".to_string())?;
    let mut g = ACTIVE.lock().unwrap_or_else(|p| p.into_inner());
    let Some(a) = g.as_mut() else {
        return Err("当前没有进行中的合成任务".to_string());
    };
    if a.job != job {
        return Err(format!("合成任务 {job} 不存在或已结束"));
    }
    use std::io::Write;
    a.file.write_all(&data).map_err(|e| format!("写临时 WAV 失败：{e}"))?;
    a.bytes += data.len() as u64;
    Ok(a.bytes)
}

/// `cli_host_audio_done`：前端写完临时 WAV，通知管道线程去取
pub fn audio_done(job: u64) -> Result<(), String> {
    let a = take_active(job)?;
    let path = a.path.clone();
    drop(a); // 关文件，数据这时才全部落盘
    finish_send(Ok(path));
    Ok(())
}

/// `cli_host_audio_fail`：前端合成失败，把原因带回给 CLI
pub fn audio_fail(job: u64, message: &str) -> Result<(), String> {
    let a = take_active(job)?;
    let path = a.path.clone();
    drop(a);
    let _ = std::fs::remove_file(&path);
    let msg = if message.trim().is_empty() {
        "桌面端合成失败（没有给出原因）".to_string()
    } else {
        message.to_string()
    };
    // 只回原因本身：CLI 那侧统一加「WAV 合成失败：」前缀（避免前缀叠两遍）
    finish_send(Err(msg));
    Ok(())
}

/// 启动（幂等由调用点保证；被 `IJIPU_CLI_HOST=0` 关掉时**什么都不做**）
pub fn start_if_enabled(app: AppHandle) {
    if !enabled_by_env_or_arg() {
        return;
    }
    let _ = APP.set(app);
    let name = pipe_name();
    eprintln!("[cli-host] 能力宿主已开启，管道：{name}");
    std::thread::spawn(move || loop {
        if let Err(e) = serve_once(&name) {
            eprintln!("[cli-host] 连接处理失败：{e}");
            // 管道建不起来时不能原地狂刷日志
            std::thread::sleep(Duration::from_millis(50));
        }
    });
}

// ───────────────────────── 内嵌 CLI 侧（连管道） ─────────────────────────

/// `cli_embed.rs` 的 `__ijipuHost.audio.synthesize`：连运行中主窗口的管道，请它合成 WAV，
/// 再复制到 `output`。
///
/// 入参 `{"midi":"<base64>","output":"<输出路径>"}`；回 JSON 字符串：
/// 成功 `{"ok":true,"bytes":N}`；失败 `{"ok":false,"error":"…"}`（**不抛异常**，失败原因原样带回）。
pub fn synthesize_blocking(req_json: &str) -> String {
    let req: serde_json::Value = match serde_json::from_str(req_json) {
        Ok(v) => v,
        Err(e) => return json_fail(&format!("合成请求不是合法 JSON：{e}")),
    };
    let (Some(midi), Some(output)) = (
        req.get("midi").and_then(|v| v.as_str()),
        req.get("output").and_then(|v| v.as_str()),
    ) else {
        return json_fail("合成请求缺少 midi 或 output");
    };
    if midi.is_empty() {
        return json_fail("传给桌面端合成的 MIDI 为空");
    }
    #[cfg(windows)]
    {
        let line = format!("{}\n", serde_json::json!({ "id": 1, "method": "synthesize", "midi": midi }));
        let resp = match pipe_request(&line) {
            Ok(r) => r,
            Err(e) => return json_fail(&e),
        };
        let v: serde_json::Value = match serde_json::from_str(resp.trim()) {
            Ok(v) => v,
            Err(e) => return json_fail(&format!("桌面端回包不是合法 JSON：{e}")),
        };
        if v.get("ok").and_then(|b| b.as_bool()) != Some(true) {
            let msg = v.get("error").and_then(|m| m.as_str()).unwrap_or("桌面端没有给出失败原因");
            return json_fail(msg);
        }
        let Some(wav_path) = v.get("result").and_then(|r| r.get("wavPath")).and_then(|p| p.as_str()) else {
            return json_fail("桌面端回包缺少 wavPath");
        };
        match copy_wav_to_output(wav_path, output) {
            Ok(bytes) => serde_json::json!({ "ok": true, "bytes": bytes }).to_string(),
            Err(e) => json_fail(&e),
        }
    }
    #[cfg(not(windows))]
    {
        let _ = output;
        json_fail("WAV 合成目前只支持 Windows 桌面端（命名管道只在 Windows 上提供）")
    }
}

fn json_fail(msg: impl AsRef<str>) -> String {
    serde_json::json!({ "ok": false, "error": msg.as_ref() }).to_string()
}

/// 把桌面端给的临时 WAV 复制到用户要的输出路径，然后删掉临时文件
fn copy_wav_to_output(wav_path: &str, output: &str) -> Result<u64, String> {
    let dst = std::path::Path::new(output);
    if let Some(dir) = dst.parent() {
        if !dir.as_os_str().is_empty() {
            std::fs::create_dir_all(dir).map_err(|e| format!("建输出目录失败 {}：{e}", dir.display()))?;
        }
    }
    let bytes = std::fs::copy(wav_path, dst).map_err(|e| format!("写入输出文件失败 {output}：{e}"))?;
    let _ = std::fs::remove_file(wav_path);
    Ok(bytes)
}

/// 连上进制的管道、发一行请求、读一行回包（连不上/忙 ⇒ 重试约 5 秒）
#[cfg(windows)]
fn pipe_request(line: &str) -> Result<String, String> {
    use std::io::{BufRead, BufReader, Write};
    let name = pipe_name();
    let mut last = String::new();
    for attempt in 0..50 {
        match std::fs::OpenOptions::new().read(true).write(true).open(&name) {
            Ok(f) => {
                let mut w = f.try_clone().map_err(|e| format!("复制管道句柄失败：{e}"))?;
                w.write_all(line.as_bytes()).map_err(|e| format!("写管道失败：{e}"))?;
                let _ = w.flush();
                let mut reader = BufReader::new(f);
                let mut resp = String::new();
                reader.read_line(&mut resp).map_err(|e| format!("读管道回包失败：{e}"))?;
                if resp.trim().is_empty() {
                    return Err("桌面端关闭了管道连接，没有回包（主窗口可能刚被关掉）".to_string());
                }
                return Ok(resp);
            }
            Err(e) => {
                last = e.to_string();
                // 管道忙（另一个 CLI 正在用）或还没建好 ⇒ 等一小会儿重试
                if attempt < 49 {
                    std::thread::sleep(Duration::from_millis(100));
                }
            }
        }
    }
    Err(format!(
        "连不上桌面端的能力宿主（管道 {name}：{last}）。请先打开新版 iJipu 桌面端并等主界面加载完成，再重跑同一条命令"
    ))
}

/// base64 解码（只为本模块的分块写盘；`cli_video` / `cli_embed` 里那两份是私有的，不跨模块借）
fn base64_decode(s: &str) -> Option<Vec<u8>> {
    let bytes = s.as_bytes();
    if bytes.len() % 4 != 0 {
        return None;
    }
    let val = |c: u8| -> Option<u32> {
        Some(match c {
            b'A'..=b'Z' => (c - b'A') as u32,
            b'a'..=b'z' => (c - b'a' + 26) as u32,
            b'0'..=b'9' => (c - b'0' + 52) as u32,
            b'+' => 62,
            b'/' => 63,
            _ => return None,
        })
    };
    let mut out = Vec::with_capacity(bytes.len() / 4 * 3);
    for chunk in bytes.chunks(4) {
        let pad = chunk.iter().filter(|c| **c == b'=').count();
        if pad > 2 {
            return None;
        }
        let mut n = 0u32;
        for (i, &c) in chunk.iter().enumerate() {
            let v = if c == b'=' { 0 } else { val(c)? };
            n |= v << (18 - 6 * i);
        }
        out.push((n >> 16) as u8);
        if pad < 2 {
            out.push((n >> 8) as u8);
        }
        if pad < 1 {
            out.push(n as u8);
        }
    }
    Some(out)
}

// ───────────────────────── Windows 实现 ─────────────────────────

#[cfg(windows)]
fn serve_once(name: &str) -> std::io::Result<()> {
    use windows_sys::Win32::Foundation::{GetLastError, INVALID_HANDLE_VALUE, ERROR_PIPE_CONNECTED};
    use windows_sys::Win32::Storage::FileSystem::PIPE_ACCESS_DUPLEX;
    use windows_sys::Win32::System::Pipes::{
        ConnectNamedPipe, CreateNamedPipeW, DisconnectNamedPipe, PIPE_READMODE_BYTE, PIPE_TYPE_BYTE, PIPE_UNLIMITED_INSTANCES, PIPE_WAIT,
    };

    /// 管道缓冲区（进/出各一份）：CLI 送来的 `.jps` 源码 + 回传的 base64 字节都要过得去
    const BUF: u32 = 64 * 1024;

    /// 句柄的 RAII 包装：任何提前 return 都不会漏句柄（`CloseHandle` 只在 Drop 里做一次 ✓）
    struct Handle(windows_sys::Win32::Foundation::HANDLE);
    impl Drop for Handle {
        fn drop(&mut self) {
            unsafe { windows_sys::Win32::Foundation::CloseHandle(self.0) };
        }
    }

    let wide: Vec<u16> = name.encode_utf16().chain(std::iter::once(0)).collect();
    unsafe {
        let raw = CreateNamedPipeW(
            wide.as_ptr(),
            PIPE_ACCESS_DUPLEX,
            PIPE_TYPE_BYTE | PIPE_READMODE_BYTE | PIPE_WAIT,
            PIPE_UNLIMITED_INSTANCES,
            BUF,
            BUF,
            0,
            std::ptr::null(),
        );
        if raw == INVALID_HANDLE_VALUE {
            return Err(std::io::Error::last_os_error());
        }
        let h = Handle(raw);

        // 等客户端连上。⚠ `ERROR_PIPE_CONNECTED`（535）表示"已经连上了"，同样是成功 ✗ 不能当失败。
        if ConnectNamedPipe(h.0, std::ptr::null_mut()) == 0 && GetLastError() != ERROR_PIPE_CONNECTED {
            return Err(std::io::Error::last_os_error());
        }

        // 一个连接上可以连续发多条请求（CLI 一次调用可能要问好几个方法）⇒ 读到 EOF 为止
        let mut pending: Vec<u8> = Vec::new();
        let mut buf = vec![0u8; BUF as usize];
        loop {
            let mut read: u32 = 0;
            let ok = windows_sys::Win32::Storage::FileSystem::ReadFile(
                h.0,
                buf.as_mut_ptr().cast(),
                BUF,
                &mut read,
                std::ptr::null_mut(),
            );
            if ok == 0 || read == 0 {
                break; // 出错或对端关闭：结束本次连接
            }
            pending.extend_from_slice(&buf[..read as usize]);
            // 逐行处理：协议是"一行一个 JSON" ✓
            while let Some(pos) = pending.iter().position(|b| *b == b'\n') {
                let line: Vec<u8> = pending.drain(..=pos).collect();
                let text = String::from_utf8_lossy(&line[..line.len() - 1]);
                if text.trim().is_empty() {
                    continue;
                }
                let out = handle_line(&text);
                write_all(h.0, out.as_bytes())?;
            }
        }
        // 收尾：先把缓冲刷给对端，再断开（顺序反了客户端会读到不完整的最后一行 ✗）
        let _ = windows_sys::Win32::Storage::FileSystem::FlushFileBuffers(h.0);
        let _ = DisconnectNamedPipe(h.0);
    }
    Ok(())
}

#[cfg(windows)]
fn write_all(handle: windows_sys::Win32::Foundation::HANDLE, mut data: &[u8]) -> std::io::Result<()> {
    use windows_sys::Win32::Storage::FileSystem::WriteFile;
    while !data.is_empty() {
        let mut written: u32 = 0;
        let ok = unsafe { WriteFile(handle, data.as_ptr().cast(), data.len() as u32, &mut written, std::ptr::null_mut()) };
        // ⚠ 字节模式管道**允许部分写** ⇒ 必须循环到写完，否则回包会被截断 ✗
        if ok == 0 || written == 0 {
            return Err(std::io::Error::last_os_error());
        }
        data = &data[written as usize..];
    }
    Ok(())
}

/// 非 Windows：**明确不提供**（能力通道只在桌面端成立）
#[cfg(not(windows))]
fn serve_once(_name: &str) -> std::io::Result<()> {
    Err(std::io::Error::new(std::io::ErrorKind::Unsupported, "能力宿主目前只支持 Windows 命名管道"))
}

// ───────────────────────── 单测（真起管道、真连、真收发）─────────────────────────

#[cfg(all(test, windows))]
mod tests {
    use super::*;
    use std::io::{BufRead, BufReader, Write};

    /// **端到端**：真建管道 → 真连上 → 发一行 JSON → 读回包。
    /// 为什么值得有：这条通道的失败模式（管道名拼错、忘了 `ERROR_PIPE_CONNECTED`、
    /// 部分写截断）**只有真跑才现形**，纯函数单测一条都抓不到 ✗（E-2026-264 的教训）。
    #[test]
    fn pipe_round_trip() {
        let name = format!(r"\\.\pipe\ijipu-cli-test-{}", std::process::id());
        let server_name = name.clone();
        let server = std::thread::spawn(move || serve_once(&server_name));

        // 服务端建管道要一点时间 ⇒ 重试连接（失败即"管道还没建好"，不是缺陷 ✓）
        let mut client = None;
        for _ in 0..300 {
            match std::fs::OpenOptions::new().read(true).write(true).open(&name) {
                Ok(f) => {
                    client = Some(f);
                    break;
                }
                Err(_) => std::thread::sleep(std::time::Duration::from_millis(20)),
            }
        }
        let mut client = client.expect("连接命名管道失败（300 次重试都没连上）");

        client.write_all(b"{\"id\":7,\"method\":\"ping\"}\n").expect("写请求失败");
        let mut reader = BufReader::new(client);
        let mut line = String::new();
        reader.read_line(&mut line).expect("读回包失败");

        let v: serde_json::Value = serde_json::from_str(line.trim()).expect("回包不是 JSON");
        assert_eq!(v["id"], serde_json::json!(7), "id 必须原样回传：{line}");
        assert_eq!(v["ok"], serde_json::json!(true), "ping 应成功：{line}");
        assert_eq!(v["result"]["pong"], serde_json::json!(true), "应回 pong：{line}");

        // 关掉客户端让服务端读到 EOF 并收尾（否则线程会一直挂着）
        drop(reader);
        server.join().expect("服务端线程 panic").expect("serve_once 返回 Err");
    }

    /// 未知方法：**如实报错**，而且 `id` 仍要回传（否则客户端无法配对 ✗）
    #[test]
    fn unknown_method_fails_but_keeps_id() {
        let v: serde_json::Value = serde_json::from_str(handle_line("{\"id\":\"a1\",\"method\":\"nope\"}").trim()).unwrap();
        assert_eq!(v["id"], serde_json::json!("a1"));
        assert_eq!(v["ok"], serde_json::json!(false));
        assert!(v["error"].as_str().unwrap().contains("未知方法"), "{v}");
    }

    /// 能力**如实**：音频已接线（运行中主窗口合成），位图还没接 ⇒ raster=false、audio=true。
    #[test]
    fn capabilities_honest_after_audio_wiring() {
        let v: serde_json::Value = serde_json::from_str(handle_line("{\"id\":1,\"method\":\"capabilities\"}").trim()).unwrap();
        assert_eq!(v["result"]["raster"], serde_json::json!(false));
        assert_eq!(v["result"]["audio"], serde_json::json!(true));
        // 必须**带上原因**，否则 CLI 只能干瞪眼（口径同 doctor ✓）
        assert!(v["result"]["reason"].as_str().unwrap().contains("尚未"), "{v}");
    }

    /// 单测进程没有起能力宿主（`APP` 未设置）⇒ synthesize 必须**如实报错**，不假装成功。
    #[test]
    fn synthesize_without_host_reports_error() {
        let v: serde_json::Value =
            serde_json::from_str(handle_line("{\"id\":2,\"method\":\"synthesize\",\"midi\":\"AAAA\"}").trim()).unwrap();
        assert_eq!(v["ok"], serde_json::json!(false), "{v}");
        assert!(v["error"].as_str().unwrap().contains("还没启动"), "{v}");
    }

    /// synthesize 缺 midi：报错里要说清缺什么（在 APP 判断之前就拦住）
    #[test]
    fn synthesize_without_midi_reports_error() {
        let v: serde_json::Value = serde_json::from_str(handle_line("{\"id\":3,\"method\":\"synthesize\"}").trim()).unwrap();
        assert_eq!(v["ok"], serde_json::json!(false), "{v}");
        assert!(v["error"].as_str().unwrap().contains("midi"), "{v}");
    }

    /// 分块写入的 base64 解码：合法/空/非法三种都要对（「不是 base64」回 None）
    #[test]
    fn base64_roundtrip() {
        assert_eq!(base64_decode("aGVsbG8=").unwrap(), b"hello");
        assert_eq!(base64_decode("").unwrap(), Vec::<u8>::new());
        assert!(base64_decode("不是base64").is_none());
    }

    /// 没有进行中的任务时，分块/完成回报都**如实报错**（不 panic）
    #[test]
    fn audio_chunk_without_job_reports_error() {
        assert!(audio_chunk(999_999, "aGVsbG8=").unwrap_err().contains("没有进行中"));
        assert!(audio_done(999_999).unwrap_err().contains("不存在或已结束"));
        assert!(audio_fail(999_999, "x").unwrap_err().contains("不存在或已结束"));
    }
}
