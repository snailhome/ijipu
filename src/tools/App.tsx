/**
 * tools/App.tsx — `/tools/` 的壳：顶栏 + 三个页签（adj1316）
 *
 * 三个页签互相独立（各自管文件与状态），切页签**不卸载**已载入的文件：
 * 比如先拆出一个音频再看片段截取，来回切不该丢东西。
 *
 * adj1338：页签名与顶栏文字都来自 `toolsCopy`（惰性取 `t()`），**不能**放在模块顶层算，
 * 否则语言切换后（整页重载前）也不会变；语言按钮与官网同一套 `site.locale`。
 * adj1341：主题按钮与首页共用 `ijipu.site.theme`，两处改一处生效（同源存储 + storage 事件）。
 */
import { useEffect, useState } from 'react'
import { toolsCopy } from './copy'
import { MergePanel } from './MergePanel'
import { SplitPanel } from './SplitPanel'
import { ClipPanel } from './ClipPanel'
import { currentSiteLocale, setSiteLocale } from '../brand/siteLocale'
import { SITE_THEME_KEY } from '../brand/siteVars'

type TabKey = 'merge' | 'split' | 'clip'
type SiteMode = 'light' | 'dark'

function readMode(): SiteMode {
  return document.documentElement.dataset.siteMode === 'light' ? 'light' : 'dark'
}

export function App() {
  const [tab, setTab] = useState<TabKey>('merge')
  const [mode, setMode] = useState<SiteMode>(readMode)
  const english = currentSiteLocale() === 'en'
  const tabs: { key: TabKey; label: string }[] = [
    { key: 'merge', label: toolsCopy.tabs.merge },
    { key: 'split', label: toolsCopy.tabs.split },
    { key: 'clip', label: toolsCopy.tabs.clip },
  ]
  /** 与官网一致：按钮文字写"点它会切到哪种语言"，切完整页重载（保证目录/文案彻底一致） */
  const switchLang = (): void => {
    setSiteLocale(english ? 'zh-CN' : 'en')
    location.reload()
  }
  /** 主题：写回首页同一个键；`data-site-mode` 立即生效（CSS 只认这个属性） */
  const toggleTheme = (): void => {
    const next: SiteMode = mode === 'light' ? 'dark' : 'light'
    document.documentElement.dataset.siteMode = next
    try {
      localStorage.setItem(SITE_THEME_KEY, next)
    } catch {
      // 存储被禁（隐私模式）时只影响"下次打开"，当前页仍然要变
    }
    setMode(next)
  }
  // 另一个标签页（首页/另一个工具页）改了主题或语言：主题实时跟；语言整页重载，保证目录一致
  useEffect(() => {
    const onStorage = (e: StorageEvent): void => {
      if (e.key === SITE_THEME_KEY) {
        const next: SiteMode = e.newValue === 'light' ? 'light' : 'dark'
        document.documentElement.dataset.siteMode = next
        setMode(next)
      } else if (e.key === 'ijipu.locale') {
        location.reload()
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])
  return (
    <div className="t-shell">
      <header className="t-top">
        <a className="t-brand" href="/">
          <img src="/icons/logo-jp.png" alt="" width={28} height={28} />
          <span className="t-brand-name">{toolsCopy.brand}</span>
          <span className="t-brand-sub">{toolsCopy.brandSub}</span>
        </a>
        {/* adj1341：顺序与官网/文档页顶栏一致 —— 链接在左，语言、主题两个胶囊在右，最右是「打开应用」 */}
        <nav className="t-nav">
          <span className="t-badge">{toolsCopy.localBadge}</span>
          <a href="/">{toolsCopy.backHome}</a>
          <a href="/manual/">{toolsCopy.docs}</a>
          <button
            type="button"
            id="lang-toggle"
            className="t-lang lang-toggle"
            onClick={switchLang}
            title={english ? 'Switch to Chinese' : '切换到英文'}
          >
            {english ? '中文' : 'EN'}
          </button>
          <button
            type="button"
            className="t-icon"
            onClick={toggleTheme}
            title={mode === 'light' ? toolsCopy.themeToDark : toolsCopy.themeToLight}
            aria-label={mode === 'light' ? toolsCopy.themeToDark : toolsCopy.themeToLight}
          >
            {mode === 'light' ? '🌙' : '🌞'}
          </button>
          <a className="t-open-app" href="/app/">
            {toolsCopy.openApp}
          </a>
        </nav>
      </header>
      <p className="t-intro">{toolsCopy.intro}</p>
      <div className="t-tabs" role="tablist" aria-label={toolsCopy.brand}>
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            className={tab === t.key ? 't-tab is-active' : 't-tab'}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>
      {/* 三个面板都用 CSS 藏起来而不卸载：载入的音频/视频与选区不该因为切页签丢掉 */}
      <div className="t-panels">
        <div className="t-panel" hidden={tab !== 'merge'}>
          <MergePanel />
        </div>
        <div className="t-panel" hidden={tab !== 'split'}>
          <SplitPanel />
        </div>
        <div className="t-panel" hidden={tab !== 'clip'}>
          <ClipPanel />
        </div>
      </div>
    </div>
  )
}
