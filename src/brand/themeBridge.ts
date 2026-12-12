/**
 * brand/themeBridge.ts — 首页/文档页的深浅色与应用主题模式的双向同步（adj1350）
 *
 * 用户 2026-12-12 实报：「首页点到应用，颜色主题和语言设置没有跟过来」。
 * 查下来是**两套键**：站点存在 `ijipu.site.theme`（只有 dark/light），应用存在
 * `ijipu.themeMode`（有 auto）。同一个源、同一份偏好，却各存各的 ⇒ 首页切了深色，进应用还是浅色。
 *
 * 口径：
 *   · 应用启动时若站点键存在，就采纳它（站点是"入口"，用户是从那儿来的）；
 *   · 应用里每次切主题，把结果回写给站点键 ⇒ 回首页不会弹回旧色。
 * 应用有 `auto`、站点只有深浅两种 ⇒ auto 按**当前实际深浅**落库，保证两边看到的一致。
 */
import { isHostFrame, isTauriShell } from './env'
import { SITE_THEME_KEY } from './siteVars'

export type SiteThemeChoice = 'dark' | 'light'

/** 读站点选的深浅（没选过 / 值不认识 ⇒ null，别去覆盖应用自己的选择） */
export function readSiteThemeChoice(): SiteThemeChoice | null {
  try {
    const raw = localStorage.getItem(SITE_THEME_KEY)
    return raw === 'light' || raw === 'dark' ? raw : null
  } catch {
    return null
  }
}

/**
 * 把应用的主题模式回写给站点键。
 *
 * 只在**网页端**写：桌面壳与 Obsidian 嵌入版没有站点页，写了也没人读，
 * 反而会让"网页与桌面共用同一份 settings.json"时凭空多出一个站点键。
 */
export function writeSiteThemeChoice(mode: 'auto' | 'light' | 'dark', systemLight: boolean): void {
  if (typeof window === 'undefined' || isTauriShell() || isHostFrame()) return
  const choice: SiteThemeChoice = mode === 'auto' ? (systemLight ? 'light' : 'dark') : mode
  try {
    localStorage.setItem(SITE_THEME_KEY, choice)
  } catch {
    /* 隐私模式：本次仍然生效，只是不记 */
  }
}
