/**
 * src/playback/spessaSynthBackend.ts — 高质量采样后端（spessasynth_lib，adj328）
 *
 * 用 spessasynth_lib 的 WorkletSynthesizer（AudioWorklet 合成器，独立线程）播放
 * SF2/SF3/DLS 音源。拟真度显著高于 midi-js-soundfonts（单层 mp3）：
 *  - 多力度层 / 循环采样 / 释放采样 / 混响（由音源库决定）
 *  - SF2/SF3 为 GM 编曲，一套库覆盖多种乐器（按 GM program 路由，engine.instrumentToProgram）
 *
 * 调度：用 AudioContext 绝对时间排程 noteOn/noteOff/programChange（Worklet 原生支持
 * { time }），与试听视觉时钟同源；停止/暂停时清空 Worklet 的 eventQueue，避免已排程
 * 但尚未到点的音符继续发声。多声部按乐器分配不同 channel 使不同乐器可同时发声。
 * 说明：本模块属浏览器层（AudioWorklet/WebAudio），不放入零 DOM 的 engine。
 */
import type { AudioBackend } from '@ijipu/engine'
// adj760（清单 B3）：音源库**清单与取用顺序**来自引擎（两端共用；IO 各做各的）
// adj1009：补 `findKnownLibrary`（按 id 查、找不到给 undefined）与 `hqBankManualOnlyText`（只能手动下载的库）
// adj1011：补 `resolveActiveLibrary` —— "当前用哪个库"的唯一判据（试听/导出/面板共用）
export { HQ_LIBRARIES, RECOMMENDED_BANKS, BASE_BANK, findKnownLibrary, getHqLibrary, resolveActiveLibrary, planHqBankLoad, hqBankFailureText, hqBankManualOnlyText } from '@ijipu/engine'
export type { HqSampleLibrary, HqBankSource, ActiveLibrary } from '@ijipu/engine'
export { resolvePlaybackLibrary } from './bankResolution'
import { hqBankManualOnlyText } from '@ijipu/engine'
import type { HqSampleLibrary } from '@ijipu/engine'
import { pitchToMidiNote, instrumentToProgram, GmChannelAllocator, GM_VOICES, gmVoiceRef } from '@ijipu/engine'
import type { GmVoice } from '@ijipu/engine'
import type { WorkletSynthesizer } from 'spessasynth_lib'
// adj954：运行环境判定收敛到品牌层唯一出处（原先本文件自己读 `__TAURI__`）
import { tauriCore } from '../brand/env'
import { t } from '../i18n'
import { APP_BUILD_DATE, APP_COMMIT } from '../brand/version'
import { createBankRegistry } from './bankRegistry'

/**
 * worklet processor 文件（已拷贝到 public/spessasynth/，经 BASE_URL 定位）。
 *
 * 2026-12-28：URL 带上构建日期与提交指纹。WebView2 会缓存同 URL 的 AudioWorklet
 * 模块；只重编安装包、URL 不变时，新包里的 processor 补丁可能仍加载旧代码，
 * 表现为「停止后未来音符继续响、重复播放叠声」。指纹变化后强制重新取模块。
 */
const WORKLET_URL = `${import.meta.env.BASE_URL}spessasynth/spessasynth_processor.min.js?v=${encodeURIComponent(`${APP_BUILD_DATE}-${APP_COMMIT}`)}`
/** 排程提前量（秒）：给 Worklet 留出收到消息的时间，且与视觉时钟的 200ms 准备期相比很小 */
const SCHEDULE_LEAD_SEC = 0.02

/** adj330/341/346：可切换的高质量音源库列表。默认库已内置（桌面打包资源 / Web 远端加载）。
 *  加库只需追加一条元数据。 */
/** 按 id 查音源库（找不到回退默认第一个） */

/**
 * GM 音色全集（program 0-127，中文名）——SpessaSynth 模式可全局指定音色（adj330/adj332）。
 *
 * adj447：表已收敛到 engine 的 `GM_VOICES`（**唯一来源**）——同一个表同时供
 * ① 设置里勾选音色 ② 选中音色还原成音色名（`firstEnabledInstrumentRef`）
 * ③ 谱面 `Y:` / `@乐器名@` 的名称解析（`instrumentToProgram`）使用；
 * 此前 app 与 engine 各存一份，用户在列表里看到的名称写进 `Y:` 多半解析不出本音色。
 */
export const GM_VOICE_OPTIONS: GmVoice[] = GM_VOICES

