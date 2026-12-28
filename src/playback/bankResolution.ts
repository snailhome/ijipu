/**
 * src/playback/bankResolution.ts — 应用侧“当前音色库”解析扩展
 *
 * 引擎的 `resolveActiveLibrary` 只认内置的 `HQ_LIBRARIES`；用户导入/发现的自定义库
 * （id 为 `imported_<指纹>`）会被它当成“已删除的库”回退到默认库。于是面板里能列出、
 * 能勾选，试听/导出却仍用 GeneralUser，表现为“所安装的音色库不能用”。
 *
 * 这里在应用层补两条判据（不污染共享引擎）：
 *  ① 传入已登记记录时，用 `libViewOfRecord` 还原出真实库名/体积/音色数；
 *  ② 拿不到记录时，仍把 `imported_` 前缀的库视为有效，保证同步 selector（启用音色）
 *     与后台任务不会把用户的选择改回默认库。真正读不到文件时由后端如实报错。
 */
import { resolveActiveLibrary, type ActiveLibrary, type HqSampleLibrary } from '@ijipu/engine'
import { libViewOfRecord, type BankRecord } from './bankRegistry'

export function resolvePlaybackLibrary(
  id?: string | null,
  records?: readonly BankRecord[],
): ActiveLibrary {
  const active = resolveActiveLibrary(id)
  if (!active.fallback) return active
  const key = (id ?? '').trim()
  if (key === '') return active
  const record = records?.find((r) => r.id === key)
  if (record) {
    // 明确标为“文件不在了”的库仍按失效处理，界面要如实提示回退。
    return record.present === false ? active : { lib: libViewOfRecord(record), fallback: false }
  }
  if (!key.startsWith('imported_')) return active
  const synthetic: HqSampleLibrary = {
    id: key,
    name: key,
    source: '',
    sizeBytes: 0,
    format: 'sf2',
    autoDownload: false,
    presetCount: 0,
  }
  return { lib: synthetic, fallback: false }
}
