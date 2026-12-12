/**
 * docs/render.ts — 官网文档页（`/manual/`、`/syntax/`、`/plugin/`、`/cli/`）的渲染逻辑（adj876）
 *
 * 与应用内帮助**同源**：同一份 `.md`（`docs/USER-GUIDE.md` / `docs/SYNTAX.md` …）
 * + 同一个渲染器（`src/help/markdown.ts`）⇒ 网页上看到的和应用里看到的必然一致。
 *
 * 为什么正文在运行时渲染、而不是构建期预渲染成静态 HTML：
 *   · 渲染器是 TS 模块（`help/markdown.ts`），构建脚本（`.mjs`）直接用它要先过一遍编译，
 *     而应用内帮助本来就依赖运行时渲染 ⇒ 两端同源这条路代价最小。
 *   · 文档页的主要入口是首页/应用里的链接，不靠搜索引擎带量；真需要 SEO 预渲染时，
 *     再加一个构建期插件即可（记在 docs/WEBSITE-PLAN.md 的 P1 里）。
 *   · 代价是一次"先出骨架、再出正文"的闪烁 —— 用 `#doc-body` 里的占位文字与
 *     固定最小高度吸收掉。
 *
 * ⚠ 四份 md 由**各自**的入口文件 import（`manual.ts` / `syntax.ts` / `plugin.ts` / `cli.ts`），
 *   本文件只收 `md` 参数、不自己 import —— 否则 `/manual/` 会连带下载整份语法说明。
 */
import { extractToc, mdToHtml } from '../help/markdown'
import { mountJpsBlocks } from '../help/jpsPreview'
import { injectSiteColors, currentSiteMode, saveSiteMode, type SiteMode } from '../brand/siteVars'
// adj1337（用户 2026-12-12 要求「官网首页与各帮助文档双语 + 右上角切换」）：
// 文档页的正文按语言换成不同的 md；壳文案（目录/文档名/加载中…）由 docsShell 翻
import { currentSiteLocale, syncHtmlLang, subscribeSiteLocale, type SiteLocale } from '../brand/siteLocale'
import { mountSiteLangSwitch } from '../brand/siteLangSwitch'
import { applyDocsShell, initDocsShell } from './docsShell'
import { initLocale, setLocale } from '../i18n'
// adj930（用户要求「先显示背景 + 一个转圈，等资源加载完再显示正文」）：文档页的正文是
// **运行时注入**的 ⇒ 揭示前除了等外链样式表与字体，还要等这里注入完成（见 renderDoc 末尾）。
import { revealSiteBoot } from '../brand/siteBoot'
import { fillExternalLinks } from '../brand/siteLinks'
import { applyIncomingHandoff } from '../brand/siteHandoff'
import './docs.css'

export interface DocPage {
  /**
   * 文档标识：与四份 md 一一对应。
   * `plugin` / `cli` **只在官网有**，不进应用内帮助（`docs/PLUGIN-GUIDE.md` / `docs/CLI-手册.md`）。
   */
  kind: 'manual' | 'syntax' | 'plugin' | 'cli' | 'soundfonts'
  /** 浏览器页签：按语言取（adj1337） */
  title: Record<SiteLocale, string>
  /** Markdown 原文：`zh-CN` 是唯一口径（`docs/*.md`），`en` 是英译（`docs/en/*.en.md`） */
  md: Record<SiteLocale, string>
}