/** Tauri invoke 函数签名（window.__TAURI__.core.invoke） */
type TauriInvoke = (cmd: string, args?: Record<string, unknown>) => Promise<unknown>

/** 取 Tauri invoke（非桌面环境返回 undefined）。
 *  adj954：读 `__TAURI__` 收敛到 `brand/env.ts`（原先这里自己写了一遍类型体操）。 */
function tauriInvoke(): TauriInvoke | undefined {
  const inv = tauriCore()?.invoke
  return typeof inv === 'function' ? (inv as TauriInvoke) : undefined
}

/** 是否运行在 Tauri 桌面环境（window.__TAURI__ 由 withGlobalTauri 注入） */
export function detectTauri(): boolean {
  return tauriInvoke() !== undefined
}

/**
 * adj416：内置音源文件路径——发布程序把 `generaluser_gs.sf2` 放在**安装目录**（Rust 侧查找
 * 「安装目录根 → soundfonts/ 子目录」），返回命中的绝对路径；非桌面环境或未随包提供返回 null。
 * 前端据此在下载**之前**判定「已随包内置」→ 直接读文件，不显示下载提示。
 */
export async function builtinBankPath(libId: string, fileName?: string): Promise<string | null> {
  const inv = tauriInvoke()
  if (!inv) return null
  try {
    // 共享目录里的文件名不一定等于库 id（如 FluidR3_GM.sf2 / Timbres of Heaven (XGM) 4.00(G).sf2）
    const name = fileName ?? (await sharedFileNameOf(libId))
    const p = name
      ? await inv('sf_soundfont_shared_path', { fileName: name })
      : await inv('sf_soundfont_builtin_path', { libId })
    return typeof p === 'string' && p.length > 0 ? p : null
  } catch {
    return null
  }
}

/** 共享目录（`resource`）里登记的真实文件名；网页/未登记/已失联返回 undefined。 */
async function sharedFileNameOf(libId: string): Promise<string | undefined> {
  try {
    const rec = await createBankRegistry().get(libId)
    return rec && rec.present !== false && rec.location === 'resource' && rec.fileName
      ? rec.fileName
      : undefined
  } catch {
    return undefined
  }
}

/** adj416：是否随安装包内置音源（安装目录存在该 SF2）→ 直接使用，无需下载 */
export async function hasBuiltinBank(lib: HqSampleLibrary, fileName?: string): Promise<boolean> {
  return (await builtinBankPath(lib.id, fileName)) !== null
}

/** 通过 Rust command 读内置音源资源（打包进桌面的 SF2，离线可用）为 ArrayBuffer。
 *  adj416：Rust 侧返回 raw body → 前端直接拿到 ArrayBuffer（30MB 不走 JSON 数组）。 */
async function invokeResource(libId: string, fileName?: string): Promise<ArrayBuffer> {
  const inv = tauriInvoke()
  if (!inv) throw new Error('Tauri invoke 不可用')
  const buf = (fileName
    ? await inv('sf_soundfont_shared_read', { fileName })
    : await inv('sf_soundfont_resource_read', { libId })) as ArrayBuffer | Uint8Array | number[]
  if (buf instanceof ArrayBuffer) return buf
  if (buf instanceof Uint8Array) return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer
  return new Uint8Array(buf).buffer
}

/** adj416：读桌面内置音源字节（安装目录随包提供的 SF2）；未随包提供/读失败返回 null。
 *  仅供「内置优先」的解析用——远端下载走 loadHqBank。 */
export async function loadBuiltinBank(lib: HqSampleLibrary, fileName?: string): Promise<ArrayBuffer | null> {
  const name = fileName ?? (await sharedFileNameOf(lib.id))
  if (!(await hasBuiltinBank(lib, name))) return null
  try {
    return await invokeResource(lib.id, name)
  } catch {
    // 文件在但读失败（权限/损坏）→ 同样回退远端，不阻断试听
    return null
  }
}

/**
 * 加载音源库（SF2/SF3/DLS）为 ArrayBuffer（adj346/adj416）：桌面优先读**安装目录内置资源**
 *  （离线、直接使用）；否则 Web/Tauri 均从远端 source 下载，失败回退 fallbackSource。
 *
 * adj724b：失败时把**具体是哪个环节失败**记进错误（见 `hqBankFailureText`），
 * 否则界面上只能笼统说一句"请检查网络"——而实测里最常见的失败根本不是"用户网络差"，
 * 而是**这个 URL 在用户所在网络不可达**（见下面的诊断口径）。
 */
