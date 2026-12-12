/**
 * landing/main.ts — 官网**介绍首页**的脚本（adj876）
 *
 * 设计取舍（为什么首页只做这么点事）：
 *   首页正文全部写在 `index.html` 里，不走 JS 渲染 —— 一是搜索引擎（尤其中文场景的百度）
 *   对不执行 JS 的抓取更友好，二是首屏不依赖 JS、没有"先白屏再出内容"的闪烁。
 *   所以这个文件的职责被刻意压到最小，只有六件事：
 *     ① 把品牌色注入 CSS 变量（色值只在 `brand/tokens.ts` 定义一处）；
 *     ② 填外部链接地址（GitHub / 下载 / 插件 —— 同样只在 tokens 里定义）；
 *     ③ 填版本号（`data-app-version` 占位，发版即自动更新）；
 *     ④ 一点交互：顶栏滚动加背景、窄屏菜单、赞赏弹层；
 *     ⑤ 「你以前用过 → 直接进应用」提示条；
 *     ⑥ adj930：等 CSS / 字体就绪后揭示**首屏启动层**（消灭"先出没格式的文字再闪一下"）。
 *   首页**没有**引入 React 或引擎，JS 体积保持在一个很小的量级。
 */
import { SITE_THEME_KEY, injectSiteColors, currentSiteMode, saveSiteMode, type SiteMode } from '../brand/siteVars'
import { fillExternalLinks } from '../brand/siteLinks'
import { applyIncomingHandoff } from '../brand/siteHandoff'
// adj1337（用户 2026-12-12 要求）：「官网首页与各帮助文档也做双语，右上角切换」
// 首页正文是静态中文（SEO/首屏），英文靠字典替换 ⇒ `LANDING_EN` + `applyLandingLocale`
import { applyLandingLocale } from './landingI18n'
import { initLocale, setLocale } from '../i18n'
import { mountSiteLangSwitch } from '../brand/siteLangSwitch'
import { SITE_LOCALE_KEY, currentSiteLocale, subscribeSiteLocale, type SiteLocale } from '../brand/siteLocale'
// adj930（用户要求「先显示背景 + 一个转圈，等资源加载完再显示正文」）：
// 接管的时机与兜底见该文件头说明 —— 它等外链样式表 + 字体就绪后**只淡出透明度**再移除。
import { revealSiteBoot } from '../brand/siteBoot'
import { APP_VERSION } from '../brand/version'
import { LATEST_ADJ } from '../brand/adj'
import './landing.css'
// adj877：首页「自己改一段试试」区块（引擎按需加载，见该文件头说明）
import { mountPlayground } from './playground'
import { relabelJpsTabs } from '../help/jpsPreview'

/**
 * 首页自己的存储键前缀。
 * 判定「以前用过」时要**排除**这一族键 —— 否则用户点一次"关闭提示"，
 * 首页自己写下的键就会被当成"用过应用"的证据，下次访问又弹出来。
 */
const SITE_KEY_PREFIX = 'ijipu.site.'
const TIP_DISMISSED_KEY = `${SITE_KEY_PREFIX}tipDismissed`

/**
 * 版本号占位符：`<b data-app-version>` 在首页出现三处 —— 顶栏品牌名右侧（adj971 用户要求：
 * 「版本信息显示在……官网首页的**左边**」）、首屏 Hero 小字、页脚。
 */
function fillVersion(): void {
  document.querySelectorAll('[data-app-version]').forEach((el) => {
    el.textContent = `v${APP_VERSION}`
  })
}

/** 页脚「调优 N」：数字只来自 brand/adj.ts 的 LATEST_ADJ */
function fillAdj(): void {
  document.querySelectorAll('[data-adj]').forEach((el) => {
    el.textContent = String(LATEST_ADJ)
  })
}

/** 顶栏：滚动过一点就加背景，避免内容从顶栏底下透出来 */
function bindTopbar(): void {
  const topbar = document.getElementById('topbar')
  if (!topbar) return
  const sync = () => topbar.classList.toggle('scrolled', window.scrollY > 8)
  sync()
  window.addEventListener('scroll', sync, { passive: true })
}

/**
 * 窄屏菜单：点汉堡展开导航，点任一链接后收起（adj876）。
 *
 * adj1325（用户 2026-11-23 要求）：**点菜单外的任意位置也要收起**。
 * 以前只有"点汉堡"和"点导航里的链接"两条路，手机上点正文/标题那块没反应，
 * 菜单会一直挂着挡住内容。这里补两条，都用**捕获阶段**：
 *   · `pointerdown`（点外面）—— 目标和菜单项自己的 pointerdown 都在捕获阶段最先收到，
 *     与 `ui/Modal` 的"点外面关掉"同一手法（AGENTS 五·5）；不等 `click` 是为了
 *     手指一按下去就收起来，不用等抬手。
 *   · `keydown` 的 `Esc` —— 键盘用户也能关。
 * 汉堡自己点的那一下要排除掉，否则会"先关再被汉堡打开"。
 * 另：跨过 900px 断点（切到宽屏常驻导航）时把 open 清掉，免得下次变窄直接展开。
 */
