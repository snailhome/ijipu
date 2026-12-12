/**
 * brand/siteLocale.ts — 官网（首页与各文档页）的语言状态（adj1337）
 *
 * 用户 2026-12-12 要求：官网首页与各帮助文档也做双语，并在右上角放切换。
 *
 * 为什么**不直接用 `src/i18n`**：
 *   · 官网首页（`src/landing/*`）刻意**不引应用那一套目录**（那会把上百 KB 的英文界面目录
 *     拖进首页首屏）；文档页的壳文案也只有十几条。官网只需要"当前语言 + 一份小字典"。
 *   · 但**存储键必须与应用一致**（`ijipu.locale`）：用户在应用里选过 English，官网也该跟着英文；
 *     在官网切换后进应用，也不该又变回中文。
 *
 * 缺省口径与应用相同（`src/i18n` 的 `detectSystemLocale`）：中文系统 ⇒ 中文，其它 ⇒ 英文；
 * 用户显式选过的值优先。
 */

/** 官网支持的语言（与应用的 `Locale` 同一取值，方便共用 `ijipu.locale`） */
export type SiteLocale = 'zh-CN' | 'en'

/** 与应用共用的语言键（见 `src/i18n/index.ts` 的 `LOCALE_KEY`） */
export const SITE_LOCALE_KEY = 'ijipu.locale'

const listeners = new Set<(locale: SiteLocale) => void>()

/** 把存储里的值归一到支持的语言（不认识 ⇒ null，交给系统探测） */
function normalize(value: string | null | undefined): SiteLocale | null {
  if (value === 'en') return 'en'
  if (value === 'zh' || value === 'zh-CN' || value === 'zh-cn') return 'zh-CN'
  return null
}

/** 首次访问：按浏览器语言定（`zh` 开头 ⇒ 中文，其它 ⇒ 英文） */
function detect(): SiteLocale {
  const languages =
    typeof navigator === 'undefined'
      ? []
      : (navigator.languages ?? []).concat(navigator.language ? [navigator.language] : [])
  for (const raw of languages) {
    if (typeof raw === 'string' && raw.toLowerCase().startsWith('zh')) return 'zh-CN'
  }
  return 'en'
}

/** 当前语言（不写回存储） */
export function currentSiteLocale(): SiteLocale {
  let stored: string | null = null
  try {
    stored = localStorage.getItem(SITE_LOCALE_KEY)
  } catch {
    // 隐私模式/禁用存储：按系统语言即可
  }
  return normalize(stored) ?? detect()
}

/** 另一种语言（切换按钮用） */
export function otherSiteLocale(): SiteLocale {
  return currentSiteLocale() === 'en' ? 'zh-CN' : 'en'
}

/**
 * 切换语言：写回 `ijipu.locale`（与应用/插件共用）+ 同步 `<html lang>` + 通知订阅者。
 *
 * 文档页要在回调里**重渲染正文**，首页要在回调里**重填文案**——所以必须是同步通知。
 */
export function setSiteLocale(next: SiteLocale): void {
  try {
    localStorage.setItem(SITE_LOCALE_KEY, next)
  } catch {
    // 存不了也照样切换本次页面（只是下次打开会回落到系统语言）
  }
  document.documentElement.lang = next
  for (const fn of listeners) fn(next)
}

/** 订阅语言变化（返回取消订阅）；不立即回调 —— 首次应用由调用方自己做 */
export function subscribeSiteLocale(fn: (locale: SiteLocale) => void): () => void {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

/** 把 `<html lang>` 与当前语言对齐（各页入口调用一次，保证读屏/字体栈与内容一致） */
export function syncHtmlLang(locale: SiteLocale = currentSiteLocale()): SiteLocale {
  document.documentElement.lang = locale
  return locale
}
