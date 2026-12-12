/**
 * i18n/en/tools.ts — `/tools/` 音视频工具页的英文文案（adj1338）
 *
 * 键是 `src/tools/copyRaw.ts` 里的中文原文（与 `t('…')` 完全一致）。
 * 这个页面是独立静态入口，英文目录在这里单独引一次；`.t-brand` 之类的产品名不翻。
 */
import type { Catalog } from '../index'

const tools: Catalog = {
  音视频工具: 'Audio & Video Tools',
  首页: 'Home',
  打开应用: 'Open app',
  文档: 'Docs',
  '三个页签各管一件事，都在你自己的浏览器里算：文件不经过任何服务器，关掉页面就没了。':
    'Three tabs, three jobs, all computed in your own browser: files never touch a server and are gone when you close the page.',
  '全部本机处理 · 不上传': 'All local · nothing uploaded',
  '切换到浅色主题': 'Switch to light theme',
  '切换到深色主题': 'Switch to dark theme',

  音视频合并: 'Merge audio & video',
  有声视频拆分: 'Split a video into picture + sound',
  音频片段截取: 'Trim audio clips',

  '这个浏览器不支持视频容器读写（WebCodecs）。合并与拆组需要新版 Chrome / Edge / Safari 16.4+，或者用爱出片的桌面版。片段截取不受影响。':
    'This browser cannot read or write video containers (WebCodecs). Merging and splitting need a recent Chrome / Edge / Safari 16.4+, or use the desktop build. Trimming is unaffected.',
  '这个浏览器只能"原样搬运"、不能重编码：音频请用 m4a / mp3（换成 WAV 会需要重编码），「与原声混音」也用不了。':
    'This browser can only copy streams as-is and cannot re-encode: use m4a / mp3 audio (WAV would require re-encoding), and "Mix with original audio" is unavailable.',
  '这个浏览器不支持 WebAudio，画不了波形、也导不出音频。':
    'This browser does not support WebAudio, so waveforms and audio export are unavailable.',

  视频合并音频: 'Merge video with audio',
  '把视频和一条音频合成一个带声音的视频。画面不重编码（体积≈原视频）；音频默认也原样保留（体积≈原音频），只有混音或换了格式时才按下面的码率重编。':
    'Combine a video and an audio track into a video with sound. The picture is not re-encoded (size ≈ source video); audio is also copied by default (size ≈ source audio) and is only re-encoded at the bitrate below when mixing or changing format.',
  视频文件: 'Video file',
  '选择视频…': 'Choose video…',
  音频文件: 'Audio file',
  '选择音频…（可空）': 'Choose audio… (optional)',
  音频处理: 'Audio handling',
  替换原声: 'Replace original sound',
  与原声混音: 'Mix with original audio',
  '与原声混音（要重编码，慢）': 'Mix with original audio (re-encodes, slow)',
  音频码率: 'Audio bitrate',
  跟随源文件: 'Follow source',
  生成带音频的视频: 'Create video with audio',
  '生成中…': 'Creating…',
  先选一个视频文件: 'Choose a video file first',
  '-替换音频': '-with-audio',
  '-混音': '-mixed',

  拆分有声视频: 'Split a video into picture + sound',
  '从一个带音频的视频里分别取出画面和声音。画面整包搬运、不掉画质；音频默认原样搬（m4a/aac，体积=原音轨），也可以另存成 WAV 拿去别的软件里处理。':
    'Pull the picture and the sound out of a video that has audio. The picture is copied as-is (no quality loss); audio is copied by default (m4a/aac, size = original track), or saved as WAV for other software.',
  '选择要拆分的视频…': 'Choose a video to split…',
  '导出无声视频（MP4）': 'Export silent video (MP4)',
  '导出中…': 'Exporting…',
  '提取音频（原样 m4a）': 'Extract audio (copy as m4a)',
  '提取中…': 'Extracting…',
  '提取音频（WAV）': 'Extract audio (WAV)',
  先选一个要拆分的视频文件: 'Choose a video to split first',
  这个文件里没有音频轨: 'This file has no audio track',
  '-无声': '-silent',
  '-音频': '-audio',

  音频片段截取导出: 'Trim and export audio clips',
  '载入一首歌，拖出要的那一段，按 WAV 或 MP3 导出来。也可以把几段都标出来，一次导成一包。播放与波形都在本机算，长曲子的载入要等几秒。':
    'Load a song, drag out the section you want, and export it as WAV or MP3. You can also mark several sections and export them as one package. Playback and waveforms are computed locally; long songs take a few seconds to load.',
  '选择音频…（也可以选视频，取它的声音）': 'Choose audio… (or pick a video and take its sound)',
  先选一个音频文件: 'Choose an audio file first',
  '正在读取音频…': 'Reading audio…',
  播放: 'Play',
  暂停: 'Pause',
  播放选区: 'Play selection',
  回到开头: 'Back to start',
  选区: 'Selection',
  '还没有选区：在波形上按住拖一下': 'No selection yet: drag across the waveform',
  起点: 'Start',
  终点: 'End',
  '起点＝播放头': 'Start = playhead',
  '终点＝播放头': 'End = playhead',
  '微调只动你点的那一边（10 毫秒 / 100 毫秒）；波形上也能直接抓住选区的起点/终点边拖。点一下波形只挪播放头，不会清掉选区。':
    'Nudging only moves the side you clicked (10 ms / 100 ms); you can also drag the selection edges directly on the waveform. A plain click just moves the playhead and keeps the selection.',
  把选区加成一段: 'Add selection as a segment',
  标记段: 'Marked segments',
  '还没有标记段。定好起点和终点后，点「把选区加成一段」。':
    'No segments yet. Set start and end, then click "Add selection as a segment".',
  段名: 'Segment name',
  循环选区: 'Loop selection',
  '复听（前 3 秒 / 后 5 秒）': 'Re-listen (3 s before / 5 s after)',
  '复听会把刚才那几秒循环放，用来反复确认卡点；再点一次取消。':
    'Re-listen loops those few seconds so you can confirm the cut; click again to stop.',
  视野: 'View',
  整曲: 'Whole track',
  'Ctrl + 滚轮 = 在鼠标那一处放大/缩小波形（放大后时间标尺也跟着变细）。':
    'Ctrl + wheel zooms the waveform at the pointer (the time ruler gets finer too).',
  '拖动这条滚动条可以左右移动波形（放大之后才出现）':
    'Drag this scrollbar to pan the waveform (appears after zooming in)',
  '点一下波形让它拿到焦点后，按空格＝播放 / 暂停。':
    'Click the waveform to focus it, then press Space to play / pause.',
  '金色虚线是点「复听」时你听到的那一点，正常播放后就取消。':
    'The gold dashed line marks the point you heard when clicking Re-listen; it disappears on normal playback.',
  '-片段': '-clips',
  选中: 'Select',
  导出: 'Export',
  删掉: 'Delete',
  导出当前选区: 'Export current selection',
  '把全部标记段打成一包（ZIP）': 'Pack all marked segments (ZIP)',
  导出格式: 'Export format',
  'WAV（无损，体积大）': 'WAV (lossless, large)',
  'MP3（128 kbps，体积小）': 'MP3 (128 kbps, small)',
  '正在编码…': 'Encoding…',
  还没有标记段可导: 'No marked segments to export yet',
  '先把起点和终点定下来：拖一下波形，或用上面两个「＝播放头」按钮各点一次':
    'Set start and end first: drag across the waveform, or click both "= playhead" buttons above.',
  '选区太短了（至少 10 毫秒）': 'Selection is too short (at least 10 ms)',

  '已保存：{name}': 'Saved: {name}',
  '已载入：{dur}，{rate}': 'Loaded: {dur}, {rate}',
  '{a} → {b}（{d}）': '{a} → {b} ({d})',
  '段 {n}': 'Segment {n}',
  '已保存 {n} 段：{name}': 'Saved {n} segments: {name}',
  '失败：{msg}': 'Failed: {msg}',
  取消: 'Cancel',
  '正在保存…': 'Saving…',
  '文件只在这台设备的浏览器里读写，不会上传。':
    'Files are read and written only in this browser on this device; nothing is uploaded.',
  音频: 'Audio',
  未命名: 'Untitled',
  '无法读取这个媒体文件（格式不支持或文件损坏）':
    'Cannot read this media file (unsupported format or corrupted file)',
  这个文件里没有视频轨: 'This file has no video track',
  选中的音频文件里没有音轨: 'The chosen audio file has no audio track',
  导出没有产生数据: 'Export produced no data',

  '正在搬运视频（不重编码）…': 'Copying video (no re-encode)…',
  '正在编码视频…': 'Encoding video…',
  '正在编码音频…': 'Encoding audio…',
  '正在搬运音频（不重编码）…': 'Copying audio (no re-encode)…',
  '正在封装 MP4…': 'Muxing MP4…',
  '视频直通失败，正在重新编码…': 'Video passthrough failed; re-encoding…',
  '正在封装 M4A…': 'Muxing M4A…',
  '正在解码音频…': 'Decoding audio…',
  '正在写 WAV…': 'Writing WAV…',
}

export default tools
