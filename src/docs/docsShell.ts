/**
 * docs/docsShell.ts — 文档页"壳"文案的双语层（adj1337，用户 2026-12-12 要求）
 *
 * 五个文档页（`/manual/` `/syntax/` `/plugin/` `/cli/` `/soundfonts/`）的骨架是五份**静态 HTML**，
 * 顶栏/页脚里那十几个字（目录、文档、各手册名、首页、打开应用、深浅主题提示、加载中…）
 * 如果逐个写进 HTML 再各配一遍英文，就会变成 5 × 2 份、改一处漏四处。
 *
 * 做法：用**选择器表**一次性翻，中文原文首次应用时从 DOM 里抄下来存进 WeakMap，
 * 切回中文时原样写回 —— HTML 不用改，五个页面自动同源。
 *
 * ⚠ 只碰"壳"：正文（md）由 `render.ts` 按语言换成不同的 md 文件，两者互不越界。
 * ⚠ 文本表与属性表**必须分开**：`#doc-toc` / `.doc-menu-list` 是空容器（目录与链接都靠 JS 填），
 *   对它们写 `textContent` 会把目录和菜单清空 —— 它们只该改 `aria-label`。
 */
import { currentSiteLocale, subscribeSiteLocale, type SiteLocale } from '../brand/siteLocale'

/** 可见文字：选择器 → 英文 */
const TEXT_EN: [string, string][] = [
  ['#toc-toggle', 'Contents'],
  ['.doc-menu summary', 'Docs'],
  ['.doc-menu-list a[href="/manual/"]', 'Manual'],
  ['.doc-menu-list a[href="/syntax/"]', 'Syntax'],
  ['.doc-menu-list a[href="/plugin/"]', 'Plugin'],
  ['.doc-menu-list a[href="/cli/"]', 'CLI'],
  ['.doc-menu-list a[href="/soundfonts/"]', 'Soundfonts'],
  ['.doc-switch a[href="/manual/"]', 'Manual'],
  ['.doc-switch a[href="/syntax/"]', 'Syntax'],
  ['.doc-switch a[href="/plugin/"]', 'Plugin'],
  ['.doc-switch a[href="/cli/"]', 'CLI'],
  ['.doc-switch a[href="/soundfonts/"]', 'Soundfonts'],
  ['.doc-home', 'Home'],
  ['.doc-open', 'Open app'],
  ['.ijipu-boot-text', 'Loading…'],
  ['.doc-foot a[href="/"]', 'Back to home'],
  ['.doc-foot a[href="/app/"]', 'Open app'],
  ['.doc-foot a[href="/syntax/"]', 'Syntax reference'],
  ['.doc-foot a[href="/plugin/"]', 'Plugin manual'],
  ['.doc-foot a[href="/cli/"]', 'CLI manual'],
  ['.doc-foot a[data-l="repoUrl"]', 'Report an issue'],
]

/** 属性：选择器 + 属性名 + 英文（图标按钮与空容器只有无障碍名） */
const ATTR_EN: [string, string, string][] = [
  ['.theme-toggle', 'title', 'Toggle light/dark theme'],
  ['.theme-toggle', 'aria-label', 'Toggle light/dark theme'],
  ['.doc-toc', 'aria-label', 'Contents'],
  ['.doc-menu-list', 'aria-label', 'Switch document'],
  ['#toc-toggle', 'aria-label', 'Contents'],
]

/** 页脚链接（五页同一组，`操作手册` / `插件仓库` 这类只挂在这里） */
TEXT_EN.push(
  ['.doc-foot a[href="/"]', 'Home'],
  ['.doc-foot a[href="/app/"]', 'Open app'],
  ['.doc-foot a[href="/manual/"]', 'User guide'],
  ['.doc-foot a[href="/syntax/"]', 'Syntax'],
  ['.doc-foot a[href="/plugin/"]', 'Plugin'],
  ['.doc-foot a[href="/cli/"]', 'CLI'],
  ['.doc-foot a[href="/soundfonts/"]', 'Soundfonts'],
  ['.doc-foot a[data-l="obsidianRepoUrl"]', 'Plugin repo'],
)

/**
 * 页首引言（`/cli/` 的 `.doc-intro` 是**静态 HTML**，带 `<code>`，不能按文本节点替换）
 * 用 innerHTML 整体换：中文原文第一次从 DOM 里抄下来，切回中文时原样写回。
 */
const INTRO_EN: [string, string][] = [
  [
    '.doc-intro',
    'The command-line tool ships with the Windows desktop app — no Node install and no network needed. ' +
      'It is also available as a standalone Node package, <code>@ijipu/cli</code>. When the command ' +
      'directory is not on PATH, call it by full path (the shim is <code>bin\\ijipu.cmd</code>). ' +
      'What follows is the same document as the “CLI manual” shipped in the install directory.',
  ],
]

interface Rec {
  text?: string
  attrs: Map<string, string>
}

const originals = new WeakMap<Element, Rec>()

function recOf(el: Element): Rec {
  let rec = originals.get(el)
  if (!rec) {
    rec = { attrs: new Map() }
    originals.set(el, rec)
  }
  return rec
}

/** 应用某一语言的壳文案（`en` 用表里的英文，`zh-CN` 用首次抄下的原文） */
export function applyDocsShell(locale: SiteLocale): void {
  const en = locale === 'en'
  for (const [sel, text] of TEXT_EN) {
    for (const el of document.querySelectorAll(sel)) {
      const rec = recOf(el)
      if (rec.text === undefined) rec.text = el.textContent ?? ''
      el.textContent = en ? text : rec.text
    }
  }
  for (const [sel, attr, text] of ATTR_EN) {
    for (const el of document.querySelectorAll(sel)) {
      const rec = recOf(el)
      if (!rec.attrs.has(attr)) rec.attrs.set(attr, el.getAttribute(attr) ?? '')
      el.setAttribute(attr, en ? text : (rec.attrs.get(attr) ?? ''))
    }
  }
  for (const [sel, html] of INTRO_EN) {
    for (const el of document.querySelectorAll(sel)) {
      const rec = recOf(el)
      if (rec.text === undefined) rec.text = (el as HTMLElement).innerHTML
      ;(el as HTMLElement).innerHTML = en ? html : rec.text
    }
  }
}

/**
 * 给文档页装上：立即应用一次，并在语言切换时重新应用。
 * 返回取消订阅（页面常驻，留着方便以后页面销毁）。
 */
export function initDocsShell(): () => void {
  applyDocsShell(currentSiteLocale())
  return subscribeSiteLocale((locale) => applyDocsShell(locale))
}
