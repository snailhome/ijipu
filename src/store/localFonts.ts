/**
 * store/localFonts.ts — 桌面版「谱面 → 字体」的本机字体（adj1354）
 *
 * 口径（用户 2026-12-19）：
 *  - 只有**桌面壳**（`isTauriShell()`）才去读系统字体列表；
 *  - 本机字体写进谱面时存**完整字体栈**：`'本机字体族', SYS_FONT`。
 *    别的端没有这个字体时，浏览器会沿栈回落到默认系统无衬线（用户要的「默认字体替代」），
 *    所以其它端不需要认识本机字体，也不需要改引擎的字体规范化。
 *  - 其它端仍只有原来的预设字体候选；本文件不提供任何浏览器端字体枚举。
 */
import { SYS_FONT } from '@ijipu/engine'
import { isTauriShell, tauriInvoke } from '../brand/env'

/** 本机字体栈后缀：缺字体时回落到默认字体 */
const LOCAL_FONT_SUFFIX = `, ${SYS_FONT}`

/** CSS 字体族里的单引号/反斜杠转义（字体族名是系统给的，不能直接拼进样式串） */
function quoteFamily(family: string): string {
  return `'${family.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`
}

/** 把一个系统字体族名变成可随谱写走的完整字体栈；非法名返回默认栈 */
export function localFontStack(family: string): string {
  const name = family.trim()
  if (name === '' || /[,\r\n]/.test(name)) return SYS_FONT
  return `${quoteFamily(name)}${LOCAL_FONT_SUFFIX}`
}

/** 从本机字体栈里认出字体族名；不是本文件写的栈就返回 null */
export function localFontFamilyOf(value: string | null | undefined): string | null {
  const raw = String(value ?? '').trim()
  if (!raw.endsWith(LOCAL_FONT_SUFFIX)) return null
  const head = raw.slice(0, -LOCAL_FONT_SUFFIX.length).trim()
  if (head.length < 3 || head[0] !== "'" || head[head.length - 1] !== "'") return null
  return head.slice(1, -1).replace(/\\(.)/g, '$1')
}

/** 系统返回的字体名：只留非空、无分隔符的字符串，去重排序 */
export function normalizeLocalFontList(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  const names = value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim())
    .filter((item) => item !== '' && !/[,\r\n]/.test(item))
  return Array.from(new Set(names)).sort((a, b) => a.localeCompare(b))
}

/**
 * 读桌面壳的系统字体表（可注入 invoke 供冒烟测试）。
 * 调用失败按「读不到」返回空表；界面仍保留预设字体，不会报错打断设置。
 */
export async function fetchDesktopLocalFonts(
  invoke: (cmd: string) => Promise<unknown> = (cmd) => tauriInvoke<unknown>(cmd),
): Promise<string[]> {
  try {
    return normalizeLocalFontList(await invoke('list_system_fonts'))
  } catch {
    return []
  }
}

/** 已成功读到的桌面字体表只读一次；失败/空表不缓存，下次进字体页可重试 */
let desktopFontsCache: Promise<string[]> | null = null

/** 桌面壳读本机字体（其它端固定空表：不出现「本机字体」分组） */
export function loadDesktopLocalFonts(): Promise<string[]> {
  if (!isTauriShell()) return Promise.resolve([])
  if (!desktopFontsCache) {
    const pending = fetchDesktopLocalFonts()
    desktopFontsCache = pending
    void pending.then((fonts) => {
      if (fonts.length === 0 && desktopFontsCache === pending) desktopFontsCache = null
    })
  }
  return desktopFontsCache
}
