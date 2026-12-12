/**
 * landing/landingI18n.ts — 官网首页的双语层（adj1338，用户 2026-12-12 要求）
 *
 * 首页正文是 `index.html` 里的**静态中文**（SEO 与首屏都靠它，不能改成运行时拼装）。
 * 所以英文不重写第二份 HTML，而是"按字典替换"：
 *   词典 `landing`（`src/i18n/en/landing.ts`）键 = 页面上的中文原文，值 = 英文。
 *
 * 只翻"人读得懂的字"：
 * - 文本节点（跳过 `script` / `style` / `pre` / `code`：代码示例与 .jps 样例保持原样）；
 * - `placeholder` / `aria-label` / `alt` / `title` 四个属性；
 * - `<title>` 与 meta description（首页单独两个常量）。
 *
 * 中文原文在**第一次替换前**存进 WeakMap，切回中文时原样写回 —— 不需要第二份 HTML，
 * 也不会因为"英文里再包中文"而叠加。
 */
import type { SiteLocale } from '../brand/siteLocale'
import { landing } from '../i18n/en/landing'

/** 不进入翻译的容器（代码示例、脚本、样式、音频之类） */
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'PRE', 'CODE', 'NOSCRIPT', 'TEXTAREA', 'KBD', 'SAMP'])

/** 要翻译的属性 */
const ATTRS = ['placeholder', 'aria-label', 'alt', 'title'] as const

interface Rec {
  /** 文本节点原文 */
  text?: string
  /** 属性原文 */
  attrs?: Record<string, string>
}

const originals = new WeakMap<Node, Rec>()

/** 中文页签，第一次替换前记下来（切回中文时还原） */
let zhTitle: string | null = null

function recOf(node: Node): Rec {
  let rec = originals.get(node)
  if (!rec) {
    rec = {}
    originals.set(node, rec)
  }
  return rec
}

/** 把一段文本按字典翻（保留首尾空白，避免排版塌掉） */
function translateText(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return raw
  const en = landing[trimmed]
  if (en === undefined) return raw
  const lead = raw.slice(0, raw.indexOf(trimmed))
  const trail = raw.slice(raw.indexOf(trimmed) + trimmed.length)
  return `${lead}${en}${trail}`
}

/** 应用一次（`en` 用字典；`zh-CN` 用第一次存下的原文） */
export function applyLandingLocale(locale: SiteLocale): void {
  const en = locale === 'en'
  // 1) 文本节点
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement
      if (!parent) return NodeFilter.FILTER_REJECT
      if (SKIP_TAGS.has(parent.tagName)) return NodeFilter.FILTER_REJECT
      if (!node.nodeValue || !/\S/.test(node.nodeValue)) return NodeFilter.FILTER_REJECT
      return NodeFilter.FILTER_ACCEPT
    },
  })
  const texts: Text[] = []
  while (walker.nextNode()) texts.push(walker.currentNode as Text)
  for (const t of texts) {
    const rec = recOf(t)
    if (rec.text === undefined) rec.text = t.nodeValue ?? ''
    const zh = rec.text
    t.nodeValue = en ? translateText(zh) : zh
  }
  // 2) 属性
  for (const attr of ATTRS) {
    for (const el of document.body.querySelectorAll<HTMLElement>(`[${attr}]`)) {
      const rec = recOf(el)
      rec.attrs ??= {}
      const zh = rec.attrs[attr] ?? el.getAttribute(attr) ?? ''
      if (!(attr in rec.attrs)) rec.attrs[attr] = zh
      el.setAttribute(attr, en ? (landing[zh.trim()] ?? zh) : zh)
    }
  }
  // 3) 页签与描述
  if (zhTitle === null) zhTitle = document.title
  document.title = en ? landing['title'] : zhTitle
  document.documentElement.lang = locale
  const desc = document.querySelector<HTMLMetaElement>('meta[name="description"]')
  if (desc) {
    const rec = recOf(desc)
    rec.attrs ??= {}
    if (!('content' in rec.attrs)) rec.attrs['content'] = desc.getAttribute('content') ?? ''
    desc.setAttribute('content', en ? landing['metaDescription'] : rec.attrs['content'])
  }
}
