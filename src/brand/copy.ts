/**
 * brand/copy.ts — 品牌文案库的**多语言入口**（adj1333）
 *
 * 原文（中文）集中在 `copyRaw.ts`：那一份是「一个字符串 = 一条界面文案」的平铺表，
 * 迁移时不需要逐个调用点改 `t()`，在本文件用 `localized()` 给每个导出对象装 getter：
 *
 *   - 读 `uiCopy.export` 时才去查英文目录（键就是那句中文）；
 *   - 切换语言后 `App` 根节点按语言换 key 重挂载，所有读取都拿到新语言；
 *   - **函数型文案**（带变量的）原样保留、仍输出中文，需按 `docs/I18N.md` §二·8 人工改。
 *
 * 为什么拆成两个文件：`copyRaw.ts` 是纯数据、无依赖，方便用脚本抽取「全部中文文案」
 * 交给翻译；入口这一层只做包装，二者职责清楚。
 */
import { localized } from '../i18n'
import * as raw from './copyRaw'

export const aboutCopy = localized(raw.aboutCopy)
export const donate = localized(raw.donate)
export const uiCopy = localized(raw.uiCopy)
export const pasteImportCopy = localized(raw.pasteImportCopy)
export const scorePackageImportCopy = localized(raw.scorePackageImportCopy)
export const workspaceCopy = localized(raw.workspaceCopy)
export const saveAsCopy = localized(raw.saveAsCopy)
export const problemCopy = localized(raw.problemCopy)
export const dockCopy = localized(raw.dockCopy)
export const dockRightCopy = localized(raw.dockRightCopy)
export const playbackMiniCopy = localized(raw.playbackMiniCopy)
export const findCopy = localized(raw.findCopy)
export const numCopy = localized(raw.numCopy)
export const exportCopy = localized(raw.exportCopy)
export const voicePickerCopy = localized(raw.voicePickerCopy)
export const savePhaseCopy = localized(raw.savePhaseCopy)
export const playbackCopy = localized(raw.playbackCopy)
export const externalOpenCopy = localized(raw.externalOpenCopy)
export const docCopy = localized(raw.docCopy)
export const externalChangeCopy = localized(raw.externalChangeCopy)
export const persistPermissionCopy = localized(raw.persistPermissionCopy)
export const dropOpenCopy = localized(raw.dropOpenCopy)
export const cliPathCopy = localized(raw.cliPathCopy)
export const overlayCopy = localized(raw.overlayCopy)
export const settingsCopy = localized(raw.settingsCopy)
export const dynamicVideoCopy = localized(raw.dynamicVideoCopy)
export const cardStyleCopy = localized(raw.cardStyleCopy)
export const syncCopy = localized(raw.syncCopy)
export const linearSyncCopy = localized(raw.linearSyncCopy)
export const scorePackageCopy = localized(raw.scorePackageCopy)
export const reflowCopy = localized(raw.reflowCopy)
