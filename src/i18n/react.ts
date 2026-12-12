/**
 * i18n/react.ts — React 侧的语言 hook（adj1333）
 *
 * 从 `i18n/index.ts` 拆出来的原因：核心模块要能被**静态页**（`src/tools`、`src/landing`、
 * `src/docs`）使用，那些入口不加载 React；hook 放这里，谁要订阅谁引。
 */
import { useSyncExternalStore } from 'react'
import { getLocale, subscribeLocale, type Locale } from './index'

/** 当前语言；变化时自动重渲染 */
export function useLocale(): Locale {
  return useSyncExternalStore(subscribeLocale, getLocale, getLocale)
}