export async function loadHqBank(lib: HqSampleLibrary): Promise<ArrayBuffer> {
  const builtin = await loadBuiltinBank(lib)
  if (builtin) return builtin
  /**
   * adj1009：**只能手动下载的库**（`autoDownload === false` 或无直链）——直接抛"照做"提示。
   *
   * 两道门都必须有：
   *  · `autoDownload === false`：如 FluidR3，源站给的是 HTML 页面、且没有 CORS 头，`fetch` 注定失败；
   *  · `source` 为空：**绝不能拿空串去 `fetch`** —— `fetch('')` 会请求当前页面 URL（本地 dev server
   *    或嵌入版的 `http://127.0.0.1:<port>/`），拿到一坨 HTML 当音源，报错还指向错误方向。
   */
  if (lib.autoDownload === false || lib.source.trim() === '') {
    throw new Error(hqBankManualOnlyText(lib, t))
  }
  /** 各候选源的失败原因（用于给用户一句能照着做的提示） */
  const tried: string[] = []
  try {
    const res = await fetch(lib.source)
    if (res.ok) return await res.arrayBuffer()
    tried.push(`HTTP ${res.status}`)
  } catch (e) {
    tried.push(netErrText(e))
  }
  if (lib.fallbackSource) {
    try {
      const res = await fetch(lib.fallbackSource)
      if (res.ok) return await res.arrayBuffer()
      tried.push(t('备用源 HTTP {status}', { status: res.status }))
    } catch (e) {
      tried.push(t('备用源 {err}', { err: netErrText(e) }))
    }
  }
  throw new Error(t('音源「{name}」加载失败（{tried}）', { name: lib.name, tried: tried.join('；') }))
}

/** 网络错误的简短文案（`fetch` 失败时往往是 `TypeError: Failed to fetch`，真正原因在 `cause`） */
function netErrText(e: unknown): string {
  const cause = (e as { cause?: { code?: string; message?: string } })?.cause
  if (cause?.code) return String(cause.code)
  if (cause?.message) return String(cause.message)
  return e instanceof Error ? e.message : String(e)
}

/**
 * adj724b：把"音源取不到"翻译成**用户能照着做**的提示。
 *
 * 为什么单独抽出来：实测（2026-10）默认音源 `GeneralUser-GS.sf2`（32.3 MB）在
 * `raw.githubusercontent.com` 上**连不上**（ECONNRESET）、jsDelivr 因**单文件 20 MB 上限**
 * 直接 403 ⇒ 自动下载在部分网络下**必然失败**，而旧提示只说"请检查网络"，
 * 用户会一直以为是自己网络问题（实测反馈"音色库下载失败"）。
 *
 * 现在明确告诉用户：**下载不是必须的**，可以手动导入一次、之后一直用缓存。
 *
 * @param lib 目标音源库
 * @param err 失败原因（可为空）
 */


/**
 * adj908：**整份**启用音色列表 → 音色名 ref 列表（按 program 升序、去重）。
 *
 * 用途：传给引擎的 `buildPlaySequence` / `layoutScore` 的 `enabledInstrumentRefs`——
 * 描述头没写 `Y:`（或行数不够）时，第 n 声部取第 n 个启用音色，
 * 使**声部之间音色不同**（用户口径「未设置音色时要区分开」，色块颜色随之不同）。
 *
 * 与 `firstEnabledInstrumentRef` 同源：列表第 1 项就是"第 1 个可用音色（默认音色）"。
 */
export function enabledInstrumentRefs(enabled: number[]): string[] {
  const refs: string[] = []
  for (const p of [...new Set(enabled)].sort((a, b) => a - b)) {
    const ref = gmVoiceRef(p)
    if (ref !== undefined) refs.push(ref)
  }
  return refs
}

/**
 * adj354：@@ 恢复默认音色的「第一音色」——试听/导出音色列表第一个启用音色的 GM 音色名。
 * 由启用集合（playbackHqEnabled，program 列表）取最小 program，经引擎 `gmVoiceRef` 还原成音色名 ref
 * （剥掉显示编号），作为 buildPlaySequence / layoutScore 的 defaultInstrumentRef；
 * 启用集合为空返回 undefined（引擎回退第一音色库第一音色）。
 * adj908：实现收敛为「启用列表第 1 项」（与上一条同一口径，不再各算一次 `Math.min`）。
 */
export function firstEnabledInstrumentRef(enabled: number[]): string | undefined {
  return enabledInstrumentRefs(enabled)[0]
}

