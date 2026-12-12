/**
 * tools/copy.ts — 音视频工具页文案的多语言入口（adj1333）
 *
 * 原文在 `copyRaw.ts`；这里用 `localized()` 把它变成语言感知对象，页面调用点不用改。
 * 该页是独立静态入口（不加载 React），所以 `localized` 来自不引 React 的 `i18n/index`。
 */
import { localized } from '../i18n'
import * as raw from './copyRaw'

export const toolsCopy = localized(raw.toolsCopy)