/** 目录：一级标题作分组、二级标题作条目（正文第一个 h1 就是文档标题，跳过） */
function renderToc(page: DocPage, locale: SiteLocale = currentSiteLocale()): void {
  const toc = document.getElementById('doc-toc')
  if (!toc) return
  const items = extractToc(page.md[locale])
  // 跳过第一个 h1（它是文档标题本身，已经在页头显示过一次了）
  const firstH1 = items.findIndex((it) => it.level === 1)
  const list = firstH1 >= 0 ? items.slice(firstH1 + 1) : items
  const html: string[] = []
  for (const it of list) {
    /**
     * adj886（用户反馈「左侧栏一级菜单无链接、不可点击」）：
     * 一级标题原先渲染成不可点的 `<p class="toc-group">`（只当分组标签用），
     * 但那也是正文章节（"第一部分 五分钟上手"这种），用户会本能地想去点它 ⇒ 改成链接。
     * 于是**目录里每一行都可点**，与滚动高亮的口径也统一了（见 `bindScrollSpy`）。
     */
    if (it.level === 1) html.push(`<a class="toc-group" href="#${it.id}">${it.text}</a>`)
    else if (it.level === 2) html.push(`<a class="toc-item" href="#${it.id}">${it.text}</a>`)
    // 三级及以下不进目录：这两份文档的 h3 太碎，全列出来反而找不到东西
  }
  toc.innerHTML = html.join('\n')
}

/** 目录滚动高亮：找"最后一个已经滚过顶部"的标题 */
let spyBound = false
function bindScrollSpy(): void {
  const toc = document.getElementById('doc-toc')
  if (!toc) return
  // adj1337：切换语言会重渲染正文 ⇒ 标题元素全换了。这里每次 sync 现查 DOM，
  // 而不是在外面抓一份 `heads`（否则切一次语言高亮就失效）。
  let ticking = false
  const sync = () => {
    ticking = false
    const heads = Array.from(document.querySelectorAll<HTMLElement>('#doc-body h1[id], #doc-body h2[id]'))
    if (heads.length === 0) return
    const line = window.scrollY + 140
    let current: HTMLElement | null = null
    for (const h of heads) {
      if (h.offsetTop <= line) current = h
      else break
    }
    const id = current?.id ?? ''
    // adj886：一级（`.toc-group`）现在也是链接 ⇒ 高亮要一起管，否则"一级点得动却不亮"
    toc.querySelectorAll('a.toc-item, a.toc-group').forEach((a) => {
      a.classList.toggle('active', a.getAttribute('href') === `#${id}`)
    })
  }
  sync()
  // 只绑一次：语言切换只重渲染正文，不重新挂滚动监听（否则监听器越叠越多）
  if (spyBound) return
  spyBound = true
  window.addEventListener(
    'scroll',
    () => {
      if (ticking) return
      ticking = true
      window.requestAnimationFrame(sync)
    },
    { passive: true },
  )
}

/**
 * 窄屏目录抽屉。
 *
 * adj905x（用户实测）：窄屏下目录改成了**贴在吸顶页眉之下的浮层**（见 `docs.css`）——
 * 于是必须能"随手关掉"：点条目（已有）、点面板外、按 ESC 三条路都关。
 * 不关的话浮层会盖住正文，用户只能再点一次「目录」，体验反而更差。
 */
function bindTocToggle(): void {
  const btn = document.getElementById('toc-toggle')
  const toc = document.getElementById('doc-toc')
  if (!btn || !toc) return
  const setOpen = (open: boolean): void => {
    toc.classList.toggle('open', open)
    btn.setAttribute('aria-expanded', open ? 'true' : 'false')
  }
  btn.addEventListener('click', () => setOpen(!toc.classList.contains('open')))
  toc.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('a')) setOpen(false)
  })
  /** 点面板与按钮之外的地方 ⇒ 关（`closest` 覆盖按钮里的图标/文字节点） */
  document.addEventListener('click', (e) => {
    if (!toc.classList.contains('open')) return
    const t = e.target as HTMLElement
    if (t.closest('#doc-toc') || t.closest('#toc-toggle')) return
    setOpen(false)
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toc.classList.contains('open')) setOpen(false)
  })
}

/**
 * adj878（用户要求）：右上角的深浅主题开关。
 * 与首页同一套变量、同一套行为：图标由 CSS 按 `data-site-mode` 显示，这里只切换并记住。
 */
