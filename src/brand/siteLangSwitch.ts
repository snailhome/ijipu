/**
 * brand/siteLangSwitch.ts — 官网顶栏的「中 / EN」语言切换按钮（adj1337，用户 2026-12-12 要求）
 *
 * 首页与五个文档页的顶栏结构不同（`.topbar-inner` / `.doc-topbar-inner`），
 * 但都开着同一个开关：**按钮文字写"点它之后会切到哪种语言"** ——
 * 中文界面显示 `EN`、英文界面显示 `中文`（用户看得懂的那一侧才是他的入口）。
 *
 * 按钮由 JS 挂载而不是写进五个 HTML：文案与 `aria-label` 要随语言变，
 * 静态写死会让五个页面各维护一份，还容易和 `data-*` 约定漂移。
 */
import { currentSiteLocale, setSiteLocale, subscribeSiteLocale, type SiteLocale } from './siteLocale'

/** 切到另一种语言 */
function toggle(): void {
  const next: SiteLocale = currentSiteLocale() === 'en' ? 'zh-CN' : 'en'
  setSiteLocale(next)
  // adj1338：整页重载，而不是"就地局部替换"
  //   · 文档页正文是按语言换**整份 md**，首页/示例谱块里的组件文字（预览/源码…）也取决于加载时的语言；
  //   · 就地替换要同时追正文、目录、页签、谱面按钮，漏一处就是"半英文"；
  //   · 重载一次只花几十毫秒，且**一定**与"打开时就是这种语言"完全一致。
  location.reload()
}

/** 刷新按钮自身的中文/英文外观（标题、无障碍名、按钮文字） */
function paint(btn: HTMLButtonElement, locale: SiteLocale): void {
  // 按钮上的字 = "点它会切到哪种语言"：**英文界面写「中文」、中文界面写「EN」**（adj1341 用户口径：
  // 与常见站点一致 —— 英文页看到「中文」才知道这里能切成中文）
  const english = locale === 'en'
  btn.textContent = english ? '中文' : 'EN'
  const label = english ? 'Switch to Chinese' : '切换到英文'
  btn.title = label
  btn.setAttribute('aria-label', label)
  btn.dataset.lang = locale
}

/**
 * 把切换按钮插进顶栏（插在深浅主题开关**前面**，让「打开应用」始终占最右）。
 * 找不到顶栏就静默返回 —— 某些页面（tools 等）没有这套顶栏。
 */
export function mountSiteLangSwitch(): void {
  const host = document.querySelector<HTMLElement>('.topbar-inner, .doc-topbar-inner')
  if (!host || host.querySelector('#lang-toggle')) return
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.id = 'lang-toggle'
  btn.className = 'lang-toggle'
  paint(btn, currentSiteLocale())
  btn.addEventListener('click', toggle)
  const theme = host.querySelector('#theme-toggle')
  if (theme && theme.parentElement === host) host.insertBefore(btn, theme)
  else host.appendChild(btn)
  subscribeSiteLocale((locale) => paint(btn, locale))
}