/**
 * adj446：**一个音色独占一个 MIDI 通道**（原按「乐器族」映射——钢琴族/弦乐族/长笛族…）。
 *
 * 旧实现在同族两个音色（钢琴+电钢琴、小提琴+大提琴、长笛+竖笛…）时会把它们挤到同一通道：
 * MIDI 通道同时只能有一个 program，后设的音色把先前声部一起改掉，且 `programSet` 又让先设过的
 * program 不再补发 ⇒ 多声部实际只响**一种**音色（用户报「多个 Y: 音色只用了第一个」）。
 * 分配逻辑收敛在 engine 的 `GmChannelAllocator`（纯函数、有 smoke 断言）。
 */
export class SpessaSynthBackend implements AudioBackend {
  readonly kind = 'sampler' as const
  /** adj328：特征标记——UI 用其区分于 midi-js 采样后端（kind 相同，需额外标志） */
  readonly hq = true
  state: 'idle' | 'loading' | 'ready' | 'failed' = 'idle'
  /**
   * adj1011：**当前已加载的库 id**（空 = 还没加载过）。
   *
   * 为什么必须记：`load()` 原来只要 `state === 'ready'` 就直接 return ⇒ 用户切了库，
   * 后端还挂着上一个库的音色，界面上却显示新库（"换了库声音没变"）。
   * 现在 id 变了就整段重建（连 AudioContext 一起换，避免 worklet 里同时挂两份 141 MB）。
   */
  loadedBankId = ''
  /** adj330：全局乐器覆盖（GM program；null=按声部名自动路由） */
  private voiceOverride: number | null = null
  private ctx: AudioContext | null = null
  private synth: WorkletSynthesizer | null = null
  /** adj446：音色 → 独占通道 分配（见 GmChannelAllocator） */
  private channels = new GmChannelAllocator()
  /** adj446：各通道**当前已设**的 program（键=通道）——按触发时刻维护，避免重复 programChange */
  private channelProgram = new Map<number, number>()
  /** 当前一轮播放的音频时间基准（秒）——同一轮所有音符共用，stop/换库时清空 */
  private playBaseSec: number | null = null

  async ready(): Promise<void> {
    if (!(await this.ensureCtx())) throw new Error(t('AudioContext 不可用'))
  }

  /** adj330：设置全局乐器覆盖（GM program；null=按声部名自动路由） */
  setVoice(program: number | null): void {
    this.voiceOverride = program
  }

  private async ensureCtx(): Promise<AudioContext | null> {
    if (!this.ctx) {
      try {
        this.ctx = new AudioContext()
      } catch {
        return null
      }
    }
    if (this.ctx.state === 'suspended') {
      try {
        await this.ctx.resume()
      } catch {
        return null
      }
    }
    return this.ctx
  }

  /**
   * 加载音源：注册 worklet → 加载 SoundBank（SF2/SF3/DLS ArrayBuffer）→ 等 isReady。
   *
   * adj1011：**换库即重建**。`libId` 与上一次不同 ⇒ 先 `dispose()` 再整套重来；
   * 相同则直接复用（避免每按一次播放都重新解析 30–141 MB）。
   */
  async load(bank?: ArrayBuffer, workletUrl: string = WORKLET_URL, libId?: string): Promise<void> {
    if (this.state === 'loading') return
    const id = libId ?? ''
    // 同一个库且已就绪 ⇒ 只恢复 AudioContext（它可能因自动播放策略被挂起），不重新加载音源
    if (this.state === 'ready' && id === this.loadedBankId) {
      if (!(await this.ensureCtx())) throw new Error(t('AudioContext 不可用'))
      this.playBaseSec = null
      return
    }
    // 已就绪但是**另一个库**（或上次没记 id）⇒ 整段重建
    if (this.state === 'ready' || this.loadedBankId !== '') this.dispose()
    this.state = 'loading'
    try {
      const ctx = await this.ensureCtx()
      if (!ctx) throw new Error(t('AudioContext 不可用'))
      if (!this.synth) {
        // adj349：动态加载 spessasynth_lib（体积较大）——首屏不打包，试听时才按需加载，加快启动
        const { WorkletSynthesizer } = await import('spessasynth_lib')
        await ctx.audioWorklet.addModule(workletUrl)
        const synth = new WorkletSynthesizer(ctx)
        if (bank) {
          await synth.soundBankManager.addSoundBank(bank, 'main')
          console.info('[SpessaSynth] soundbank loaded')
        }
        // adj329：必须把合成器输出连到目标——WorkletSynthesizer 不会自动连 destination，
        // 否则 noteOn 触发但无声（README 示例省略了 connect）
        synth.connect(ctx.destination)
        this.synth = synth
      }
      await (this.synth as unknown as { isReady: Promise<unknown> }).isReady
      this.loadedBankId = id
      this.state = 'ready'
      console.info('[SpessaSynth] ready', id || '(默认库)')
    } catch (e) {
      // adj1011：失败后把半成品清掉。否则下次 load 看到 `this.synth` 已存在会跳过 addSoundBank，
      // 于是"重试成功但没音源"——最难查的一类无声故障。
      this.dispose()
      this.state = 'failed'
      console.error('[SpessaSynth] load failed', e)
      throw e
    }
  }