function bindThemeToggle(): void {
  const btn = document.getElementById('theme-toggle')
  if (!btn) return
  btn.addEventListener('click', () => {
    const next: SiteMode = currentSiteMode() === 'light' ? 'dark' : 'light'
    injectSiteColors(next)
    saveSiteMode(next)
  })
}

/**
 * 入口：把文档渲染进骨架（骨架在各自的 index.html 里）。
 *
 * 页内大标题由**正文自己的第一个 h1** 承担（两份 md 的第一行就是文档名），
 * 页头不再另放一个标题——否则同一个名字会出现两遍，而且目录也要跟着特判。
 */
export function renderDoc(page: DocPage): void {
  // adj1344：从乐谱库/其它站带过来的 `?lang=&theme=` 先落地（写回存储），再走首屏绘制
  applyIncomingHandoff()
  /**
   * adj930：先接管首屏启动层（`<head>` 内联的那层背景 + 转圈）。
   *
   * 为什么这里要**显式传一个 promise**：文档页的正文是**运行时注入**的 ——
   * 只等 CSS / 字体就可能揭示出一张空骨架（用户看到的正是"先出没格式的文字再闪一下"）。
   * 这个 promise 在函数**最后一行**兑现（那时正文、目录、滚动高亮都装好了）；
   * 而 `revealSiteBoot` 本身还有 2.5s 超时兜底 ⇒ 万一中途抛错也不会永远转圈。
   */
  let markBodyDone: () => void = () => {}
  const bodyInjected = new Promise<void>((resolve) => {
    markBodyDone = resolve
  })
  revealSiteBoot(bodyInjected)
  // 主题：`<head>` 的内联脚本已经把模式定在 `<html>` 上（防闪烁），
  // 这里注入完整配色（否则 var(--site-*) 全是空值，会先闪一下无色版式）并接上右上角开关
  injectSiteColors(currentSiteMode())
  bindThemeToggle()
  // 页脚那几个外部链接（"提建议"等）：地址来自 brand/tokens.ts
  fillExternalLinks()
  // adj1337：右上角「中 / EN」开关 + 文档页壳文案（目录/文档名/加载中…）
  syncHtmlLang()
  mountSiteLangSwitch()
  initDocsShell()
  const body = document.getElementById('doc-body')

  /** 按语言把正文与目录重画一遍（首次也走这里） */
  const paint = (locale: SiteLocale): void => {
    document.title = `${page.title[locale]} - iJipu`
    document.documentElement.lang = locale
    applyDocsShell(locale)
    if (body) {
      body.innerHTML = mdToHtml(page.md[locale])
      // adj882：正文里的每个 ```jps 块都变成「脚本 / 预览」小组件
      //（引擎按需加载——不点「预览」就不会去下那 68KB，见 help/jpsPreview.ts）
      mountJpsBlocks(body)
    }
    renderToc(page, locale)
    bindScrollSpy()
  }

  // 切换语言 ⇒ 正文、目录、页签一起换（壳文案在 applyDocsShell 里换）
  //
  // adj1338：正文里的「预览 / 源码」「正在渲染…」这些**组件内文字**走应用 i18n 的 `t()`，
  // 而 `t()` 取决于 i18n 的当前语言 —— 官网没有 React 入口，就在第一次画之前 `initLocale()`，
  // 之后每次切换把站点语言同步进 i18n（不这么做，英文文档里仍会出现中文的「预览」）。
  void (async () => {
    await initLocale()
    await setLocale(currentSiteLocale() === 'en' ? 'en' : 'zh-CN')
    paint(currentSiteLocale())
    subscribeSiteLocale((locale) => {
      void setLocale(locale === 'en' ? 'en' : 'zh-CN').then(() => paint(locale))
    })
  })()
  // 当前是哪一份文档：给顶栏切换链接加高亮（`docs.css` 用 `body[data-doc=…]` 选择器消费）
  document.body.dataset.doc = page.kind
  bindTocToggle()
  // adj930：正文（含目录与滚动高亮）都装好了 ⇒ 兑现"正文注入完成"，启动层才会淡出
  markBodyDone()
}
