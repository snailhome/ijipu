/**
 * i18n/en/settings.ts — 设置面板（全局设置 / 插件设置）的英文（adj1333）
 */
import type { Catalog } from '../index'

const settings: Catalog = {
  全局设置: 'Global settings',
  谱面设置: 'Score settings',
  设置: 'Settings',
  操作方式: 'Interaction',
  语言: 'Language',
  '界面语言；与嵌入版 iJipu 的全局设置是同一项。':
    'Interface language. Shared with the embedded iJipu global setting — changing it here changes both.',
  外观: 'Appearance',
  主题: 'Theme',
  音色库: 'Sound library',
  命令行: 'Command line',
  本机: 'This device',
  字体: 'Fonts',
  水印: 'Watermark',
  背景: 'Background',
  // 底栏页签（ALL_TABS 的 label）
  版面: 'Layout',
  布局: 'Spacing',

  // ======================= 主题配色（adj1334：名称与说明走 tt()） =======================
  黛蓝: 'Indigo Blue',
  '深空蓝 · 品牌默认': 'Deep-space blue · brand default',
  竹青: 'Bamboo Green',
  竹影青翠: 'Bamboo-shadow green',
  朱砂: 'Cinnabar',
  朱红热烈: 'Warm vermilion red',
  秋香: 'Autumn Gold',
  秋色流金: 'Flowing autumn gold',
  藕荷: 'Lotus Mauve',
  藕花淡紫: 'Lotus-petal lilac',
  缃色: 'Pale Silk Yellow',
  缃缥浅黄: 'Pale silk yellow',
  玄墨: 'Ink Black',
  水墨沉静: 'Quiet ink wash',
}

export default settings
