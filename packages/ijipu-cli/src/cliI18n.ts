/**
 * cliI18n.ts — 命令行的语言判定与"二选一"文案（adj1339，用户 2026-12-12 要求）
 *
 * 用户原话：「cli 命令行也应通知（随）系统的语言进行中文/英文显示」。
 *
 * 为什么命令行不接应用那套 `src/i18n`：
 *   · CLI 会以**独立 Node 包**与**内嵌 QuickJS** 两种形态运行，应用目录里的英文目录
 *     （上百个键、几十 KB）会白白进 `ijipu-embed.js`；
 *   · 命令行文案是"一整段帮助 + 一行行提示"，与界面按组件取键的形态不同 —— 直接
 *     `tr('中文', 'English')` 就近写，改的时候中文英文在同一行，漏译一眼能看出来。
 *
 * 语言判定优先级（都可被显式覆盖）：
 *   1. 环境变量 `IJIPU_LANG`（`zh` / `en`；也接受 `zh-CN` / `en-US`）—— 测试与脚本用它钉死；
 *   2. Node 的 `Intl`（`DateTimeFormat().resolvedOptions().locale`）—— Windows 上就是系统显示语言；
 *   3. `LANG` / `LC_ALL` / `LC_MESSAGES`（Linux/macOS 终端）；
 *   4. 都拿不到 ⇒ 中文（本项目的用户绝大多数是中文环境；英文系统会被第 2/3 条识别到）。
 */

/** 命令行支持的语言（与应用的 `Locale` 同取值，便于 `ijipu.locale` 之外的场景直接复用） */
export type CliLocale = 'zh-CN' | 'en'

let override: CliLocale | null = null

/** 测试/宿主可以显式指定（`runCli` 入口会读 `IJIPU_LANG`，这里留一个程序化口子） */
export function setCliLocale(locale: CliLocale | null): void {
  override = locale
}

function normalize(raw: string | undefined | null): CliLocale | null {
  if (!raw) return null
  const v = raw.trim().toLowerCase()
  if (v === 'zh' || v.startsWith('zh-') || v.startsWith('zh_')) return 'zh-CN'
  if (v === 'en' || v.startsWith('en-') || v.startsWith('en_')) return 'en'
  return null
}

/** 当前命令行语言（解析一次后缓存，避免每行输出都探一次系统语言） */
let cached: CliLocale | null = null
export function cliLocale(): CliLocale {
  if (override) return override
  if (cached) return cached
  const env = (typeof process !== 'undefined' ? process.env : undefined) ?? {}
  const fromEnv =
    normalize(env.IJIPU_LANG) ??
    normalize(env.LC_ALL) ??
    normalize(env.LC_MESSAGES) ??
    normalize(env.LANG)
  if (fromEnv) cached = fromEnv
  else {
    let sys: string | undefined
    try {
      sys = Intl.DateTimeFormat().resolvedOptions().locale
    } catch {
      // QuickJS 等无 Intl 的宿主：落到中文
    }
    cached = normalize(sys) ?? 'zh-CN'
  }
  return cached
}

/** 是否英文（`tr()` 内部用；调用方一般不需要直接判断） */
export function isEn(): boolean {
  return cliLocale() === 'en'
}

/**
 * 按当前语言二选一。
 *
 * 用法（英文串可以就地写模板，`${}` 在两边都会求值一次，成本可忽略）：
 * ```ts
 * io.err(tr(`未知选项：${p.unknown.join(' ')}（用 --help 看用法）`, `Unknown option: ${p.unknown.join(' ')} (see --help)`))
 * ```
 */
export function tr(zh: string, en: string): string {
  return isEn() ? en : zh
}