  /** 播放一个音：按 AudioContext 绝对时间排程，同一轮播放共用同一个时间基准 */
  play(pitch: string | null, atMs: number, durationMs: number, gain: number, instrument?: string, t0?: number, opts?: { keepInstrument?: boolean }): void {
    const synth = this.synth
    const ctx = this.ctx
    if (!pitch || !synth || !ctx || this.state !== 'ready') {
      if (!synth) console.warn('[SpessaSynth] play before ready (ignored)')
      return
    }
    const note = pitchToMidiNote(pitch)
    // adj330：用户选定的全局音色覆盖优先，否则按声部名自动路由
    // adj427：**伴奏/第二声部**（`opts.keepInstrument`）保留自己的音色——否则全局覆盖会把
    //   重叠区的两个声部压成同一种音色（用户报「两个声部的音色没有区分」）。
    const program = opts?.keepInstrument ? instrumentToProgram(instrument) : (this.voiceOverride ?? instrumentToProgram(instrument))
    // adj446：按**音色**分配独占通道（不再按乐器族）——同族两个音色各占一个通道，互不覆盖
    const ch = this.channels.channelFor(program)
    const velocity = Math.max(1, Math.min(127, Math.round(127 * gain)))
    // 本轮第一次排程时取一次音频时钟作为 0ms 基准；之后所有事件都相对它排，避免每个音
    // 各取一次「现在 + 提前量」而出现时间漂移。t0 是引擎接口给的基准（可选）。
    if (this.playBaseSec === null) {
      this.playBaseSec = typeof t0 === 'number' && Number.isFinite(t0) ? t0 : ctx.currentTime + SCHEDULE_LEAD_SEC
    }
    const onSec = this.playBaseSec + Math.max(0, atMs) / 1000
    const offSec = onSec + Math.max(100, durationMs) / 1000
    // adj446：同一通道按排程顺序核对音色——独占通道时只发一次；通道被复用（同时 >15 种
    // 音色）时逐音补发，保证每个音都以自己的音色发声。programChange 与 noteOn 都带时间，
    // Worklet 会按时间顺序执行。
    if (this.channelProgram.get(ch) !== program) {
      synth.programChange(ch, program, { time: onSec })
      this.channelProgram.set(ch, program)
    }
    synth.noteOn(ch, note, velocity, { time: onSec })
    synth.noteOff(ch, note, { time: offSec })
  }

  /**
   * 停止声音并清空 Worklet 中已排程、尚未到点的音符。
   *
   * public/spessasynth 的 processor 补丁保证全局 stopAll 会清空 eventQueue；
   * 只停当前通道会让暂停/停止后的未来音符继续响。
   */
  stop(): void {
    this.synth?.stopAll(true)
    this.playBaseSec = null
    // adj446：`stopAll(true)` 会重置合成器状态 ⇒ 已设 program 的记录必须一起清掉，
    // 否则下次播放会跳过 programChange、以重置后的默认音色（钢琴）演奏。
    this.channelProgram.clear()
  }

  /**
   * adj1326：给试听时钟一个**音频侧**的时间源（毫秒）。
   *
   * 声音是按 `ctx.currentTime` 排的，视觉若按 `performance.now()` 走就会与声音错位
   * （`resume()`/采样解码的几十毫秒延迟 + 长曲子的晶振漂移）。这里直接返回 AudioContext
   * 的时钟；没有 ctx（未加载/已释放）时返回 `null`，让调用方退回 `performance.now()`。
   */
  audioNowMs(): number | null {
    return this.ctx ? this.ctx.currentTime * 1000 : null
  }

  dispose(): void {
    this.stop()
    this.channels.reset()
    this.synth?.disconnect()
    this.synth = null
    // adj1011：库身份一起清掉——否则复用实例时会误判"还是同一个库"
    this.loadedBankId = ''
    if (this.ctx) {
      void this.ctx.close().catch(() => {})
      this.ctx = null
    }
  }
}
