/**
 * i18n/en/index.ts — 英文目录合并入口（adj1333）
 *
 * 分片存放的理由：全量英文约 6000 条，翻译是分批做的工作量；
 * 一个文件一处改动会让多批互相覆盖，按界面区域分片后每批只碰自己的文件。
 * 键是**中文原文**（与代码里 `t('…')` 完全一致），后合并的片覆盖先合并的（用于个别改词）。
 */
import type { Catalog } from '../index'
import app from './app'
import common from './common'
import settings from './settings'

const en: Catalog = {
  ...common,
  ...settings,
  ...app,
}

export default en
