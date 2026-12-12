/**
 * docs/soundfonts.ts — `/soundfonts/`（音色库推荐）入口（adj1026）
 *
 * 用户口径（2026-10-21）：「音色库推荐不放首页，窄屏显示表格效果不佳」。
 * 于是从首页搬成独立页，正文用**分块**（每款一个小节）而不是表格 ⇒ 窄屏自然竖排。
 */
import soundfontsMd from '../../docs/SOUNDFONTS.md?raw'
import { renderDoc } from './render'
import { initLocale, t } from '../i18n'

// 文档页是独立入口：先初始化语言（会异步装载英文目录），再渲染，否则标题/正文目录会停在中文
void initLocale().then(() => {
  renderDoc({
    kind: 'soundfonts',
    title: t('音色库推荐'),
    md: soundfontsMd,
  })
})