function bindBurger(): void {
  const burger = document.getElementById('burger')
  const nav = document.getElementById('nav')
  if (!burger || !nav) return
  const isOpen = () => nav.classList.contains('open')
  const setOpen = (open: boolean) => {
    nav.classList.toggle('open', open)
    burger.setAttribute('aria-expanded', open ? 'true' : 'false')
  }
  burger.addEventListener('click', () => setOpen(!isOpen()))
  nav.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('a')) setOpen(false)
  })
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (!isOpen()) return
      const t = e.target as HTMLElement | null
      if (t && (nav.contains(t) || burger.contains(t))) return
      setOpen(false)
    },
    true,
  )
  document.addEventListener(
    'keydown',
    (e) => {
      if (!isOpen() || e.key !== 'Escape') return
      setOpen(false)
      burger.focus()
    },
    true,
  )
  window.matchMedia('(max-width: 900px)').addEventListener('change', () => setOpen(false))
}

/** 赞赏弹层：用原生 `<dialog>`（无需第三方库，Esc 关闭是内建行为） */
function bindDonate(): void {
  const dlg = document.getElementById('donate') as HTMLDialogElement | null
  const open = document.getElementById('donate-open')
  if (!dlg || !open) return
  open.addEventListener('click', (e) => {
    // 保留 `href="#donate"` 作为无 JS 时的兜底（会跳到页面末尾的弹层锚点）
    e.preventDefault()
    dlg.showModal()
  })
  // 点遮罩（dialog 自身）也关闭 —— 原生行为只覆盖 Esc
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) dlg.close()
  })
}

/**
 * adj881（用户要求）：**插图跟随深浅主题**——切到浅色时换成浅色主题下截的那套图。
 *
 * 为什么不用 `<picture>` + `media="(prefers-color-scheme: light)"`：
 * 那个媒体查询只反映**系统**偏好，而官网的主题是**用户点出来的**（存在 `ijipu.site.theme`），
 * 两者完全可以不一致（系统深色 + 用户选了浅色）⇒ 只能用 JS 换 `src`。
 *
 * 命名约定（与 `scripts/verify-site.mjs` 的截图输出一一对应，改一处要改两处）：
 *   `<名字>.webp`（深色） / `<名字>-light.webp`（浅色）
 * 参与切换的都是**应用界面截图**——只有应用也切成浅色主题时它们才该换。
 * 不参与的：分享卡 `og.png`，以及**没有任何 `data-shot`** 的图（示例区的谱面现在由引擎现场渲染，
 * 已经没有静态谱面图了 —— `demo-score.webp` 在 adj898 随两个区块的整合一并删除）。
 */
function applyShots(mode: SiteMode): void {
  document.querySelectorAll<HTMLImageElement>('img[data-shot]').forEach((img) => {
    const name = img.dataset.shot
    if (!name) return
    const next = mode === 'light' ? `/site/${name}-light.webp` : `/site/${name}.webp`
    // `img.src` 是绝对地址，用 endsWith 比；相同就别写，免得触发多余的加载判断
    if (!img.src.endsWith(next)) img.src = next
  })
}

/**
 * adj878（用户要求）：右上角的深浅主题开关。
 *
 * 两个图标由 CSS 按 `data-site-mode` 显示（**无 JS 时也显示正确的那个**），
 * 这里只做"点一下切过去 + 记住"。
 * 初始模式由 `<head>` 里那段内联脚本定好（防闪烁），这里读它并注入完整配色。
 */
/**
 * adj1341（用户 2026-12-12 要求「首页下挂的工具的颜色主题和中英文应同步」）：
 * 在**另一个标签页**（音视频工具页 / 另一个首页）改了主题或语言时，这一页跟着变。
 *
 * 主题：同一份 `ijipu.site.theme` ⇒ 收到 storage 事件就地重刷配色与插图（不重载，滚动位置不丢）。
 * 语言：目录、页签、正文都要换一套，就地改容易漏 ⇒ 直接重载（与点语言按钮后的路径一致）。
 */
