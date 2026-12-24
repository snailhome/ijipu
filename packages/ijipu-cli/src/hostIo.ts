/**
 * hostIo.ts — 独立 Node 版 CLI 连接「运行中的桌面端」的音频能力（2026-12-24）
 *
 * 为什么需要：`ijipu cli play -t wav` 要音色库 + AudioContext，Node 里没有；
 * 但用户开着的桌面端（iJipu 主窗口）有。口径与 Rust 侧 `src-tauri/src/cli_host.rs` 完全一致：
 *   · 管道名 `\\.\pipe\ijipu-cli-<USERNAME>`（用户名取 `process.env.USERNAME`，缺省 `default`）
 *   · 一行一个 JSON：请求 `{"id":1,"method":"synthesize","midi":"<base64>"}`；
 *     成功 `{"id":1,"ok":true,"result":{"wavPath":"…"}}`；失败 `{"id":1,"ok":false,"error":"…"}`
 *   · 桌面端把 WAV 写到主进程给的临时文件 → 这里复制到用户给的输出路径 → 删临时文件。
 *
 * 只支持 Windows（命名管道）；其它平台不注入这项能力（CLI 如实报"当前环境没有该能力"）。
 * 内嵌版（`ijipu.exe cli`）走 Rust 侧的 `cli_host::synthesize_blocking`，不经过这里。
 */
import { connect } from 'node:net'
import { copyFile, mkdir, stat, unlink } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import type { CliIo } from './cli'

/** 连管道最多重试多久（管道忙 / 桌面端刚起） */
const CONNECT_RETRY_MS = 5000
/** 等桌面端合成最多多久（长曲子离线渲染要时间；与 Rust 侧 600 秒同口径） */
const SYNTH_TIMEOUT_MS = 600_000

/** 管道名（必须与 Rust `cli_host::pipe_name` 一字不差） */
function pipeName(): string {
  const user = (process.env.USERNAME ?? '').trim() || 'default'
  return '\\\\.\\pipe\\ijipu-cli-' + user
}

/** 建立一次连接、发一行请求、读一行回包（到第一个换行为止） */
function oneShot(payload: string, timeoutMs: number): Promise<string> {
  return new Promise((resolvePromise, reject) => {
    const socket = connect({ path: pipeName() })
    let buf = ''
    let done = false
    const finish = (err: Error | null, line?: string): void => {
      if (done) return
      done = true
      clearTimeout(timer)
      socket.destroy()
      if (err) reject(err)
      else resolvePromise(line ?? '')
    }
    const timer = setTimeout(
      () => finish(new Error(`桌面端合成超过 ${Math.round(timeoutMs / 60000)} 分钟没有完成（可能卡住或窗口已关闭）；已放弃本次导出`)),
      timeoutMs,
    )
    socket.setEncoding('utf8')
    socket.on('connect', () => socket.write(payload + '\n'))
    socket.on('data', (chunk: string) => {
      buf += chunk
      const i = buf.indexOf('\n')
      if (i >= 0) finish(null, buf.slice(0, i))
    })
    // 连接类错误带 code（ENOENT/EBUSY/EACCES…）⇒ 交给上层决定要不要重试
    socket.on('error', (e: Error) => finish(e))
    socket.on('close', () => finish(new Error('桌面端关闭了管道连接，没有回包（主窗口可能刚被关掉）')))
  })
}

/** 连接失败里哪些值得再等等（管道忙 / 还没建好） */
function isConnectRetriable(e: unknown): boolean {
  const code = (e as { code?: string } | null)?.code
  return code === 'ENOENT' || code === 'EBUSY' || code === 'EACCES' || code === 'ECONNREFUSED'
}

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms))

/**
 * MIDI → WAV 并写到 `output`（把 MIDI 经命名管道交给运行中的主窗口合成）。
 * 失败抛中文原因（CLI 会加「WAV 合成失败：」前缀并给退出码 4）。
 */
async function synthesizeToFile(req: { midi: Uint8Array; output: string }): Promise<{ bytes: number }> {
  const payload = JSON.stringify({ id: 1, method: 'synthesize', midi: Buffer.from(req.midi).toString('base64') })
  const deadline = Date.now() + CONNECT_RETRY_MS
  let line: string | null = null
  let lastErr: unknown = null
  for (;;) {
    try {
      line = await oneShot(payload, SYNTH_TIMEOUT_MS)
      break
    } catch (e) {
      lastErr = e
      if (!isConnectRetriable(e) || Date.now() >= deadline) break
      await sleep(150)
    }
  }
  if (line === null) {
    if (isConnectRetriable(lastErr)) {
      throw new Error(
        `连不上桌面端的能力宿主（管道 ${pipeName()}）。请先打开新版 iJipu 桌面端并等主界面加载完成，再重跑同一条命令`,
      )
    }
    throw lastErr instanceof Error ? lastErr : new Error(String(lastErr))
  }
  let v: { ok?: boolean; error?: string; result?: { wavPath?: string } }
  try {
    v = JSON.parse(line) as typeof v
  } catch {
    throw new Error('桌面端回包不是合法 JSON')
  }
  if (v.ok !== true) throw new Error(v.error ?? '桌面端没有给出失败原因')
  const wavPath = v.result?.wavPath
  if (!wavPath) throw new Error('桌面端回包缺少 wavPath')
  // 输出路径按 CLI 的当前目录解析成绝对路径：桌面端是另一个进程，相对路径会按它自己的目录算（错）
  const out = resolve(req.output)
  await mkdir(dirname(out), { recursive: true })
  await copyFile(wavPath, out)
  const st = await stat(out)
  await unlink(wavPath).catch(() => {})
  return { bytes: st.size }
}

/** Node 侧可注入的音频能力（非 Windows ⇒ 空对象：不谎报能力） */
export const nodeAudioCapability: Pick<CliIo, 'synthesizeToFile'> =
  process.platform === 'win32' ? { synthesizeToFile } : {}
