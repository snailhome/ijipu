/**
 * tools/main.tsx — `/tools/` 独立页入口（adj1316）
 *
 * 刻意**不复用应用（`src/main.tsx`）的任何启动链**：那边要初始化 store、宿主桥、音色库、
 * Service Worker…；这个工具页只要 React + 三个页签，首包越干净越好（它是被"随手打开"的）。
 *
 * adj1338（用户 2026-12-12 要求「音视频工具页也加双语」）：渲染前先把语言定下来——
 * 站点语言（`site.locale`）是**唯一口径**，与首页/文档页/语言按钮一致；英文目录按需动态加载。
 */
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import './tools.css'
import { initLocale, setLocale } from '../i18n'
import { currentSiteLocale } from '../brand/siteLocale'
import { SITE_THEME_KEY } from '../brand/siteVars'

/**
 * adj1341（用户 2026-12-12 要求「首页下挂的工具的颜色主题和中英文应同步」）：
 * 主题与首页共用 `ijipu.site.theme`（`src/brand/siteVars.ts` 的唯一口径），没存过就跟随系统。
 * 放在渲染前执行，避免先闪一帧深色再变浅。
 */
function applySiteTheme(): void {
  let mode = 'dark'
  try {
    const stored = localStorage.getItem(SITE_THEME_KEY)
    if (stored === 'light' || stored === 'dark') mode = stored
    else mode = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
  } catch {
    mode = 'dark'
  }
  document.documentElement.dataset.siteMode = mode
}

async function boot(): Promise<void> {
  applySiteTheme()
  await initLocale()
  // 站点语言优先：从这里进来的用户是"看官网时顺手点过来"的，与官网保持同一种语言
  if (currentSiteLocale() === 'en') await setLocale('en')
  else await setLocale('zh-CN')
  // adj1338：`<title>` 在 `index.html` 里是静态中文（SEO 首屏），英文时补一个英文标题
  if (currentSiteLocale() === 'en') {
    const { toolsCopy } = await import('./copy')
    document.title = `${toolsCopy.brand} · iJipu`
    document.documentElement.lang = 'en'
  }
  const host = document.getElementById('tools-root')
  if (host !== null) {
    createRoot(host).render(
      <StrictMode>
        <App />
      </StrictMode>,
    )
  }
}

void boot()