function bindExternalSync(): void {
  window.addEventListener('storage', (e: StorageEvent) => {
    if (e.key === SITE_THEME_KEY) {
      const next: SiteMode = e.newValue === 'light' ? 'light' : 'dark'
      injectSiteColors(next)
      applyShots(next)
    } else if (e.key === SITE_LOCALE_KEY) {
      location.reload()
    }
  })
}

function bindThemeToggle(): void {
  const btn = document.getElementById('theme-toggle')
  if (!btn) return
  btn.addEventListener('click', () => {
    const next: SiteMode = currentSiteMode() === 'light' ? 'dark' : 'light'
    injectSiteColors(next)
    saveSiteMode(next)
    // adj881：配色与插图一起换（用户口径"切浅色时插图也换成浅色的"）
    applyShots(next)
  })
}

/**
 * 「以前用过 → 直接进应用」提示条。
 *
 * 判据：localStorage 里有**应用**写入的 `ijipu.*` 键（草稿、主题、缩放…都是它写的），
 * 且用户没有手动关过这条提示。这样老用户回访首页能一键进应用，而第一次来的人
 * 不会被"你已经用过了"这种莫名其妙的话打扰。
 */
function bindReturningTip(): void {
  const tip = document.getElementById('tip')
  if (!tip) return
  let dismissed = false
  let visited = false
  try {
    dismissed = localStorage.getItem(TIP_DISMISSED_KEY) === '1'
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (k && k.startsWith('ijipu.') && !k.startsWith(SITE_KEY_PREFIX)) {
        visited = true
        break
      }
    }
  } catch {
    // 无痕模式等禁用存储的环境：当作"没用过"，不弹提示（也绝不因此报错）
    return
  }
  if (!visited || dismissed) return
  tip.hidden = false
  document.getElementById('tip-close')?.addEventListener('click', () => {
    tip.hidden = true
    try {
      localStorage.setItem(TIP_DISMISSED_KEY, '1')
    } catch {
      /* 存不下就只关掉本次，不强求 */
    }
  })
}

/** 页脚总 PV：只读统计接口的公开总数；失败保留「—」，不显示假数据 */
async function fillVisitPV(): Promise<void> {
  const el = document.getElementById('site-pv')
  if (!el) return
  try {
    const r = await fetch('/api/pv', { cache: 'no-store' })
    if (!r.ok) return
    const data = (await r.json()) as { pv?: unknown }
    const pv = Number(data.pv)
    if (Number.isFinite(pv)) el.textContent = pv.toLocaleString('zh-CN')
  } catch {
    /* 统计不可用不影响首页 */
  }
}

/**
 * adj930：**第一件事**就是接管启动层（不是最后）。
 *
 * 理由：`revealSiteBoot` 的揭示是异步的（等 `load` 事件 / `fonts.ready`），而模块这一串
 * 同步初始化必须在**这一轮同步执行结束**前做完 —— 把接管放最前面，后面任何一步抛错
 * 都不会让用户对着转圈（那时链条照样会走到淡出）。
 *
 * ⚠ 首页正文是**静态写在 HTML 里**的（SEO / 首屏），所以这里没有"等正文注入"这一步；
 *   文档页要额外等正文（见 `docs/render.ts`）。
 */
revealSiteBoot()
// adj1344：从乐谱库带过来的 `?lang=&theme=` 先落地（写回存储），后面的配色/语言都按它画
applyIncomingHandoff()
// 主题：`<head>` 的内联脚本已经把模式定在 `<html>` 上（防闪烁），这里注入完整配色并接上开关
injectSiteColors(currentSiteMode())
// adj881：插图也要与主题一致（首屏就得对，不能等用户点一下才换）
applyShots(currentSiteMode())
// adj1337：语言开关 + 按当前语言把正文/属性换成英文（中文时是空操作）
mountSiteLangSwitch()
const paintLang = (locale: SiteLocale) => applyLandingLocale(locale)
paintLang(currentSiteLocale())
subscribeSiteLocale(paintLang)
// adj1338：示例谱块（`jps-block`）的「预览 / 源码」等组件文字走应用 i18n 的 `t()`，
// 首页没有 React 入口 ⇒ 先同步挂 playground（按钮必须立刻可用），再把 i18n 的语言对齐站点语言，
// 然后只重写页签文字（异步装载目录不能挡住示例按钮的出现）
mountPlayground()
void initLocale()
  .then(() => setLocale(currentSiteLocale() === 'en' ? 'en' : 'zh-CN'))
  .then(() => relabelJpsTabs())
bindThemeToggle()
bindExternalSync()
fillExternalLinks()
fillVersion()
fillAdj()
bindTopbar()
bindBurger()
bindDonate()
bindReturningTip()
void fillVisitPV()
