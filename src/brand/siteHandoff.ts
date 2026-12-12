/**
 * brand/siteHandoff.ts — 跨站「语言 + 深浅主题」交接（adj1344）
 *
 * 为什么需要：官网（ijipu.pages.dev）与乐谱库（ijipu-sl.pages.dev）是**两个源**，
 * 浏览器的 localStorage 按源隔离 —— 首页里选的英文/深色，点进乐谱库就丢了。
 * 办法是把当前的两个偏好编进**链接**：`?lang=en&theme=dark`，落地页读出来再写回自己的存储。
 *
 * 口径：
 * - 只交接这两个值；其它偏好（缩放、面板、草稿）不进 URL。
 * - 参数只在跨站链接上追加；站内跳转不追加，落地后立刻从地址栏抹掉，不留脏 URL。
 * - 认不出的值（`?theme=blue`）一律忽略，不写存储。
 */
import { brand } from './tokens'
import { SITE_THEME_KEY, currentSiteMode, injectSiteColors, saveSiteMode, type SiteMode } from './siteVars'
import { SITE_LOCALE_KEY, currentSiteLocale, setSiteLocale, syncHtmlLang, type SiteLocale } from './siteLocale'

/** 交接用的查询参数名（两个站点共用这一份口径） */
const LANG_PARAM = 'lang'
const THEME_PARAM = 'theme'

function parseMode(raw: string | null): SiteMode | null {
  return raw === 'dark' || raw === 'light' ? raw : null
}

function parseLocale(raw: string | null): SiteLocale | null {
  if (raw === 'en') return 'en'
  if (raw === 'zh' || raw === 'zh-CN') return 'zh-CN'
  return null
}

/** 当前偏好 → `?lang=zh&theme=dark`（永远两个参数都带，落地页好判断） */
export function handoffQuery(): string {
  const lang = currentSiteLocale() === 'en' ? 'en' : 'zh'
  const theme = currentSiteMode()
  return `?${LANG_PARAM}=${lang}&${THEME_PARAM}=${theme}`
}

/** 给跨站地址追加交接参数（已有参数则替换，不重复） */
export function withHandoff(url: string): string {
  try {
    const u = new URL(url, location.href)
    const lang = currentSiteLocale() === 'en' ? 'en' : 'zh'
    u.searchParams.set(LANG_PARAM, lang)
    u.searchParams.set(THEME_PARAM, currentSiteMode())
    return u.toString()
  } catch {
    return url
  }
}

/**
 * 读落地页地址上的交接参数：写回本地偏好，然后把参数从地址栏抹掉。
 * **必须**在首屏绘制语言/配色之前调用（首页 `landing/main.ts`、文档页 `docs/render.ts`、应用页 `main.tsx`）。
 */
export function applyIncomingHandoff(): { mode: SiteMode | null; locale: SiteLocale | null } {
  const out: { mode: SiteMode | null; locale: SiteLocale | null } = { mode: null, locale: null }
  let params: URLSearchParams
  try {
    params = new URLSearchParams(location.search)
  } catch {
    return out
  }
  const mode = parseMode(params.get(THEME_PARAM))
  const locale = parseLocale(params.get(LANG_PARAM))
  if (mode) {
    out.mode = mode
    // 落地页 `<head>` 的内联脚本可能已经按 `?theme=` 把 dataset 定好了；
    // **存储仍要写**，否则用户站内再点一页（地址上没参数）就回落到旧主题。
    saveSiteMode(mode)
    document.documentElement.dataset.siteMode = mode
    injectSiteColors(mode)
  }
  if (locale) {
    out.locale = locale
    setSiteLocale(locale)
    syncHtmlLang(locale)
  }
  if (mode || locale) {
    params.delete(THEME_PARAM)
    params.delete(LANG_PARAM)
    const rest = params.toString()
    const clean = `${location.pathname}${rest ? `?${rest}` : ''}${location.hash}`
    try {
      history.replaceState(history.state, '', clean)
    } catch {
      /* 忽略：抹不掉也无害 */
    }
  }
  return out
}

/**
 * 跨站链接在**点击那一刻**补参数（不在填 href 时补，因为用户可能在同页切换语言/主题）。
 *
 * 认两种写法：`data-l="scoresUrl"|"bpUrl"`（地址由 `siteLinks.ts` 填的），
 * 以及 HTML 里**写死**的跨站地址（首页顶栏/正文里 `https://ijipu-sl.pages.dev/...` 这类）——
 * 后者按**主机名**判，避免每加一处链接就漏掉交接。
 */
export function installOutboundHandoff(): void {
  if (document.documentElement.dataset.handoffInstalled === '1') return
  document.documentElement.dataset.handoffInstalled = '1'
  const hosts = new Set<string>()
  for (const raw of [brand.scoresUrl, brand.bpUrl]) {
    try {
      hosts.add(new URL(raw).host)
    } catch {
      /* 地址写坏了不影响别的链接 */
    }
  }
  document.addEventListener(
    'click',
    (event) => {
      const target = event.target
      if (!(target instanceof Element)) return
      const a = target.closest<HTMLAnchorElement>('a[href]')
      if (!a) return
      const tagged = a.dataset.l === 'scoresUrl' || a.dataset.l === 'bpUrl'
      /**
       * adj1350：**同源**的 `/app/` 也补参数。同源时 storage 本来是通的，但两边的深浅键不同、
       * 且浏览器可能对站点分区存储；地址上带着 `?lang=&theme=` 最稳，也顺便覆盖"从文档页点进应用"。
       */
      const sameApp = a.origin === location.origin && /^\/app\//.test(a.pathname)
      if (!tagged && !sameApp && !hosts.has(a.host)) return
      a.href = withHandoff(a.href)
    },
    true,
  )
}

/** 存储键的引用出口：给工具脚本/检查用，保证两边同一套键名 */
export const HANDOFF_STORAGE_KEYS = { theme: SITE_THEME_KEY, locale: SITE_LOCALE_KEY } as const
