/**
 * i18n/en/fonts.ts — 字体候选与快捷键名词的英文（adj1333）
 *
 * 这些标签来自引擎数据表（`packages/ijipu-engine/src/engine/fonts.ts` 与
 * `src/brand/shortcuts.ts`）：引擎是纯 TS、不依赖应用 i18n，所以在**渲染处**
 * 用 `tt(label)` 惰性翻译（PageConfigDialog 的字体下拉、`withKbd()` 拼提示）。
 */
import type { Catalog } from '../index'

const fonts: Catalog = {
  // ---- 快捷键名词（KBD.spacePlay，拼进「播放（空格）」这类提示）----
  空格: 'Space',
  // ---- 编辑器字体（EDITOR_FONT_OPTIONS）----
  'Consolas（默认）': 'Consolas (default)',
  '等宽（系统默认）': 'Monospace (system default)',
  // ---- 谱面字体（FONT_OPTIONS）----
  '默认（系统无衬线，推荐）': 'Default (system sans, recommended)',
  '黑体（数字醒目）': 'Hei sans (numbers stand out)',
  '宋体（衬线，正文感）': 'Song serif (body-text feel)',
  '楷体（手写感）': 'Kai script (handwritten feel)',
  '西文衬线（Georgia）': 'Latin serif (Georgia)',
  '等宽（数字等距）': 'Monospace (evenly spaced digits)',
}

export default fonts
