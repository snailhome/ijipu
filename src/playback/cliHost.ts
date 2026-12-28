/**
 * playback/cliHost.ts — 运行中主窗口的「命令行 WAV 合成」接线（2026-12-24）
 *
 * 链路：`ijipu cli play -t wav` → 命名管道 → 主进程 `cli_host.rs` → 事件
 * `ijipu://cli-host-request`（带 MIDI 的 base64）→ 本文件 → 用**与界面导出同一套**
 * 「音色库 + SpessaSynth 离线渲染」出 WAV → 分块 `cli_host_audio_chunk` 交给主进程写临时文件 →
 * `cli_host_audio_done`。失败走 `cli_host_audio_fail`，把中文原因带回给命令行（不假装成功）。
 *
 * 为什么放在运行中的主窗口里：命令行环境没有 AudioContext / 音色库，
 * 而开着的桌面端**本来就有**（用户实报：桌面端开着、能正常播放，但 CLI 导出说"没有该能力"）。
 * 所以不是让 CLI 自己合成，而是把 MIDI 交给主窗口合成。
 */
import { isTauriShell, tauriGlobal, tauriInvoke } from '../brand/env'
import { renderMidiToAudioBuffer, audioBufferToWav } from '../export/audio'
import { createHqCache, resolveHqBank } from './spessaCache'
import { resolvePlaybackLibrary } from './spessaSynthBackend'
import { hostBankUrl } from '../store/hostBridge'
import { useUiStore } from '../store/uiStore'

/** 主进程发来的事件名（与 `cli_host.rs` 里 `emit` 的那条一致） */
const REQUEST_EVENT = 'ijipu://cli-host-request'
/** 每个分块送的原始字节数（512KB 原始 → base64 约 683KB；太大 IPC 慢，太小来回太多次） */
const CHUNK_BYTES = 512 * 1024

interface CliHostRequest {
  job: number
  midi: string
}

/** base64 → 字节（`atob` 给的是二进制字符串） */
function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

/** 字节 → base64（分块拼，避免 `String.fromCharCode(...大数组)` 爆参数栈） */
function bytesToBase64(bytes: Uint8Array): string {
  let bin = ''
  const step = 0x8000
  for (let i = 0; i < bytes.length; i += step) {
    bin += String.fromCharCode(...bytes.subarray(i, i + step))
  }
  return btoa(bin)
}

/** 高保真音源缓存（与界面导出同一套；跨多次请求复用，避免每次都重新读/下载） */
let hqCache: ReturnType<typeof createHqCache> | null = null

/** MIDI 字节 → WAV 字节（取当前选中的库 + 高保真音源离线渲染） */
async function synthWav(midiBytes: Uint8Array): Promise<Uint8Array> {
  const lib = resolvePlaybackLibrary(useUiStore.getState().playbackHqLibrary).lib
  hqCache ??= createHqCache()
  const { bank } = await resolveHqBank(lib, hqCache, hostBankUrl(lib.id))
  const buf = await renderMidiToAudioBuffer(midiBytes, bank)
  return audioBufferToWav(buf)
}

/** 处理一次合成请求：成功分块写完并通知完成；失败把中文原因带回主进程 */
async function handleRequest(job: number, midi: string): Promise<void> {
  try {
    const wav = await synthWav(base64ToBytes(midi))
    for (let off = 0; off < wav.length; off += CHUNK_BYTES) {
      await tauriInvoke('cli_host_audio_chunk', { job, b64: bytesToBase64(wav.subarray(off, off + CHUNK_BYTES)) })
    }
    await tauriInvoke('cli_host_audio_done', { job })
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e)
    try {
      await tauriInvoke('cli_host_audio_fail', { job, message })
    } catch {
      // 主进程那边任务可能已超时清掉：回报失败本身再失败也没有可做的事
    }
  }
}

/** 是否已注册监听（避免热更新/重复调用时挂两遍，同一条请求被合成两次） */
let started = false

/**
 * 在桌面壳里注册「命令行合成」监听，并告诉主进程"窗口已就绪"。
 * 非桌面壳直接返回（网页/插件没有命名管道，也不需要）。
 */
export function initCliHost(): void {
  if (started) return
  const g = tauriGlobal()
  if (!isTauriShell() || !g?.event?.listen) return
  started = true
  void g.event
    .listen(REQUEST_EVENT, (e) => {
      const payload = (e as { payload?: CliHostRequest })?.payload
      if (!payload || typeof payload.job !== 'number' || typeof payload.midi !== 'string') return
      void handleRequest(payload.job, payload.midi)
    })
    .then(() => tauriInvoke('cli_host_ready'))
    .catch((err: unknown) => {
      started = false
      // 注册失败不致命：应用其它功能照常；CLI 会如实报"窗口还没准备好"
      console.error('[cli-host] 注册命令行合成监听失败：', err)
    })
}
