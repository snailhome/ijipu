/**
 * i18n/en/engineText.ts — 引擎侧拼装、由应用传入 `t` 翻译的文案（adj1333）
 *
 * 引擎是纯 TS、不依赖应用 i18n，所以 `hqBankFailureText` / `hqBankManualOnlyText`
 * 接受一个 `tr` 参数（默认原样返回）：应用传 `t`，插件传它自己的 `t`。
 * 这些键不在应用的 `t()` 调用里，检查脚本扫不到 ⇒ 必须在这里手工登记。
 */
import type { Catalog } from '../index'

const engineText: Catalog = {
  // 音源库名（引擎数据表里的展示名；只在英文界面换名，中文界面原样）
  '通用音源（GeneralUser GS）': 'GeneralUser GS',
  // 重排对话框：分段位置行
  '第 {v0} 小节起': 'From bar {v0}',
  // 音源自动下载失败（hqBankFailureText）
  '音源「{v0}」自动下载失败（约 {v1} MB）。这通常是该下载地址在你所在网络不可达，而不是你网络差——可以手动导入一次（导入后会持久缓存，之后不再联网）：在「设置 → 音色库」点「导入音色文件…」选择本地的 .sf2 文件即可。':
    'Could not download the sound bank "{v0}" (about {v1} MB). This usually means the download URL is unreachable from your network — not that your connection is bad. You can import it once by hand (it is cached after that, no more network needed): open Settings → Sound library, click "Import sound file…" and pick the local .sf2 file.',
  '还没有这个文件的话，先点那里的「打开下载页」自己下一个。':
    'If you do not have the file yet, click "Open download page" there and download it yourself.',
  '技术细节：{v0}': 'Technical detail: {v0}',
  // 只能手动下载（hqBankManualOnlyText）
  '请点「打开下载页」自己下一个（约 {v0} MB），再回到「设置 → 音色库」点「导入音色文件」选它。':
    'Click "Open download page" to fetch it yourself (about {v0} MB), then come back to Settings → Sound library, click "Import sound file" and pick it.',
  '请先下载它的 .sf2 文件（约 {v0} MB），再回到「设置 → 音色库」点「导入音色文件」选它。':
    'Download its .sf2 file first (about {v0} MB), then come back to Settings → Sound library, click "Import sound file" and pick it.',
  '音源「{v0}」不提供应用内自动下载：{v1}':
    'The sound bank "{v0}" cannot be downloaded inside the app: {v1}',
}

export default engineText
