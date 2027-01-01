## [0.92.0] — 2027-01-01（**字体墨迹只算数字、节奏音 X 单独占宽；最小墨迹间隙默认恢复 1px；工作台过滤按文件名正序**；`adj1361`。**本版为 MINOR**）

### 修复

- **真实字体下原一行的谱被折行**（`E-2026-646`，`b52ca197`，`adj1361`）：`layout/fontInk.ts` 的实测数字槽宽不再把节奏音 `X` 的右伸和安全余量（每侧 2px）混进所有数字；数字槽只含 `0`–`9` 的真实墨迹，安全余量只留给色块边界夹紧，节奏音 `X` 的右伸改由 `rhythmOverhangOf` 单独占宽（空间优先路径 `noteBodyW`、时值路径 `noteExtraW` 同步）。默认字体 13px 时数字槽从 13.1px 恢复为 8.06px（0.62em），《月亮啊你莫走》等原先一行一行的谱恢复一行。
- **最小墨迹间隙默认恢复 1px**（`096b7b9b`，`adj1361`）：`INK_GAP_DEFAULT` / `defaultPageConfig.minInkGap` 从 0.2 改回 1（2026-12-31 曾改 0.2，2027-01-01 按用户要求改回）；范围 0~5、步进 0.2 不变。

### 改进

- **工作台过滤结果按文件名正序**（`3ec7299c`，`adj1361 后续`）：`filterHitsInScope` 作用域裁剪后统一用 `sortSearchHits` 排序（中文按拼音、数字按数值、同名按相对路径兜底，不改入参）。

### English

- **Wrong line breaks under real fonts** (`E-2026-646`, `b52ca197`, `adj1361`): the measured digit slot in `layout/fontInk.ts` no longer folds the rhythm `X` overhang and the 2px-per-side raster safety margin into every digit; digit slots contain only the real `0`–`9` ink, the safety margin stays only for highlight edges, and the `X` overhang is reserved separately via `rhythmOverhangOf` (space path `noteBodyW`, duration path `noteExtraW`). With the default 13px font the digit slot returns from 13.1px to 8.06px (0.62em), so scores such as 月亮啊你莫走 that used to fit on one line fit on one line again.
- **Default minimum ink gap restored to 1px** (`096b7b9b`, `adj1361`): `INK_GAP_DEFAULT` / `defaultPageConfig.minInkGap` went back from 0.2 to 1 (0.2 on 2026-12-31, 1 again on 2027-01-01 at the user's request); range 0–5 and step 0.2 unchanged.
- **Workspace filter results sorted by file name** (`3ec7299c`, `adj1361 follow-up`): after scope trimming `filterHitsInScope` sorts with `sortSearchHits` (Chinese by pinyin, numbers numerically, ties by relative path, input untouched).

---

## [0.91.2] — 2026-12-31（**墨迹布局统一预算（批 1–7）+ 试听停止修复 + 共享资源目录**；`adj1358`～`adj1361`。**本版为 PATCH**）

> 自 0.90.0 后的改动合集（0.91.0/0.91.1 未单独发版）。谱面排版改为按真实墨迹占位：
> 元素占位宽 = 实际字形墨迹 + 最小间隙（`INK_GAP` 默认 1px），行宽不够就换行/重排，不再事后夹紧；
> 换字体时数字墨迹宽度按字体实测回灌；试听停止后不再叠声；音色库/工具/模型统一到共享目录 `iJipuData\`。

### 新增

- **墨迹行宽统一预算**（`adj1361`，批 1–5）：新增 `layout/ink.ts`（墨迹几何）与 `layout/budget.ts`（`fixedReserve`、`durationMinWidth`、`compressionFloor`、`fits`、`beatWidths`）。单声部、多声部 `placeVoiceBlock`、`{bz}`/`{dsb}`/`{tp}` 段层、小节线/括号/变音角标/倚音/滑音/附点/增时线都计入同一份行宽预算；`minInkGap`（0~5，默认 1）成为唯一间隙设置项，`minNoteW`/`digitSlotW` 随它变化，`INK_GAP` 默认值改为 1px。行宽不够时断行/重排，不再压缩到墨迹相碰。
- **段层拍格按主声部同时值占宽与最小墨迹宽重分配**（`adj1361`，批 1–5）：替谱按主旋律拍格放置，拍格不足时只在内容区内重排；附点混合拍按拍内各音最小占宽之和定宽；`{bz}`/`{dsb}` 的拍内步进不再虚高；段层变音角标左伸在拍格内预留；临时多声部上层音参与小节线避让；跨反复连音线左半只画到同行 `:|`；跳房子起点落在行末时移到下一行行首；末小节带段层括号的收尾贴线；替谱括号间距改为 `0.5×字号`。
- **重排与布局同源**（`adj1361`，批 6，`c984c29b`）：`reflow/index.ts` 完全改走 `measureInkWidth`；`reflow` 与 `layout` 共用 `segBeatNeedsOfTokens`/`segBeatTargetOf`/`spaceSegDeficitByBar`；段层拍格按实际格跨度取 `perBeat`，宿主附点/增时线经 `leadToSeg` 计入首拍。
- **真字体墨迹回灌**（`adj1361`，批 7）：新增 `layout/fontInk.ts`（`fontDigitBody`/`inkDigitLead`/`makeInkMetrics`/`setInkMetrics`/`getInkMetrics`），把 `refineNoteInkByFont` 的实测数字墨迹（`fontDigitBody`、左伸 `digitLead`、右伸 `digitTrail`）回灌 `InkMetrics`；`digitSlotW`、`noteInkRightX`、`noteTailInkRightX`、`placeNoteSpace`（单声部与段层）、`placeNoteAt`、`fillWholeBarLongNotes` 消费同一份实测宽度；推进取整改用向上取整 `r1Ceil`。默认字体 72 份语料 × 2 模式全部通过；真实宽字体下仍有 8 文件 18 例段层/长音/小节线相邻墨迹重叠，已记入 `docs/INK-LAYOUT-PLAN.md` 第十一节遗留。
- **色块按实测墨迹与下一音前倚音左缘夹紧**（`adj1358`）：播放色块左右界按 `InkMetrics` 实测数字墨迹与下一音前倚音左缘计算，不再盖住相邻音符墨迹；渲染端双引号字体转义修正。
- **共享资源目录**：音色库、工具、BP 模型统一放到 `%LOCALAPPDATA%\iJipuData\`（`soundfonts\`、`tools\`、`models\bp\`），JP/CP/BP 共用；资源安装包不再依赖主程序目录（`2e1d7ea6`）；新增 Timbres of Heaven 音色库安装程序（`7865a067`）。
- **Windows 添加/删除程序显示名统一**（`a0a25bc7`）：主程序「爱记谱・iJipu」，分应用与资源包按统一口径。

### 修复

- **试听停止后声音不停、重复播放叠声**（`E-2026-636`，`adj1359`，`6a14d07e`）：worklet 清空真正的 `synthCore.eventQueue`，模块 URL 加构建指纹。
- **音色库列出了却用不了、试听回退下载基础库**（`E-2026-638`，`adj1360`，`a12ef77e`）：共享音色库可用，避免试听回退下载。
- 布局墨迹类修复：段层变音角标压前音（`E-2026-639`）、没烦恼伴奏拍宽虚高/行尾空洞与 tp 括号偏宽（`E-2026-640`）、空间优先 tp 与主声部同时值占宽不一致（`E-2026-641`）、临时多声部上层音被小节线避让忽略（`E-2026-642`）、重排跳房子起点落行末（`E-2026-643`）、跨反复连音线左半越过 `:|`（`E-2026-644`）、批 7 真字体墨迹回灌（`E-2026-645`）。

### 已知遗留

- 真实宽字体（数字墨迹宽 15.05px、左伸 8.5px）下：72 份语料中 8 个文件 18 例墨迹重叠（`gap=0` 口径）、13 个文件 27 例间隙不足（`gap=1` 口径），集中在 `duration` 段层拍内与长音/小节线相邻；默认字体全部通过。详见 `docs/INK-LAYOUT-PLAN.md` 第十一节。

### English

- **Unified ink-width budget for horizontal layout** (`adj1361`, batches 1–5): added `layout/ink.ts` (ink geometry) and `layout/budget.ts` (`fixedReserve`, `durationMinWidth`, `compressionFloor`, `fits`, `beatWidths`). Single-voice, multi-voice `placeVoiceBlock`, `{bz}`/`{dsb}`/`{tp}` layers, barlines, brackets, accidentals, grace notes, slides, dots and augmentation lines all share the same row-width budget; `minInkGap` (0–5, default 1) is the only gap setting and `minNoteW`/`digitSlotW` follow it; the default `INK_GAP` is now 1px. When a row does not fit, it breaks/reflows instead of squeezing until ink touches.
- **Segment beats redistributed by main-voice beat cells and minimum ink widths** (`adj1361`, batches 1–5): substitute layers follow main-voice beat cells and redistribute only inside the content area; dotted mixed beats use the sum of per-note minimum widths; `{bz}`/`{dsb}` beat steps are no longer inflated; segment accidentals reserve their left overhang; upper voices of temporary multi-voice blocks join barline avoidance; the left half of a cross-repeat slur stops at the same-row `:|`; volta starts move to the next line start when they land at a line end; closing bars with segment brackets are pulled flush; substitute-layer bracket gap is `0.5×font-size`.
- **Reflow and layout share one source** (`adj1361`, batch 6, `c984c29b`): `reflow/index.ts` now uses `measureInkWidth` throughout; `reflow` and `layout` share `segBeatNeedsOfTokens`/`segBeatTargetOf`/`spaceSegDeficitByBar`; segment beat cells take `perBeat` over their actual span, and host dots/augmentation lines enter the first beat via `leadToSeg`.
- **Real-font ink feedback** (`adj1361`, batch 7): added `layout/fontInk.ts` (`fontDigitBody`/`inkDigitLead`/`makeInkMetrics`/`setInkMetrics`/`getInkMetrics`) so the measured digit ink from `refineNoteInkByFont` (`fontDigitBody`, left overhang `digitLead`, right overhang `digitTrail`) feeds back into `InkMetrics`; `digitSlotW`, `noteInkRightX`, `noteTailInkRightX`, `placeNoteSpace` (single voice and layers), `placeNoteAt` and `fillWholeBarLongNotes` all consume the same measured widths; advance rounding uses ceiling `r1Ceil`. With default fonts all 72 corpus scores pass in both layout modes; under a real wide font 8 files / 18 cases of layer, long-note and barline ink overlap remain and are recorded in `docs/INK-LAYOUT-PLAN.md` §11.
- **Playback highlight clips to measured digit ink and next-note grace ink** (`adj1358`): highlight left/right edges use measured `InkMetrics` digit ink and the next note's grace-note ink so they no longer cover neighboring notes; double-quote font escaping fixed in the renderer.
- **Shared resources directory**: soundfonts, tools and BP models now live under `%LOCALAPPDATA%\iJipuData\` (`soundfonts\`, `tools\`, `models\bp\`) and are shared by JP/CP/BP; resource installers no longer depend on the main program directory (`2e1d7ea6`); added the Timbres of Heaven soundfont installer (`7865a067`).
- **Unified Windows Add/Remove Programs display names** (`a0a25bc7`): the main program shows 「爱记谱・iJipu」 and sub-apps/resource packs follow the same convention.

### English — Fixes

- **Playback keeps sounding after stop and overlaps on replay** (`E-2026-636`, `adj1359`, `6a14d07e`): the worklet now clears the real `synthCore.eventQueue` and the module URL carries a build fingerprint.
- **Listed soundfonts were unusable and playback fell back to downloading the base bank** (`E-2026-638`, `adj1360`, `a12ef77e`): shared soundfonts are usable and preview no longer falls back to a download.
- Layout ink fixes: segment accidentals pressing on the previous note (`E-2026-639`), inflated backing beat widths / hollow line ends and wide `tp` brackets (`E-2026-640`), space-first `tp` widths disagreeing with the main voice on equal durations (`E-2026-641`), upper voices of temporary multi-voice blocks ignored by barline avoidance (`E-2026-642`), reflow volta start landing at a line end (`E-2026-643`), left half of a cross-repeat slur crossing `:|` (`E-2026-644`), and batch 7 real-font ink feedback (`E-2026-645`).

### English — Known limitation

- With a real wide font (digit ink width 15.05px, left overhang 8.5px): 8 of 72 corpus scores still have 18 ink-overlap cases (`gap=0`), and 13 scores have 27 insufficient-gap cases (`gap=1`), concentrated inside `duration` layer beats and long notes next to barlines; default fonts all pass. See `docs/INK-LAYOUT-PLAN.md` §11.

## [0.90.0] — 2026-12-28（**谱尾说明逐行对齐 + 试听停止再播不再变速**；`adj1357`，`E-2026-635`。**本版为 MINOR**）

> `S:` 谱尾说明原来整块默认右对齐。现在每行行首可写方向符，按行选择左对齐、居中对齐或右对齐；
> 不写方向符的行仍保持默认右对齐，旧谱不受影响。

### 新增

- **谱尾说明 `S:` 支持逐行对齐**（`adj1357`）：每行行首写 `<` 表示左对齐、`^` 表示居中、`>` 表示右对齐；
  不写方向符的行仍默认右对齐。方向符只对这一行生效、不会显示成正文，与正文之间的空格可写可不写。
  超宽自动换行时，每个子行都按该行的方向对齐；居中行以左右边距的中点为中线，左对齐行左缘贴左边距。
  语法说明见 `docs/SYNTAX.md` §2.2。
- **配套同步**：编辑器 `S:` 补全提示（中/英）说明方向符；预览拖拽改读渲染端给出的文本左缘
  `data-notes-left`，居中或右对齐的说明第一次拖动不会跳位；应用内中英文语法说明同步；
  引擎与预览渲染同步，`scripts/smoke.mts` 增加逐行对齐、拖拽、换行与默认右对齐回归检查，`LATEST_ADJ` 1357。

### 修复

- **试听停止后再播速度不稳**（`E-2026-635`）：SpessaSynth 试听后端原先用主线程 `setTimeout` 逐个发 `noteOn` / `noteOff`，
  与试听时钟、进度条使用的 AudioContext 时钟不同源，主线程一忙就会漂移，停止再播可能换速度。
  现在改用 `eventOptions.time`（AudioContext 绝对秒）统一排程 `programChange`、`noteOn`、`noteOff`；
  `stop()` 清空排程基准，`load()` 同库分支先恢复被挂起的音频上下文并清基准；
  worklet 的全局 `stopAll` 同时清空 `eventQueue`，停止后已经排到未来的音符不会再响。

### English

- **Per-line alignment for `S:` footer notes** (`adj1357`): start a line with `<` for left alignment,
  `^` for center, or `>` for right. Lines without a marker stay right-aligned as before. The marker
  applies only to its own line and is not rendered; spaces between it and the text are optional.
  When a line wraps, each visual sub-line follows that line's alignment: centered lines use the midpoint
  between the margins, and left-aligned lines begin at the left margin. See `docs/SYNTAX.md` §2.2.
- **Supporting updates**: the Chinese/English `S:` completion hint documents the markers; dragging a note
  in the preview now reads the renderer's `data-notes-left` text origin, so centered or right-aligned notes
  do not jump on the first drag; the in-app Chinese/English syntax guide is updated. Engine and preview
  rendering are synced, and `scripts/smoke.mts` adds per-line alignment, drag, wrapping, and default
  right-alignment regression checks. `LATEST_ADJ` is 1357.
- **Playback speed no longer drifts after stop and replay** (`E-2026-635`): the SpessaSynth backend now schedules
  `programChange`, `noteOn`, and `noteOff` with `eventOptions.time` on the AudioContext timeline instead of
  main-thread `setTimeout`, so audible timing shares the same clock as playback progress. `stop()` clears the
  scheduling baseline, `load()` resumes a suspended context on the same-bank path, and the worklet's global
  `stopAll` clears `eventQueue` so already-scheduled notes do not sound after stopping.

## [0.89.0] — 2026-12-24（**命令行新增 `reflow` 重排命令**；`adj1355`。**本版为 MINOR**）

> CLI 补上按版面自动重排小节断行的子命令，并同步帮助、中英文 CLI 手册、CLI 文档与 `jps-script` 技能。

### 新增

- **命令行新增 `reflow` 子命令**（`adj1355`）：按谱面页面设置把连续的曲词行重新断行（音高、歌词、声部编号和分页等内容不变；
  声部标记按规范写法写出，如 `Q1"高声部"` 写成 `Q"高声部"`），与应用重排共用引擎实现。
  支持 `--max-bars N`（别名 `--max-measures N`，每行最多小节数）、`--target-lines N`（目标行数）、`--ink-ratio 0.05-1`（固定部分占可用宽的上限）；
  不传参数时按页面有效宽度自动断行。`--check` 为只读检查（需要重排 ⇒ 退出码 3，与 `format --check` 同口径），
  `--diff` 逐行输出 `-` 旧 / `+` 新，`-o` 另存、`--in-place` 原地写回（二者互斥），`--json` 输出机器可读结果（含 `changed`/`breaks`/`measures`/`warnings`）。
- **语法预检**：输入有语法错误时不输出、不写文件，退出码 3；`--max-bars`/`--target-lines`/`--ink-ratio` 的非法值按用法错误处理（退出码 1）。
  部分单元（临时多声部、分页边界等）原样保留，不能继续断行时在 stderr 给出说明。
- **文档与技能同步**：帮助文本（中/英）、`docs/CLI-手册.md`、`docs/en/CLI-手册.en.md`、`docs/CLI.md`、站点说明同步 `reflow`；
  `scripts/cli-assert.mts` 补 reflow 功能与手册用例，`scripts/smoke.mts` 命令门槛升到 15；
  `jps-script` 公共技能优先使用官方 CLI 的 `reflow`，离线工具补上 `--check`/`--diff` 与语法预校验；`LATEST_ADJ` 1355。

### English

- **New `reflow` subcommand in the CLI** (`adj1355`): rewraps consecutive score/lyric lines by the score's page settings
  without changing notes, lyrics, voice numbers or page breaks, sharing the engine implementation with in-app reflow.
  Options: `--max-bars N` (alias `--max-measures N`), `--target-lines N`, `--ink-ratio 0.05-1`, `--check` (read-only; exit 3 when reflow is needed),
  `--diff` (line-by-line `-`/`+`), `-o`/`--in-place` (mutually exclusive), and `--json` (`changed`/`breaks`/`measures`/`warnings`).
  With no options it wraps using the page's usable width.
- **Syntax prevalidation**: syntax errors exit 3 without printing or writing files; invalid `--max-bars`/`--target-lines`/`--ink-ratio`
  values exit 1 as usage errors. Some units (temporary polyphony, page boundaries, etc.) are kept verbatim, with a note on stderr when they
  cannot be wrapped further.
- **Docs and skill sync**: help text (Chinese/English), `docs/CLI-手册.md`, `docs/en/CLI-手册.en.md`, `docs/CLI.md`, and the site metadata now document `reflow`;
  `scripts/cli-assert.mts` adds reflow and manual cases, the `scripts/smoke.mts` command threshold rises to 15, and the shared `jps-script` skill now
  prefers the official CLI `reflow` while its offline tool gains `--check`, `--diff`, and syntax prevalidation. `LATEST_ADJ` is 1355.

## [0.88.1] — 2026-12-24（**命令行导出 WAV 接上桌面端合成**。**本版为 PATCH**）

> 用户报回：桌面端开着、播放正常，但 `ijipu cli play -i 谱.jps -t wav -o 谱.wav` 提示
> 「WAV 需要采样合成（音色库 + AudioContext），当前环境没有该能力」，导不出文件。

### 修复

- **桌面端运行时，命令行 `play -t wav` 经主窗口合成**：CLI 三条入口（内嵌版、Node 包、管道宿主）原本都没有把 `synthesizeToFile` 接上，
  桌面端的命名管道宿主又默认关闭、`synthesize` 只是占位，所以桌面端开着也必报「没有该能力」。
  现在内嵌版与 Node 包都把 MIDI 交给运行中的桌面端主窗口，用与界面导出同一条离线合成管线（`renderMidiToAudioBuffer` + `audioBufferToWav`）出 WAV；
  命名管道宿主默认开启（`IJIPU_CLI_HOST=0`/`false` 可关）。桌面端没开或合成失败时会给出中文原因（退出码 4）。
- **`doctor` 如实报告音频能力**：注入宿主后 `audio` 为 `true`；`play -t png|jpg|pdf` 仍走原路径（宿主侧 `rasterize` 还没接）。
- **断言**：`scripts/cli-assert.mts`、`scripts/smoke.mts` 补了「有宿主 ⇒ wav 落盘、宿主失败 ⇒ 中文原因不写文件、内嵌入口调到 `audio.synthesize`」等检查；
  文档同步 `docs/CLI.md`、`docs/CLI-手册.md`、`docs/en/CLI-手册.en.md`、`docs/CLI-AND-COMMAND-PLAN.md`，排错记 `docs/ERRORS-LOG.md` E-2026-633。

### English

- **`play -t wav` now renders through the running desktop window**: none of the three CLI entry points wired up
  `synthesizeToFile`, and the desktop pipe host was disabled by default with a placeholder `synthesize` reply, so the CLI
  always reported "no capability" even with the app open. Both the embedded CLI and the Node package now hand the MIDI
  to the running primary window, which renders WAV with the same offline pipeline used by the in-app export
  (`renderMidiToAudioBuffer` + `audioBufferToWav`). The pipe host is on by default (`IJIPU_CLI_HOST=0`/`false` turns it off);
  if the app is closed or synthesis fails, the CLI prints a Chinese reason and exits with code 4.
- **`doctor` reports `audio` honestly**: it is `true` when the host is present; `play -t png|jpg|pdf` is unchanged
  (the host-side `rasterize` is still not wired).
- **Assertions**: `scripts/cli-assert.mts` and `scripts/smoke.mts` now check that a host produces a WAV file, a failed host
  exits 4 with a Chinese message and writes no file, and the embedded entry calls `audio.synthesize`. Docs updated:
  `docs/CLI.md`, `docs/CLI-手册.md`, `docs/en/CLI-手册.en.md`, `docs/CLI-AND-COMMAND-PLAN.md`, and `docs/ERRORS-LOG.md` E-2026-633.

## [0.88.0] — 2026-12-20（**格式化/重排给歌词补空格 + 菜单快捷键 + 桌面版本机字体**；`adj1352`~`adj1354`。**本版为 MINOR**）

> 用户要求三条：「如果加空格更优，那么在格式化时同步进行这个操作，使得整体更为统一」；
> 菜单加「格式化(&L)」Ctrl+L，「重排脚本(&L)」改「重排脚本(&R)」Ctrl+R（先查快捷键）；
> 「桌面版，谱面，字体，添加选择本机字体的支持，其它端保持当前的可选字体，
> 当其它端无桌面选择的本地字体时，使用默认字体替代」。

### 新增

- **格式化与重排按歌词槽位补空格**（`adj1352`）：C 行歌词的解析/格式化/重排共用同一套
  槽位口径（`parseLyricContent` + `lyricSlotSourceOf`），格式化与重排都会在相邻歌词字之间补空格，
  让源码和谱面逐字对齐；只改空白、不改歌词文字与播放，示例谱与语法文档同步。
- **文件菜单新增「格式化(&L)」Ctrl+L，重排脚本改为 Ctrl+R**（`adj1353`）：新增整篇格式化菜单项与
  快捷键；「重排脚本(&R)」助记键从 L 改 R 并加 Ctrl+R；原来的自动折行 Ctrl+L 让位，改为
  Ctrl+Shift+L；菜单、提示、快捷键窗口与用户指南同步，并补了快捷键查重断言。
- **桌面版「谱面 → 字体」可选本机字体**（`adj1354`）：6 个谱面字体下拉新增「本机字体」分组，
  通过桌面壳的 `list_system_fonts` 读取本机字体；选中后存为「本机字体族 + 默认系统字体栈」，
  其它端或没装该字体的机器自动回落默认字体，其它端仍只显示原有内置字体选项。全局「字体覆盖」不改。

### English

- **Formatting and reflow now insert spaces between lyric characters** (`adj1352`): C-line lyric
  parsing, formatting and reflow share the same slot rules (`parseLyricContent` +
  `lyricSlotSourceOf`). Formatting or reflowing adds spaces between adjacent lyric characters so
  source and score line up character by character; only whitespace changes, not the lyric text or
  playback. Sample scores and the syntax guide were updated.
- **New File menu item and shortcuts** (`adj1353`): a "Format (&L)" item with Ctrl+L and a
  "Reflow script (&R)" item with Ctrl+R; the old auto-wrap shortcut moves from Ctrl+L to
  Ctrl+Shift+L. Menus, tooltips, the shortcuts dialog and the user guide were updated, with a
  shortcut-conflict smoke test.
- **Desktop score fonts can use local system fonts** (`adj1354`): the six score font dropdowns
  gained a "local fonts" group loaded through the desktop shell's `list_system_fonts`. A selection
  is stored as the local family followed by the default system font stack, so other platforms or
  machines without that font fall back automatically. Other platforms still show only the
  built-in options, and the global font override is unchanged.

## [0.87.5] — 2026-12-13（**右栏三个按钮改成「图标显示下一档」**；`adj1351`。**本版为 PATCH**）

> 用户报回：「右栏顶栏三个按钮（宽度档 / 页签位置 / 插入⇄浮动）图标显示的是当前状态，跟首页语言按钮相反，
> 要求对调图标并调整提示文本」；补一句「提示信息里不要加『点击：』」。

### 修复

- **右栏三个按钮的图标与提示都改成"点下去会变成什么"**（`adj1351`）：宽栏时画"窄栏"的图标、
  页签在底部时画"移到右侧"、浮动时画"插入"。与首页语言按钮（显示另一门语言）的口径统一；
  原来画"当前状态"，宽栏时看起来像"点了还是宽栏"。
- 提示文本从「宽度（当前宽栏，480px）」改成「**宽度变窄栏**（当前宽栏，480px）」「页签移到右侧（当前在底部）」
  「切换为插入（当前浮动）」——**先说结果、再说当前**，且**不带"点击："前缀**（用户要求）。
- 宽度档名从单字「宽/窄」改成「宽栏/窄栏」：单字在英文目录里撞上通用的 `宽 → Width`，
  实测提示读成 "Width becomes Width"，改成 `Wide` / `Narrow` 后正常。
- 冒烟新增 2 条断言（图标取下一档、文案先说结果且不含"点击："），带负向判据；
  `verify:app-ui` 181 项全过，中英文两种界面都实机核对了三条提示。

### English

- **The three buttons at the top of the right dock now show the next state** (`adj1351`): the icon
  says what clicking will do (wide → narrow icon, bottom tabs → right tabs, floating → insert),
  matching the language toggle on the website. Previously they showed the current state, which read
  like "clicking does nothing".
- Tooltips now read "Width becomes Narrow (now Wide, 480px)" — result first, current state in
  parentheses, **without a "Click:" prefix**.
- Dock width labels changed from single characters (宽/窄) to 宽栏/窄栏 so English shows
  `Wide`/`Narrow`; the single 宽 mapped to `Width` and produced "Width becomes Width".
- Two smoke assertions added (next-state icons; no "点击：" prefix); `verify:app-ui` passes all 181
  checks, and both Chinese and English tooltips were verified in a real browser.

## [0.87.4] — 2026-12-12（**谱面页进应用也带上主题与语言**；`adj1350`。**本版为 PATCH**）

> 用户报回：「谱面进应用也要考虑到这点 —— 即打开乐谱的时候」，指乐谱库谱面页的「在应用里编辑」。

### 修复

- **谱面页「在应用里编辑」进的是空应用**（`adj1350`，本轮修出来的连带缺陷）：乐谱库详情页的按钮是
  `/app/?src=<谱地址>`，而站点的出站脚本（`adj1344`）会把 `href` **整条重写**成
  `…/app/?lang=…&theme=…` —— `?src=` 被抹掉，点进去没有谱。现在改成只**追加/覆盖** `lang`、`theme`
  两个参数（`new URL()` 上 `searchParams.set`，其余查询参数原样保留），谱与偏好一起带过去。
- 首页/文档页同源的「打开应用」链接，也在点击时补 `?lang=&theme=`（`installOutboundHandoff`）：
  不再只依赖同源存储，地址上带着参数最稳。
- 应用端原本就会剥掉 `?lang`/`?theme` 而不动 `?src`（`adj1333`/`adj1344` 的接力逻辑），谱照旧读进来。

### English

- **"Edit in app" on a score page opened an empty app** (`adj1350`): the detail button links to
  `/app/?src=<score>` but the outbound hook added in `adj1344` rewrote the whole `href`, dropping
  `?src=`. It now only sets `lang` and `theme` on the URL (`URL.searchParams`), so the score and the
  preferences both travel.
- "Open app" links on the same origin are also tagged with `?lang=&theme=` at click time.
- The app already strips `?lang`/`?theme` while keeping `?src` (the `adj1333`/`adj1344` handoff logic).

## [0.87.3] — 2026-12-12（**应用内帮助按界面语言取文档**；`adj1345`。**本版为 PATCH**）

> 用户问「双语是否已完成」时我列的缺口之一，用户拍板：「那就做 1 吧」。

### 修复

- **英文界面点「帮助」看到的是中文手册**（`adj1345`）：三本手册（操作手册 / 脚本语法说明 / 命令行手册）
  原先只静态导入 `docs/*.md` 的中文原文。现在**按界面语言取**：中文界面照旧用静态那份（同步、不闪空），
  英文界面在打开时才动态 `import()` `docs/en/*.en.md`（36/134/38 KB，Vite 切成独立 chunk，
  **不进首屏包**）。目录、` ```jps ` 块的交互都从同一份 `md` 现算，换正文后自动跟着走。
- 与官网 `/manual/`、`/syntax/` 的 `?lang=en` 用的是**同一批** `docs/en/*.en.md`，内容天然一致。
- 验证：`npm run verify:app-ui` 新增 2 条真浏览器断言 —— 英文界面打开「CLI manual」正文标题为
  `iJipu CLI Manual` 且首段**无中文**；切回中文界面正文仍是中文（负向判据，守住"别把静态那份也换掉"）。
- **构建信息在"打包引用"下退化成 `dev`**（`adj1346`，本轮做上面那条时撞到）：`scripts/gen-build-info.mjs`
  只读松散引用 `.git/refs/heads/<分支>`；`git gc` / `git pack-refs` 之后引用只在 `.git/packed-refs` 里，
  读不到就写成 `dev` / `未知日期`（状态栏显示 `vX.Y.Z (未知日期 @dev)`，看起来像"脏构建"）。
  现在松散文件读不到时回退查 `packed-refs`。`docs/CLI-手册.md` / `docs/CLI.md` / 英文同名文档里的
  "当前版本"同步到 `0.87.3`。

### English

- **The in-app help now follows the UI language** (`adj1345`). The three manuals (user manual, script
  syntax, CLI manual) used to be Chinese-only because they were statically imported. In English the
  dialog now loads `docs/en/*.en.md` on demand (separate chunks, 36/134/38 KB, so the first paint is
  unchanged); the Chinese UI keeps the static copies. Table of contents and ` ```jps ` blocks are
  rebuilt from whichever body is loaded, and both use the same files as the website's `?lang=en` pages.
- Verified with `npm run verify:app-ui`: English help shows the English manual with no Chinese in the
  first paragraph, and switching back to Chinese still shows the Chinese manual (negative check).
- **Build info fell back to `dev` when refs were packed** (`adj1346`). `scripts/gen-build-info.mjs` only
  read the loose ref file; after `git gc` / `git pack-refs` the branch ref lives only in
  `.git/packed-refs`, so the build recorded `dev` / `unknown date` (the status bar showed
  `vX.Y.Z (unknown date @dev)`). It now falls back to `packed-refs`. The "current version" lines in the
  CLI manuals (Chinese and English) are synced to `0.87.3`.

## [0.87.2] — 2026-12-12（**语言与深浅主题跨站跟随**；`adj1344`。**本版为 PATCH**）

> 用户报回：从首页点进乐谱库（`ijipu-sl.pages.dev`），**颜色主题和中英切换都没跟过去**。

### 修复

- **跨站交接**（`adj1344`）：官网与乐谱库是**两个源**，`localStorage` 按源隔离，原本带不过去。
  现在点向另一站的链接会补 `?lang=&theme=`（在点击那一刻取当前偏好），落地页读出后写回自己的存储、
  从地址栏抹掉参数；反向（乐谱库 → 打开应用 / 文末回首页）同样带上。
- **应用页**：`/app/` 收到 `?theme=` 时，除了站点配色，还会调用 `useUiStore.setThemeMode()` 把**应用自身**
  的深浅模式一起切过去（应用主题与站点主题是两套键）。
- **乐谱库**：英文列表页地址是 `/en/`（不是 `/en/scores/`），交接跳转按这个映射走；成对的中↔英地址都对齐。
- 验证：headless Chrome 实测 ①`/scores/?lang=en&theme=dark` → `/en/` 且 `data-site-mode=dark`；
  ②首页 `/` 带参数 → `lang=en`、浅色且写回存储；③点「乐谱库」链出 `…/scores/?lang=en&theme=light`；
  ④`/app/?lang=en&theme=dark` → 英文 + `data-mode=dark`。`npm run smoke`、`verify:site` 276/0 全绿。

### English

- **Language and light/dark theme now follow you across the two sites** (`adj1344`). They live on
  different origins, so `localStorage` cannot be shared; outbound links now carry `?lang=&theme=`,
  the landing page applies and persists them, and the parameters are stripped from the address bar.
  The same works in reverse (score library → open app / back home).
- On `/app/` the incoming `?theme=` also switches the app's own theme via `useUiStore.setThemeMode()`.
- Verified with headless Chrome in both directions; `npm run smoke` and `verify:site` (276 passed) are green.

## [0.87.1] — 2026-12-12（**官网顶栏不撑爆**；`adj1343`。**本版为 PATCH**）

> 修补 0.87.0 发布后用户截图报回的问题：英文首页顶栏被挤爆、品牌名「爱记谱 iJipu」被压成三行。

### 修复

- **首页顶栏被挤爆**（`adj1343`）：品牌块现在 `flex: 0 0 auto; white-space: nowrap`，**不换行、不被压窄**；
  英文导航的间距与字号按视口 `clamp()` 收窄，空间不够时缩的是链接之间的空隙，不再牺牲品牌名。
- **验证**：`npm run verify:site` 新增 6 条断言（中/英 × 首页/工具页/文档页）量「顶栏不溢出 + 品牌名只有一行」，
  本轮 **276 通过 / 0 失败**；`npm run smoke` ✓、`npm run build` ✓。

### English

- **Landing header overflow fixed** (`adj1343`): the brand block no longer shrinks or wraps, and the English
  nav scales its gap and font with `clamp()`, so the header stays on one line at every breakpoint above the
  burger menu. `verify:site` gained six assertions (zh/en × home/tools/docs) measuring header overflow and
  brand height: 276 passed / 0 failed.

## [0.87.0] — 2026-12-12（**官网/文档/命令行/工具页/乐谱库双语 + 主题语言同步**；`adj1337`~`adj1342`。**本版为 MINOR**）

> 用户 2026-12-12 拍板：本轮一起提交、发布；插件仓库一并提交（0.53.1），乐谱库仓库一并提交。
> **版本判定**：新增"工具页双语、乐谱库双语、主题/语言跨页同步、README 双语、提交说明双语约定" ⇒ **MINOR**。

### 新增

- **官网全站中英切换**（`adj1337`）：顶栏与文档页右上角新增语言按钮（按钮字写"点它之后切到哪种语言"），
  选择存 `site.locale`；首页文案走 `src/i18n/en/landing.ts` 词典、文档页读 `docs/en/*.en.md`。
  首页与文档页都会先把 i18n 目录语言对齐站点语言（示例谱的「预览 / 源码」「正在渲染…」不再留中文），页签文字随后补刷。
- **六份文档英文版**（`adj1337`）：`docs/en/` 下 USER-GUIDE / SYNTAX / PLUGIN-GUIDE / CLI-手册 / SOUNDFONTS / 首页词典；
  代码块与命令逐字保留。新增 `node scripts/i18n-check-docs.mjs` 查"行数 / 围栏数 / 标题数 / 表格行数 / 命令行代码块"对等。
- **命令行双语**（`adj1337`）：`packages/ijipu-cli/src/cliI18n.ts` 按 `IJIPU_LANG` → 系统 `Intl` → `LANG`/`LC_ALL` 定语言；
  所有 `io.out`/`io.err`/错误信息/补全脚本都过 `tr(中文, English)`，`--help` 用独立的 `helpEn.ts`（与中文 HELP 逐行对应）。
- **验证**：新增 `npm run verify:site`（headless Chrome，四页中文 + 六页英文：`<html lang>`、`<title>`、
  右上角有语言按钮、正文无漏翻、清偏好能回中文）。最终结果 **270 通过 / 0 失败**（jps 块改成「预览优先」后，
  两处旧断言按真实行为改口径，见下）。
- **音视频工具页双语**（`adj1338`）：`/tools/` 页签、按钮、说明与全部提示（合并/拆分/截取）都可切英文；
  语言与官网共用 `site.locale`，按钮位置与官网一致。构建期 `<title>` 在英文时同步改写。
  **语言按钮文字口径**（用户 2026-12-12 定）：写"点它会切到哪种语言"——中文界面显示 `EN`、英文界面显示「中文」，
  首页、文档页、工具页三处统一。
- **首页与工具页的主题、语言互相同步**（`adj1341`，用户要求"在首页/某工具内设置后，其它页面一致"）：
  主题共用 `ijipu.site.theme`（`data-site-mode` 立即生效），语言共用 `site.locale`；两页都监听 `storage`，
  主题就地重刷、语言整页重载，跨标签页也一致。**顶栏三件套位置与顺序统一为「语言 → 主题 → 打开应用」**
  （用户要求），`verify:site` 新增两条量坐标的断言盯着（首页与工具页各一条）。
- **撤掉首页的「爱扒谱」入口**（`adj1340`，用户要求"功能还不完善，先不挂链接"）：顶栏与入口卡各删一条，
  冒烟与 `verify:site` 改成**反向断言**（不许再出现 BP 链接）。
- **乐谱库站点英文版**（`adj1342`，仓库 `ijipu-sl`）：`/en/`、`/en/scores/<slug>/`、`/en/copyright/`，
  中英页互加 `hreflang` 并带语言按钮；只翻界面文字，曲名/作者/标签/源码/谱面 SVG 原样。
- **仓库首页双语**：`README.md` 与新增 `README.en.md` 互链；插件仓库同样处理。
- **提交与更新说明双语约定**（`AGENTS.md` 九）：commit 正文追加英文段，CHANGELOG / Release 正文加 `### English` 节。

### 修复

- **首页顶栏被挤爆**（`adj1343`，发布后补丁，用户 2026-12-12 报）：英文标签更长时，品牌块被压成三行
  （「爱记 / 谱 / iJipu」）。品牌块现在**不换行、不被压窄**，英文导航的间距/字号按视口 `clamp` 收窄；
  `verify:site` 新增 6 条断言（中英 × 首页/工具页/文档页）量「顶栏不溢出 + 品牌名只有一行」。
- 两处 `verify:site` 断言按真实行为改口径（用户 2026-12-12「把失败断言改掉」）：jps 块现在**默认显示预览**、脚本隐藏。
- 首页「爱扒谱」链接没翻译（`adj1338`）：词典补 `'爱扒谱': 'iJipu BP'`。
- 首页顶栏链接悬浮没有背景色（`adj1338`，用户要求）：`.nav a` 加内边距与圆角，hover 用 `--site-panel-hover`。
- 文档页静态壳层漏翻（`adj1337`）：页脚五条链接、CLI 页首 `.doc-intro` 整段（含 `<code>`）都进 `docsShell.ts` 的替换表。

### English

- The whole website is now bilingual (zh/en): the landing page, all six documents under `docs/en/`, and the CLI messages/`--help`. The language button sits at the top right; the choice is stored in `site.locale`.
- `/tools/` (audio & video tools) is bilingual too: tabs, buttons, hints and every status message. It shares the same language key as the website.
- Theme and language now stay in sync between the landing page and tool pages (shared `ijipu.site.theme` and `site.locale`, with `storage` listeners across tabs). The top bar of every site page follows one order: **language → theme → open app**, and `verify:site` now measures it.
- The "iJipu BP" link was removed from the landing page at the user's request (feature not ready).
- The score library (`ijipu-sl`) now ships an English mirror under `/en/` with hreflang alternates; score data and rendered scores stay as-is.
- Both repositories now ship `README.md` + `README.en.md` with cross links, and a bilingual commit/release-note convention is documented in `AGENTS.md`.
- Verification: `npm run smoke` all green; `npm run build` OK; `npm run verify:site` 270 passed / 0 failed.

## [0.86.1] — 2026-12-12（**多语言收尾修补**：关于页整段、显示模式短词、提示条、首次启动按系统语言；`adj1334`~`adj1336`。**本版为 PATCH**）

> **版本判定**：修的是 i18n 的漏翻/回落缺陷，无新功能 ⇒ **PATCH**，已升 **0.86.1**；嵌入版同步重出。
> 验证：`npm run smoke` **ALL SMOKE TESTS PASSED**、`npm run build` ✓；插件 `npm run smoke` **852 / 0** + `npm run build` ✓；
> `node scripts/i18n-check.mjs` 源码键 **1594**、目录 **1836**、缺英文 **0**。

### 修复

- **关于页整段回落中文**（`adj1335`）：`aboutCopy.body` 是两段 `.join('\n')` 拼成的**整串**，目录里只登记了第一段 ⇒ 整段查不到、回落中文。现在目录里的键与原串**逐字一致（含换行）**，并加冒烟断言守住"目录里必须有带 `\n` 的那条键"。
- **显示模式短词漏翻**（`adj1336`）：工具条的「整页 / 满宽 / 谱面」是**动态键**（`MODE_LABEL[mode]`），提取脚本抓不到；应用与插件目录都显式补了三条，插件冒烟加了断言。
- **提示条（右上角 Toast）**（`adj1336`）：启动早期（英文目录尚未装载）弹出的提示会把中文原句存进 store。`ui/Toast.tsx` 改成**渲染时再查一次目录**（`t(notice.text)`；已是英文/带变量的句子原样返回），这样提示也会跟着语言变。
- **首次启动的语言缺省按系统语言**（`adj1335`，用户要求）：没存过 `ijipu.locale` 时，中文系统 ⇒ 中文，其它系统 ⇒ 英文；用户显式选过的值优先。`initLocale` 不再"无值即中文"。

### 说明

- 插件侧同批：设置页诊断（最近运行记录 / 完整诊断报告）也已英文化（0.53.1）。

## [0.86.0] — 2026-12-12（**多语言（i18n）基础 + 英文界面**：键=中文原文的 gettext 式目录、全局设置加「语言」、插件与嵌入版共用 `ijipu.locale`；`adj1333`。**本版为 MINOR**）

> **版本判定**：新增用户可见功能（界面语言切换）⇒ **MINOR**，已升 **0.86.0**；嵌入版同步重出。
> 验证：`npm run smoke` **ALL SMOKE TESTS PASSED**、`npm run build` ✓、`verify:app-ui` **179 / 0**；
> 插件 `npm run smoke` **848 / 0** + `npm run build` ✓；`node scripts/i18n-check.mjs` 键 **1361**、目录 **1371**、缺英文 **0**。

### 新增

- **多语言（i18n）**（用户 2026-12-12 要求，`adj1333`）：先中文 + 英文，结构可扩到更多语言。
  - **键 = 中文原文**（gettext 风格）：代码写 `t('导出 PDF')`，英文目录用同一句中文当键，缺条目回落中文 —— 迁移可以按文件推进，界面上不会冒出 `ui.export.pdf` 这种键名。
  - **全局设置 → 语言**：`PageConfigDialog` 的「全局」页签顶部新增语言下拉（简体中文 / English），改完**立即生效**，存在 `ijipu.locale`。
  - **一处切换、两边跟随**：桌面 / 网站落本机；Obsidian 插件里这一项**与嵌入版 iJipu 是同一个 `ijipu.locale`**（落在插件 `data.json` 的 `embedKv`）—— 插件设置里改，已打开的嵌入版立即切；嵌入版里改，插件界面立即切。
  - 工具链：`scripts/i18n-extract.mjs`（抽键/分批）、`scripts/i18n-build-en.mjs`（合并分片译文）、`scripts/i18n-check.mjs`（缺条目/重复/多余三重校验，`--check` 模式供冒烟用）；方案与迁移手册见 `docs/I18N.md`。
- **界面文案覆盖**：顶栏/菜单/工具栏/状态栏、全部对话框、设置面板、提示与导出文案，共 **1361** 个键有英文条目。
- **第二轮补齐（`adj1334`，用户贴回 7 条遗漏后）**：
  - **告警信息**：解析告警的整句（37 条静态 + 11 条带变量的规则）在显示层翻译（`src/i18n/problems.ts`，中文界面下原样不动）。
  - **输入条按钮与补全**：`padLayout` 59 条、`completions` 55 条进目录，数据表保持中文、显示处 `t()` 惰性翻译。
  - **主题名与说明**：7 个主题的中英文名（如「黛蓝」Indigo Blue）进目录。
  - **标记段默认名**：`段 {n}` 随语言变（`Segment {n}`）。
  - **通用音源名称**：GM 128 个音色名与 14 个组名（`Piano`/`Strings`…）在音色库、试听下拉、采样乐器按钮处翻译；**`@乐器@` 实际插入的仍是中文原名**，谱面语法不受影响。
  - **关于页整串**：`title`/`body[0]`/作者/联系方式是 brand 变量拼出来的整串，单独补了键。
  - **校验升级**：`scripts/i18n-check.mjs` 现在也检查 `localized()` 数据源（导出任务名、位置名）与引擎 `GM_VOICES` 的音色名。
  - **第三轮补齐（`adj1333` 续，用户再报「保存时右上角提示还是中文」后）**：
    - **函数型文案**：`copyRaw` 里 131 条 `(name) => \`已保存到 ${name}\`` 这类**函数**，`localized()` 原样返回函数、函数返回值查表查不到 ⇒ 全部改成 `t('已保存到 {v0}', { v0: name })`，英文目录（`src/i18n/en/toasts.ts`）按模板串逐条登记。
    - **引擎拼装文案**：`hqBankFailureText` / `hqBankManualOnlyText` 增加可选 `tr` 参数（默认原样返回），应用传 `t`、插件传自己的 `t`；文案拆成核心句与尾句分别翻。
    - **音源库名与字体名**：音源库名在显示处与引擎拼句里翻译；编辑器/谱面字体候选（`Consolas（默认）`、`等宽（系统默认）`…）由数据表给出，下拉处 `tt(label)`。
    - **静态漏翻**：重排对话框的分段行、快捷键名词「空格 = 播放/暂停」（`KBD.spacePlay` 改成 getter，英文显示 Space）。
    - 当前 `node scripts/i18n-check.mjs`：源码 `t()` 键 **1630**、缺英文 **0**；插件 `npm run smoke` **848 / 0**。

### 说明

- 音符名、谱面语法、`.jps` 内容**不翻译**；谱面文件名「未命名谱面」不跟语言走（否则同一份谱会存成两个文件）。
- 插件「设置 → 诊断」的调试日志**有意保留中文**：给开发者排障对照用。

### 修复

- 7 处界面说明性文案里的字面 `**` 去掉（纯文本渲染会原样显示星号；`adj965` 的扫描器此前只覆盖单引号字符串，本次一并纳入）。

---

## [0.85.0] — 2026-12-11（**试听色块/跳跳球与出片统一**：音频时钟当唯一时基、色块分界按墨迹、球的立体形状进引擎；`adj1326`。**本版为 MINOR**）

> **版本判定**：试听视觉与时机行为变化，且引擎新增公共 API（`ballAnchorsOf`、`playheadLook`、时钟负起点）⇒ **MINOR**，已升 **0.85.0**；引擎 `0.49.0`。
> 验证：`npm run smoke` **ALL SMOKE TESTS PASSED**（新增 7 条）、`npm run build` ✓、`verify:app-ui` **179 / 0**；插件 `npm run build` ✓ + `smoke` **840 / 0**；出片 `typecheck` ✓ + `check:engine` 89 文件一致。

### 修复

- **色块分界按墨迹**（用户 2026-12-11）：`36[5/]` 的 `3` 原来亮到主音 `6` 的格子起点（`m.x`），会盖住前倚音；现在右界取下一音的**最左墨迹** `m.inkLeftX ?? m.x`，`3` 只亮到前倚音 `5` 的左侧。
  首块左界也夹 `inkLeftX`：时值优先布局原来从格子左缘起亮，会提前亮/盖住前一个音。
- **试听时机对齐出片**：色块/球原来用 `performance.now()` 当时钟，而音频排在 `AudioContext.currentTime + 200ms`——开头色块先走、声后到，长曲还会缓漂；现在 `PlaybackDialog` 的时钟源换成音频后端的 `audioNowMs()`（不可用时退回 `performance.now()`），并支持**负起点** `start(-leadMs)`，视觉与音频同一原点。
- **去掉 CSS 缓动**：`.playhead-marker` 的 `transition: left` 已删——位置本来就逐帧给，再加缓动等于给时钟又插一层低通，跳变会拖尾。
- **跳跳球的立体形状进引擎**：色块圆角 3px / 填充 30% / 描边 55%、球的径向渐变（35% 30% 白色高光）与外发光、落地压扁、落点表 `ballAnchorsOf`，统一由引擎给；应用、Obsidian 插件、出片三处消费同一份。

### 新增

- 插件页内试听补上**跳跳球**（原来只有色块在动），轨迹/落点/形状全部来自引擎；插件版光晕用**边缘透明的径向渐变**，不再用实心圆贴纸，也去掉了额外那颗硬边白色高光点（用户 2026-12-11 实报「外圈渐变效果不好」）。

### 清理

- 引擎时钟 `start()` 支持负起点；`PlaybackDialog` 的首播延迟与负起点对齐，停止/暂停不再把负值写进 `clockMs`。

## [0.84.1] — 2026-11-26（**格式化修正**：渐强抬升量 `+` 与记号一起搬、连音线 `)` 后补空格；重排也走同一套归一）

> **版本判定**：只改格式化/重排输出，语法与界面都不变 ⇒ **PATCH**，已升 **0.84.1**（本次不占 `adj` 编号）。
> 验证：`npm run smoke` **ALL SMOKE TESTS PASSED**（格式化 5 条 + 重排 3 条新增断言全绿，CLI 188 项）、`npm run build` ✓。

### 修复

- 格式化 `6--- <+++ !` → `6<+++ ---!`（用户 2026-11-26 指正）。原 `normalizeHairpinsAndSlurEnds()` 只搬 `<`/`>` 一个字符，
  紧跟的 `+` 抬升量留在原地 ⇒ `6<---+++`：`---` 跑到起点前、`+++` 成了游离记号，**渐强的位置和高度都变了**。
  现在记号连同整段 `+` 一起搬到该音符的增时线/附点之前；`+` 后紧接 `-` 时补一个空格（与主循环“变号断行”一致）。
- `7[6/]--- <+++ | 7-- ) !` → `7[6/]<+++ --- | 7) --!`：`)` 把末音的增时线/附点移到括号外时按“独立块”补空格；
  倚音 `[...]` 整体算音符块，记号落在 `]` 之后，不会被插进方括号里。
- **重排（reflow）也走同一套格式化**：`reflowJps()` 是从 token 重拼源码（`serializeTokens()` 取 `t.raw` 单空格拼接），
  音符 raw 已含 `---`、渐强 raw 是 `<+++`，不归一会**又拼回** `6--- <+++` / `7-- )`——重排结果直接写回文档、不过 `formatLine`，
  于是“失焦格式化对了、一点重排又变回去”（用户实测发现）。现在 `serializeTokens()` 末尾调同一个 `normalizeHairpinsAndSlurEnds()`，
  重排与格式化输出一致；smoke 另有“重排输出再经 `formatLine` 不变”的闸门。
- 引擎包 `0.48.1`（`packages/ijipu-engine`）、CLI `0.84.1`（`packages/ijipu-cli`）随应用版本同步；
  插件 `obsidian-ijipu` 0.51.3 同步了 `vendor/engine` 并重生成嵌入版（嵌入版 = 0.84.1）。

## [0.84.0] — 2026-11-24（**行首隐式小节线 + 任意小节线后断行/合并 + 乐谱重排按钮**：`adj1323`/`adj1324`。行首默认是隐式隐藏小节线，行首写出的 barline 全部并到上一行末；首行普通线丢弃、语义线保留；行首 `[` 不再需要 `|/`；`| &dc |` 按 `|&dc` 理解并只留一根线；`| |` 只留一根；`||` 合并时按“结束”看（`||`+`|:` → `:|:`，`:||:` = `:|:`，单独 `||` 仍是终止线）；小节号改用 `groupStartBar + measureIndex`，行首 barline 不再让播放小节号 +1；跨行/多声部调号按排版单元统一算。新增「重排」对话框：**同一段落的短 Q 行先整体合并成连续谱，再按“每行最多 N 小节 / 固定占宽 X% / 目标行数”重新断行**；多声部按同一小节切块，歌词一起拆，段内不断，行末补 `|`，一步撤销；右侧开放的跳房子按“2 小节或到行右缘”画。**本版为 MINOR**）

> **版本判定**：语法行为变化 + 新增重排功能 ⇒ **MINOR**，已升 **0.84.0**。
> 验证：`npm run smoke` **ALL SMOKE TESTS PASSED**（新增 `[211] adj1323` 14 条、`[212] adj1324` 46 条）、
> `npm run build` ✓、`verify:app-ui` **179 / 0**（新增 3 条：重排按钮/对话框/应用/Ctrl+Z）。

### 新增

- `adj1324`：引擎 `reflowJps()` + 顶栏「重排」/「文件 → 重排脚本…」+ `ReflowDialog`；
  **先整体合并同声部集合的连续 Q 行，再拆分**（用户 2026-11-23 指正）；最多 N 小节、
  固定部分占宽超过 X%、目标行数（DP）；多声部按同一小节切块；**多声部缩成单声部也允许合并**
  （消失的声部不再输出空 Q 行）；**一曲行一词行合并后仍是一条 C 行**（按槽位接起来，
  如 `@ 慢 品 柴`），**一曲行多词行合并后仍是多条 C 行**（缺的段补 `@`）；
  **没有歌词的空 C 行重排后删除**，不再输出空 `C:`；
  **合并时缺少的词行按槽位补 `@`**（前一条没有 C 行也补整行），保证歌词对位；
  `{bz}`/`{dsb}`/`{tp}` 段内不断；`[fenye]` 是硬边界；
  每行末尾缺小节线补 `|`。
- `adj1324`：右侧开放的跳房子（无 `]`）按“2 小节或到行右缘”画，不再是固定 60px；
  重排后按新行宽/断行自动调整；**跳房子可以画在行中间，不强制从行首开始**。
- `adj1324`：`]/` 按**跳房子起点行**定位——房子从某行最后一小节开始、真实末尾在后行时，
  只画这一小节并把 `]/` 放在该行末；范围在本行结束则改闭口 `]`。
- `adj1324`：`|]/` 随实际行宽调整，**不强制换行**；重排先按小节排，再把 `]/` 移到
  本行最后一个仍在本房子范围内的小节线上（到真实末尾 `:|`/跳跃线就改闭口 `:|]`/`|]`）。
- `adj1324`：**允许 1 小节尾行**（跳房子从一行最后一小节开始，只画一小节是允许的）；
  不再为了消掉尾行去拆前一行 4 小节；1 小节范围的房子用闭口 `]` / `:|]`。
- `adj1324`：开放跳房子（无 `]`）重排后若范围落在同一行内，自动补 `]` 改成闭口
  （`|`→`|]`、`:|`→`:|]`）；范围跨行则保持开放，交给跨行渲染。
- `adj1324`：重排应用是**一步撤销**（`docStore.setCode(source, true)`，不与连续输入合并）。
- `adj1324`：顶栏「重排」按钮使用设计图标 `public/icons/重排.png`（`ToolIcon` + `ICON_FILES` + `sw.js` 同步）。
- `adj1324`：重排对话框补提示“三项同时勾选取最严格上限；只按占宽排请取消「每行最多小节数」”；
  实测 80% 与 100% 在未勾“最多小节”时结果不同。
- `adj1324`：**空间优先（`noteSpaceLayout:'space'`）的谱改用 `measureSpaceWidth` 估宽**，
  与 `breakRowsSpace` 同一口径；修《今生啊多相见》这类谱重排后行数反而多于原谱
  （max4 从 17 行回到 13 行，与原谱一致）。
- `adj1324`：重排应用后**保留当前生效的页面配置**，不再因为 `setCode` 重新 resolve
  `# jps-config` 而把用户临时关掉的水印重新打开。
- `adj1324`：引擎固化了流线谱生成模式：`LinearStripOptions` 增加 `mode:'play-order'` 与
  `barlineAnchor:'measure-start'|'gap'`；CP 的 `shiftStripBarlines` 收回引擎。
- `adj1324`：`PlacedToken` 增加 `inkRightX`（附点/增时线/后倚音/`&hx` 滑音/右括号），
  流线谱 `gap` 锚点按前后音**墨迹**取中点，小节线不会从倚音、滑音中间切开。
- `adj1324`：`|"p:5/4"` / `|"d:1=D"` 这类**作用于下一小节**的拍号/转调，
  重排断行后放到**下一行行首**（裸起 `Q: "p:5/4"`，不写 `|/`），不再留在上一行行尾；
  解析期行首归一化遇到这类备注也保留在行首，显示在行首（裸起开头）。
- `adj1324`：行首裸起备注（`"p:5/4"` / `"d:1=D"`）在布局里**预留横向占宽**，
  第一音从记号右侧起排，不再被 `5/4` 压住。
- `adj1324`：`|["p:4/4"` / `|["d:1=D"` 里的引号不再当成跳房子番号，归到小节线备注；
  序列化顺序为 `|"p:4/4"[`（备注在小节线右侧、`[` 之前），并给作者警告提示。
- `adj1324`：跳房子渲染的番号只取 `voltaStart.comment`，不再回退到 `bar.comment`；
  `p:`/`d:` 不会画进跳房子括号里。
- `adj1324`：拍号/转调与跳房子同时存在时，**一律放在 `[` 之前**：
  `|"p:4/4"["1."`；`|["1." "p:4/4"` 会归一成这个顺序（小节线附加内容之间允许空格）。
- `adj1324`：末行小节线按上一行对齐时若落进增时线/附点/后倚音墨迹（含贴得太近），**墨迹优先**：
  把小节线挪到前后音的空档（留 4px 视觉间隙；末线贴右墨迹之后）；小节序号跟线走。
  处理最后一页（含单声部整页），只在真正压到带尾墨迹时动线。
- `adj1324`：当前后音太挤、放不下完整 4px 时，线优先让开前一音的增时线，
  下一音只保证线宽不相交（《不如见一面》末行第一根线间隙由 4.9px 提到 8.4px）。
- `adj1324`：上一行传给下一行的小节线位**去掉行首隐藏线**，末行按**计入的小节**逐根对齐；
  若对齐位压到音符/倚音/增时线墨迹，再退到前后音墨迹中间（《不如见一面》末行
  第一根线 195.6、第二根 300.1，已接近上一行 191.5 / 311.2，且不压墨迹）。
- `adj1324`：`d:` 的转调记号不再画在小节线右上方，改为画在线后**第一个可发声元素上方**
  （跳过休止符；跨行则标在下一行那个音上方）；调号语义仍从线后延续。
- `adj1324`：反复跳回的 `wrap` 连音线若与一条**同行普通连音线结束在同一音符**
  （如 `(6/[5/] |: 6/)`），不再额外从行首补一条长横线；只保留那条同行连音线。
- `adj1324`：`d:` 只占“上方文字”位置，**不再给行首预留横向空位**——行首 `0 0 0`
  不会被转调记号推出一段缩进；`p:` 仍按拍号文字占宽。
- `adj1324`：临时拍号 `p:` 的间距改为**按后接内容**决定：普通音符只留拍号本身宽度；
  后接 `&zkh` 时再额外让出左括号宽 + 4px，并做最后一次“括号推过拍号”兜底。
  行首裸起拍号另留最小 `2×note_size`，避免第一音贴字。
- `adj1324`：反复跳回的 `wrap` 连音线，若结束音已有**同行普通连音线**
  （如 `(6/[5/] |: 6/)`），只隐藏它的**后半段、保留前半段**（第 25 行 `(6/[5/] :|` 仍有左半段）；
  多个前半段跳回同一后半段时，后半段只画一次。

### 变更

- `adj1323`：行首隐式隐藏小节线；行首 `|`/`|/`/`|*`/`:|`/`|:`/`:|:`/`||`/`||/`/`||:` 都按合并表归到上一行末；首行普通线丢弃、语义线保留。
- `adj1323`：同一个断点只留一根小节线；`| &dc |` → `|&dc`；`| {jz N} |` 无效（提示写 `0{jz N}`）。
- `adj1323`：`||` 在合并时按“结束”参与（`||`+`|:` → `:|:`）；`:||:` 等价 `:|:`。
- `adj1323`：播放小节号、`flattenScoreNotes`、标记段/CLI 改用 `ScoreLayout.groupStartBar + PlacedToken.measureIndex`，不再从 `barIndex` 推。
- `adj1323`：布局按排版单元预计算调号；跨行转调、多声部共享转调与播放同口径。
- `adj1323`：`|/` 与行首 voltaOnly 不再占位；流线谱拼接优先用 `prev.endType`。
- `adj1323`：裸 `&hs`/`&dc`/`&ty`/`&fine`/`&ds` 行首给 warning，不再自动挂；多声部断点不一致给 warning。

## [0.83.0] — 2026-11-22（**音视频工具上网站 + 试听小条开关 + 空格播放 + 首页挂爱扒谱与访问统计**：`adj1314`~`adj1322`。网站新增 `/tools/` 音视频工具（合并 / 拆分 / 片段截取导出）；导出页签可按标记段导出音频；`.jps` 文件图标与应用图标分工；顶栏「试听」改成小播放条开关，底栏模式也支持；焦点不在编辑区/右栏/底栏/输入框时空格播放暂停；首页挂爱扒谱入口，`/tools/` 与 `/bp/` 纳入访问统计。**MINOR**）

> **版本判定（OP-02）**：**MINOR**（`0.82.0 → 0.83.0`）—— 新增网站端工具页、导出标记段、试听小条交互与访问统计；不改谱面语法。**引擎** `0.48.0`（本轮未改）；CLI 随应用 `0.83.0`；插件 `0.49.0`（无引擎改动，本轮不重生成嵌入版、不单独发插件）。
> 验证：`tsc -b` ✓、`lint` 0 error（77 warning，与改前同数）、`build` ✓、`smoke` **ALL SMOKE TESTS PASSED**（CLI 185 项）、`verify:app-ui` **176 / 0**。

### 新增

- `adj1316`：网站端新增独立页 `/tools/`「音视频工具」：音视频合并 / 有声视频拆分 / 音频片段截取导出；
  片段截取有波形、播放头、标记段、复听与缩放；入口在首页顶栏与「开始使用」卡各一格。
- `adj1314`：导出页签新增「标记段」下拉——音频导出可选整曲 / 当前标记段，选段只出这一段。
- `adj1320`：顶栏「试听」改成**试听小播放条的开关键**；小条「设置」才打开试听页签；
  双击 / Ctrl+单击音符改为打开小条并播放；页签隐藏时小条仍显示。
- `adj1321`：底栏模式也支持小播放条（关而不卸 + 隐藏会话宿主）；
  焦点不在编辑区 / 右栏 / 底栏 / 输入框时，**空格 = 播放 / 暂停**。
- `adj1322`：爱记谱首页顶栏与「开始使用」加入爱扒谱入口；
  `/tools/`（音视频工具）与 `/bp/`（爱扒谱，跨站上报）纳入访问统计，统计页单列。

### 变更

- `adj1315`：图标分工——`.jps` 文件类型图标统一用通用 Logo；应用图标各用各自 Logo
  （爱记谱网页标签页 / PWA / 应用内 logo 从通用图换成 `Jianpu`；爱出片补 favicon + manifest）。
- `adj1317`~`adj1319`：片段截取的起止点可各自落到播放头、选区两边可单拖；
  播放 / 试听 / 定位 / 标记从爱出片搬（不重复造轮子）；放大后加滚动条、空格播放、复听留金色定位虚线。

### 修复

- 试听小条在底栏壳下不再退回「打开试听页签」的旧行为；关掉小条会停播，避免"声音还在、界面没有控制入口"。
- 空格只在已有播放会话且焦点不在编辑区 / 右栏 / 底栏 / 原生控件时接管，避免抢打字和按钮激活。



## [0.82.0] — 2026-11-17（**作者拉齐的 emoji 估宽 + 主题/图标四处真机修复**：`adj1306`~`adj1312`。作者两端对齐按 emoji 的真实宽度估宽，emoji 不再压到值上、也不再拉出负字距；顶栏「主题」按钮在窄屏不再被裁，菜单「设置」组常驻「深浅模式」；切浅色后图标不再发灰；安卓 Chrome「自动深色」不再把浅色页面反相（meta 与根元素都带 `only`）；首页页脚「调优 N」跟版本自动同步。**MINOR**）

> **版本判定（OP-02）**：**MINOR**（`0.81.0 → 0.82.0`）—— 作者对齐的**估宽算法**改了（排版口径变化），外加一批真机主题/图标修复；不改谱面语法。**引擎** `0.48.0`（`adj1308` 已按原号发 npm，本轮不升）；CLI 随应用 `0.82.0`；插件 `0.49.0` 已含同步后的引擎。
> 验证：`tsc -b` ✓、`lint` 0 error（77 warning，与改前同数）、`build` ✓、`smoke` **ALL SMOKE TESTS PASSED**（✗ 0，另 CLI 185 项）、`verify:app-ui` **161 / 0**。

### 修复

- `adj1306`：安卓「自动深色」把 `.tool-icon` 的浅色前景当浅底压暗 ⇒ 深色主题下文字亮、图标几乎看不见；三处入口页补 `<meta name="color-scheme">`，根元素声明 `color-scheme` 跟随模式。
- `adj1307`：顶栏「主题」按钮在窄屏折进「更多」后仍找不到入口 ⇒ 菜单「设置」组常驻「深浅模式」二级菜单（随系统 / 浅色 / 深色，当前项打 ✓），与顶栏、`Ctrl+T` 同源；首页页脚「调优 N」改由 `LATEST_ADJ` 跟版本走，发布前自动同步、`smoke` 加闸门。
- `adj1308`：作者两端对齐把 emoji 当成 0.55 字宽 ⇒ `textLength` 被拉成负字距、emoji 压到值上；改按 emoji 簇 1.5em 估宽，并补 4 条 smoke 断言。
- `adj1309`：顶栏量宽被「内层同名按钮」的 16px 覆盖 ⇒ 主题按钮被判放得下、实际被 `overflow-x: clip` 裁掉且没进「更多」；量宽只认最外层 `data-tool-key` 节点。
- `adj1310`：切浅色后 mask 图标保留旧主题颜色（Chrome 的 `currentColor` 重绘 bug）⇒ 改用主题令牌 `--jp-icon-ink`。
- `adj1311` / `adj1312`：系统深色 + 应用浅色时整页被安卓 Chrome 自动深色反相 ⇒ 三处 meta 改 `only light`，根元素与 `.app` 的 `color-scheme` 也带 `only`（只改 meta 仍会被降级成双方案声明）。

## [0.81.0] — 2026-11-16（**右栏成为所有端的默认 + 关栏不停播 + 作者两端对齐 + 工作区打开目录**：`adj1301`~`adj1305`。所有端默认「右侧浮动栏」（窄屏默认宽档、其它窄档）；直接打开不展开，带谱进来（`?jps=`/`?src=`、拖放、双击）才展开到试听；浮动栏收起后试听继续播，顶栏试听按钮下方给三个按钮的小工具条（停止不隐藏）；谱面设置新增「描述头」组与「作者两端对齐」（默认开）；工作区面包屑右侧可在文件管理器打开当前目录（桌面专属）。**MINOR**）

> **版本判定（OP-02）**：**MINOR**（`0.80.0 → 0.81.0`）—— 默认壳/开合口径调整 + 试听小工具条 + 新设置项 + 桌面新按钮，
> 不改谱面语法。**引擎** `0.47.0 → 0.48.0`（作者两端对齐的拆分/列宽纯函数 + 渲染）；CLI 随应用 `0.81.0`；
> 插件 `0.47.0 → 0.48.0` 跟随（内嵌应用 0.81.0、引擎 0.48.0）。
> 验证：`smoke` **ALL PASSED**（主套件 4403 条 / ✗0，另 CLI 185 项）、`verify:app-ui` **157 / 0**、
> `build` 通过、`lint` 0 error（77 warning，与改前同数）。

### 新增

- `adj1301`：顶栏「试听」按钮下方新增**三按钮小工具条**（播放·暂停 / 停止 / 设置），
  右栏浮动收起时出现；「设置」= 重新展开右栏并落在试听面板。
- `adj1304`：谱面设置新增「**描述头**」组 + 「**作者两端对齐**」（默认开）——多个 `Z:` 行时，
  把每行最后一个空格前的标签按最长标签拉齐，`Z:` 整体仍右对齐到右边距。
- `adj1305`：工作区面包屑右侧新增「**在文件管理器打开当前目录**」图标按钮（**桌面壳专属**；
  网页版 / 嵌入版没有绝对路径，不渲染入口）。

### 变更

- `adj1301`：**所有端默认「右侧浮动栏」**（原"手机/嵌入版默认底栏"下线）；宽度档默认按端算：
  窄屏 **宽档**（2/3 屏宽）、其它 **窄档**（320）。
- `adj1302`：**直接打开应用一律不展开操作栏**（所有端）；只有**带谱进来**才展开并落在试听
  （链接 `?jps=` / `?src=`、拖放 `.jps`、双击 `.jps` 关联）。
- `adj1303`：试听小工具条在「**试听页签 或 正在播放**」时都不隐藏；点「停止」不再隐藏
  （只有"不在试听页签且没在播"才隐藏）。

### 修复

- 右栏关闭改为「关而不卸」（`hidden`），试听音源/时钟不再随面板卸载而中断。
- 关闭无音源时的播放卡「准备中」：headless 下 `AudioContext.resume()` 打桩（仅测试），真机行为不变。

### 清理

- `adj1304` 新增 `PageConfig.author_justify`（默认 true）⇒ CLI 手册与 `cli-assert` 的
  「可设置项 / 可用键」由 54 同步为 55。

## [0.80.0] — 2026-11-16（**底栏/右栏改造 + 乐谱包桌面导出 + 乐谱库迁出应用**：`adj1288`~`adj1300`。除底栏外新增「右侧栏 / 右侧浮动栏」两种壳（宽度两档、页签可放底边或右侧竖排、顶栏常驻开关、全局设置里选操作方式）；告警从页签独立成贯穿窗口底部的抽屉；8 个面板做窄栏适配与收尾（图标化、浮动栏留白圆角、工作区操作区钉底、试听按钮排最后、导入四按钮图标、过滤行按钮图标、设置标签列 108px 全一行）；乐谱包在桌面端导出后可「打开文件 / 打开文件夹」；乐谱库迁出应用、首页与应用示例改读 `public/scores`（旧地址 301 到 ijipu-sl）。**MINOR**）

> **版本判定（OP-02）**：**MINOR**（`0.79.0 → 0.80.0`）—— 新增右侧操作栏（新 UI 模块）与告警抽屉，外加一批窄栏/图标调整；
> 不改谱面语法、不改引擎排版口径。**引擎** `0.46.0 → 0.47.0`（连续动态谱 `linear/*` 模块并入 + 隐藏歌词时条带高度修正）；
> CLI 随应用 `0.80.0`；插件 `0.46.0 → 0.47.0` 跟随（内嵌应用 0.80.0、引擎 0.47.0）。
> 验证：`smoke` **ALL PASSED**（主套件 4386 条 / ✗0，另 CLI 185 项）、`verify:app-ui` **146 / 0**、
> `build` 通过、`lint` 0 error（77 warning，与改前同数）。
>
> ⚠ **含未单独发版的 0.79.0**：视频能力迁到爱出片（应用内不再提供动态谱视频/卡片模板/对拍与连续谱台面）那批内容
> 当时没打 tag、没建 Release，按「漏发不补」随本版发布（见 `docs/VERSIONING.md` 第 9 条）。

### 新增

- `adj1290`：告警从底栏页签**独立成抽屉**——点状态栏那一行从底部整幅展开（默认收起、有错也不自动弹），
  `Ctrl+\`` 与 ESC 开关；页签组回到 8 个；净减约 100 行（删 `ProblemPanel` / `problemsHeight`）。
- `adj1293`~`adj1296`：**右侧操作栏**（底栏之外的另一种壳）——与底栏**同一批面板**，只换壳：
  宽度两档（PC 320/480，手机 1/2、2/3 屏宽；插入挤窄 / 浮动盖住、点栏外关闭）、页签组可放底边或右侧竖排、
  顶栏「支持」右侧**常驻**图标开关（进折叠预算、不躲进「更多」）、全局设置「版面」新增操作方式三选一
  （手机上不渲染「右侧栏」）。
- `adj1288`：乐谱包桌面导出后可「打开文件 / 打开文件夹」，导出按钮补 `.zip` 角标（网页端行为不变）。
- 乐谱库迁出应用：首页与应用「打开示例」改读线上 `scores/index.json`（`public/scores` 仍留给欢迎页 `?raw`），
  旧地址 301 到独立站点 ijipu-sl。
- 构建：`version:auto`（打包/发版前按提交内容自动判 MINOR/PATCH 并同步版本号，用户 2026-11-13 口径）。

### 变更

- `adj1297`：右栏面板**窄栏适配**（工作区/试听/全局与谱面三处左右排列改上下；`select` 允许收缩、导出按钮独占一行）；
  桌面网页版**首次打开两块壳都收起**（空间先留给预览/编辑），手机线上谱仍默认展开试听。
- `adj1298`：收尾——顶部三按钮改图标、按钮右对齐、浮动栏四周留 10px + 圆角 10px、竖排页签条宽 = 28px、
  工作区操作区钉底且列表自适应、试听播放/停止排到内容最后、子页签满宽、195px 档标签列收窄、
  「导出乐谱包」说明单独一行、导入页签四按钮改图标并排一行、谱面底部两按钮加图标、工作区「操作▾」加三横图标。
- `adj1299`：手机 260 档设置改**单列**（原来控件 146px 反而比 195 档的 165px 更窄）；过滤行 `✕` 换「取消」图标。
- `adj1300`：两个最长设置标签改短（「两端对齐最少小节」「替谱下至词行间距」），右栏设置标签列 **96 → 108px**
  ——320 档 17 个字段的标签**全部一行**。

### 修复

- `adj1288b`：dev 旧壳没有 `save_zip_file` 命令时回退浏览器下载，并提示导出完成。
- `adj1289`：网页版默认展开试听改为**线上谱（`?src=`）优先**，避免本地谱被自动撑开。
- 引擎：隐藏歌词时条带高度不再保留歌词行（`linear/strip.ts`）。

### 清理

- 应用内视频能力（动态谱视频、卡片模板、对拍台、连续谱台面）迁到爱出片（iJipu CP），旧 `.jps.sync.json` 不删。

## [0.79.0] — 2026-11-12（**视频能力迁到爱出片**：应用内对拍、卡片模板、动态谱视频、连续动态谱与相关测试清理；保留记谱、预览、练习段、图片/PDF 等轻功能。**MINOR**）

> **未单独发版（内容包含在 0.80.0 里）**：本版当时没打 tag、没建 Release（2026-11-16「更新提交」按「漏发不补」处理）。

> **版本判定（OP-02）**：**MINOR**（`0.78.0 → 0.79.0`）—— 删除应用内视频台面与入口，视频能力改由 `ijipu-cp` 提供；
> 属于功能边界调整。应用版本、`package.json`、`tauri.conf.json` 三处同步为 `0.79.0`；CLI 版本随应用 `0.79.0`。
> 验证：`smoke` **ALL PASSED**、`verify:app-ui` **85 / 0**、`build` 通过。
>
> ⚠ **不兼容提示**：应用内不再提供动态谱视频、卡片模板、对拍/连续谱台面；这些功能请用爱出片（iJipu CP）。
> 应用内保留练习段标记与试听，已有 `.jps.sync.json` 文件不删除，供爱出片继续读取。

## [0.78.0] — 2026-11-06（**发布身份交给工具 + 线上数据源 + 卡片/短链体验**：`adj1225`~`adj1248`。乐谱包只带主标题/副标题/作曲作词，slug/short 由工具生成；工具新增 4 位短码、草稿/发布/下架/示例谱四区；PWA 与应用「打开示例」直接取线上数据；网站卡片加 `s/xxxx` 短链、复制 tip、片段/视频图标与紧凑日期；示例谱迁入库且只在首页示例区展示。**MINOR**）

> **版本判定（OP-02）**：**MINOR**（`0.77.1 → 0.78.0`）—— 新增线上数据源、发布身份迁移、短链复制与示例谱管理等功能，
> 属于向后兼容的功能扩展。**引擎** `0.45.2 → 0.46.0`（`ScoreMetaDoc.subtitle`、`draft` 状态、short 允许数字）；
> CLI 随应用 `0.78.0`；插件 `0.45.3 → 0.46.0` 跟随；私有乐谱库工具独立为 `0.7.5`。
> 验证：`smoke` **ALL PASSED**、`verify:app-ui` **163 / 0**、`build` 通过、`lint` 0 error。
>
> ⚠ **不兼容提示**：应用导出的乐谱包不再带 slug/short，由工具导入时生成；示例谱迁入库后旧 `/s/star`、`/s/mlh` 等短链失效，需换新 4 位码。

### 新增

- `adj1243`：乐谱包只保留主标题（首个 B）、副标题（其余 B 去空格用「，」连接）、作曲作词（全部 Z）三个只读字段；移除 slug/short 输入。
- `adj1244`：乐谱包默认文件名改为「主标题，副标题-短时间戳.zip」。
- `adj1246`：动态谱片尾短链输入改为完整短链（默认空，可从工具复制粘贴）；渲染端接受完整 URL / `/s/xxxx` / 4 位码。
- `adj1248`：官网 `scores/index.json` 增加 `samples` / `library`（含源码）；PWA 首页示例和应用「打开示例」直接取线上，断网用缓存、无缓存提示联网。
- 工具 v0.7.x：4 位短码、草稿/发布/下架/示例谱四区、卡片短链复制、全局设置、在应用打开；工具独立发版，不随应用版本号。

### 变更

- `adj1229`~`adj1241`：曲库卡片默认按更新时间倒序、卡片标题改调号、详情纸张阴影、卡片 A4 预览上下留白/阴影贴合、小节序号空心。
- `adj1247`：首页示例列表完全由 `tag=示例谱` 动态生成，HTML 不再写死按钮；网站乐谱库不显示示例谱，示例只留首页示例区。
- 示例谱迁入本地乐谱库并分配 4 位 short；站点只收发布区镜像，`public/scores` 仅保留给欢迎页 `?raw` 引用。

### 修复

- `adj1245`：片尾短链默认空，不再按文件名/上次导出自动填；允许工具生成的数字短码。
- `adj1241`：移动端卡片页脚「片段/视频」不再竖排，改图标 + 悬浮提示，日期压缩为 `MM-DD`。
- 网站卡片 `s/xxxx` 点击只复制短链并弹 tip，不再误进详情；复制源码/复制短链统一用底部 tip。

## [0.77.1] — 2026-11-03（**相机取景不出页 + 水印/印章默认值 + 相机预览放大**：`adj1188`~`adj1189`。片段从曲部行右侧开始时取景框不再探出纸张；水印默认「爱记谱・iJipu」22pt；卡片模板默认印章文字「爱记谱」；相机位预览框放大到高度 78%/68%、宽度 96%。**PATCH**）

> **版本判定（OP-02）**：**PATCH**（`0.77.0 → 0.77.1`）—— 相机夹紧修复 + 默认值调整 + 预览尺寸，
> 不改谱面语法、不新增功能入口。**引擎** `0.45.1 → 0.45.2`（`camera.ts` / `types.ts` 行为修正）；
> CLI 随应用 `0.77.1`；插件 `0.45.3` 跟随（内嵌应用 0.77.1、引擎 0.45.2）。
> 验证：`smoke` **ALL PASSED**、`verify:app-ui` **163 / 0**、`build` 通过、`lint` 0 error。

### 修复

- `adj1188`：相机取景框只夹中心不夹视口，片段起点在曲部行靠右时右侧露出纸外大块空白。
  现改为 `cx ∈ [hw, pageW − hw]`，取景框**完全落在页面内**；新增 `clampCameraCenterX` 纯函数。
- `adj1189`：水印默认值改为文本「爱记谱・iJipu」、字号 22（仍默认关闭）；
  卡片模板默认印章文字统一为「爱记谱」（纸面/水墨/新建/缺字段）。
- `adj1189`：相机位预览框放大（高度上限 66%/55% → 78%/68%，宽度 90% → 96%），
  下方控制条预留 160/220px，不够时自行滚动。

## [0.77.0] — 2026-11-02（**卡片模板体系：随谱记忆 + 自定义模板库 + 本机字体 + 印章图片/弧线 + 导出提示**：`adj1176`~`adj1187`。卡片模板可命名保存/另存/删除/导入导出，每首谱在 sidecar 记模板引用，换回自动恢复；背景图可取景/放大；水印与印章支持多字、本机字体、图片印章与大小/位置；印章外框改为贴合文字的超椭圆弧线；菜单新增「卡片模板」；桌面壳用 Rust GDI 枚举系统字体；导出 MP4 改原生另存为并提示路径 +「打开文件/文件夹」；保存模板不关窗、起点模板随模板保存、保存结果固定显示。**MINOR**）

> **版本判定（OP-02）**：**MINOR**（`0.76.0 → 0.77.0`）—— 新增卡片模板库、随谱记忆、本机字体、印章图片与导出提示等向后兼容功能，
> 不改谱面语法、不改引擎播放/排版口径。**引擎不变**（仍 `0.45.1`）；CLI 随应用 `0.77.0`；
> 插件本轮无引擎同步，不单独发插件版本。
> 验证：`smoke` **ALL PASSED**、`verify:app-ui` **163 / 0**、`build` 通过、`lint` 0 error、`cargo check --lib` 通过。

### 新增

- `adj1176`：卡片模板库——可命名保存 / 另存为 / 删除 / 导入导出；相机位下拉分「内置模板 / 我的模板」；
  每首谱在 `xxx.jps.sync.json` 记 `card.template`，换回自动恢复；背景图可取景位置/放大。
- `adj1177`~`adj1181`：印章支持多字（最多 6）、外框随文字变形；水印/印章可选**本机字体**；
  印章可用图片并调大小/位置；菜单新增「卡片模板」入口；桌面壳用 Rust GDI `EnumFontFamiliesExW`
  读取系统字体（不新增 crate）。
- `adj1183`~`adj1185`：桌面壳导出 MP4 改**原生另存为**，成功后提示完整路径并给「打开文件 / 打开文件夹」；
  取消有提示；提示层级高于相机位浮层，相机位里另有一条结果条。
- `adj1186`：菜单项统一为「卡片模板」；朱砂印章分区右侧新增效果预览（文字同源几何、图片直显）。

### 修复

- `adj1182`：保存模板后不再关闭对话框；「起点模板」写入 `baseId` 随模板保存，重开不再重置成深空蓝。
- `adj1184`：模板导出 zip 默认名改为 `ijipu-card-<模板名>.zip`（非法字符替换、空名「未命名」）。
- `adj1187`：保存/导入结果固定显示在对话框底栏（保存按钮旁），并区分“已写入本机存储 / 只在本会话”。

### 文档

- `docs/USER-GUIDE.md`：卡片模板入口、模板库、本机字体、印章图片/预览、导出提示与文件名。
- `docs/SETTINGS-AUDIT.md` / `docs/DATA-STORAGE.md`：卡片模板库、sidecar `card.template`、印章图。
- `docs/EXTERNAL-ACCOMPANIMENT-PLAN.md` §4-N：卡片模板、印章、字体、导出提示口径。
- `docs/ERRORS-LOG.md`：`E-2026-542`~`E-2026-552`。

## [0.76.0] — 2026-10-28（**相机位统一入口 + 命令行标记段/声音 + 对拍台体验**：相机位可统一选标记段与音色；CLI 新增 `--mark` / `--sync` / `--sound` / `--accomp` 与两条独立音量；标记段 sidecar 打开即恢复；对拍台隐藏标记段线、关闭排版辅助、色块跟随不越界；节拍器重做音色/锚点时钟/强弱拍；`.bat` 中文编码问题给出提示与三种可靠写法。**MINOR**）

> **版本判定（OP-02）**：**MINOR**（`0.75.2 → 0.76.0`）—— 新增相机位入口、CLI 参数与节拍器音色等向后兼容功能，
> 不改谱面语法、不改引擎播放/排版口径。**引擎不变**（仍 `0.45.1`）；CLI 随应用 `0.76.0`；
> 插件保持 `0.45.2`（本轮无引擎同步，不单独发插件版本）。
> 验证：`smoke` **✓4658 / ✗0**、CLI 断言 **✓187 / ✗0**、`verify:app-ui` **152 / 0**、
> `build` 通过、`lint` 0 error、`check:encoding` 463 文件。

### 新增

- `adj1164`：相机位新增「音色」下拉，默认「自动（随谱）」，也可全篇统一覆盖；预览/色块/成片音轨共用。
- `adj1165`：相机位统一入口——导出面板进去不带参数；试听「导出这段」带当前标记段与试听音色；
  相机位自己也有「标记段」下拉（整曲 / 段1 / 段2…），切段同步 sidecar。
- `adj1166`：CLI 新增 `--mark <名字>`（sidecar 精确匹配标记段）、`--sync <文件>`、
  `--sound synth|file|mix`、`--accomp <音频>`、`--accomp-gain` / `--synth-gain`（0–2，两条独立）；
  `--mark` 与 `--from/--to`、`--pass` 互斥；`file/mix` 缺 sidecar/伴奏明确报错。
- `adj1173`：对拍台节拍器新增「音色」下拉（木鱼 / 梆子 / 齿轮 / 电子，L1 记忆）；
  `adj1174`：强拍低音「嘣」、弱拍高音「恰」两套发音，四种音色各自有自己的强弱材料。

### 修复

- `adj1167`：只有 `marks`/`markId`/`range`、没有 `audio` 的 sidecar 也能解析，
  打开 `.jps` 时把标记段灌回试听列表；无伴奏也允许写 marks/range 的 sidecar。
- `adj1168`：对拍台打开（`modal=sync`）期间不再画试听标记段线。
- `adj1169`：对拍窗口 `<PreviewPane disableGuides />`，不渲染排版辅助线、Alt 手势也不介入。
- `adj1170`：节拍器改软音色（短衰减三角波），预排 1.5s；HMR dispose 停掉旧模块已排的节点。
- `adj1171`：对拍台色块跟随滚动只查本预览自己的 `.preview-pane`（主预览同时挂着时不再滚错容器）。
- `adj1172`：节拍器拍点改用开播锚点 `(startAt, startFromMs)` 映射到 AudioContext 时间，
  修「总慢一点、和合成音不重合」。
- `adj1175`：Windows `.bat` 中文文件名乱码——CLI 对含 `?` 的路径给出编码提示；
  文档给出 ANSI/GBK、`chcp 65001`、全 ASCII `for %%f in (*.jps)` 三种可靠写法。

### 文档

- `docs/CLI.md` / `docs/CLI-手册.md`：`--mark`、`--sound`、两条音量、`.bat` 中文编码与 `for` 模板。
- `docs/USER-GUIDE.md`：相机位统一入口、标记段下拉与音色说明。

## [0.75.2] — 2026-10-26（**联系邮箱更新 + 资源安装包独立发布**：邮箱改为 `snail.zh@foxmail.com`；音色库/工具按「每个资源文件一个安装器」发布，文件名用资源自身版本，资源包固定走独立 Release `resources`，不再随应用版本重发。**PATCH**）

> **版本判定（OP-02）**：**PATCH**（`0.75.1 → 0.75.2`）—— 联系信息与资源打包/发布方式调整，
> 不改谱面语法、播放/渲染行为；**引擎不变**（仍 `0.45.1`）。
> CLI 随应用 `0.75.2`；插件 `0.45.1 → 0.45.2`（嵌入版 0.75.2，`vendor/engine` 无差异）。
> 验证：`smoke` **✓4641 / ✗0**、`verify:app-ui` **147 / 0**、`build` 通过、
> `check:encoding` 463 文件、`check:assets` 全绿、两个资源安装器 `makensis` 实编通过。

### 变更：联系邮箱

- 品牌 tokens / 应用与 CLI 的 `package.json` / README / CHANGELOG 记录统一改为
  `snail.zh@foxmail.com`；关于对话框的「联系」行同步。

### 变更：资源安装包独立发布（`adj1162`）

- 资源安装包改为**每个资源文件一个**，不再做「一个 exe 勾选多个资源」的合集；
- 命名：`iJipu-<SoundFont|Tool>-<ResourceId>_<ResourceVersion>_x64-setup.exe`
  - `ResourceVersion` 是**资源自身版本**，不是应用版本；应用发版不重打资源；
  - 例：`iJipu-SoundFont-GeneralUserGS_1.471.0_x64-setup.exe`、
    `iJipu-SoundFont-FluidR3GM_1.0.0_x64-setup.exe`；
- 资源清单 `resources/installers.json`；构建支持 `--strict / --only`；
- 每个资源自己的 manifest、卸载键与 `ResourceUninstallers` 登记；主卸载器「完全卸载」
  会枚举并逐个调用各资源卸载器（旧 `iJipuAssets` 保留兼容）；
- 资源包固定独立 Release：<https://github.com/snailhome/ijipu/releases/tag/resources>
  - 应用 Release 正文由 `scripts/release-body.mjs` 自动追加该链接；
  - README 的「下载」区也挂同一链接。

## [0.75.1] — 2026-10-25（**间奏标注**：`0{jz 16}` 在预览里不再只有一个 0，0 正上方标出「间奏16拍」；只加标注，不改排版宽度与播放时长。**PATCH**）

> **版本判定（OP-02）**：**PATCH**（`0.75.0 → 0.75.1`）—— 只加一条渲染文字，不改语法/设置项/播放时间轴。
> 引擎 `0.45.0 → 0.45.1`（`render/index.ts` 的间奏标注）；CLI `0.75.1`；插件 `0.45.0 → 0.45.1`
> （`vendor/engine` 同步 + 嵌入版到 0.75.1）。
> 验证：`smoke` **✓4637 / ✗0**、`verify:app-ui` **147 / 0**、`build` 通过。

### 新增：`0{jz 16}` 上方标注「间奏16拍」（`adj1161`）

- 位置：0 正上方；按已有上层元素（装饰符号 / 音符注释 / 乐器名）继续往上叠，与音符注释同一套字号与留白；
- 边界：没有 `{jz N}` 的 0 **不出现**标注（负对照）；标注不占排版宽度，间奏仍按 N 拍只影响播放时间轴；
- 样式：`fill="#555"` 小字、居中，不抢谱面墨迹。

## [0.75.0] — 2026-10-25（**外部伴奏 / 对拍 / 出片全面落地；桌面文件操作统一原生**：对拍台、sidecar、0/1/2+ 锚点、保留段、前奏等待、混音与相机位输出声音、桌面自动读伴奏、练习段/音量跟着谱走、一键 `tauri-dev.bat`；桌面「打开 / 另存为 / 选伴奏」全部改原生对话框，sidecar 与伴奏都按真实路径走。**MINOR**）

> **版本判定（OP-02）**：**MINOR**（`0.74.2 → 0.75.0`）—— 新增对拍台/外部伴奏/间奏标记等整块功能，
> 向后兼容；不改变 `# jps-config` 既有键的语义。
> 引擎 `packages/ijipu-engine` `0.44.0 → 0.45.0`（新增 `interlude`、`playback/sync`、
> `playhead` 间奏块等；`adj1118` 起）；CLI 随应用 `0.75.0`；插件 `0.44.4 → 0.45.0`
> （`vendor/engine` 同步 + 嵌入版到 0.75.0）。
> 验证：`smoke` **✓4635 / ✗0**、`verify:app-ui` **147 / 0**、`build` 通过、`check:encoding` 459 文件、
> `lint` 0 error、Rust `cargo check` 通过（含 `sync_read_file` / `sync_write_file` / `sync_read_audio` /
> `pick_jps_file` / `pick_audio_file` / `save_jps_file`）。

### 新增：外部伴奏 + 对拍台（`adj1119` ~ `adj1146`）

- `xxx.jps.sync.json` 边车：`audio` / `audioDurationMs` / `trim` / `anchors` / `tempo` / `segments` /
  `key` / `mix`；同目录、原名追加 `.sync.json`，对拍台与相机位共用一套路径规则；
- 对拍台：波形 + 时间标尺 + 音符格子排 + 动态谱预览；滚轮缩放（保锚点）、Shift 平移、`0` 回整曲；
  点格子/波形跳转共用同一套像素换算；打点 + 谱位 + 锁定、台面可缩放/最大化、高度可拖；
- 锚点口径统一为 **0 / 1 / 2+**：0 条按谱面 `J:` 且保留段起点 = 第 1 拍；1 条速度取 `J:`、只解偏移；
  2 条以上由两点/最小二乘解实际拍速；相机位不再要求"两条锚点"才给输出声音；
- 保留段：播放从 `trim.startMs` 开始、到 `trim.endMs` 停；已到末尾则从段首重播；
- 混音：声音档（伴奏 / 伴奏+合成 / 合成音）+ 伴奏/合成两条音量；播放中拖音量立即生效；
  换声音档从当前播放头重开；合成音缓存键 = 源码指纹；只有合成音渲染失败时回退伴奏；
- 出片/相机位：伴奏按 `trim.startMs` 起放；前奏等待（`headWaitMs`）与会话片头分开，
  事件与 `totalMs` 整体后移、前奏段谱面定格第 1 拍；相机位新增「输出声音」整行；
- 桌面自动读伴奏：Rust `sync_read_audio`（扩展名白名单 + 256MB），相机位/对拍台打开时自动读，
  失败才保留手动入口。

### 新增：间奏标记 `{jz N}`（`adj1118`）

- `0{jz 16}` / `0 {jz 16}` 等价：排版按谱面时值、播放按 16 拍；不产生 token、不拆数字、格式化幂等；
- 间奏块中性灰；片头卡速度在 sidecar 生效时写「实际（原谱 X）」；
- 含间奏的小节豁免"拍数不符"；写在音符上 / 缺拍数 / 写在 `{bz}` 段内都有明确告警。

### 新增：练习段 / 选中段 / 相机段跟着 sidecar 走（`adj1155`）

- `.sync.json` 增加可选 `marks` / `markId` / `range`：缺字段 = 旧文件回退 localStorage；
  `[]` / `''` / `null` = 明确清空；
- App 级 `useSyncSidecarExtras` 打开文件即读、灌回 UI；改动自动保存（600ms 防抖），
  试听里**添加/删除练习段立即写**；切文件带 owner 保护，防止旧谱写进新 sidecar；
- 相机位导出段持久化：从练习段导出、相机位「整曲」都写回；从导出面板进相机不再强制清空段。

### 新增：桌面文件操作统一原生（`adj1156` ~ `adj1158`）

- **打开**：原生文件对话框 `pick_jps_file`，拿到真实绝对路径（不再用 WebView2 句柄导致 sidecar 下载）；
- **另存为**：原生保存对话框 `save_jps_file`，同一命令写盘 + 回读校验 + 补 `.jps`；存完即设置
  `nativePath`，**不需要再重开一次**；
- **选伴奏**：原生对话框 `pick_audio_file`；路径写进 `doc.audio`（同目录存相对、别处存绝对），
  下次刷新自动读；对拍台补上自动读（此前只有相机位有）；
- 一键 `tauri-dev.bat`：纯 ASCII、自己设工作区 Rust 环境（避开 Windows PowerShell 5.1 的 UTF-8 乱码）、
  `call npm` 防止批处理提前退出；`--check` 可自检。

### 修复：对拍与出片的实报问题

- `adj1148` 前奏等待在出片/相机位落地（此前对拍台有、出片把前奏吞了）；
- `adj1149` 前奏里起播合成音按 `offsetMs` 延迟；混音播放中即时生效；
- `adj1150/1151` 相机位输出声音真的进混音（file/synth 不再忽略音量）；按播放只走保留段；
- `adj1152/1153` 0/1/2+ 锚点相机位都能用；0 条锚点保留段起点 = 谱面第 1 拍；
- `adj1154` 桌面重开不再手动点「加载伴奏…」；
- `adj1156/1157` 桌面壳 sidecar 不再跑到下载目录；对拍台刷新不再「找不到上次那条伴奏」；
- `adj1158` 桌面壳「另存为」不再需要事后重开；
- `adj1160` 对拍台行顺序改为「预览 → 拖动条 → 音符格子 → 波形 → 拖动条 → 伴奏名称 → 当前位置」，
  伴奏名称紧挨当前位置上面（用户口径：底部放一起更清楚）；
- 对拍台其它：点格子跳转错位、格子条与波形不联动、色块按写死 120bpm、预览白屏、
  保存没产出文件、音频控件散落、节拍器关不掉、混音不生效、滚动条隐形等（`adj1127` ~ `adj1146`）。

### 未做：空小节告警（`adj1147` 回退）

- 引擎判据与 2 条冒烟断言通过，但会让 `verify:app-ui` 的「打字出未保存点 → 新建确认条」变红；
  本轮先回退，下一步改到 app 侧 problems 层或先定位交互，详见 `docs/EXTERNAL-ACCOMPANIMENT-PLAN.md` §4-H。

### 文档与测试

- 新增 `docs/EXTERNAL-ACCOMPANIMENT-PLAN.md` §4-A ~ §4-P（对拍/锚点/混音/前奏/sidecar/原生 IO）；
- `docs/ERRORS-LOG.md` 新增 `E-2026-524` ~ `E-2026-540`（对拍台、前奏、混音、锚点、自动读、
  sidecar extras、bat、原生打开/另存为/伴奏）；
- smoke 新增 `adj1118` ~ `adj1158` 各批断言；`verify:app-ui` 补对拍台/相机位/原生路径相关用例。

## [0.74.2] — 2026-10-23（**导出视频：封面 + 片尾网址写完整**：成片自带封面（片头标题卡的完整帧 = 第 3 秒那一帧），系统缩略图与播放器封面不再是一片空背景；片尾落款的网址改为完整 `https://ijipu.pages.dev`，照抄即可打开。**PATCH**）

> **版本判定（OP-02）**：**PATCH**（`0.74.1 → 0.74.2`）—— 两条都是出片表现修正，不加设置项、不改谱面语法。
> 引擎 `packages/ijipu-engine` **不变**（仍 `0.44.0`，本轮没动引擎目录）；CLI 随应用 `0.74.2`；
> 插件 `0.44.3 → 0.44.4`（只换嵌入版，`vendor/engine` 无差异）。
> 验证：`smoke` 全绿（新增 `adj1111` 6 条 + `adj1112` 2 条）、`verify:app-ui` 全绿；
> **真机端到端**：应用 `exportDynamicVideo()` 出《茉莉花》16:9（54.8s / 14.4MB）⇒ 文件含 `covr`、
> 抠出封面 1920×1080 即标题卡、Windows `IShellItemImageFactory` 缩略图 = 该封面，
> 负对照（去掉 `covr`）缩略图变回视频帧；另渲染一张 16:9 片尾帧确认完整网址居中、不出画。

### 新增：导出视频自带封面（`E-2026-522`，`adj1111`）

- 现象（用户实报）：片头是"先出背景、再淡入标题"，而系统缩略图抽的是第 30 帧左右（≈1 秒）⇒ 缩略图只剩底色；
- 做法：出片时把 `t = LEAD_IN_MS 3700 − INTRO_PAN_MS 700 = 3000ms` 这一帧画到离屏画布 → 编成 JPEG →
  `setMetadataTags({ images: [{ kind: 'coverFront' }] })` 写进 MP4（`moov/udta/meta/ilst/covr`）；
- 同源：`INTRO_PAN_MS` 由 `renderer.ts` 导出，封面时刻由「片头总长 − 推近时长」算出（改片头节奏封面跟着走）；
- 边界：`coverMs: null` 不写封面、时刻 ≥ 时长则跳过；CLI 与界面出片同一编排。

### 修复：片尾落款的网址写完整（`E-2026-523`，`adj1112`）

- 以前为了"落款简洁"剥掉了协议，印成 `ijipu.pages.dev`；官网走 https、而手动输入裸域名时浏览器默认补
  `http://` ⇒ 观众照抄可能打不开。现在直接用 `brand.siteUrl`（`https://ijipu.pages.dev`），与官网/手册/关于页同源。

### 文档：漏发版本一律不补（用户 2026-10-23 口径）

- `AGENTS.md` §五.7 与 `docs/VERSIONING.md` 发布流程第 9 条：某版本当时没打 tag / 没建 Release，
  事后**一律不补**，直接发下一个版本，只在 CHANGELOG 该版条目下留说明；
- `CHANGELOG.md` 的 0.72.0 条目补「发布说明」（未单独发版，内容已含在 0.73.0 / 0.74.x 里）。

## [0.74.1] — 2026-10-23（**标记段收口：遍次只列真能到达的 + 区间显示 + 标记线断在跳过处**：下拉显示 `段1 [ 33:1 - 34:2 ]`；「共几遍」只算这一段真能到达的遍历（同一线路按内容签名去重、嵌套候选保留并默认取最完整的第一遍）；端点落在休止符或旧 id 对不上时也能显示区间；标记线在跳过不演奏的一段处断开、连音线后段不断、起点/终点都画到。**PATCH**）

> **版本判定（OP-02）**：**PATCH**（`0.74.0 → 0.74.1`）—— 无新增设置项、不改谱面语法，
> 全部是标记段（练习段）的读数与画线修正。
> 引擎 `packages/ijipu-engine` `0.43.0 → 0.44.0`（新增 `layout/measureMap.ts` 并导出
> `flattenScoreNotes` / `measureSpotOf` / `resolveBarBeatRange` / `hasNoteId` / `totalBarsOf`；
> `resolvePracticeRange` 新增 `endInLayout`、`flattenScoreNotes` 新增 `includeRests`，均向后兼容）；
> CLI 随应用 `0.74.1`；插件随引擎同步 `0.44.2 → 0.44.3`（只动 `vendor/engine`）。
> 文档：`docs/CLI-手册.md` / `docs/CLI.md` 的「当前版本」7 处同步到 0.74.1（`adj948` 闸门）。
> 验证：`npm run smoke` 全绿（新增 `adj1100`~`adj1110` 共 21 条 + CLI 1 条）、`verify:app-ui` 全绿。

### 新增：标记段下拉显示「段1 [ 33:1 - 34:2 ]」（`adj1101`）

- 小节号/拍位的换算从 CLI 抽进引擎新模块 `layout/measureMap.ts`：`flattenScoreNotes`（按可发声的
  主旋律音摊平，行偏移不推移小节号）、`measureSpotOf`、`resolveBarBeatRange`、`totalBarsOf`、`hasNoteId`；
  界面显示与命令行 `--from 33:1` **共用同一个口径**（`cli.ts` 里原来那 161 行换算删掉）；
- `noteIdStringOf` 挪到中立的 `engine/ids.ts`（`layout` 不许反向依赖 `playback`），形状仍与
  `data-notepos` / `activeNoteId` 一致。

### 修复：标记段「共几遍」数错（`E-2026-519`，`adj1102` / `adj1103` / `adj1104`→`adj1110`）

- 终点音在**排版**里有、在**播放序列**里没有事件（被连音线/同音合并）时，旧兜底扫全序列取
  「最后一个序号 ≤ 目标」⇒ 配到最后一遍（赤伶 `33:1→34:2` 报 3 遍、`26:3→46:2` 报 2 遍）；
- `resolvePracticeRange` 新增 `endInLayout`（试听栏 / 播放对话框 / 成片会话三处都传 `hasNoteId`）：
  终点没有事件时按「该起点之后紧邻的前一个音」配，**这一遍到不了就不加候选**；
- 候选按内容签名（`id|音高|音色`）去重并重新编号 ⇒ 反复走**同一线路**只算一遍；
- `adj1110` 撤销 `adj1104` 的「包含剪枝」：**嵌套候选合法**（`27:1→46:2` 实测 3 个候选
  171s / 58s / 27s），默认取**最完整的第一遍**。

### 修复：区间显示（`E-2026-520`，`adj1105` / `adj1107`）

- 端点落在**休止符**上时查不到位置 ⇒ 下拉只剩「段 2」（用户看到的"没带坐标"）；
  `flattenScoreNotes` 新增 `{ includeRests: true }`：休止符只作**查找项**，行偏移仍按可发声音符统计；
- 段2 及以后的端点若是旧 id（与当前排版对不上），区间计算用**播放端同一套解析**
  （`resolvePracticeRange` + 切片首末音）再查一次；仍查不到才只显示段名。

### 修复：标记线画错三处（`E-2026-521`，`adj1106` / `adj1108` / `adj1109`）

- 一条长线横穿「跳过不演奏的一段」（跳房子/反复）⇒ 新增 `splitIntoRuns(notes, rowYOf, gapMax)`，
  同一行按 x 排序，相邻间距超阈值就断成两条（`adj995` 只挡住了左端吸附）；
- 断线阈值 2.2 → **3.8 个字号**（整段跳过 ≥4 个音才断），并对连音线/同音合并造成的「假缺口」
  只补**同组内序号恰差 2** 的那一个；
- 线的两端补到标记的**起点/终点音**（只补 6 个字号以内，不跨页/跨大段）⇒ 跳房子那段的第一个音不再被漏。

## [0.74.0] — 2026-10-23（**行末提前换行 + 按小节衔接修正 + 多声部分色/球 + 片尾版式与背景图**：三种平移模式都能在行末提前换行（默认半拍、0~2 拍可调）；平移方式默认改为「按拍」；多声部色块按「声部+音色」分色、跳跳球只落第一声部；片尾卡纵向间距按字号比例排、强调线居中；导出视频的片头/片尾卡恢复自定义背景图。**MINOR**）

> **版本判定（OP-02）**：**MINOR**（`0.73.0 → 0.74.0`）—— 新增用户可设的「行末提前」并改了默认平移方式，
> 其余为行为修正与版式调整；无破坏性变更。
> 引擎 `packages/ijipu-engine` `0.42.0 → 0.43.0`（`camera` 新增 `rowLeadMs`、`playhead` 调色键改为
> `声部|音色`、`ball` 新增 `primaryVoiceOf`）；插件随引擎同步 `0.44.1 → 0.44.2`（只动 `vendor/engine`）。
> 验证：`smoke` 全绿（新增 `adj1092`~`adj1099` 共 47 条）、`verify:app-ui` 108 项全绿；三条负向判据
> （露白阈值 / 旧间距 / 旧线位）均实测判红后改回。

### 新增：行末提前平移量（`adj1094`）

- 设置 → 本机 新增「行末提前」：`0 / 0.5（默认）/ 1 / 1.5 / 2 拍`，存 L1 键 `ijipu.rowLeadBeats`
  （钳 `[0,2]`、读失败回退半拍）；
- 出片：`buildCameraTrack` 收到 `rowLeadMs`——**换行的横向 pan 与纵向 cy 都提前这么多毫秒完成**
  （纵向行判定提前 `rowLeadMs + lineMs`；`0` = 行首那一下瞬间归位）；
- 试听：横向 `panFocusAt` 的 `leadMs` 与纵向 look-ahead 用的是**同一个**提前量；
- **默认平移方式改为「按拍」**（`uiStore` 回退值、出片缺省、设置下拉默认三处一致；`follow` 仍可选）。

### 修复：按小节/按拍在「行末 → 行首」掉帧（`E-2026-514`，`adj1092`）

- 根因：小节网格时刻按拍数累加、色块时刻来自事件（含呼吸缝/附点/倚音）⇒ 网格通常**早**零点几毫秒，
  行首那条 tick 落在上一行最后一块上，旧"行首补位"又因附近有 tick 而跳过；
- 现在**每个曲行无条件补一条行首关键帧**（时刻取该行第一块自己的 `t0`、目标取它的夹紧中心），
  并取代 `panMs` 窗口内的拍/小节 tick；试听节流键改成 **`拍/小节 + 行`**。

### 新增：按小节模式的行内 4/5 安全推（`E-2026-515`，`adj1093`）

- 按小节模式里，除行首与小节线外，**每个色块起点**也是检查点：当前镜头下它越过画面 4/5 就推一次
  （推到 1/5，与跟随同一手感）；**本行最后一个小节不推**（交给"行末右侧露白 ≤10%"夹紧）；
- 试听只推**右沿**（推左会把行首左侧露白撑到 25%，破坏 10% 规则）。

### 修复：多声部各声部色块同色、跳跳球不落第一声部（`E-2026-516`，`adj1095`）

- 调色键从"音色名"改为 **`声部|音色`**（`playheadBaseOf` / `instrumentColorMap` 同源）⇒ 同音色不同声部也分色；
- **视频**不再用写死的 `HIGHLIGHT_FILL/STROKE`，改为逐块取色（与试听同一套调色盘）；
- 新增引擎纯函数 `primaryVoiceOf()`：只认主声部角色、**有 voice 1 就只用 voice 1**；视频与试听的球锚点都调它。

### 变更：片尾卡纵向排版（`adj1096` / `adj1098` / `adj1099`）

- 排版抽成纯函数 `src/export/video/cardLayout.ts`（`endCardLayout`），字号/位置不再各写一套；
- 标题墨迹 ↔ 标语墨迹的空白由"约 0.72×标题字号"放大到 **1.1×标题字号**（9:16 时 78 → 119px）；
- 强调线**居中**在两者墨迹的正中间（旧算法偏下约 23px，用户截图实报）。

### 修复：导出视频的片头/片尾卡丢背景图（`E-2026-517`，`adj1097`）

- 根因：自定义样式的大图存的是 `ijipu-blob:` 引用，渲染进程 `new Image().src` 加载不了 ⇒ `decode()` 失败；
  预览路径解析过、导出路径直接传了原始样式；
- 抽出共用入口 `withResolvedCardImage(style)`，**预览与导出两条路都走它**。

## [0.73.0] — 2026-10-23（**平移模式 + 试听/成片纵向取景按曲行**：设置里可选跟随/按拍/按小节；试听换行时把「曲部 + 词部」整行滚进视界（多声部同组）；成片相机改用同一套曲行取景。**MINOR**）

> **版本判定（OP-02）**：**MINOR**（`0.72.0 → 0.73.0`）—— 新增用户可设的平移方式与新的取景/滚动行为，
> 并修正一处出片几何缺陷（`E-2026-512`）；无破坏性变更。
> 引擎 `packages/ijipu-engine` `0.41.0 → 0.42.0`（新增 `clampRowCenter` / `rowSpansOfPage` 两个导出，
> 相机与流式视图的行为变更）；插件随引擎同步 `0.44.0 → 0.44.1`（只动 `vendor/engine`）。
> 验证：`smoke` 全绿（新增 `adj1089/1090/1091` 共 44 条）、`verify:app-ui` 105 项全绿；负向判据
> （露白阈值 `0.1 → 0.5`）实测判红后改回 `0.1`。

### 新增：动态视频 / 试听的平移方式（`adj1089`）

- `uiStore` 新增 `panMode`（L1，`ijipu.panMode`，默认 `follow`，**写入前只允许三种取值**，读失败回退）；
- 设置 → 本机 新增「平移方式」下拉：跟随（4/5→1/5）/ 按拍 / 按小节（文案走 `brand/copy.ts`）；
- 出片：`buildCameraTrack` 收到 `panMode` + `beatMs = 60000/bpm` + `bars = 小节起点 + 片头偏移`；
  预览 / 界面导出 / 命令行出片读**同一份**来源，切下拉会重建相机会话（不再继续放旧 `pans`）；
- 试听：`beat` / `bar` 按拍 / 按小节把色块滚到中间，再用与出片同一个 `clampRowCenter` 做
  「左右露白 ≤ 画面 10%」夹紧（同一拍/小节内只移一次）。

### 修复：相机「左右露白 ≤10%」夹紧符号写反（`E-2026-512`，`adj1088` / `adj1089`）

- 原实现把区间写成 `[x0 − halfW + m, x1 + halfW − m]`，实际只约束"露白 ≤90%"，
  且"整行放得下 ⇒ 居中"分支永不命中；改为 `[x0 + halfW − m, x1 − halfW + m]`，抽成引擎
  `clampRowCenter`（阈值单列 `CAMERA_WHITE_MARGIN = 0.1`，出片与试听共用）。
- `beat` / `bar` 补「行首补位」关键帧：行首不在拍/小节 tick 上时（弱起、行内切分），换行那一下先归位。

### 新增：试听纵向滚动——曲部 + 词部整行进视界（`adj1090`）

- 首次播放 / 换行时按**曲行**判断（**每个曲行一次**，同一行内不抢用户的手动滚动）：
  整行（多声部块 + 段层 + 该行全部歌词）在**高度**上进视界；放得下就整行（已可见含 4% 留边则不动），
  行比视口高时**先保曲部**（行顶对齐、词部往下滚着看）。
- 行口径由引擎 `rowSpansOfPage` 给出：`page.voiceBlocks` 认多声部块，`{bz}`/`{dsb}`/`{tp}` 并入所属曲行，
  行底取到**最后一行歌词**（多行歌词都在里面）。
- ⚠ 不能按"行间空隙 ≤0.8×字号"合并：多声部行距把歌词区一起算进去了（实测行顶差 87 / 字号 13）
  ⇒ 同组两个声部会被拆成两行（`E-2026-513`）。

### 变更：成片相机也按曲行取景（`adj1091`）

- `dynamic/flowView` 的行改用 `rowSpansOfPage`（与试听同一个函数）：同组多声部 + 段层 + 歌词算一行；
  相机 `cy` = 曲行中心，取图带覆盖两个声部的曲部上下沿。
- 删掉 `ROW_MERGE_RATIO`（按间距合并）。**多声部 + 歌词的谱**成片构图随之变化：以前可能一帧只框住
  一个声部，现在整组一起框住；**单声部谱的构图不变**。

## [0.72.0] — 2026-10-23（**命令行导出动态谱视频 + 桌面本机配置**：`ijipu cli render -t mp4` 支持「小节:拍 / 遍次 / 卡片模板」；桌面壳配置落 `%APPDATA%\iJipu`、三端存储分层；卡片大图外置、设置导出导入、卸载选项。**MINOR**）

> **版本判定（OP-02）**：**MINOR**（`0.71.0 → 0.72.0`）—— 新增对外命令（视频导出）与桌面配置能力，
> 另有设置页新页签与安装包行为变化。引擎 `packages/ijipu-engine` **未改**（仍 `0.41.0`），
> 插件不随本版发布（需要时可单独重新生成嵌入版）。
> 验证：`smoke` 159 项 CLI 断言全绿、`verify:app-ui` 101 项全绿；真机 `--from 27:3 --to 50:1 --pass 2`
> 出片 75.37s / 1920×1080 / avc / aac；桌面配置冷启动 3 次主题一致。
>
> **发布说明**：本版当时**未单独打 tag、也没建 Release**（用户 2026-10-23 决定**不补**），
> 内容已包含在 `v0.73.0` / `v0.74.x` 里。此后**漏发的一律不补**，直接发下一个版本（`docs/VERSIONING.md` §发布操作流程 第 9 条）。

### 新增：命令行导出动态谱视频（`adj1084`）

- **`render -t mp4`**（或 `-o *.mp4` 推断）：与 PNG/PDF 同一个 `render` 命令，不另造命令。
- **段落写法只认 `<小节>:<拍>`**：小节/拍从 1 起、拍可带小数；`--from 27:3 --to 50:1` 到第 50 小节第 1 拍**之前**；
  `--pass 2` 是第 2 遍（1 起，内部 0 起）；没有第 2 遍时**在起窗口前**就报错。
- **`--card brand|paper|ink|minimal`**：片头/片尾模板（深空蓝/纸面/水墨/极简），缺省 `brand`；`custom` 明确拒绝。
- **出片通道**：CLI 把任务写成临时 JSON → 起隐藏窗口子进程（正常 Tauri、窗口隐藏）→ 前端复用
  `createDynamicSession + encodeMp4` 出片 → 分块写回 MP4；父进程逐行显示进度，90 秒首响看门狗 + 20 分钟总超时。
- **缺省 16:9、整曲时长**；独立 Node 环境没有 WebCodecs 通道 ⇒ 退出码 4 并说明。

### 新增：桌面本机配置与三端存储分层（`adj1085`）

- 桌面壳的 `ijipu.*` 由 `store/prefs.ts` 接管 `window.localStorage`，落
  `%APPDATA%\iJipu\settings.json`（`settings.bak.json` 备份、tmp + 原子替换、300ms 防抖整表写盘）；
  网站/PWA 仍用浏览器 `localStorage`，插件走插件目录 `data.json`。
- 首次升级从 WebView2 `localStorage` **迁移一次**（只搬 `ijipu.*`、源不删）；主文件坏掉回退备份；
  读不到/旧版 exe **不接管**，界面照常启动。草稿（`ijipu.draft*`）一并落盘。
- 修复冷启动竞态（`E-2026-511`）：外部改动轮询 IIFE 会提前 import docStore→uiStore，令其先读浏览器旧值；
  新增 `prefsReady` 闸门 + smoke 顺序断言（含负对照）。

### 新增：大图外置 / 设置导出导入 / 卸载选项（`adj1087`）

- **卡片背景图外置**：桌面写 `%APPDATA%\iJipu\files\<hash>.<ext>`、网站写 IndexedDB，
  配置里只留 `ijipu-blob:<名>`；启动时自动迁移旧 data URL。
- **设置页「本机」子页签**：显示配置落点、打开配置目录（桌面）、导出/导入设置 zip
  （`settings.json + files/ + README.txt`；只合并同名键、附件白名单与大小校验、缺图清引用、导入后重载）。
- **卸载选项**：选「完全卸载」时删除 `%APPDATA%\iJipu` 与 WebView2 的 `%LOCALAPPDATA%\com.ijipu.app`；
  默认「保留」或静默卸载不动。NSIS 模板不支持自定义复选框，沿用已有「完全卸载 / 保留」二选一。
- ZIP 读写抽到 `export/zip.ts`，卡片模板 zip 与设置 zip 共用。

## [0.71.0] — 2026-10-23（**音色库体系 + 动态谱视频**：音色库注册表/发现导入/资源包目录，动态谱相机位与 MP4 出片、片头片尾卡片模板与自定义、桌面端专属。**MINOR**）

> **版本判定（OP-02）**：**MINOR**（`0.70.1 → 0.71.0`）—— 新增两项可见能力：完整的音色库体系、动态谱视频；
> 动态谱视频还新增了卡片模板/自定义卡片/zip 迁移等设置项。引擎 `packages/ijipu-engine` 有新增 API
> 与行为变更 ⇒ **`0.40.1 → 0.41.0`**（MINOR）；插件因**引擎同步 + 嵌入版跟随应用 0.71.0**、
> 另有自身 adj1009 两笔（主题跟随/打印浅色）⇒ **`0.43.1 → 0.44.0`**（MINOR）。

### 新增：音色库体系（`adj1009`–`adj1028`）

- **SF2 头部解析**：读库名/预设表，已知库认领；加入 FluidR3 条目（`adj1009`）。
- **音色库注册表 v2**：按文件内容认库、一次性迁移旧表；试听/导出改用“当前音色库”，换库重建后端（`adj1010`/`adj1011`）。
- **音色库页四层重排**：已安装列表 +「使用」切库 + 每库一套收藏 + 按库选音色；未导入的库不再混进已安装列表（`adj1012`/`adj1016`/`adj1018`）。
- **发现与导入**：桌面端扫描目录/读头/导入到“我的音色库”目录；三端 IO 注入，指纹与导入同口径（`adj1014`/`adj1015`）。
- **不再随包带音色库**：首次为空并提示下载；桌面端用系统 curl 下载（绕过浏览器 CORS，带进度）（`adj1020`/`adj1021`）。
- **资源安装包目录**：接入 `%LOCALAPPDATA%\iJipu\soundfonts`，旧简称表按新名对齐（`adj1025`）。
- **推荐内容搬到官网**：应用内不再摆推荐清单，官网新增独立 `/soundfonts/` 页（5 款，只链原作者页），五个文档页顶栏互链（`adj1023`/`adj1024`/`adj1026`/`adj1027`）。
- **其它修正**：音色表没解析时不再静默回退 GM 128；GM 128 中文名对齐 MIDI 标准；民族乐器「拟声」映射与勾选才生效（`adj1017`/`adj1019`/`adj1022`/`adj1028`）。

### 新增：动态谱视频（`adj1028`–`adj1078`）

- **相机取景**：不重排版面，满宽片头 → 推近 → 安全区跟拍；横向两段式平移、色块居中、允许探出页边（`adj1028`–`adj1040`）。
- **MP4 出片**：WebCodecs 编码 + Mediabunny 封装，音轨离线渲染后并入；音轨截到与画面等长，超 3 分钟可切“整首”（`adj1041`–`adj1043`）。
- **片头/片尾**：前置静音 + 自制标题卡（描述头信息），结尾品牌落版；3 分钟/标记段/整首三种口径都保留片头片尾（`adj1046`/`adj1049`/`adj1063`/`adj1064`）。
- **跳跳球**：每拍落在当前拍色块上，抛体轨迹、落地压扁保持、跨行/反复/跳转按展开后的逐拍落点走（`adj1047`–`adj1062`）。
- **预览相机位**：取消独立弹窗，进度/比例/时长/声音/生成视频全部并进预览区相机位；框内与导出同源，框外暗部放控制（`adj1065`）。
- **三种比例与排版**：9:16 / 1:1 / 16:9 各自标题字号、内容宽、横线宽、片尾网址位置；16:9 不再裁描述头、片尾不重叠（`adj1066`/`adj1069`/`adj1072`）。
- **卡片模板**：片头/片尾抽成可序列化 `CardStyle`，预设深空蓝 / 纸面 / 水墨 / 极简；相机位「卡片」下拉切换，L1 持久化（`adj1073`）。
- **自定义卡片**：编辑颜色/字体/水印/粒子/扫光/印章/背景图，保存为自定义并自动切过去（`adj1074`）。
- **模板迁移**：模板导出/导入 zip（`card.json + background.* + README.txt`，零第三方依赖）；导出优先系统“另存为”，默认 `ijipu-card.zip`（`adj1075`/`adj1076`）。
- **桌面端专属**：动态谱视频整块只在 Tauri 桌面壳显示；生成视频还要求 WebCodecs；网站/插件隐藏入口与相机位（`adj1077`/`adj1078`）。
- **开发模式**：`npm run dev`（`import.meta.env.DEV`）下动态谱视频入口/生成默认开放（WebCodecs 可用时），
  生产网站/插件仍隐藏；插件宿主桥接不开放，便于真浏览器测试（`adj1079`）。
- **调号/片头细节**：片头调号显示 `1 = D`/`1 = ♯C`，与预览同口径；强调线按标题字号放在标题与内容之间；控制条跟随主题（`adj1068`–`adj1071`）。

### 修复与清理

- **标记段多遍次导出**：`PracticeMarkBar` 把标记的 `pass` 传入相机位，动态会话按用户选的候选遍次导出；
  此前只传起止音符 id，永远取第 1 个候选（`adj1083`，用户实报）。
- **动态谱视频背景图/水印**：动态会话的页位图改用 `withOverlay()`，谱面背景图和水印与预览/静态导出同源；
  此前视频里整页是白的（`adj1081`，用户实报）。
- 小节序号按「这一格下面的实际歌词」决定下移/左移，并锁住小节线 → 修饰符 → 序号的垂直顺序（`adj1008`）。
- 调试页反复记号 `|:|` 写成 `:|`；音色库切库/列表/名称若干处修正（`adj1017`/`adj1018`/`adj1022`/`adj1030`）。
- 动态谱导出音画同步、片头描述头、预览声音；3 分钟/标记段/整首保留片头片尾（`adj1063`/`adj1064`）。
- 编码闸门增加“改动文件 CRLF”检查，并排除 10 个历史 CRLF 工作区文件（`adj1062` 收尾 / `7cd520f`）。

### 安装包（主包 + 资源包）

- 主安装包 `iJipu_0.71.0` **不含任何音色库**（`adj1020`），本次构建 **7.2MB**（此前 33MB）。
- 新增「**爱记谱 iJipu 资源包**」独立安装器 `iJipu-Assets_0.1.0`：
  基础音色库（GeneralUser GS）默认勾选、高级音色库（FluidR3 GM）可选；
  自动通过 `HKCU\Software\iJipu\InstallDir` 找主程序（校验 `ijipu.exe`），装进 `soundfonts\`；
  写 `assets.manifest.json`；自己的卸载项 `iJipuAssets`（只删自己装的 sf2/manifest）。
- 主程序卸载二选一：**完全卸载 / 保留音色库与资源包**（默认保留）；保留时写 `keep.flag`；
  完全卸载会先调资源包卸载器，再按目录兜底。
- 「应用和功能」显示名：主程序 **爱记谱 iJipu**、资源包 **爱记谱 iJipu 资源包**；
  安装目录与卸载键名保持不变（不迁移老用户）。
- 闸门：`npm run check:installer`、`npm run check:assets` 全绿。

### 网站与文档

- 官网首页顶栏从 8 条收到 **5 条**（功能 / 文档 / 下载桌面端 / GitHub / 打开应用）；
  五份文档统一从 `/manual/` 顶部的切换条进入，不再逐条摆（`adj1080`）。
- 手册「七、导出」补上 **动态谱视频（桌面版专属）** 介绍与 §13.2 的交叉引用；
  音源说明改为“应用不再随包带音色库，先在设置里下载/导入并「使用」”（`adj1080`）。

### 验证（本轮实测）

- 应用：`npx tsc -b` **0 错**；`npm run lint` **0 错**；`npm run build` 通过；`npm run smoke` **ALL SMOKE TESTS PASSED**；`npm run verify:app-ui` 全绿；`npm run verify-site` 全绿。
- 网站：新增 `/soundfonts/` 页与文档互链，`verify-site` 真浏览器通过。
- 插件：`vendor/engine` 与应用引擎逐文件哈希一致；`tsc` 0 错；`smoke` 全绿（含 `adj733` 嵌入版版本闸门）。
- 发布：应用 `0.71.0`（引擎 `0.41.0`、CLI `0.71.0`）；插件 `0.44.0`。

## [0.70.1] — 2026-10-20（**跳房子与遍次读数的三处修正**：带跳房子的多段反复播放顺序、从音符起播时
「第 N / 共 M 遍」不再消失、跨行跳房子右半段盖住行首那一小节。**PATCH**）

> **版本判定（OP-02）**：**PATCH**（`0.70.0 → 0.70.1`）—— 三处都是 Bug 修复，无新增语法/设置/可见功能。
> 引擎 `packages/ijipu-engine` 有行为修正 ⇒ **`0.40.0 → 0.40.1`**（PATCH）；
> 插件因**引擎同步 + 嵌入版跟随应用**发 **`0.43.0 → 0.43.1`**（PATCH，插件自身源码零改动）。

### 修复：带跳房子的多段反复播放顺序 —— `adj1005`

- **终点线**优先取本跳房子自己的 `|]` / `:|]`（`:|]/` 也以自己为终点）；只有不封闭的 `|]/`
  才退回"其后最近的 `:|`/`:|:`"，再退到 `&dc`/`&ds`/`&fine` 的线。
- **跳过落点** = 末尾线之后的第一小节；`|/` 隐藏线不占小节，直接越过；**不得落回末尾线之前**
  （否则该线被当成正常反复线、多回跳一遍）。
- **反复段起点** = `|:` / `:|:` 之后第一小节，紧跟的纯 `|/` 直接越过。
- 真实谱《乌兰巴托的夜》四遍实测：`1–33 / 10–23,34–43 / 36–40,44–54 / 47–51,55–66`
  （第 66 小节是末句连音延长，事件记在 65）。

### 修复：从音符起播时「第 N / 共 M 遍」消失 —— `adj1006`

- `buildPlaySequence` 在 `startNoteId` 非空时的三条早退只返回 `{events,totalMs,bpm}`，
  把 `passMarks/maxPass` 丢了 ⇒ 读数为空。
- 现在遍次时间轴在早退前算好；切片用 `rebasePassMarksOf` 搬到 0 点并补当前遍；
  整曲从音符起播 / 练习段 / 标记段三条路径都保留读数，`maxPass` 仍是全曲遍数。

### 修复：跨行跳房子的右半段漏掉行首那一小节 —— `adj1007`

- `renderVoltas` 把行首音符的纵向偏移写死 `18.4`；默认字号 13 时实际是 `18.4×13/18 = 13.29`
  ⇒ 匹配不到行首音符 ⇒ 退回"该行第一根小节线"（在第一小节之后）⇒ 右半段漏掉最左那一小节。
- 改为 `18.4 × noteScaleOf(noteSize)`；只认"第一音左侧"的小节线，没有就从边距+2 起画。
- 真实谱跳房子 1（24–33）与 3（52–54）的右半段实测都从边距+2（52）起。

### 验证（本轮实测）

- 应用：`npx tsc -b` **0 错**；`npm run lint` **58 警告 0 错**；`npm run build` 通过；
  `npm run smoke` **ALL SMOKE TESTS PASSED**（CLI 126 项）；`npm run verify:app-ui` 全绿；
  `npm run check:installer` **全部通过**；Release **v0.70.1** 已建、安装包已挂。
- 插件：`npx tsc -noEmit -skipLibCheck` **0 错**；`npm run smoke` **0 failed**；
  `vendor/engine` 与应用引擎**逐文件哈希一致**；CI 由 tag 自动建 Release。

## [0.70.0] — 2026-10-19（**观看与输出的观感**：预览柔化三档（深色 / 浅色都支持）+ 遍次改**整曲连续**并显示
「第 N / 共 M 遍」+ 导出底色（默认透明）与背景图开关。**MINOR** · 🎉 **adj 编号到达 adj1000**

> **版本判定（OP-02）**：**MINOR**（`0.69.0 → 0.70.0`）—— 新增两项可见能力（预览柔化、导出背景选择），
> 并把"遍次"改成整曲连续（行为变更）。引擎 `packages/ijipu-engine` 有行为变更 ⇒ 引擎包
> **`0.39.1 → 0.40.0`**（MINOR）；插件因**引擎同步 + 嵌入版跟随应用**发 **`0.43.0`**（MINOR）。

### 🎉 adj1000

`adj` 编号（界面/排版改动序号）在这一版达到**一千**。从这个编号体系建立到现在，
一共一千处界面与排版改动 —— 记一笔，继续走。

### 新增：预览柔化（关 / 轻 / 中，默认「轻」）—— `adj1000` / `adj1001`

- **深色**：纸底由纯黑改为**中性深灰**（`#191a1a`）、墨色由纯白收到浅灰，
  滤镜从 `invert(1)` 改为 `invert(1) contrast() brightness() saturate()` 三档可调 —— 对比度约 21:1 → 13:1；
- **浅色**：**不加滤镜**（浅色墨色写死在 SVG，滤镜会糊字），只改**纸张色**
  （关 `#fff` / 轻 `#FDFBF5` / 中 `#F7EFDD`）；
- 设置位置：**全局 → 主题 → 深色预览柔化**；L1 本机偏好 `ijipu.previewSoften`；
- 页面有**背景图**时图在纸色之上；图只覆盖一部分时，露出的边距 = 纸色（不会出现白块）。

### 新增：导出底色与背景图开关 —— `adj1002` / `adj1003`

- **导出底色**（默认 **透明**）：透明 / 白 / 纸色（跟随柔化档位）；PNG 真透明，
  **JPG / PDF 无透明通道 ⇒ 透明档按白底导出**；
- **带上背景图/水印**（默认**不带**）：导出时临时 `bgEnabled:false` 渲染，**不改用户设置**；
  与底色**独立**（"带纸色但不带图"是最常用的打印组合）；
- **导出永远按浅色输出**：导出是"引擎 SVG → canvas 重新栅格化"，不经过预览的深色滤镜；
- L1 偏好 `ijipu.exportBg` / `ijipu.exportBgImage`。

### 变更：遍次改「整曲连续」，试听显示「第 N / 共 M 遍」—— `adj996` / `adj997`

- 用户口径：遍次**全曲连续**（`|:` / `:|:` 不再归 1；`&dc` 也是 **+1**）；
- 一个反复结构里夹着跳房子时，中间的 `|:` **只移动回跳点、不重新计数**；
- 回跳判据改为「本段已走遍数 = `pass − passBase + 1`」与"段内 `:|` 根数 + 1"比（连续编号后旧判据失效）；
- 试听对话框右侧新增**「第 N / 共 M 遍」**（只有一遍时不显示）；
- 用户给的谱实测：**4 遍**，标号 1/2/3/4（`adj997` 断言守住）。

### 复核：`&ty` 保持"To Coda"旧口径 —— `adj998` / `adj999`

- 曾按"二次到达就跳过"改过一版，经用户复核**撤销**：`&ty` = 标准谱的 **To Coda**，
  判据是「**大反复（`&dc`/`&ds`）已发生**」而不是经过次数；第一遍经过不跳、回跳后第二遍才跳进 Coda，
  且**每根最多跳一次**（`adj723w`）；`docs/SYNTAX.md` §2.8c 已把这条流程写清。

## [0.69.0] — 2026-10-19（**标记段收口**：端点解析与画线全部按演奏顺序对齐 + 暂停续播位置修正 +
变音记号与前倚音让位 + 手册补上「标记段」一节。**MINOR**）

> **版本判定（OP-02）**：**MINOR**（`0.68.0 → 0.69.0`）—— 「标记段」这轮修完了实机暴露的一串问题
> （端点解析、画线范围、循环标志、续播位置），并补进用户手册；引擎有修复 ⇒ 引擎包
> **`0.39.0 → 0.39.1`**（PATCH）；插件因**引擎同步 + 嵌入版跟随应用 + 诊断页精简**发 **`0.42.1`**（PATCH）。

### 修复：标记段端点解析（`adj990`）

- **「找不到…本次按全曲播放」仍会出现**：端点 id 与前三级匹配（整串 / 段层解码 / 组号+序号）都对不上时，
  原来直接判 `missing` ⇒ 退回全曲。现在补两档兜底：**忽略分组号**只按同声部+序号就近夹紧，
  再不行就落整条序列的**最前/最后** —— 只要谱面还有音符，就一定给得出一段。
  **口径变化**：端点**不再报 missing**（宁可范围落在一端，也不静默退回全曲，因为后者等于功能失效）。
  两条旧负对照据此重写（`adj987g` / `adj987x`），并把"落到哪一端"钉住。

### 修复：画线 / 播放的区间不一致（`adj991` / `adj992` / `adj993` / `adj995`）

- **「线正确，但播放不对」**：画线与播放各自算一遍区间，排版参数不同（试听多传乐器/字体实测）⇒ 结果可能不同。
  现在按钮组把"**画线那套解析**"算出的区间下标与序列长度一起发布，播放端**长度一致就直接采用**（所见即所听），
  不一致才自己重算。
- **「一按添加，停止位就缩一个音」**：画线改用"切片里的事件 id"后，若终点音没有独立事件就会少一格。
  现在画线列表**强制包含用户标的两个端点**（播放区间不动）。
- **「第二行线左侧缩进去了」→ 又「多出一段不演奏的线」**：先是"无条件顶到行首"（遇到**跳房子 1** 这种大间隔
  就把不演奏的整段也画上线，用户红框指出），现改为**只吸附小缺口**（缺口 < 约 2 个字宽才顶到行首）。
- **循环标志与竖头**：用户口径"有循环时用**循环标志代替端点**，没循环时用短竖线" ⇒ 两者**二选一**，
  且 ⟲ 坐在线的两端（垂直居中），不再挂在线下方。

### 修复：试听暂停续播的位置（`adj989`）

- 用户报「续播位置有点乱」。根因：`startTimers()` 里 `clock().start()` 会把 `base` **清零**，而 `resume()` 是
  "先 `seek(from)` 再 `startTimers`" ⇒ **暂停点被抹掉**。后果：① 续播后色块/高亮跳回开头（声音却是对的，
  因为音频另排）；② **下一次暂停取到小值** ⇒ 越暂停越乱。
- 现在：`startTimers(job, loopRangeMs, fromMs)` 在 `start()` **之后**再 `seek(fromMs)`；`resume()` 把 `from`
  传进去；新增 `practiceRangeMsRef` 记住段长，**循环中续播也能继续触发**（原来会断）。`stop()` 一并清零。

### 修复：变音记号与前倚音重叠（`adj988`）

- `7/$[6/]` 里降号 `b` 压住前倚音。用户口径：「两者共存时**倚音给升降调符让位**，由主音符往左依次是
  7、b、6/」。渲染器原来把前倚音右缘写死成"数字左缘 − 1×s"，没扣变音占位；现在扣掉 `accLead`（组内让位，总占宽不变）。

### 文档

- `docs/USER-GUIDE.md`（= 应用内「使用手册」 + 官网 `/manual/`）新增「**标记段（练一小段）**」整节：
  怎么标、怎么播、循环与 3-2-1 倒数、谱面怎么显示、跨行/反复怎么画、遍次下拉、停止音与连音线的口径、存在哪。
- `docs/SETTINGS-AUDIT.md`：登记三个新的 L1 存储键（`ijipu.practiceMarks.<docKey>` / `ijipu.practiceLoop` /
  `ijipu.practiceCollapsed`）与 `ijipu.draftNative`，并写明"标记段**不写进 `.jps`**、不随机器走"。

## [0.68.0] — 2026-10-18（**试听「标记段」**：把一小段标起来反复练——段选择 / 起始 / 停止 / 添加 / 删除 /
循环 / 3-2-1 倒数 / 谱面上的标记线与起止竖头，跨行与 `:|` 回跳都按**演奏顺序**画。**MINOR**）

> **版本判定（OP-02）**：**MINOR**（`0.67.3 → 0.68.0`）—— 新增一个完整能力（试听练习段），不是修补；
> 引擎 `packages/ijipu-engine` 新增公开 API（`resolvePracticeRange` / `slicePlaySequenceByRange` /
> `slicePlaySequenceByNoteRange` / `noteIdStringOf` / `extendRangeEndToSlurEnd`）⇒ 引擎包
> **`0.38.6 → 0.39.0`**（MINOR）；插件因**引擎同步 + 嵌入版跟随应用**发 **`0.42.0`**。

### 新增：试听「标记段」（`adj987`，用户需求原文见 `docs/ERRORS-LOG.md` E-2026-474）

- **按钮组**（试听区下方，**纯图标**）：`[▾] 标记段 [段 ▼] [⇤ 起始] [⇥ 停止] [＋ 添加] [－ 删除] [⟲ 循环]`，
  左上角 `▾` 可**收起整组**；收起后**展开按钮挪到歌名前**（不占行）。
- **下拉第一项恒为「无（演奏全曲）」且不可删除**；用户标记段按**文档身份**缓存（`ijipu.practiceMarks.*`，
  工作区 / 原生路径 / 文件名三种键），**不写进谱面**。
- **标记方式**：谱面点音符 → 按「起始」/「停止」→ 两端都标好后按「添加」。
- **谱面显示**：每行一条**青色细线**（不铺底色，避免抢播放色块）+ 起止**小竖头**；
  循环开启时两端加 **⟲**；**只在试听面板打开时显示**。
- **按段播放**：选了标记段 ⇒ 只播这一段；**循环**开启 ⇒ 到点重来，每遍之间**静默 3 秒**
  （用户口径：区分循环位置 + 喘口气）。
- **3-2-1 倒数**：开始与每次循环重来前，在**起始竖头左侧**画白底圆形倒数，倒数结束才出声；
  倒数途中按停止 ⇒ 立刻取消。
- **遍次消歧**：同一对起止因反复/跳跃对应多处时，按钮组出现「遍次 ▼（第 N 遍／含跳越）」，
  用户的选择存进标记 `pass`；默认优先**不含跳越**、且最早的那一处。
- **跨行/跨跳跃画线**：线不是"起止序号区间"，而是按**实际演奏到的音符 id 列表**（`practiceRangeIds`）
  逐行铺 ⇒ 起始在停止之后（`:|` 回跳）也能画对；竖头与倒数落在**实际演奏的第一个/最后一个音**上。

### 修复：标记段端点解析（`adj987g`~`adj987x`，用户逐轮实报）

- **"这段标记的音符在当前谱面里找不到"**：预览与试听各自排版，**页号/声部号可能不同** ⇒
  端点 id 不能只按整串精确比；改为「整串 → 组号+序号（**同声部优先**）」两级。
- **段层音符**（`{tp}`/`{bz}`/`{dsb}`）的序号是**结构化编码**（`decodeTpNoteId`/`decodeSegmentNoteId`）：
  之前"见到段基就判死" ⇒ 标在段层上的段落永远解析不出；改为**按解码三元组精确比**。
- **终点在序列里没有事件**时，按「同组 + 同声部 + 序号就近夹紧」兜底（终点取 ≤ 目标的最后一个，
  起点取 ≥ 目标的第一个），**不再退回全曲**。
- **停止音要完整播放**：切片会把"起点早于停止音结束时刻"的事件一并纳入，
  所以停止音的**附点 / 增时线**（并进它的时值）一定响完。
  **连音线不再自动判断**（用户 2026-10-18 最后口径：由用户把「停止」标在那条线的最后一个主音上）。
- **竖头/倒数画错行**：原来取"本页段内音符里最靠上的一条带"，跨 `:|` 回跳的段落会画到第 1 行；
  改为按**演奏顺序的首/末音**定位，且每页只画自己拥有的那一头。

### 清理

- 排查期间临时加在按钮组里的"解析读数"（几个音 / 多长 / 末音）与 `window.__ijipuPracticeMark()`
  只读自检**已全部移除**（用户要求：问题判断的显示部分不再显示）。

## [0.67.3] — 2026-10-18（**连音线三件事**：替谱段的附点贴紧数字、**反复跳回**的跨行连音线终于画出来、
"层数"改按**实际包含关系**算（不再把两层误判成三层）。**PATCH**）

> **版本判定（OP-02）**：**PATCH**（`0.67.2 → 0.67.3`）—— 三处都是"配件或判据修错了"，没有新增能力；
> 引擎 `packages/ijipu-engine` 有修复 ⇒ 引擎包 **`0.38.5 → 0.38.6`**（PATCH）；
> 插件只因**引擎同步 + 嵌入版跟随应用**而发 **`0.41.9`**（PATCH）。

### 修复：替谱段 `{tp …}` 里**附点偏靠右、贴上 `&ykh` 右括号**（`adj982`，用户截图）

- **现象**：`( 12.)`、`13.)` 的附点被推到数字右边很远，几乎碰到右括号。
- **根因**：`{tp …}` 写在**歌词行 `C:`** 里 ⇒ 走**段层路径**。段层给各分量取 x 有两种写法、都会把附点推开：
  · 替谱/叠加层：分量 x 一律走**拍位栅格**（附点那 0.5 拍被段层拉伸推到很右）；
  · bz/dsb 段块：把格内余白**三等分**（左/数字与附点之间/右各一份）—— 格子一宽，"数字与附点之间"那份跟着变大。
- **改**：两条路径都改成**附点贴紧数字右缘**，净距用主旋律同一个函数 `DOT_AFTER_DIGIT_GAP`；
  bz/dsb 那条**只挪附点、不动数字的 x**（段层与主旋律的同拍左缘对齐不能被破坏）。
  实测（字号 13）：数字 x=242.90、附点圆心 **255.00** = `242.90 + 8.06(数字槽) + 2.60(间隙) + 1.44(半径)` ✓。

### 修复：**反复跳回**的连音线不画、还报括号错（`adj983` / `adj983b`，用户实报）

- **用户口径**：「最后一个 Q 行的 `(6/[5/]` 因为 `:|` 再跳回 `|:` 接着第一个 Q 行的 `6/)`，
  因此 `(6/[5/]` 的连音线还是有效的跨行连音线，**还是要画，且接到第一个 Q 行**」。
- **根因**：线性扫描下这一对括号是**反的** —— 先遇到首行 `|: 6/)` 那个 `)`（栈空 ⇒ 判"多了一个 `)`"），
  再遇到末行 `(6/[5/]`（到谱末仍未闭合 ⇒ 判"`(` 没有对应的 `)`"）；布局画跨行线的分支只认"下一行"，
  "末行 → 首行"倒着的行号一条都不画。
- **改**：`|:` 之后遇到的**第一个 `)`** 记成"跳回闭合"候选（**哪怕它同时也闭合了反复之前那条 `(`** ——
  用户真谱里前奏行末尾与反复体末尾两处 `(6/[5/]` **共用**这个 `)`）；谱末按候选配成 `wrap` 对，
  跨行分支放行倒序行号（末行画到行末、首行从左边距接到该音）。判据窄：`|:`、`:|`、`(` 得真锚到音符。
- 实测（用户真文件 `敕勒歌.jps`）：`wrap` 对 `{start:223, end:137}`，两半都在画。

### 修复：连音线"嵌套层数"算错 —— 两层被算成三层（`adj984`，用户追问）

- **用户原话**：「这 4 个告警的连音线都是正确的，**你是怎么计算为 3 层的？**」
- **根因**：`depth` 取的是"**打开那一刻**栈里还有几个 `(`"。而"等跳回闭合"的那条 `(` 会一直挂在栈上直到谱末
  ⇒ 后面每条括号的深度都被**顶高一层**，两层的正确写法被算成三层、被"最多两层"判据丢掉并告警。
- **改**：深度改按**实际包含关系**算（某条被几条别的连音线包在里面）；`houseTie`/`wrap`（接续类）与
  退化对（`(3)` 这种"上一段结束、下一段开始"的连接点）不参与计数。实测真谱：**0 条告警**，
  深度分布 `{0: 55, 1: 9}`（最深两层，与用户口径一致）。

## [0.67.2] — 2026-10-18（**桌面/文档/下载里的谱终于会说"为什么读不到图" + 倚音三处排版口径**：
① 用户实报「PC 端，`.jps`、背景放**桌面**，打开 `.jps`，第一次背景不显示；新工作区加入一次后就可以显示了」——
根因是 **Chromium 的内置敏感目录名单**：`showDirectoryPicker()` 对**桌面 / 文档 / 下载**三个目录
**直接抛 `AbortError`**，且与"用户取消"**同码**（我们区分不出来），而桌面壳"双击 / 原生打开"那条路
**以前根本没问过目录** ⇒ 全静默。现在：新增纯判据（只看**直接父目录**），命中就弹确认条把原因说清
（「浏览器（Chromium）不允许网页授权桌面 / 文档 / 下载这三个目录…请把谱和图换个文件夹，或改用工作区」），
两个按钮「知道了」/「改用工作区」；设置页签那条按钮同判据；"被取消"那句也补上了这个可能。
② 用户口径（倚音字号）：「6.50（= 0.5 × 主音符）→ **2/3 × 主音符**」；
③ 用户口径（倚音减时线）：「第一条与主音符数字上沿同高 143.9 → **2/3 主音符高**」、
「**第二条间距 = 1.5×s**」。**PATCH**）

> **版本判定（OP-02）**：**PATCH**（`0.67.1 → 0.67.2`）—— 一条"把静默失败说清楚"的提示 + 三条排版口径，
> 没有新增能力、也没有新增公开 API ⇒ 走 PATCH。引擎（`packages/ijipu-engine`）本轮有**排版口径变更**
> ⇒ 引擎包 **`0.38.4 → 0.38.5`**（PATCH）；插件只因**引擎同步 + 嵌入版跟随应用**而发 **`0.41.8`**（PATCH）。

### 修复：谱放在**桌面 / 文档 / 下载**里时背景图读不出来，且**一句提示都没有**（`adj979`，用户实报）

- **现象**（用户原话）：「PC 端，`.jps`、背景放**桌面**，打开 `.jps`，**第一次背景不显示**；
  新工作区加入一次后就可以显示了」。
- **根因**：**Chromium 内置敏感目录名单** —— `showDirectoryPicker()` 对**桌面 / 文档 / 下载**三个目录
  **直接抛 `AbortError`**，而它与"用户取消"**是同一个错误码**（区分不出来 ⇒ 只能表现为"点了没反应"）；
  更关键的是**桌面壳"双击 / 原生打开"那条路**（`openExternalFiles`，有真实路径、没有 `AssetFileRef`）
  **以前根本没问过目录** ⇒ 连"要不要授权"都不提，**全静默**。
- **做法**：
  · 新增纯函数 `store/assetDirSensitive.ts`：`parentDirNameOf` / `sensitiveDirLabelOf` —— 只判**直接父目录**
    是不是 `Desktop` / `Documents` / `Downloads`（ASCII 名、大小写不敏感、Windows 与 POSIX 分隔符都认、
    OneDrive 接管后的 `…\OneDrive\Desktop` 也命中）。⚠ 只判直接父目录：Chromium 只拦那三个目录**本身**，
    **桌面的子目录是选得动的**；
  · `assetDirAuth.askSensitiveDirOnNativeOpen()` 由 `docStore.openExternalFiles` 调用：命中就弹**确认条**
    把原因说清，按钮 =「知道了」/「**改用工作区**」（后者直接把底栏切到工作区面板）；
  · `askAssetDirOnOpen` / `requestAssetDirNow` 也带 `nativePath`：**敏感目录下不再去弹那个注定失败的
    选择器**（省得用户以为程序坏了），设置页签按钮改为就地说明原因；
  · `authDirCanceled` 补一句括注（谱在桌面/文档/下载里时浏览器不允许授权这三个目录）——
    覆盖"网页端拿不到路径、无法提前判断"的那一档。

### 变更（排版口径）：倚音的字号、第一条减时线、减时线间距（`adj980` / `adj981`，用户要求）

- **倚音字号**：`0.5` → **`2/3` × 主音符**（13 号：6.50 → **8.667**）。
- **第一条减时线**：原来"与主音符数字上沿同高"（13 号 143.9）→ **主音符墨迹高的 2/3 处**
  （`基线 − 0.8×字号×2/3`；13 号 **147.40**、18 号 **150.20**）。
  ⚠ **连带**：减时线下来后**倚音数字必须跟着下来**（数字基线改锚 `beamTop`），否则线会**横穿数字墨迹**
  （实测旧锚点 143.90 落在倚音数字墨迹底 146.04 **之上**）。
- **减时线间距**：`1.2×s` → **`1.5×s`**（13 号 0.867 → **1.083px**；18 号 1.2 → **1.5px**）。
  低八度点与连接弧线起点都按"最后一条线底"算 ⇒ **自动跟随**。
- **另一处连带（防误伤）**：**方框小节序号**原先借 `GRACE_SIZE_RATIO`（"与倚音一样大"再 ×3/4），
  倚音调到 2/3 会让**序号一起变大**（框变大还会牵动布局避让）⇒ 拆出独立常量
  `BAR_NUMBER_SIZE_RATIO = 0.5`，**序号保持原样**。

## [0.67.1] — 2026-10-18（**标题口径定稿：只显示文件名 + 状态栏版本号补上日期与指纹**：
① 用户口径「**直接显示文件名**，壳有加应用名就加，没有的就只显示文件名，重复显示反而不美」——
标题从 `文件名.jps - 爱记谱 iJipu` 收成**只有文件名**（`望月.jps`）。缘由是实测发现**安卓已安装 PWA
（WebAPK）的窗口标题栏**自己会拼 `<manifest name> - <页面标题>`，我们无论把应用名放前还是放后都会重复一次
（`爱记谱 iJipu - 望月.jps - 爱记谱 iJipu`）；而应用名本来就该由**显示它的那一层**决定要不要显示。
沿革：`adj621` 带版本 → `adj971` 文件名+应用名 → `adj977` 按宿主分档 → **`adj978` 只有文件名**。
② 用户口径「状态栏的版本号将**日期、指纹**也加上呀」+「放在**官网链接的左边**」——状态栏那格从
`v0.67.0` 改成 **`v0.67.1 (日期 @commit)`**（日期/指纹弱一档、窄屏 ≤720px 自动收起只留版本号），
并挪到「官网首页」链接的左边。**PATCH**）

> **版本判定（OP-02）**：**PATCH**（`0.67.0 → 0.67.1`）—— 本轮全是**显示口径调整**（标题、状态栏），
> 没有新增能力，也没有引擎改动 ⇒ 按 `docs/VERSIONING.md` 走 PATCH。
> 引擎（`packages/ijipu-engine`）**未改动** ⇒ 引擎包仍 `0.38.4`；插件只因**嵌入版跟随应用**而发
> **`0.41.7`**（PATCH）。

### 变更（口径）：应用标题 = **只有文件名**（`adj978`，用户拍板）

- **用户口径（2026-10-18）**：「那就不纠结了，**直接显示文件名**，壳有加应用名就加，没有的就只显示文件名，
  **重复显示反而不美**」。
- **为什么不再拼应用名**：实测（`adj977`）出安卓已安装 PWA 的窗口标题栏格式是
  `<manifest 的 name>` + ` - ` + `<页面标题>`，而 `public/manifest.webmanifest` 的 `name` 就是
  `爱记谱 iJipu` ⇒ 我们**无论**把应用名放前面还是后面，在手机上都会重复一次。
- **落点**：`brand/version.ts` 的 `appTitleOf(fileBase)` 直接返回 `文件名.jps`（防御性剥 `.jps`、
  空名兜底 `未命名.jps`）；`App.tsx` 调它时**不再有第二参数**；`adj977` 的 `omitAppName` 分档
  与 `isStandalonePwa()` / `isCoarsePointerDevice()` 那套判断**一并删掉**（不留死开关）。
  `APP_TITLE_PREFIX` 作为品牌串保留，但**不再进标题**。
- **各宿主现在的显示**：安卓已安装 PWA ⇒ `爱记谱 iJipu - 望月.jps`（外壳加的）；桌面壳窗口标题栏 /
  浏览器页签 / Obsidian 插件页签 ⇒ `望月.jps`。

### 变更：状态栏版本号显示「版本 + 日期 + 指纹」，并挪到「官网首页」链接左边（`adj975`，用户要求）

- **用户口径**：「状态栏的版本号将**日期、指纹**也加上呀」+「另外，放在**官网链接的左边**」。
- 可见 = **`v0.67.1 (日期 @commit)`**（三段，与 `APP_VERSION_FULL` 同口径），悬停 `title` 仍是完整串；
  位置在 `footer-spacer` 之后、`footer-site`（官网首页）之前；日期/指纹那一段用 `.footer-version-meta`
  包着、**颜色弱一档**，**窄屏（≤720px）`display: none` 收起**（信息不删、只是不占位，完整串仍在 `title` 上）。
- `brand/version.ts` 转出 `APP_BUILD_DATE` / `APP_COMMIT`，组件**不去 import 生成物** `gen/buildInfo`。

### 文档

- `docs/ERRORS-LOG.md`：`E-2026-463`（安卓 PWA 的标题栏会拼应用名）、`E-2026-464`（状态栏版本号）、
  `E-2026-465`（标题最终口径＝只有文件名）。其中 `E-2026-463` 里也记了一次**弯路**：
  曾按"文件名带应用名"猜着改（`adj976`）并被用户否掉，已 `git revert`（`ecab52b`）。

## [0.67.0] — 2026-10-18（**连音线"没画出来"从此看得见 + 输入条默认开关收口 + 保存对话框列表内滚**：
① 用户实报「`Q: (4/ 6/ | (2'- 2'/) 1'/ (y7/ 6/ 3/) | 5)` 这一段里，内层的 1 个连音线和 1 个等时值连音线
都没有画出来」——查下来**根因不在这一段**，而是**上一行多了一个 `(`**：它让嵌套整体深了一层，而引擎有条
"最多两层嵌套"的渲染上限，更深的配对会被**静默丢掉**（三处全静默：层数上限、谱末悬空的 `(`、多出来的 `)`）；
⇒ 现在**全部改成告警**（指出是**哪一个 `(`**、带"正确写法"），并把**连音线配对抽成引擎里唯一一份纯函数**
（应用问题面板 / Obsidian 插件 / 命令行 `lint` 三处**零改动**同时可见）；顺带发现并修掉**示例谱《茉莉花》
与两处文档示例从发布起就少写的一个 `)`**（那条连音线一直没画过）。② 用户口径「PC 端默认输入条设为**关闭**，
手机端默认设为**开**」——旧默认把"窗口 ≤1024px"也算成"该默认打开"，于是 PC 拉窄窗口 / 插件窄侧栏里
也会默认弹出输入条；现在只看"是不是真手机/触屏"。③ 用户截图实报「插件，保存到工作区对话框，目录列表，
目录较多时，使用列表内滚动，不要整个对话框滚动」——`flex:1` 的父链没有高度约束 ⇒ 列表被撑高、**整框去滚**
（实测改前整框溢出 804px、"取消/保存"被推到视口外）；改用 `Modal fill` 让**列表**成为滚动容器。**MINOR**）

> **版本判定（OP-02）**：**MINOR**（`0.66.0 → 0.67.0`）—— 有**新增能力**（连音线"没画出来"现在会**告警**，
> 且 `ParseResult` 多出 `slurPairs` 这份公开数据）⇒ 按 `docs/VERSIONING.md` 走 MINOR（另两条是修复与
> 默认值收口，单独看只够 PATCH，取大者）。引擎（`packages/ijipu-engine`）本轮**行为变了但没有新公开能力**
> ⇒ 引擎包 **`0.38.3 → 0.38.4`**（PATCH）；插件只因**引擎同步 + 嵌入版跟随应用**而发 **`0.41.6`**（PATCH）。

### 新增：连音线"没画出来"会告诉你 —— 配对收成唯一一份 + 三条告警（`adj973`，用户实报）

- **现象**（用户原话）：「`Q: (4/ 6/ | (2'- 2'/) 1'/ (y7/ 6/ 3/) | 5)` 这一段里，内层的 1 个连音线
  和 1 个等时值连音线都没有画出来」；用户后来自己发现是**上一行多了一个 `(`**。
- **根因（量出来的，不是"跨行超限"）**：配对是 LIFO 栈（栈跨行保留），而**渲染层数上限**（`adj91`：
  `depth < 2`，最多两层）在弹栈时把更深的配对**直接丢掉**：
  · 多出来的 `(` 让整栈深度 +1 ⇒ 内层两条落到 `depth 2/3` ⇒ **静默丢弃**（一条都不画）；
  · 最后那个 `)` 配掉的是 `depth 1` 那条 ⇒ 画出的是**配错**的一条（`4/`→`5`）；
  · 行首那个多余的 `(` 从头到尾**没人关**，也静默消失。
  实测（用户那份、默认版式）：干净写法画出 3 条（外层 depth 0 + 内层 2 条 depth 1，其中等时值那条带数字 3），
  多一个 `(` 之后只剩 1 条。另外**解析器对 `(` `)` 没有任何配平校验**（`"`、`}`、`]` 都有，唯独连音线括号没有）。
- **做法（用户拍板「ⓐ+ⓑ，都按告警」）**：
  · **ⓐ 因嵌套超过两层而没画的连音线 → 告警**；**ⓑ 谱末仍未闭合的 `(` / 多出来的 `)` → 告警**；
  · 告警都带 `hint`（"正确写法"）与**精确到括号字符**的行列锚点（实测第 6 行第 13 列 / 第 27 列、第 5 行第 4 列）；
  · 把**连音线配对**从 `layout/index.ts` 抽成**唯一一份**纯函数 `parser/slurPairs.ts`，由 `parseJps()` 调用一次：
    `pairs` 给布局算几何、`problems` 并进 `parseResult.errors`；布局改为 `result.slurPairs ?? []` 消费；
  · 重构**不改几何**：用户那份与干净写法在 `space`/`duration` 两种模式下，弧线端点/`y`/`depth`/`style`
    与重构前**逐字一致**。
- **闸门顺手抓出的真问题（一并修掉）**：`public/samples/茉莉花.jps` 第 8 行 `(1'/ 6/` **少一个 `)`**；
  `docs/SYNTAX.md` §五示例与 `docs/PLUGIN-GUIDE.md` 里同一段（抄自示例谱）同样少一个 `)`。

### 变更（口径）：输入条默认开关 = PC 关、手机开（`adj974`，用户要求）

- **用户口径（2026-10-18）**：「PC 端默认输入条设为**关闭**，手机端默认设为**开**」。
- 旧默认是 `isCoarsePointerDevice() || detectNarrow()`（"触屏**或**窄屏"）⇒ **PC 把窗口拉窄、或在 Obsidian
  的窄侧栏里**打开时会**默认弹出输入条**。现在只看 **`isCoarsePointerDevice()`**（粗指针 + UA 兜底，
  **不含窗口宽度**），并删掉那个只此一处用的 `detectTouch()`。
- ⚠ **只影响"没存过值"的首次默认**：用户手动开/关过就按 `ijipu.showScriptPad` 走（不覆盖用户的选择）。

### 修复：「保存到工作区」对话框目录多时**整框在滚**（`adj972`，用户截图实报）

- **现象**：用户原话「插件，保存到工作区对话框，目录列表，目录较多时，使用列表内滚动，不要整个对话框滚动」。
- **根因**：`.modal` 自己就是 `max-height:80vh; overflow:auto`（整框可滚），而 `.save-as-list` 的 `flex:1`
  在**父链没有高度约束**时**不生效** ⇒ 列表被目录条目撑到自然高 ⇒ 溢出部分由**整个对话框**去滚。
- **解法**（沿用项目里既有那一套）：`SaveAsDialog` 的 `Modal` 加 **`fill`**（`.modal` 变 flex 列 +
  `overflow:hidden`、`.modal-body` 变受限 flex 列），`.save-as` 参与那条链（`flex:1; min-height:0`，
  去掉原来的 `min-height:300px`），列表 `overflow-y:auto`。**实测**：改前整框溢出 **804**、列表 0、
  按钮底 **1591**（视口 900 ⇒ 被推出屏幕）；改后整框 **0**、列表 **804**、按钮底 **787**（可见）。

### 文档

- `docs/SYNTAX.md` §2.7 新增"**括号必须成对，且嵌套最多两层**"（三种写法 → 会出现什么 的对照表 + 排查顺序），
  排错表那一行补上"括号多写/漏写"这一因。
- `docs/ERRORS-LOG.md`：`E-2026-460`（保存对话框整框滚）、`E-2026-461`（连音线静默）、
  `E-2026-462`（输入条默认开关）。
- `docs/SETTINGS-AUDIT.md`：标注 `detectNarrow` 只服务"布局走窄屏形态"，不再参与输入条默认。

## [0.66.0] — 2026-10-18（**"文件方式"打开的谱能读相对路径图 + 标题口径反转 + 两处排版修复**：
① 用户实报「拖入 / 文件选择器打开的 `.jps` 里，**文件方式**的相对路径背景图找不到」——
根因是浏览器**不给文件句柄的父目录**（Web 硬限制），而"基准"只有工作区 / `nativePath` / 无这三态
⇒ 现在多一档"**用户额外授权的那份谱所在目录**"（打开后立刻在顶部确认条问一句，点「授权所在文件夹」
那一下才是合法手势；句柄存 IndexedDB 跨会话复用，采信判据是"所选目录里同名 `.jps` 的字节数 +
修改时间都对得上"），设置页签里也就地给按钮；
② 用户口径「壳端、PWA 标题、网站页签、插件的嵌入版 ijipu 的标题信息改为 **`文件名.jps - 爱记谱 iJipu`**，
而版本信息显示在**状态栏的右侧**、**官网首页的左边**」——`adj621` 的"标题里带版本"整条反转，
标题改用 `appTitleOf(文件名)`（且**跟着换文件变**），版本落到状态栏右侧（悬停看完整串）与首页左侧徽标；
③ 用户截图实报「`&ds` 与小节线序号重叠了，如果小节线上下有元素重叠，应该要能够识别，上下错开」——
线下方记号的判据与几何收敛进 `spacing.ts`，序号方框**上下错开优先、下方塞不下才左右错开**
（`x` / `yBarBottom` 口径不变）；④ 两条小节序号口径补完 + 确认条排版（行首那一档统一挪到上一行行末，
含 `Q` 行以 `|/` 开头的写法；末尾"空段串"一律不编号；确认条改成"文字在上、按钮在下面一排"）。**MINOR**）

> **版本判定（OP-02）**：**MINOR**（`0.65.0 → 0.66.0`）—— 有**新增能力**（"文件方式"打开的谱可**授权一次所在文件夹**
> 来读相对路径的图）⇒ 按 `docs/VERSIONING.md` 走 MINOR（其余三条只是修复/口径调整，单独看都只够 PATCH，取大者）。
> 引擎（`packages/ijipu-engine`）本轮有**实质修复**（序号与线下方记号的避让、`localAssetRefs`、线下方记号几何收敛）
> ⇒ 引擎包 **`0.38.2 → 0.38.3`**（PATCH）；插件只因**引擎同步 + 嵌入版跟随应用**而发 **`0.41.5`**（PATCH）。

### 新增：用"文件方式"打开的谱，授权一次所在文件夹就能读相对路径的图（`adj969`，用户实报）

- **现象**（用户原话）：「拖入 / 文件选择器打开的 `.jps` 里，"文件方式"的相对路径背景图找不到。」
- **根因**（三处叠加，详见 `docs/ERRORS-LOG.md` 的 `E-2026-455`）：
  ① `src/App.tsx` 算"资源基准"只有三态（工作区绑定 / `nativePath` 目录 / 都没有），**没有"文件句柄"这一档**；
  ② 更根本的是 **Web 的硬限制**：`FileSystemFileHandle` 上**没有任何"我在哪个目录"的 API** —— 浏览器不给父目录；
  ③ 失败提示只在「设置 → 水印 / 背景」页签里（`adj965` 刻意不弹 Toast，怕重排刷屏）⇒ 用户既没图、也没提示。
- **做法**：
  · `AssetBase` 多两档：`{kind:'picked'}`（用户额外授权的"本谱所在目录"）与
    `{kind:'fileNoDir'}`（有文件没目录 ⇒ 报"授权一下就行"，不再是"请先保存本谱"那种答非所问）；
  · 新增 `src/store/assetDirAuth.ts` + `fileHandleDb` 的 `assetDir` 键：句柄存 IndexedDB、**跨会话复用**；
    **采信判据**：在所选目录里按同名取文件，要求**字节数 + 修改时间**都与当前这份 `.jps` 一致才认
    （否则会静默画出另一个目录里的同名图，比不显示更坏）；解析缓存键含目录身份；
  · **⚠ 实测改写了一条口径**：打开之后再**直接弹**文件夹对话框做不到 —— `showOpenFilePicker()`
    已经把那次"用户手势"**用掉**了（`verify:app-ui` 里实测 `navigator.userActivation.isActive === false`）
    ⇒ 真浏览器里必被 `SecurityError` 拒。改成：**打开后立刻在顶部确认条问一句**，用户点
    「授权所在文件夹」那一下才是合法手势（选「暂不」则退回"只在设置页签里提示"）；
  · **桌面壳同一档**：PC 的「打开…」在桌面壳里也走 `showOpenFilePicker`（`TopBar.runOpenSmart`），
    WebView2 也有目录句柄 ⇒ `desktopAssetReader` 遇到 `picked` 时复用网页版那条下钻通道。
- **闸门**：`smoke` 新增 6 条（含负对照：`picked` 与 `workspace` 的**下钻语义必须不同**、白名单与 `..` 越界照旧拦、
  `needDir` 提示与"尚未保存"分开、**缓存键必须含目录身份**）；`verify:app-ui` 新增 7 条真点
  （含"真点按钮时手势为真"与"选错目录不采信"两条负对照、以及"授权后背景图真的画出来（data URI）"）。

### 变更（口径）：应用标题 = `文件名.jps - 爱记谱 iJipu`，版本移到状态栏右侧与官网首页左侧（`adj971`，用户要求）

- **用户口径（2026-10-18）**：「壳端、PWA 标题、网站页签、插件的嵌入版 ijipu 的标题信息改为
  **`文件名.jps - 爱记谱 iJipu`**，而版本信息显示在**状态栏的右侧**、**官网首页的左边**」。
- **⚠ 这是一次口径反转**：`adj621`（v0.36.0）当时的用户要求正是"**标题里带版本**，方便在 OS 任务栏 /
  Alt+Tab / 浏览器页签一眼看出当前是哪一版"，并为此建了 `APP_TITLE_FULL` 与三道断言；
  现在同一处的要求反过来（标题要能区分"这是哪一份谱"）。⇒ 旧常量 **删除**，改出 `appTitleOf(文件名)`；
  `smoke` 的 `[146]` 那一组**按新口径重写**（含"旧口径的标题判假"这条负对照），不是放宽（见 `E-2026-459`）。
- **四处宿主共用一份**：桌面壳窗口标题（`core.invoke('plugin:window|set_title')`）、PWA 窗口/页签、
  网页版页签（都是 `document.title`）、Obsidian 插件嵌入版（同一份应用产物）。
  ⚠ effect 依赖从 `[]` 改成 `[fileName]` —— **换文件 / 另存为 / 新建都要跟着改标题**
  （旧实现只在 mount 时写一次，换文件后标题会停在旧名字上）。
- **版本的新落点**：① 应用**状态栏右侧**（可见 `v0.66.0`、悬停完整串 `v0.66.0 (2026-10-18 @abcdef01)`）；
  ② **官网首页左侧**（顶栏品牌名右侧的胶囊徽标，仍是 `data-app-version` 占位）；
  ③ 应用「关于」框照旧显示完整版本串（未动）。

### 修复：`&ds`（D.S.）与小节序号方框重叠（`adj970`，用户截图实报）

- **现象**：用户截图里那个细黑框就是**序号方框**，斜体 `D.S.` 压在框里、数字被盖住；
  上面那个 `2/4` 是同一条线上的备注 `"p:2/4"`（画在**线上面**，不参与本次冲突）。
- **根因**：两者都挂在小节线正下方，而 y **各算各的** —— 序号方框由**布局端**给
  （`yBarBottom + BAR_NUMBER_BOTTOM_GAP`），线下方文本记号（`&fine` / `&dc` / `&ds`）由**渲染端现算**
  （`yBottom + 9.8s`），**布局端根本不知道有这个记号**。实测（默认版式）：记号墨迹 ≈`[158.9…165.6]`、
  方框 ≈`[158.6…166.3]` ⇒ 完全重叠。
- **做法**：把"线下方记号"的判据与几何**收敛进 `spacing.ts`**（`hasBarDownMark` / `barDownMarkLabel` /
  `barDownMarkFontSize` / `barDownMarkBaselineY` / `barDownMarkInk` / `barDownMarkSpan`），渲染画字与
  布局避让消费同一份；让位顺序 = **上下错开优先**（用户口径），**下方放不下才左右错开**（往左让）。
  `PlacedBarNumber` 多 `yDrop` / `xShift` 两个量，**都不改 `x` 与 `yBarBottom` 的口径**
  （`adj906` / `adj967` 两条断言照旧成立）。
- **⚠ 为什么"上下错开"有时做不到（实测结论）**：默认版式下"线底 → 歌词墨迹上沿"只有 **14.6px**，
  而"记号 6.7 + `LAYER_GAP` 2 + 方框 7.7 = 16.4px" ⇒ **竖着塞不下**（硬让会压歌词 3.1px）；
  而"给这一行撑高"直接违反 `adj625c` 的用户口径（「**序号算在曲部行自己的空间里，显隐不得影响排版**」）
  ⇒ 只剩"左右错开"。**有歌词 ⇒ 左右错开；无歌词（下方有余量）⇒ 上下错开。**

### 修复：小节序号两条口径补完 + 确认条排版（`adj967d` / `adj967e`，用户实报）

- `adj967d`：**行首那一档序号统一挪到上一行行末小节线**下 —— 此前"Q 行以小节线开头"
  （`Q: |/&hs 2' …`、`Q: | 1 2 …`）会解析出一个"行首空 seg"，行首埋点不触发 ⇒ 序号留在左边距上；
  实测用户那份谱：改前 `20@50`（左边距），改后 `20@544.9`（上一行行末线）。同时**末尾"空段串"一律不编号**
  （`… 4 | |` 这类幽灵末小节不再画方框）。
- `adj967e`：确认条改为**"文字在上、按钮在下面一排"**（用户截图实报原布局难看）。

### 清理 / 构建期

- 删除 `APP_TITLE_FULL`（口径反转后不再需要；`smoke` 里有"它不许再出现"的反向判据）。
- `vite.smoke.config.ts` 关掉 tree-shaking：绕开 **rolldown 8 在多入口 + "引擎入口死再导出"上的 panic**
  （`SymbolRef … is not in any chunk`；往那张模块图里多挂**任意**一个模块就必现，与功能改动无关；
  只影响测试产物，应用本体 `vite.config.ts` 不受影响。见 `E-2026-456`）。
- `verify-app-ui.mjs` 两条"合成点击"教训：`el.click()` **不产生用户手势**（要真有手势必须走 CDP
  `Input.dispatchMouseEvent`），且真鼠标点击要求元素**在视口内**（可滚动底栏里要先 `scrollIntoView`）。

## [0.65.0] — 2026-10-17（**拖放打开 + 两处排版/交互修复**：① 用户要求「能否把 `.jps` 从文件管理器**拖进应用**打开」—
**桌面壳走 Tauri 原生拖放**（拿到真实路径，直接复用双击关联那条链：能写回原文件、能轮询外部改动、无需授权弹窗），
**网页 / PWA 走 HTML5 拖放 + `getAsFileSystemHandle()`**（Chromium 给**可写句柄**，与「打开」同一档；Firefox/Safari 只读载入）；
插件嵌入版本轮不做（跨源 iframe 拿不到路径与可写句柄）。② 用户两条小节序号口径：**行首的序号方块挪到上一行行末小节线**下
（两处是同一条边界、行末那侧有线可依）、**最后一条小节线后面没有小节就不画**（末尾多一个小节线造出的"幽灵末小节"不再编号）。
③ 差异框的**块操作条不再吃掉"改动那一行"**（用户截图实报"看不到两侧各修改的是什么"）。引擎有实质修复 ⇒ 引擎包 `0.38.2`，
插件随 `vendor/engine` 同步发 `0.41.4`（嵌入版跟到 0.65.0）。**MINOR**）

> **版本判定（OP-02）**：**MINOR**（`0.64.0 → 0.65.0`）—— 有**新增能力**（拖放打开）⇒ 按 `docs/VERSIONING.md` 走 MINOR
> （两处修复本身只够 PATCH，但同批含新能力，取大者）。
> 引擎（`packages/ijipu-engine`）本轮**有小节序号落点的实质修复** ⇒ 引擎包 **`0.38.1 → 0.38.2`**（PATCH）；
> 插件只因**引擎同步 + 嵌入版跟随应用**而发 **`0.41.4`**（PATCH）。

### 新增：把 `.jps` 从文件管理器拖进窗口就能打开（`adj968`，用户要求）

- **桌面壳（Tauri/WebView2）**：接 `WindowEvent::DragDrop` —— `Enter` 发 `ijipu://drag-hover`（供高亮层）、
  `Drop` **复用双击关联那条链**（`queue_open_paths` + `ijipu://open-files`）⇒ 真路径 ⇒ **能写回原文件**、
  能参与外部改动轮询、不需要授权弹窗。
  ⚠ 桌面端**故意不监听页面里的 HTML5 拖放**：WebView2 默认由原生层接管（Tauri `dragDropEnabled` 默认 `true`），
  页面里的 `dragover/drop` 收不到 —— 两条实现，各配判据（按能力降级的老口径）。
- **网页 / PWA**：整窗拖放 + 高亮层「松开即打开「xxx.jps」」。**Chromium** 用
  `DataTransferItem.getAsFileSystemHandle()` ⇒ **可写句柄**（与「打开」同档：写回 + 轮询 + 持久授权）；
  **Firefox / Safari** 只有 `File` ⇒ 读入内容（提示里说明"保存请用另存为"）。
  两条铁律：**必须 `preventDefault()`**（否则浏览器把拖进来的文件当成"导航到该文件"、应用页被替换掉）、
  **句柄必须在 drop 事件里同步收集**（`DataTransferItemList` 返回后即被脱敏）。
- **交互口径**：只认 `.jps`（大小写不敏感）、一次拖多个**只打开第一个**（其余如实报数）、
  非 `.jps` **什么都不做**；当前文档**有未保存修改时先问一句**（与「新建」同一套确认条）——绝不静默丢编辑。
- **顺带收口**：新增 `docStore.adoptDoc(...)` —— "把一份内容装载成当前文档"此前在"打开对话框"与"上传降级"里
  各写了一遍，拖放再来一遍就是第三份 ⇒ 三处入口共用一处实现。

### 修复：小节序号的落点（`adj967`，用户两条口径 + 一张截图）

- **行首 ⇒ 挪到上一行行末小节线**（用户口径："两处实际都指向同一个小节，且行末固定有小节线，会更直观"）：
  实测夹具（3×4 密集小节、间隔 3）里 9 号由 `x=50`（= 左边距，其上**没有线**）挪到 `x=544.8`（上一行那条真线），
  y 同步降到上一行线底；示例谱《茉莉花》的 4 号由 `60` 挪到 `534.8`，而行内的 8/12 号**一动没动**。
  兜底：**全曲第 1 小节**（没有上一行）仍留在边距线；**跨页也挪**（用户选定）；碎片行（超长小节续行）不写行末线 ⇒ 再下一行退回行首。
- **最后一条小节线后面没有小节 ⇒ 不画**（用户截图：终止线 `‖` 下面挂着一个多余号码）：根因是**幽灵末小节** ——
  源码末尾多写一个小节线（`… 4 5 6 7 | |`）时解析出的**末尾空 seg 也被编号**（`barOrdinalsOf` 只把"组首空 seg"判 null），
  而那条空小节只有 ~11px 宽，方框看着就"挂在最后那条线上"。现在"**本组最后一个 seg 且没有音符**"不编号、不画框；
  夹在**中间**的空小节照旧编号（有负对照守着）。

### 修复：差异框里"改动那一行"被块操作条吃掉（`adj967c`，用户截图实报）

- **现象**：差异框里"有变化处看不到两侧各修改的是什么，遮住了" —— 第 7 行（本次唯一改动行）整行不见了。
- **根因**（`adj966f` 引入的实现缺陷）：块操作条与"块首那一行"被做成了**同一条 item**，渲染端提前 `return` ⇒
  **那一行从来没被渲染**；单行改动块的改动行正好就是块首行 ⇒ 用户看到"操作条取代了内容"。
- **修法**：先画操作条、紧接着画它下面那一行（两条独立 DOM，`bar → 该行` 顺序两栏一致 ⇒ 同步滚动与逐行对齐不受影响）。
- **判据**（`verify:app-ui` 新增两条真点）：**改动的行必须可见**（左栏含本地版、右栏含外部版，且两边互相不含对方版本）、
  **操作条与代码行不重叠**（`getBoundingClientRect()` 逐对比较）—— 源码级断言守不住这种"内容被吃掉"。

### 验证

- `npm run smoke` **ALL SMOKE TESTS PASSED**：新增 `[178] adj967` 十一条（两条布局路径各 3 条：正例/负对照/兜底 +
  幽灵闸 + "中间空小节照旧编号" + "只落在小节线上"的不变式 + 接线与负对照）与 `[179] adj968` 六条
  （纯判据 4 条含负对照 + 两端接线与负对照）；`adj625` 那条"每个行首小节都落在边距线上"的旧断言按新口径重写；
  `adj966` 那两条"打开记基准"的接线断言按 `adoptDoc` 新口径重写（句柄仍必须带 mtime 且必须真的传进来）。
- `npx tsc -b` 0 错；`npm run lint` 56 警告 / 0 错（与改动前同数）；`npm run build` 通过；
  `npm run verify:app-ui` **56/56**（新增五条**真拖**：`dragover` 被拦 `defaultPrevented === true`、覆盖层带文件名、
  真打开、脏文档先问一句且确认前内容不变、非 `.jps` 什么都不做）；`npm run verify:site` 240/0；`cargo check` 通过。
- ⚠ **未在真机验证**：**桌面端"从资源管理器拖进窗口"这一下没法在本机模拟**（OS 级拖放），
  需用户真机复测（网页端的拖放已在真浏览器里真跑过）；`npm run test:rust` 在本机进程仍起不来
  （`STATUS_ENTRYPOINT_NOT_FOUND`，既有环境问题）。

## [0.64.0] — 2026-10-16（**文件模型按"能力降级"重做 + 外部改动检测**：用户实报「一份 `.jps` 在同步端被改后，本端因为**编辑内容缓存**不知道 ⇒ 再保存就把最新修改**覆盖**掉」。本轮把这件事做成一**套按宿主能力降级**的机制，并顺势让 **PC 端退出"工作区"这种操作方式**：新增能力接口 `store/fileHost.ts`（读 / 写 / 监视 / mtime / 句柄持久化五档）、轮询编排 `store/externalChangeWatch.ts`（定时器与 IO 全注入）、桌面端原生读取命令 `read_native_probe`（内容 + mtime）、**系统文件绑定记基准**（打开 / 保存 / 另存为四处，写前必比基准）、**启动轮询接线**（三种绑定各一适配器，冲突提示收敛为一处 `askLoadExternalChange`）、**Web/PWA 持久权限引导**（首次打开时提示一次，把权限选择交给用户）、**PC 启动不再自动接管原生目录工作区**（打开/保存一律走系统文件；工作区降级为可选、未删），
**两边都改了不再只能"整体二选一"**（`adj966f`：块级采纳 + 自动三路合并 —— 差异框逐块「用左 / 用右」、
以本地为底、互不重叠的块自动合好、采纳后立即保存；见 `docs/FILE-MODEL.md` §9），
并按用户口径把**分层**定死（`adj966g`：要权限确认的那一档继续用「工作区」底栏、PC 各档继续用系统文件、
插件继续用 OB 文库；见 §4 之零）。口径与能力矩阵见新增 `docs/FILE-MODEL.md`。**MINOR**）

> **版本判定（OP-02）**：**MINOR**（`0.63.2 → 0.64.0`）—— 有**行为变化与新增能力**（默认文件模型、外部改动检测、工作区降级、持久权限引导），
> 按 `docs/VERSIONING.md` 走 MINOR（不是纯文案、也不是纯修复）。
> 引擎（`packages/ijipu-engine`）本轮**零改动** ⇒ 引擎包保持 **0.38.1**；插件只因**嵌入版跟随应用更新**而发 **0.41.3**（PATCH，`vendor/engine` 无需同步）。

### 新增：宿主能力接口与降级决策（`adj966`）

- `src/store/fileHost.ts`：`hostIdOf` / `profileOf` / `hostProfile`（**五档能力**：读、写、监视、mtime、句柄持久化）、
  `decideWriteMode`（直接写 / 要手势 / 要选文件 / 只能另存为）、`decideWatch`（事件 / 轮询 / 回到前台再查 / 不查）、
  **`decideWriteGate`（写盘前最后一道闸：有外部改动 ⇒ 必须问用户，任何端都一样）**、
  `shouldGuidePersistPermission`（持久权限引导时机）。纯函数、零 IO ⇒ 逐端逐档可断言。
- 能力分档（`docs/FILE-MODEL.md` §2）：桌面壳（原生读写 + mtime + 轮询）、插件嵌入版（宿主事件 + **无 mtime**）、
  网页 / PWA（FSA 句柄 + 权限分档 + 轮询 + mtime）、受限档（Firefox / Safari / 手机：只能上传下载 ⇒ **必须留草稿**）。

### 新增：外部改动检测（`adj966`）

- **原生 IO**：`src-tauri/src/lib.rs` 新增 `read_native_probe(path)`（按绝对路径读内容 + 取 mtime，读失败报错，
  信任模型与 `write_external_file` 一致）；TS 侧 `externalOpen.readNativeProbe`。
- **轮询编排**：`src/store/externalChangeWatch.ts`——定时器与 IO 全部注入（可在 Node 里真跑时序）；
  隐藏标签页不查、回到前台补查一次、重叠 tick 去重、停止后不再查；**只通知、绝不自动写**。
- **基准**：`externalChange.bindingKeyOf`（句柄用文件名、原生路径用绝对路径）；
  `docStore` 在**打开**（含 `file.lastModified` 便于快筛）与**保存/另存为**（写前 `markWriteInFlight`、写成功 `setBaseline`）
  四处都接上 —— 没有基准，"比基准"会退化成"拿磁盘比编辑器缓冲区"，用户一打字就假提示。
- **接线**：`main.tsx` 按能力档启动轮询（宿主事件档与受限档自动不轮询）；三种绑定（FSA 句柄 / 原生路径 / 工作区）
  各一适配器；冲突提示与差异框收敛为 `askLoadExternalChange()` 一处（宿主 `fileChanged` 与轮询共用）。
- **「保留本地」必须收尾**（用户真机实报「选了保留本地后一直提示」）：选「保留本地」⇒ **立刻写回原文件**
  （写回成功即刷新基准，提示随之停止；提示里本就写明"下次保存会写回文件"，这不是静默覆盖）；
  另加保险——**同一份外部内容只提示一次**，内容真又变了才再提示（应对只读文件等"写不回去"的情况）。

### 变更：分层口径 —— 谁走「工作区」、谁走系统文件（`adj966g`，用户 2026-10-17 拍板）

- 用户口径（原话）：「**需要权限确认的（可能就手机端 Web 这种模式）还继续使用工作区底栏**；
  其它可以直接使用文件系统的 **PC 端的各模式，还是继续使用系统文件操作**（这样可能更习惯）；
  **插件还继续使用 OB 端的文件管理方式**」。落点见 `docs/FILE-MODEL.md` §4 之零。
- **底栏默认页按能力档**：新增纯判据 `fileHost.shouldOpenWorkspaceDock(profile, canPickDir)`
  （= 受限档 **且** 本端能选文件夹 ⇒ 手机/PAD 的 Web 与 PWA），由 `uiStore.initialDock()` 接线
  ⇒ 那一档**一进来就展开在「工作区」**（它唯一的文件入口）；PC 各档（桌面壳 / 桌面浏览器）与插件照旧**收起**
  （面板留给「问题」）。桌面版 Firefox / Safari 虽然是受限档，但**连选文件夹都没有** ⇒ 不展开（那一档只能上传/下载）。
- **「打开…」不再"设过工作区就开面板"**：`TopBar.runOpenSmart` 删掉 `(await getWorkspace())` 那一支
  ⇒ 在 PC 上点「打开…」**始终**走系统文件选择器（PC 用户的习惯）；**工作区没删**，
  仍可从菜单「工作区」或底栏显式进入（插件仍走文库、不弹选择器）。

### 新增：冲突合并 —— 两边都改了不再只能"整体二选一"（`adj966f`，用户 2026-10-16 拍板四条）

- **场景**：一份 `.jps` 在同步端被改（外部），本机编辑器里也有未保存改动（本地）⇒ **两边都变了**。
  此前只能整体二选一（保留本地 / 载入外部），中间那件最想要的事做不了：
  "这一块用我的、那一块用他的；两边没打架的地方请自动合好"。
- **P1 块级采纳**：新增 `src/diff/merge.ts`（纯函数；行级对齐**复用** `diff/textDiff.ts`，不另写 diff）——
  `planMerge(base, local, external)` 给出**改动块表**（每块带 `conflict` / 类别 / 默认选择 / 两栏行范围），
  `applyMerge(base, local, external, choices)` 按选择拼出合并文本；差异框 `dialogs/FileDiffDialog.tsx`
  每个改动块给「**用左 / 用右**」、顶部「全用左 / 全用右」、底部「**应用（并保存）**」。
- **P2 自动三路合并**：`FileBaseline` 从"只存指纹"改为**同时保留原文**（`baseline.text`——`setBaseline`
  本来就收到 `text`，此前只是没存）⇒ 有了**共同祖先**（`externalChange.getBaselineText(key)`，
  键对不上就自动退化为 P1）。**只有一边改过的块自动合好**，两边改同一块才算冲突；
  无冲突块时确认条直接说「两边都改了，但改动**互不重叠**（N 块）——已经自动合好…点「应用」即写回文件」
  并给一个「应用」按钮（`AskState.extra`）。**块粒度** = 某一侧的一段**连续**改动行
  （与 `git`/`diff3` 的 change-hunk 同口径，写进了 `merge.ts` 头注释、`docs/FILE-MODEL.md` §9 与断言）。
- **口径（用户锁死，四条一条没改）**：① 先 P1 再 P2；② 按钮文案「用左 / 用右」；
  ③ 合并**以本地为底**（`全用左` ⇒ 逐字等于本地、`全用右` ⇒ 逐字等于外部 —— 有"两栏不变式"断言守着，
  未被采纳的外部内容不可能混进来）；④ 采纳后**立即保存**。**P3 不做**（行内字符级自动合并）。
- **护栏**：应用前把「本地那份」与「外部那份」各存一份备份（`ijipu.mergeBackupLocal` /
  `ijipu.mergeBackupExternal` / `ijipu.mergeBackupAt`）；应用 = **一步历史**（先把 `lastEditAt` 清零，
  免得与刚敲的字并成一步）⇒ 可撤销；应用走 `setCode` ⇒ 解析器立刻体检、问题进问题面板；
  应用后立刻写回同一个文件 + 刷基准 ⇒ 状态从"两边都改过"回到"已保存"。
- **状态**：`fileHost.docStateOf` 新增第六态 `bound-conflict`（"两边都改过" = 外部改了**且**本地有未保存改动），
  与既有五态同一张表。

### 变更：PC 端退出"工作区"操作方式（`adj966`，用户口径）

- `docStore.resolvePendingBinding()`：桌面壳启动时**不再自动接管**原生目录工作区绑定（`isPathWorkspace` 闸，
  带 console 日志）；打开/保存一律走系统文件；工作区**降级为可选**（面板里显式打开照样建立绑定），**未删**。
  只挡 `'path'` 后端 —— 插件 `'vault'`（文库即工作区）与网页 `'fsa'` 本轮不动（逐步逐端退出）。
- **明确告知一次**（`workspaceCopy.pcNoAutoOpen`，每会话一次、`ok` 级）："上次的工作区不会自动打开；
  要用工作区，请在底部「工作区」面板里打开一个目录或文件" —— 免得用户以为文件丢了。

### 新增：Web/PWA 持久权限引导（`adj966`，用户口径：把权限选择交给用户）

- 文案 `brand/copy.ts` 的 `persistPermissionCopy`：说清「每次访问都允许」⇒ 以后免手点保存、能自动发现同步端改动；
  「仅此次」也可以，只是关掉标签页后要重新授权、期间内容先存草稿；**不阻断**任何操作。
- 接线：打开 FSA 文件成功后调 `guidePersistPermissionOnce` 一次（判据：FSA 档 + 权限仍 `prompt` + 这台机器没提示过）；
  "提示过"的标记 `editorPrefs.PERM_GUIDE_KEY`（L1 机器级，不进谱面）。

### 验证

- `npm run smoke` **ALL SMOKE TESTS PASSED**：`[163] adj966` 二十五条（能力档 / 写模式 / 监视档 / 写盘闸门 /
  基准键 / 后端口径 / 接线存在性 / 授权引导 / 文档状态，**每条配负对照**）、`[164] adj966b` 十三条（轮询时序，
  假定时器真跑）、`[177] adj966f` 二十四条（块级采纳 / 自动三路合并：同块必须判冲突、只一边改自动合、
  以本地为底与"全用左=本地 / 全用右=外部"不变式、写盘闸门与应用接线、同一份外部内容只提示一次）
  与 `[177] adj966g` 四条（分层口径：底栏默认页 / 「打开…」分流，逐档 + 负对照 + 接线存在性）；
  CLI 断言 126 项通过；`adj948` 两份 CLI 文档的"当前版本"口径 == `APP_VERSION`（0.64.0）。
- `npx tsc -b` 0 错；`npm run lint` 56 警告 / 0 错（与 `HEAD` 逐字对照：**改动前后同为 56**，未新增）；
  `npm run build` 通过；`npm run verify:app-ui` **49/49**（动了应用内 UI（差异框/确认条），按 `adj959` 口径
  **真点一遍** —— 新增的 adj966f 段注入假 FSA 句柄，把"打开 → 轮询发现外部改动 → 确认条 → 差异框逐块选
  → 应用 → **核对文件真的被写回**"整条链跑了两遍：互不重叠自动合 / 同块冲突选「用右」）；
  `npm run verify:site` 240/0。
- ⚠ **未在真机验证**：桌面壳的轮询节奏与"不再自动接管工作区"的观感、真浏览器里的权限气泡；
  `npm run test:rust` 在本机进程起不来（`STATUS_ENTRYPOINT_NOT_FOUND`，已用 `git stash` 对照确认是**既有环境问题**）。

## [0.63.2] — 2026-10-15（**替谱段 `{tp … }` 的歌词对位三处缺陷**：用户连续三次实报、每次都按**真谱量过数**才动手 —— ① 替谱段按"自己有几个音就占几个槽位"排字，而它**按拍跨度替换掉的主旋律音数可以不同**（实测 5 个音只覆盖 4 个音）⇒ **多吃一个槽位**：本该落在主旋律那个音上的字被抢到替谱末音上、而那个音**空着**（用户原话「红色部分 `2` 已经回到主旋律了，第二行应该对应『经』却对到『曾』」）；② 替谱让"超出主旋律音数"的那个字新补的歌词条目，`y` 取成了"这一行在本页的第一条"——**歌词行号是每个曲部各自从 0 数的**，于是它落到了**上一个曲部**那一行（实测 `双` 的 `x=525` 对、`y=249` 错）⇒ 这个字"消失"（用户原话「后面漏了一个歌词『双』」）；③ 挪了位置的字**只改 `x` 没改 `id`**，而 `id` 就是"这个字属于哪个音"（渲染端 `data-cipos`、点谱面跳源码、光标联动、高亮都认它）⇒ 字画在替谱音下面、**联动/高亮却还指着主旋律那个音**（用户原话「词有对齐，但颜色没对齐」）。三处都在引擎里改 ⇒ 引擎包 `0.38.0 → 0.38.1`，插件随 `vendor/engine` 同步发 `0.41.2`。另含上一轮未发布的**命令行手册/输出文案规范化**。**PATCH**）

> **版本判定（OP-02）**：**PATCH**（`0.63.1 → 0.63.2`）—— 按 `docs/VERSIONING.md` 的判据表，
> "Bug 修复"与"文案与样式微调"都走 PATCH；本轮**无新增能力、无新语法、无默认值变化**
> （改的是既有 `{tp … }` 的歌词对位与命令行行文）。
> 引擎 `packages/ijipu-engine/src/engine/layout/index.ts` 有实质修复 ⇒ 引擎包 **`0.38.0 → 0.38.1`**（PATCH）；
> 插件本轮自身代码零改动，只因**引擎同步**发 **`0.41.2`**（PATCH，先例 `0.34.1`/`0.35.1`）。

### 修复：替谱段 `{tp … }` 的歌词对位（`adj675` / `adj675b` / `adj675c`，用户三次实报）

- **量出来的数**（真谱 `2.曲谱集/可能/可能.jps`，逐项打印布局结果得到，不靠肉眼）：
  · 用户标红的那个音 = **槽位 17 / 拍位 10**（确实已回到主旋律）；
  · 替谱 `{tp (3/ 2//) (2// 2/) 1/}` = 拍位 `[8,10)`、**自身 5 个音**、**只覆盖 4 个主旋律槽位** `[13,14,15,16]`；
  · 旧实现按"5 个音占 5 个槽"排 ⇒ `曾`（槽位 17）被抢到替谱第 5 音上、红 `2` **一个字都没有**、`经` 顺延到 `5,`。
- **改法**（`layout/index.ts`）：
  · 新增纯函数 `spliceTpNotes`：把替谱的音**接进"这一遍的发声音序列"**（替谱段用它自己的音**替换掉它覆盖的那几个**主旋律音），
    字按槽位对到**第 k 个发声音**——与歌词的全局口径（"第 k 个字 = 第 k 个音"）同源；
  · "覆盖几个主旋律音"用引擎已有的 `mainSpansInRange`（拍跨度 → 槽位区间）算，不另立几何；
  · ⚠ **替谱音少于覆盖数**时，多出来的那几个主旋律音**仍然是字位**（`adj658` 的原口径"多出来的字保持原位"）——
    少了这一条，整行可用字位凭空少几个、末尾的字没地方放；
  · 该处理从"段循环里逐段挪字"挪到**整组一次算**（同一行多处 `{tp}` 的偏移会累加）；
  · 补出来的字，`y` 按「**本组 + 本歌词行 + 目标音下方最近**」取（`line` 是每曲部各自从 0 数，不是全局键；长歌词行还会折行）；
  · 挪字时**同时写 `hit.id = target.id`、`hit.slotW = target.width`**（`id` 是联动契约，位置与 id 必须同源）。
- **判据**：新增 `adj675`（7 条，含负对照"去掉 `{tp}` 后红 `2` 上不再是『经』"）、`adj675b`（5 条，
  含负对照"`双` 的 `y` 不许等于上一曲部那一行的 `y`"）、`adj675c`（3 条）；
  并把旧判据 `adj629k/adj657`（它编码的正是"字画在替谱音下、`id` 仍留在主旋律音上"的**旧语义**）
  **按新口径重写成三条更严的**：① 画在替谱音下的字，联动也指向那个替谱音；② **被替谱覆盖的主旋律音名下不再挂字**；
  ③ 不被覆盖的主旋律音，它名下的字仍画在它下面。
- **实测结果**：真谱第二行 `看@291 清@317 曾@349 经，@368 可@387 … 有@509 双@525`，
  与"发声音序列"逐个对齐（Δ 一律 −1 = 居中偏移）；联动指向逐字核对 **0 个不一致**。

### 变更：命令行手册与输出文案规范化（`adj946b`，用户逐条指正）

- 手册通篇按「**正式、规范、优雅、简洁**」重写：删掉实现解释（"垫片 `bin\ijipu.cmd`"、"写进 PATH 的是哪一层"）、
  删掉"不需要装 Node / 不需要联网"这类默认成立的说明、标题名词化（「注册后随处可用」「确认注册成功」）、
  `play` 一节点明"用途是导出音频文件"；**全部实跑示例逐字保留**。
  不可达的操作改成可达（未注册前给"应用内点注册"或"完整路径 + PowerShell `&`"两条路）。
- CLI 自己的输出同步清理（注册成功那句里的垫片说明删除、`--help` 的"注册 PATH 后仍需写 cli…"、
  `status` 旧形态提示改用户视角），用户可见文本里"垫片"归零（该概念只留在维护文档 `docs/CLI.md`）。
- 判据：`adj965m` 八条（含"`--help` 里不得有 Markdown 标记 / ≤120 显示列 / 不得出现内部编号"）；
  `adj945 ⑥`、`adj946 ④` 按新口径改写（写明"新口径是什么、为什么"，负对照保留）。

### 验证

- `npm run smoke`：**ALL SMOKE TESTS PASSED**（含 `adj654`/`adj655`/`adj656`/`adj657`/`adj658`
  全部保持绿——其中 `adj658` 的"末尾 `可做` 不许丢"正是本轮差点踩坏的护栏）；CLI 断言 126 项通过。
- `npx oxlint`：54 警告 / 0 错（＝基线）；`npm run build` 通过；
  `npm run verify:site` **240 通过 / 0 失败**（`SYNTAX.md` 与 `CLI-手册.md` 正是 `/syntax/`、`/cli/` 页正文）；
  `npm run verify:app-ui` **41/41**（歌词是应用内 UI 的一部分，按 `adj959` 的口径真点一遍）。
- 排错条目：`E-2026-449`（含 `adj675b` / `adj675c` 两段补充）、`E-2026-448`（命令行手册与输出文案）。

## [0.63.1] — 2026-10-15（**命令行文案规范化**：`ijipu cli --help` 与各条提示此前是"按 Markdown 写的纯文本"，终端里原样显示 **46 个 `**`、3 个 `⚠`**、最宽一行 **131 显示列** —— 现在帮助重写为正式、规范、简洁的行文（标记清零、行宽 ≤ 120 显示列、**信息一条未删**），其余 11 处会打到终端的同类标记一并清掉，用户可见文本里的内部编号也拿掉；手册里逐字引用的 4 段同步；新增闸门 `adj965m` 八条。另修（插件侧，随插件 0.41.1 发布）「保存到谱面」在**阅读模式**下不写文件却报成功、以及取消总开关被插件设置层压回来两处缺陷；**PATCH**）

> **版本判定（OP-02）**：**PATCH**（`0.63.0 → 0.63.1`）—— 按 `docs/VERSIONING.md` 的判据表，
> "**文案与样式微调**"与"Bug 修复"都走 PATCH；本轮**无新增能力、无行为变化**
> （参数、退出码、产物一律不变，变的只是用户看到的文字与行宽）。
> 引擎（`packages/ijipu-engine`）本轮**零改动** ⇒ 引擎包 **0.38.0 不动**，插件 `vendor/engine` 无需同步。
> 插件仓库本轮自身代码有改动（`保存到谱面` 的两处修复）⇒ 按插件自己的口径发 **0.41.1**（PATCH，
> 先例 `0.34.1` / `0.35.1` 都是"源码改动 + 修复批"走 PATCH）。

### 变更：命令行文案规范化（`adj965m`，用户要求）

- **现象**：`ijipu cli --help` 输出里 **46 个 `**`**（终端没有任何渲染环节 ⇒ 用户看到的是
  `第一个参数必须**恰好**是 cli`）、**3 个 `⚠`**，最宽一行 **131 显示列**（常见 120 列终端会折行）。
- **根因**：`HELP` 与各条提示是**按 Markdown 写的纯文本** —— 在编辑器里看着清楚，但它由 `io.out`
  直接打到终端。同一族毛病官网修过一次（`adj948` 首页示例区字面 `**`，`E-2026-432`），那次只修了网页。
- **解决**：重写帮助（正式、规范、简洁；去掉全部 `**`/`⚠`；行宽 ≤ 120 显示列；**信息一条未删** ——
  14 条命令、目录类选项、产物落点、全局选项、退出码全表、注册类说明都在）；
  另清掉**其余 11 处**会打到终端的同类标记（`-s` 提示、`set` 报错、`batch -t fmt` 拒绝对话、
  `register`/`unregister`/`status` 提示、PATH 超长报错等），并把「adj944 的口径」这类内部编号从用户可见文本里拿掉。
- **手册同步**：`docs/CLI-手册.md` 里**逐字引用真跑输出**的 4 段按新输出改写（`adj949` 逐行核着手册）。
- **闸门**：`adj965m` 八条（源码**非注释行**无 `**`/警示符号；真跑 `--help` 同样干净且**显示列 ≤ 120**；
  12 个关键信息点一条不丢；帮助里无内部编号），**每条配负对照** ⇒ CLI 断言 **118 → 126 项**。

### 修复：插件「保存到谱面」的两处缺陷（`adj965l`，用户实报；随插件 0.41.1 发布）

- **假成功**：用户实报「代码块预览设置里取消水印启用 → 点保存到谱面 → 提示已写入 → 重开笔记水印还开着」。
  真因是**阅读模式**下写回走了"编辑器缓冲区"那条路，而那里不是这份文件的活动编辑器
  ⇒ `replaceRange` 既不报错也写不进文件，插件自己缓存的源码被换掉（预览当场看着好了）⇒ **文件一个字没动**。
  现在由纯函数 `writeRoute` 按 `getMode()` 选路：只有"同一文件 + 可编辑模式"才用编辑器，其余走整文件事务写。
- **设置层又赢**：差量写入只认"引擎默认"一层 ⇒ 取消总开关（值 = 引擎默认）被当成默认**删掉**，
  插件设置层供的 `true` 又赢回来（`E-2026-443` 洞②的残留）。现在由纯函数 `scoreWritePayload`
  按"引擎默认层 ∥ 本库默认层"决定写哪些键，并以 `mode:'full'` 落盘。详见 `E-2026-445`。

### 内部 / 工程

- **引擎零改动**：`packages/ijipu-engine/src/engine/**` 本批一个文件都没动 ⇒ 引擎包保持 **0.38.0**，
  插件仓库 `vendor/engine` **无需同步**（逐字节相同，闸门 `adj770` 绿）。
- **插件侧**：嵌入产物按新应用版本重生成到 **0.63.1**；插件自身版本 0.41.0 → **0.41.1**（PATCH）。
- **版本号**：**0.63.0 → 0.63.1**（应用 5 处 + CLI 包 1 处 + 两份 CLI 文档 8 处同步）。

## [0.63.0] — 2026-10-15（**重复水印以"水印自身"为基点 + 平铺间隔默认 300**：`wmRepeat` 的平铺网格此前从**页面原点**起铺、`wmOffsetX/Y` 根本没参与 ⇒ 位置改了画面纹丝不动（用户实报"看不出移动"）——现在整片格子以**水印中心**为基准做**刚性平移**（拖动/改位置时图案跟着走，且页面始终铺满）；`wmRepeatGap` 默认由 **100 改为 300**（用户裁定：100 太密）；另补一条"图形水印（印章图）偏移真的进产物"的端到端断言；**MINOR**）

> **版本判定（OP-02）**：**MINOR**（`0.62.0 → 0.63.0`）—— 一处**默认值变更**（`wmRepeatGap` 100→300，会改变"勾了重复铺满但没调过间隔"的既有谱的显示）+ 一处行为修正（平铺网格基点）。
> 引擎（`packages/ijipu-engine`）本轮**有改动**（`render/overlay.ts` 的平铺几何、`types.ts` 的默认值）⇒ 引擎包 **0.37.0 → 0.38.0**；
> **默认配置（空配置）下产物逐字节不变**（不用这功能的谱一个字节都不变）。
> 插件仓库本轮自身代码也有改动（Alt 手势跨面板重建、图片缓存跨重建、`保存到谱面` 口径、
> **导出 PNG / SVG 的背景图丢失修复**），按 MINOR 发 **0.41.0**（见插件仓库 RELEASE-NOTES）。

### 修复：重复水印"看不出移动"（`E-2026-441`）

- `tileMarkup` 此前从**页面原点**起铺（`x = c*stepX + stepX/2 - stepX` 这类式子），`wmOffsetX/Y` 只影响"单个水印"那一支
  ⇒ 平铺时**位置真的改了、图案却不动**（用户原话与判定链见 `E-2026-441`）。
- 现在网格是**刚性格子 + 整片平移**：格子序号仍相对**页中心**编号（奇数行错位的奇偶因此固定，拖动不会"跳格"），
  这一层的偏移就是整片格子的平移量；覆盖范围按"页面相对页中心再减掉平移量"现算 ⇒ 水印拖到哪儿，页面**都铺满**。
- 断言四条（`adj965f`）：偏移 0 ⇒ **恰有一格落在页中心**；偏移 `(120,-80)` ⇒ **恰有一格落在"页中心+偏移"**；
  与基点同一行的**格距严格等距**（刚性格子的标志）；两种偏移下格子**都铺出页面四边**；外加一条**负对照**
  （偏移一变 ⇒ 基点那一格不再落在页中心）。

### 变更：平铺间隔默认 `100 → 300`（用户裁定）

- 步进由"水印自身尺寸的 **2 倍**"变为"**4 倍**"（空隙 = 自身尺寸 × 该值/100）。
- 默认值同步到：`defaultPageConfig`、`docs/SETTINGS-AUDIT.md`、`docs/SYNTAX.md` §2.14、
  `docs/OVERLAY-PLAN.md`（字段表 + 裁定 7）、插件 `README.md`
  —— 插件冒烟 `④b` 会核"文档写的默认值 == 引擎默认值"，漏同步就判红。

### 新增：图形水印偏移的端到端断言（`adj965`）

- 此前只有"背景偏移进产物"那条，而**图形水印（印章图）**的偏移只在手势换算函数里被断言过 ⇒
  补上"写进配置 ⇒ 真的挪了那枚 `<image>`"（宽 = 页宽 × 比率、高按原图比例、中心 = 页中心 + 偏移），
  并配**负对照**（偏移为 0 必须正好居中）—— 用户"把印章图当水印放在指定位置"的用法由它守着。

### 修复：插件导出 PNG / SVG 时**水印与背景图丢失**（`adj965j` / `adj965k`，用户实报）

- **现象**（用户原话）：「jps 代码块里背景用 `[[]]` 双链时，预览显示正常，但导出成 PNG 时没有背景」；
  用户随后补了关键对照：**嵌入版 iJipu 自己的导出是好的** ✓。
- **根因**：插件工具条那条导出命令走应用 RPC，只递**一段源码字符串** ⇒ 栅格化在嵌入版应用（iframe）里做，
  而那里**读不到 vault** ⇒ 背景图解析不出来 ⇒ 导出图缺背景；预览是**插件自己**渲染的（`vendor/engine` +
  插件的取图模块，能读 vault）⇒ 一直正常 ✓。嵌入版**自己**的导出走宿主桥 `readAsset`（EP-09 已接）⇒ 也没问题 ——
  "同一个应用、两条导出入口，一条好一条坏"。
- **解决（两版试错后定稿）**：唯一有效机制是 **"宿主解析好 ⇒ 当参数递给渲染端"**，因为引擎渲染图片
  **只认 `assets` 里那份 `{href,w,h}`**（它零 DOM：量不到宽高、也读不到字节）。而"相对本谱的路径"与
  "`[[]]` 双链"两类取值**只有宿主**（插件，能读 vault、会解双链）解析得出来 ⇒
  · **位图两个出口**（复制图片 / 保存为 PNG）：资源放进 RPC 请求的 `params.assets` ⇒ 嵌入版应用校验后
    转给 `renderScoreToSvg` 的 `RenderOpts.assets`；
  · **矢量三个出口**（复制 SVG 文本 / 保存为 SVG / 「导出当前谱面为 SVG 文件」命令）：走插件自己的引擎，
    资源作为 `api.renderSvg` 的**第三个参数**转给 `renderScore(source, cfg, assets)`（`adj965k`）。
- **⚠ 第一版做法已删除**：把图内联成 `data:` URI 写进那份临时源码的 `# jps-config` —— **用户实测证伪** ✗
  （引擎不从源码里解析图片；源码里写什么都不够）。函数 `inlineAssetsInSource` 与调用点整体删除。
  桥的 `params.source` 上限由 `adj965j` 放宽到的 **8000000 同时收回 500000**（放宽是为内联服务的，
  内联废了、理由没了；图片字节照旧走 `params.assets`，不受这条影响）。
- 按新口径改写的判据：`adj965k` 六条（① `api.renderSvg` 第三个参数真的转给 `renderScore(source, cfg, assets)`／
  ② 三个矢量出口都递了 `assets`／③ 已废的 `inlineAssetsInSource` 声明与调用都不在；**三条各配一组负对照**）、
  `adj810` 的上限判据（配"改回 8000000 ⇒ 判假"的负对照）、`adj912` 的 `saveScoreSvg` 接线
  （并把它的负对照加上"替换真的改到了源码"的自检 —— 旧替换目标在口径变更后失配、会**空转成真**）。

### 说明：本轮同时修掉的两个**插件侧**缺陷（详见插件 RELEASE-NOTES 与 `E-2026-442`）

- `Alt+拖动` 选好的「调整对象」在落盘触发的**面板重建**后掉回"背景"（`adj965e`）；
- 每次落盘重建面板时把**图片缓存**清掉 ⇒ `Alt+滚轮` 每调一步背景"消失一次"（`adj965g`）；
- 另按用户定稿口径改了插件「保存到谱面」的写法（谱面只留对话框里的**非默认值**）。

## [0.62.0] — 2026-10-15（**水印层与背景层（OVL）全程可用 + 预览区 Alt 手势 + 插件同套能力**：谱面设置新增「水印 / 背景」两个属性组（15 个谱面级键，两个总开关默认关、勾上才写进 `# jps-config`）、引擎新增 `render/overlay.ts` 把两层插在白底与曲谱之间并按**本页页面矩形**裁剪（只显示页内部分）、图片按**相对本谱的路径**（插件支持 `[[双链]]`）解析成 data URI 且**预览 / PNG / JPG / PDF / 打印五路共用同一份**、**预览区 Alt 手势**（`Alt+滚轮` 缩放 / `Alt+Shift+滚轮` 旋转 / `Alt+左键拖动` 平移；绕**元素自身中心**、滚轮**累计约 100px 一档**、`Shift` 吸附页面中心）+ 角落「调整对象」切换器与「尚未写入谱面」提醒 + 只读自检钩子 `__ijipuOverlay()`、桌面端新增 `read_asset_file` / `ws_read_binary` 两条读图命令（扩展名白名单 + 16MB 上限 + **拒 SVG**）、网页版走工作区目录句柄读图、**Obsidian 插件**同步引擎并接上同套手势与读图（代码块预览自己就能读 vault 里的图，含 `[[双链]]`）；**MINOR**）

> **版本判定（OP-02）**：**MINOR**（`0.61.0 → 0.62.0`）—— 新增能力（水印/背景两层、预览区手势、
> 两条桌面读图命令、网页版与插件两条取图通道）；**无破坏性改动**，且**默认配置（空配置）下产物逐字节不变**
> （`assets` 缺省时引擎连 `<g>` 都不产出，有回归闸门钉着）⇒ 既有谱面、`.jps` 语法、排版行为零改动。
> 引擎（`packages/ijipu-engine`）本轮**有改动**：新增 `overlayGesture.ts`（手势判定，两端共用）、
> `overlayAsset.ts`（取图策略：白名单/上限/mime/base64/降采样阈值，三处共用）、`render/overlay.ts`
> （两层绘制）与 `render/svgUtil.ts`（格式化工具抽出）⇒ 引擎包 **0.36.0 → 0.37.0**。
> 插件仓库本轮**自身代码也有改动**（同套 Alt 手势 + 代码块读图 + 内容盒排除 overlay）⇒ 插件按 **MINOR** 发。

### 新增：水印层与背景层（adj965，方案 `docs/OVERLAY-PLAN.md`「OVL」）

- **15 个谱面级键**（`wmEnabled/wmType/wmText/wmImage/wmSize/wmScale/wmRotate/wmRepeat/wmRepeatGap/wmOpacity/wmOffsetX/wmOffsetY`
  与 `bgEnabled/bgImage/bgScale/bgRotate/bgOpacity/bgOffsetX/bgOffsetY`）：字段进默认配置即自动进 CLI 白名单，
  `-s` / `set` / `doctor` / `config` 随之支持（`doctor` 可用键 35 → **50**，手册与 `cli-assert` 是逐字比对）。
  **两个总开关默认关**（用户裁定）：不勾不画；勾上会写进 `# jps-config`（否则换台机器打开又不显示）。
  其余字段默认即默认 ⇒ **不用这功能的谱一个键都不会多**（差量写入）。
- **层序与裁剪**：白底 → **背景层** → **水印层** → 曲谱 body；两层都用**本页页面矩形**做 `clipPath`
  （不依赖 `viewBox` 的隐式裁剪——插件会改 `viewBox`、导出范围也会改），**每页都画**。
- **四条口径**（用户裁定）：①「显示比率」100% = **页宽**（高度按原图长宽比）；②「位置」= **元素中心相对页面中心**的偏移
  （`(0,0)` 居中）；③ 旋转绕**自身中心**；④ 只显示页面内的部分。
- **重复水印**（`wmRepeat` + `wmRepeatGap`）：按行列间隔平铺整页、**奇数行错位半格**（斜置水印用正交网格会留空带）。
- **文本水印**：字号走**独立字段** `wmSize`（不共用图形的 `wmScale`）；多行用多个 `<tspan>` 整块垂直居中。
- **五路共用一份资源**：宿主解析出的 `{href, w, h}` 经 `withOverlay()` 同时喂给预览、导出面板与打印
  （三处一致，不会"预览有、导出没有"，有闸门）。
- **舞台**：`assets` 缺省时输出与改动前**逐字节相同**（层为空串时连 `<g>` 都不产出）。

### 新增：预览区的 Alt 手势（adj965d，EP-13）

- `Alt+滚轮` 缩放该层（**累计约 100px 走一档**：鼠标滚一格正好一档，触控板滑一下不会连跳）、
  `Alt+Shift+滚轮` 旋转该层（每次 5°）、`Alt+左键拖动` 平移该层（1pt 取整，按住 `Shift` 吸附页面中心）。
  **不用 `Ctrl`**：那是页面缩放的热键，而 `Ctrl+单击` 已经是"从这里试听" ⇒ `Alt` 一族与它完全不冲突。
- **三条前提缺一不动**：①「排版辅助」打开 ②该层已启用 ③该层有内容；不满足时**不拦事件、不写盘**
  （普通滚动与 `Ctrl+滚轮` 页面缩放照旧）。
- 角落提示条给出键位；**水印与背景都可调**时有「调整对象」切换器（只有一层可调就不显示）；
  该层还只在设置面板里时给一句红字提醒「尚未写入谱面」。
- 手势期只做预览（`setPageConfig(next, false)`），**松手 / 停手 400ms** 才落盘，
  且落盘是"**把被调那一层整层固化**"（启用 + 内容 + 参数）——不会在谱面里留下"只写了一个宽度值、
  层却是关的"这种半截配置（见 `E-2026-438`）。
- 只读自检钩子 `window.__ijipuOverlay()`：一句话取回"排版辅助开没开 / 此刻调哪一层 / 两层各自是否可用与已写入谱面 / `# jps-config` 原文"。

### 新增：读图通道（adj965 EP-08 / EP-14① / EP-09）

- **桌面端**：新增 `#[tauri::command] read_asset_file`（绝对路径）与 `ws_read_binary`（工作区相对段），
  只收图片扩展名、有 16MB 上限、**拒 SVG**（可内嵌脚本），并有 Rust 单测钉住安全边界。
- **网页版**：从工作区目录句柄**逐级下钻**读字节（`store/assetReaderFsa.ts`），未授权与"图不在"**分开报**。
- **嵌入版（Obsidian）**：宿主桥新增 `readAsset` op（相对路径在文库根内解析、`..` 拒绝、`[[双链]]` 走宿主的链接解析、
  白名单与上限取自引擎同一份策略）；应用侧新增 `store/assetReaderVault.ts` 接上。
- **解析失败不静默**：设置面板就地给出"能照着做"的中文说明（图不在 / 类型不支持 / 太大 / 解码失败）。

### 变更：口径与共用实现收敛（adj965d）

- 手势判定与取图策略**上移到引擎**（`overlayGesture.ts` / `overlayAsset.ts`）⇒ 应用、宿主桥、Obsidian 插件
  三处**共用一份**，插件经 `vendor/engine` 逐字节同步（闸门 `adj770`）。
- `AssetReader` 增加 `opts.link`：`resolveAsset` 在调用通道前会把 `[[ ]]` 剥掉，通道原先**分不清**"双链"与"相对路径"
  ⇒ 现在看到双链返回 `null`（上层报"未找到图片"），不再拿链接原文当路径去试。

### 修复

- **水印/背景手势落盘留下"半截配置"**（用户真机实报「关掉一个再双开，切换条未再显示」＋「Alt 这一套好像不起作用了」）：
  该层只在设置面板草稿里时，一次手势只把**一个键**写进谱面（如 `{"wmSize":38}`），
  此后任何一次"从源码重新派生配置"都会让这一层连提示条带手势一起消失（详见 `E-2026-438`）。
- **`img/..` 这类"上跳段落在文件名位"的写法逃过越界守卫**（两端同款洞，写断言时抓到）：改成"路径里任何位置出现 `..` 一律拒"（`E-2026-439`）。
- 开关关着但已填内容时给出说明（用户实报"背景没有显示"，实为静默不显示）。

### 清理

- `render/index.ts` 里的 `r1n`/`r2n`/`xmlEsc` 抽到 `render/svgUtil.ts`，两层与曲谱共用一份格式化口径。

## [0.61.0] — 2026-10-14（**CLI 目录级批量 + 运行环境判定收敛 + 命令行手册重写**：`lint` 直接吃目录（`-r` 递归 / `--filter` 按名筛）、`batch -t lint,svg,midi,fmt` 组合式批量、纯 `-t lint` 可省 `-o`（用户：「获取指定目录下所有 jps 文件的 lint 情况」不必再写 bat 循环）+ 修掉 `-s k=v` 被 `render`/`play`/`batch`/`info` **接受却从不生效**的静默忽略 + `batch --json` 真的吐 JSON + 运行环境判定收敛到 `brand/env.ts` 唯一出处 + 非桌面端隐藏设置里的「命令行」设置组 + 命令行手册重写成「怎么注册 / 注册省掉什么 / 怎么验证 / 详细用法」并搬进应用内 `DocDialog`（撤掉随包 MD 与 `cli_manual.rs`）+ 帮助对话框加「目录」按钮 + 新增应用内 UI 的真浏览器闸门 `npm run verify:app-ui`；**MINOR**）

> **版本判定（OP-02）**：**MINOR**（`0.60.0 → 0.61.0`）—— 新增能力（CLI 目录级/组合批量、
> 应用内命令行手册、帮助对话框「目录」按钮、`verify:app-ui`）+ 一处行为变更（非桌面端不再显示
> 「命令行」设置组）；**无破坏性改动**，退出码与既有命令形态一个都没动。
> 引擎（`packages/ijipu-engine`）本轮**零改动** ⇒ 引擎包版本 **0.36.0 不动**、`vendor/engine` 无需同步；
> **`.jps` 语法与排版行为零改动** —— 本批只动 CLI、设置界面、应用内帮助、文档与运行环境判定。
> 插件仓库只重生成**嵌入产物**（应用源码变了 ⇒ 嵌入版会冻在旧代码），按惯例走 PATCH。

### 新增：CLI 目录级与组合式批量（adj956，用户需求）

- 用户原话：「如果我要获取指定目录下的所有 jps 文件的 lint 情况，是需要借助 bat 文件来实现还是
  batch 参数就可以实现？一些操作是否可以通过 batch 参数形成组合式的批量操作的效果？如果达不到，修」。
  改之前**两条路都走不通**（`batch` 没有 lint、`-o` 硬性必填、目录只列一层）⇒ 只能在 bat 里 `for` 循环。
- `lint -i <目录>`：一次检查整个目录，退出码与单文件同口径（有错 ⇒ 3）；`--json` 给每个文件一条。
- `-r` / `--recursive`：**缺省不递归**（只看当前一层）；`--filter <通配>` 只匹配**文件名**。
- `batch -t` 支持**逗号组合**（`lint,svg,midi,fmt`）；**纯 `-t lint` 可省 `-o`**（不产出文件）。
- `CliIo.listDir` 返回 `{ name, dir }[]`（只有名字分不出目录 ⇒ 递归无从下手）：三处宿主同步改
  （`nodeEntry.ts` / `embedEntry.ts` 的 `EmbedHost` / `src-tauri/src/cli_embed.rs` 注入 QuickJS 的闭包）。

### 修复：CLI 三处「接受了、然后静默忽略」（adj956）

- **`-s k=v` 被 `info`/`render`/`play`/`batch` 接受却从不生效**（只有 `settings`/`config` 读它）⇒
  用户写了等于没写，还不报错。现在：接受范围收敛到真的会用它命令、值**按类型粗转**
  （`margin_right=33` ⇒ 数字 `33`）、键名写错/缺 `=` **退出码 5**（不当没写）、覆盖值**最后展开**。
- **`batch --json` 只打中文汇总、`json` 只存在返回值里** ⇒ 现在真的写 JSON 到 stdout。
- **`expandInputs` 的兜底范围过宽**：子目录读失败被 catch 吞掉、降级成"把目录当文件读"、
  最终报"输入不存在"（**根因被藏起来**）⇒ try 收窄到"只顶层那一次 `listDir`"。
- 另修被断言当场抓住的两处：输出路径拼成 `out/a/a.svg`；Rust `/** */` 写在语句前触发
  `unused doc comment` 警告。排错记录见 `docs/ERRORS-LOG.md` **E-2026-434**。

### 重构：运行环境判定收敛到唯一出处（adj954，用户要求「判断方式统一、准确」）

- 新建 `src/brand/env.ts` 作为**唯一出处**：`isTauriShell()` / `isHostFrame()` / `isCoarsePointerDevice()` /
  `isStandalonePwa()`（此前**完全没有**这个判据）/ `tauriInvoke()` / `tauriInvokeOrNull()` /
  `getRuntimeEnv()`（一次拿全"壳 / 宿主 / 设备 / 是否已安装 PWA"四个事实）。
- 把原先散在 5 处的 `window.__TAURI__?.core?.invoke` 类型体操全部收敛进来
  （`main.tsx` / `samplerCache.ts` / `spessaSynthBackend.ts` / `preview/openUrl.ts` / `store/workspace.ts`
  / `store/externalOpen.ts` / `store/cliPath.ts` / `App.tsx`），并**删除重复品** `brand/platform.ts`。
- `KBD.newDoc` 改成 `newDocKbd()` **运行时求值**（原先在模块加载那一刻就被钉死，是个不必有的时序依赖）。

### 变更：非桌面端隐藏设置里的「命令行」设置组（adj955，用户要求）

- 用户原话：「CLI 只对于桌面端有效，因此全局设置下的命令行设置组在非桌面端时连显示都不应该显示，
  完全没用呀！」⇒ `PageConfigDialog` 加 `visibleTabs()`，非桌面端**整条摘掉**那个子页签
  （默认页签与「跳到某页签」的意图守卫走同一个过滤器）。

### 变更：命令行手册重写 + 入口并入应用内帮助（adj957 / adj958，用户裁定）

- **重写 `docs/CLI-手册.md`**（815 → 约 500 行，按用户要的顺序：**注册 → 注册省掉什么 → 怎么验证已注册
  → 详细用法与参数示例**）；删掉整段 `--help` 原文照抄、重复解释与全部历史快照。
- **命令行手册搬进应用内 `DocDialog`**（顶栏「帮助 → 命令行手册」），与操作手册 / 脚本语法说明**同一个
  渲染器、同一份 md**；设置里那个「查看 CLI 手册」按钮**撤掉**（它用系统默认程序打开随包 `.md`，
  而 Windows **默认没有 `.md` 关联程序**，多数机器上会弹「你要如何打开此文件」）。
- 随之**撤掉随包 MD**：`tauri.conf.json` 的资源映射、`src-tauri/src/cli_manual.rs`（整份）、
  `lib.rs` 的注册、`copy.ts` 的七条文案、`check-installer.mjs` 的两条闸门；换成 6 条"**撤干净了吗**"的
  判据（每条配负对照）。
- **帮助对话框加「目录」按钮**（用户要求）：用与官网文档页**同一个** `extractToc`（标题 id 同源 ⇒
  锚点一定对得上）；样式另起一套消费 `--jp-*`（官网那套吃 `--site-*`，应用里是空值）；
  滚动容器是 `.doc-content` 自己而不是 `window`；`Modal` 只加一个 `headExtra` 插槽（不掺文档业务逻辑）。
- **修复（adj959，用户实报「手册的目录打开后，点击其它地方，菜单不会隐藏」）**：两个"事件挂错地方"——
  ① **不收起**：`ui/Modal.tsx` 给 `.modal` 挂了 `onClick={(e) => e.stopPropagation()}`（点框内不该关掉
  对话框），而 React 的 `stopPropagation()` **会连带调用原生那次** ⇒ **冒泡阶段**挂在 `document` 上的
  "点外面就关"永远收不到框内点击；改用**捕获阶段**。② 查这条时又发现**点目录条目根本不跳**：
  浮层 `nav.doc-toc-pop` 是 `.doc-content` 的**兄弟节点** ⇒ 挂在正文上的事件委托收不到它的点击；
  改成直接挂 `<nav onClick>`。两条都补了**源码级**闸门（smoke `adj959`，各配"改回旧写法即判红"的
  负对照），并做了**真点实测**：临时 CDP 探针在无头 Chrome 里点 10 项全过（跳转实测
  `scrollTop` 0 → 11500），**反证**改回冒泡 ⇒ 当场判红。排错记录见 `docs/ERRORS-LOG.md` **E-2026-435**。
- 删掉手册开头那张 `manual-page.png`（**手册自己网页的截图**，1440×900、95.6 KB）：
  对"怎么用"零帮助，而 `<img>` 限不了宽 ⇒ 在对话框里必然是一块巨幅图。判据从"至少 1 张"改成
  "**引用了就必须存在**"（0 张合法，负对照仍然守着）。
- 同步更新维护口径文档 `docs/CLI.md`（新能力、宿主接口 `listDir` 形状、撤随包 MD 的口径与理由）。

### 工程：新增应用内 UI 的**真浏览器闸门** `npm run verify:app-ui`（adj959）

- 由来：用户实报的「目录打开后点其它地方不隐藏」暴露了一类**源码级断言守不住**的缺陷 ——
  「**事件挂错了地方**」：代码里确实挂了监听、`tsc`/`lint`/`smoke` 全绿，但那个监听**收不到事件**
  （① 挂在冒泡阶段 `document` 上被 `ui/Modal.tsx` 给 `.modal` 挂的 `stopPropagation` 掐断；
  ② 事件委托挂在 `.doc-content` 上，而浮层是它的**兄弟节点**）。
- 新脚本 `scripts/verify-app-ui.mjs`（与 `npm run verify:site` 并列；**刻意不进 `smoke`** ——
  冒烟是 Node 纯逻辑套件，不该依赖 Chrome）：真浏览器打开 `/app/`，走**真实入口**
  「菜单 → 帮助 → 命令行手册」，9 项断言 —— 含两条**负向/量化**判据：「点浮层自己**不**许关」
  （否则浮层是一点就没的废按钮）、「点条目后 `scrollTop` 由 0 变到 11500」（证明确实跳了，
  而不只是"浮层关掉了"）。
- 顺手写进规范，免得它烂在那儿：`src/AGENTS.md` §五 新增两条（**改应用内 UI 要跑它**；
  **做事件委托前先核对 DOM 关系**——被委托的元素必须是目标的祖先，且要留意上游 `stopPropagation`），
  `版本发布` 技能的 **OP-05 验证门**与发布检查清单也带上它。

## [0.60.0] — 2026-10-14（**官网文案规范化 + 新增 `/cli/` 命令行手册页**：官网五页行文收敛成规范陈述句（主按钮「打开应用 →」⇒「打开应用」、悬浮提示整条只留「打开应用」、20+ 处口语与推销腔改写；**卡片 emoji 图标逐个保留不动**）+ 官网补上此前缺的**命令行手册页** `/cli/`（与 `/manual/` `/syntax/` `/plugin/` 同构，正文直接渲染 `docs/CLI-手册.md` —— 与随安装包发布的那份**是同一个文件**）+ `ijipu cli --help` 的用法行漏了 `cli`（照它敲会走进图形界面）及同族 11 处订正 + HELP 里 `\b` 被当退格符的真 bug + CLI 文档订正（6 处过期版本号 / `--watch` 自相矛盾 / 首页示例区字面 `**` 未渲染）；MINOR）

> 本轮两条线：① **官网行文**（用户口径：「行文正式、规范、优雅、简洁」，去掉 AI 味；
> **事实、能力、版本、许可、链接一概照实，信息一条不删**）；② **命令行手册上网**（用户原话：
> 「官网上也没有 CLI 命令使用手册」），并把上一版（`adj942`~`adj946`）落地时留下的**文案错**
> 一并订正 —— 这类错**不会报错**，只能靠人看和闸门守。
> 引擎（`packages/ijipu-engine`）本轮**零改动** ⇒ 引擎包版本 **0.36.0 不动**。
> **`.jps` 语法与应用行为零改动** —— 本批只动官网外壳、官网文案与文档。

### 新增：官网 `/cli/` 命令行手册页（adj948，用户需求）

- 用户原话：「官网上也没有 CLI 命令使用手册」。新增 `cli/index.html` + `src/docs/cli.ts`，
  与 `/manual/`、`/syntax/`、`/plugin/` **同构**（同一个渲染器、同一套目录 / 锚点 / 滚动高亮）。
- **单一真源**：正文直接渲染仓库里的 `docs/CLI-手册.md` —— 与随安装包落到
  `<安装目录>\docs\iJipu-CLI-手册.md` 的那份是**同一个文件**，不存在"两份手册会漂"。
- 页首加一段**面向访客**的引言（`.doc-intro`，不进目录、不参与 `extractToc`）；
  首页顶栏（插件手册之后）与「开始使用」入口卡各加一条入口；
  `public/sw.js` 的导航回退补 `/cli/`（**漏了会离线白屏**）、`vite.config.ts` 多页面入口加 `cli`。
- 闸门：smoke `[174] adj948` **50 条**（新页存在与同源、13 个命令齐全、纯图标按钮 `aria-label` 非空、
  禁用词表逐词负对照…）；`verify-site.mjs` 新增新页覆盖（正文 / 目录 / 锚点 / 无 `jps` 块的反向判据 /
  引言 / 命令集 / 顶栏高亮）与 `cli*.png` 出图流程。

### 变更：官网文案规范化（adj948，用户要求「正式、规范、优雅、简洁」）

- **按钮**：「打开应用 →」⇒「打开应用」（首页 Hero 的「立即使用（免安装）」同收敛）；四个文档页顶栏与
  页脚同步（`.doc-open` 去箭头、「← 首页」⇒「首页」）。
- **悬浮提示**：整条只留「打开应用」（原「你以前用过爱记谱 —— 直接进入应用 →」）。
- **标题名词化**：「写谱像写代码一样爽」⇒「以代码的方式写谱」、「它凭什么好用」⇒「核心能力」、
  「复杂谱子也扛得住」⇒「复杂谱面的排版」、「从哪儿开始」⇒「开始使用」、「写给谁」⇒「适用人群」。
- **正文**：功能卡 / 入口卡 / Obsidian 专区 / FAQ / 页脚 / 赞赏弹层的推销腔与口语标点改陈述句
  （共 **20+ 处**；信息一条未删）。
- ⚠ **卡片 emoji 图标逐字保留**（功能卡 8 个 + 入口卡 7 个）—— 用户明确「图标怎么不见了？是不要了吗？」，
  闸门按**逐字**断言守着。
- 闸门：smoke `[174]` 的禁用词表（8 词，**逐词负对照**）+ 按钮 / 提示逐字 + 名词化标题 + 图标逐字；
  `verify-site.mjs` 在真浏览器里**实测**首页入口与卡片图标。

### 修复：`ijipu cli --help` 的用法行漏了 `cli`（adj947，用户实报）+ 同族 11 处订正

- 用户照 `--help` 第一行敲 `ijipu lint 我的谱.jps`，**得到的是图形界面**、命令一个都没跑
  （exe 只认"第一个参数恰为 `cli`"分流，垫片**透明**、不替你补 `cli`）。
- 根因：这句用法行是 `docs/CLI-AND-COMMAND-PLAN.md` §A3 **方案期"裸子命令"形态的原文照抄**，
  落地改成 `cli` 子命令（`adj942`）后没回头订正 —— 而**文案改错不会报错**，一直没人发现。
- 同族一并订正（11 处）：`render -t png` / `play -t wav` 两条"改用桌面端"提示、三行 `completions`
  提示注释、手册 §1.1/§二 的引用、`docs/CLI.md` §七之二验证清单、`src/brand/copy.ts` 设置页两句提示；
  另修 **HELP 里 `\b` 被当退格符的真 bug**（模板字符串里的 `<安装目录>\bin` 实测输出成 `<安装>in`，
  与 `E-2026-396`「模板字符串里的转义字符」同族）⇒ 改 `\\bin`。
- 手册新增 **§1.4 常见误区**（`ijipu lint …` / `ijipu.exe --help` / `ijipu --version` 三种不带 `cli`
  的形态各自会发生什么，均已实测）。
- 闸门：`cli-assert` 对**真实 `--help` 输出**断言用法行**逐字**相等（刻意不用 `includes('cli')`
  —— 那会被标题里的 "iJipu CLI" 满足）+ 5 条负对照，63 项 ⇒ **73 项**；smoke `[173] adj947` **15 条**。
- 排错条目 **E-2026-431**。

### 订正：CLI 文档的过期版本号与自相矛盾（adj948）

- `docs/CLI-手册.md` / `docs/CLI.md` 里 **6 处「当前版本」口径**（适用版本、`--version` 输出行、
  两处 `"generator"` JSON）过期 ⇒ 同步到当版；闸门 `adj948` 的版本判据**从 `brand/version.ts` 读
  `APP_VERSION`、不写死**，带 `v` 前缀的**实测快照刻意不动**（改它们等于改历史）。
- `docs/CLI.md` 的 `--watch` **自相矛盾**（同一节表格已列它可用、正文却说"未实现（会报错）"）⇒
  按代码事实订正：**独立 Node 包可用 ✓**（`nodeEntry.ts` 注入 `fs.watch`）/ **内嵌版不可用 ✗**
  （`embedEntry.ts` 刻意不注入 ⇒ 退出码 1）。
- 首页示例区**字面 `**` 未渲染**（HTML 里写了 Markdown 强调语法 ⇒ 访客直接看到两个星号）⇒
  改 `<code>.jps</code>` 等真标记。
- 排错条目 **E-2026-432**。

### 内部 / 工程

- **引擎零改动**：`packages/ijipu-engine/src/engine/**` 本批**一个文件都没动** ⇒ 引擎包版本保持
  **0.36.0**，插件仓库的 `vendor/engine` **无需同步**（逐字节相同，闸门 `adj770` 绿）；
  只有嵌入产物需要按新的应用版本重生成。
- **插件侧**：嵌入产物重生成到 **0.60.0**（插件版本 0.39.1 → **0.39.2**，PATCH —— 插件自身源码本批
  零改动，变的只有内嵌的应用产物；按 `docs/VERSIONING.md`「两库版本号各自独立」与插件历史
  （0.31.1 / 0.35.1 / 0.35.2 / 0.36.3 / 0.39.1 都是"嵌入版重生成"档走 PATCH）判定）。
- **版本号**：**0.59.0 → 0.60.0**（MINOR）—— 应用 5 处 + CLI 包 1 处 + 两份 CLI 文档 6 处同步。

## [0.59.0] — 2026-10-14（**命令行随应用发布**：CLI 内嵌进 `ijipu.exe`（QuickJS，用户不必装 Node）+ 控制台垫片 `bin\ijipu.cmd`（输出顺序/退出码/重定向一次修好）+ 全局设置「命令行」页签一键注册/解除当前用户 PATH（写 `<安装目录>\bin`）+ CLI 使用手册与 LICENSE/THIRD-PARTY 随包 + 「关于」补源码仓库链接（AGPL §13）；并修掉嵌入版"内容相同却提示外部改动"；MINOR）

> 本轮由用户实测驱动，五条线：① **命令行内嵌**（`ijipu.exe cli <命令>`，内嵌 QuickJS，安装包只 **+0.72MB**）；
> ② **命令行入口改控制台垫片**（GUI 子系统 exe 兼做命令行的四个连带症状：提示符夹在输出中间 / 拿不到
> 退出码 / `>` 写 0 字节 / 双击闪黑框）；③ **注册/解除当前用户 PATH**（全局设置「命令行」页签，只写
> `HKCU\Environment\Path`，不需要管理员）；④ **随包文档**（CLI 使用手册 + `LICENSE` + `THIRD-PARTY.md`）；
> ⑤ **嵌入版外部改动判据**。引擎（`packages/ijipu-engine`）本轮**零改动** ⇒ 引擎包版本 **0.36.0 不动**。
> **`.jps` 语法零破坏性改动** —— 本轮全是工程与分发能力，谱面源码写法照旧。

### 新增：命令行内嵌进应用 —— `ijipu.exe cli <命令>`，用户不必装 Node（adj942）

- **用户裁定**：CLI 走「**直接落，修**」的路线② —— 命令行**编进应用 exe**，用户不用装 Node、不必额外下发。
- 新依赖 **`rquickjs` 0.14**（QuickJS-ng 的 Rust 绑定）——**只挂 Windows、只此一个**新依赖。
- `packages/ijipu-cli/src/embedEntry.ts` 把宿主注入的 `io` 接成 `runCli(argv, io)`（**不在 QuickJS 里硬造
  `node:fs`**；另补一个 `TextEncoder` 补丁给 `-t midi`）；新构建配置 `packages/ijipu-cli/vite.embed.config.ts`
  出 `dist/ijipu-embed.js`（**203,519 B** —— adj942 首次落地时 196,873 B，之后 `adj944`/`adj946` 把
  `register`/`unregister`/`status` 与文案加进来后长到这里；**不影响** Node 版 `dist/ijipu.cjs`）。
- `src-tauri/src/cli_embed.rs` 用 `include_bytes!` 把产物编进 exe（宿主函数全是**同步字符串**、二进制走
  base64、微任务用 `execute_pending_job()` 跑干）；内嵌脚本跑在**专用工作线程**上（`stack_size = 64MiB`，
  QuickJS 上限取它允许的最大值 16MiB）⇒ 主线程 C 栈不够的问题从根上绕开。
- `main.rs` 在**开窗口之前**只认**第一个参数恰为 `cli`** ⇒ **双击 / 关联 `.jps` 照旧进 GUI**（Rust 单测钉着）。
- 新增 `npm run cli:embed` 并串进 `npm run build`（= Tauri `beforeBuildCommand`）；`build.rs` 加占位兜底
  （干净克隆裸 `cargo build` 不会因缺文件编不过）。
- **体积**（实测，发布前重打包后的最终值）：exe `26,107,801 → 28,438,298 B`（+2,330,497 B ≈ +2.22MB 未压缩）；
  **安装包**（对已发布的 `v0.58.0` 附件 `33,824,416 B`）**→ `34,582,670 B`（+758,254 B ≈ +0.72MB）**。
  > 开发期（`adj942` 刚落地时）量到的中间值是安装包 `33,824,416 → 34,548,670 B`（+0.69MB）——`adj944`~`adj946`
  > 又补进 PATH 注册、手册/许可随包与垫片后长到上面的最终值；NSIS 打包本身有约 ±2KB 抖动
  > （本轮开发期三次打包 `34,545,493 / 34,548,670 / 34,550,872 B`）。
- **性能**（实测，同机同谱）：1008 行谱 `render -t svg` 内嵌 ≈**1.65s** vs Node ≈**0.58s**（约 2.8 倍）；
  `lint` 打平。差距如实写进 `docs/CLI.md`，不写成"无差别"。
- 闸门：smoke `[169]`（**九对负对照**）+ `cli-assert` 新增 9 条（含 `TextEncoder` 负对照）+ `check:installer`
  的"内嵌 CLI 三条"（产物不是占位 / exe 里有 `__ijipuCliMain` 与 `__ijipuHost` / exe 不比产物旧）。
- 排错条目 **E-2026-427**（主线程 C 栈不够 / `AttachConsole` 把重定向句柄覆盖掉 / `include_bytes!` 缺文件
  直接编不过）。

### 新增：控制台垫片 `bin\ijipu.cmd` —— 输出顺序 / 退出码 / 重定向一次修好（adj946，用户实报）

- **用户实报 + 截图**：cmd 里敲 `ijipu cli lint "不如见一面.jps"`，**每行输出前面多一个提示符**；退出码拿不到；
  PowerShell 的 `>` 写出**0 字节**文件。根因是 **Windows 固有行为** —— cmd **不等** GUI 子系统程序，
  它先把下一个提示符打出来，我们的输出才落到提示符**后面**。
- **修法照 VS Code**：**GUI 程序保持 GUI**（双击 `.jps` 不闪黑框 ✓），另立**控制台垫片**
  `resources/bin/ijipu.cmd`，**注册进 PATH 的改成 `<安装目录>\bin`**（cmd 会等批处理文件）。
- **实测三选一**（同机同谱）：垫片**直接调用** ⇒ 顺序对 / 退出码 **3** / 重定向 **89 字节** ✓；
  `start /wait` ⇒ 退出码对但**重定向 0 字节** ✗；直呼 exe ⇒ 提示符夹在中间 ✗。故垫片用**直接调用**。
- 垫片**透明**转交 `%*`（擅自补 `cli` 会变成 `ijipu.exe cli cli …`，实测报「命令 "cli" 尚未实现」✗）；
  注释**纯 ASCII、无 BOM**（cmd 按 OEM 代码页解析 `.cmd`，中文注释在 DBCS 代码页上可能把解码器带偏）。
- **旧形态兼容**（adj944 曾把**安装目录本身**写进 PATH）：`status` 认 `legacy`（按未注册报）→ 点「注册」
  顺手换成 `bin`、**解除/卸载器两种形态都摘**；`envPath.ts` 的 `binDirOf()` 是 `<安装目录>\bin` 的
  **唯一一处**推导。
- 闸门：smoke `[172] adj946`（可执行段逐字两行 / 纯 ASCII / 无 BOM / 迁移与解除 / 随包映射 / NSIS 双摘 /
  文案与文档，**每条配负对照**）+ `cli-assert` 增至 **63 项** + `check:installer`（安装清单必须含
  `bin\ijipu.cmd`，含负对照）。
- 排错条目 **E-2026-430**（编辑工具去掉 `.nsh` 的 BOM —— E-2026-429 ④ 复发、被 `check:installer` 当场判红 ✓ /
  HELP 模板字符串里的反引号终止字符串 —— E-2026-396 同族 / 断言里的 `[^\x00-\x7F]` 触发 oxlint
  `no-control-regex`，警告基线 54→58 后改 `codePointAt` 判定）。

### 新增：全局设置「命令行」页签 —— 一键注册 / 解除当前用户 PATH（adj944，用户需求）

- **用户原话**：「需要在全局设置里添加一个注册 iJipu CLI 的提示和按钮，未注册时显示「注册」，已注册时显示
  「解除」；**只有注册后，才能在打开终端时就能 `ijipu cli`**」。
- 纯逻辑落在 `packages/ijipu-cli/src/envPath.ts`（分号切分 / 大小写无关比较 / 末尾分隔符 / 幂等 /
  **2047 上限** / **只摘自己那一条**）—— **全局设置那个按钮与 `ijipu cli register|unregister|status`
  共用同一份**（不是两套实现）。
- Rust `src-tauri/src/cli_path.rs` 只做读写 `HKCU\Environment\Path`：写前备份到 `Software\iJipu\CliPath`、
  写完**回读校验**、失败还原、按原值类型写回、广播 `WM_SETTINGCHANGE`（+ 可选 App Paths）。
- **两条提示写清楚**（用户指定）：① **注册后要新开一个终端**才生效（老终端看不到）；② **仅对当前用户生效、
  不需要管理员**（不写系统级 PATH、不动别的用户）。状态**读系统实况**，用户手动改过 PATH 也如实反映；
  超长则**不写、明确报错、给可执行建议**（不是笼统"失败了"）。
- **卸载自动解除**：`src-tauri/nsis/cli-path.nsh`（`hooks.nsh` 的卸载段挂上，受 `$UpdateMode` 保护）幂等
  摘掉自己那一条。
- 退出码矩阵新增 **6 = 环境能力缺失**（网页版没有这个能力 ⇒ 界面如实说明，不假装可用）。
- 闸门：smoke `[170] adj944` **34 条**（含 9 条负对照）+ `cli-assert` **12 条** + `check:installer` **8 条**。
- 排错条目 **E-2026-429**（六个"不报错、只是不生效"的坑：NSIS `.rN` 指的是 `$N` 不是 `$RN` / 卸载段只能
  `Call un.` / `${__FILEDIR__}` 不带分隔符 / 编辑工具去掉 `.nsh` 的 BOM 而 makensis 拒绝无 BOM 的中文脚本 /
  验证脚本句柄放 `$9` 被被测函数覆盖 / 卸载代码得先 `WriteUninstaller` 才测得到）。

### 新增：CLI 使用手册 + `LICENSE` + `THIRD-PARTY.md` 随包（adj945，用户需求）

- 面向**使用者**的 `docs/CLI-手册.md`（527 行）随安装包落到 **`<安装目录>\docs\iJipu-CLI-手册.md`**；
  仓库根 `LICENSE`（AGPL-3.0 全文）与 `THIRD-PARTY.md`（98 行，第三方组件与许可）**也随包分发** ——
  AGPL §13 那一层要求：通过网络与用户交互的程序要**向用户提供对应源码**与许可信息。
- 全局设置「命令行」页签加**「查看 CLI 手册」**按钮：用**系统默认程序**打开安装目录里那份手册，成功后把
  **完整路径**显示出来、失败时接**原因原文**（Rust 侧带上"找过的路径 / 系统报的错"），**不静默失败**。
- 闸门：smoke `[171] adj945` + `check:installer` 的"随包文档三份"（`LICENSE` / `THIRD-PARTY.md` /
  `docs/iJipu-CLI-手册.md` 都在安装清单里，含负对照）。

### 新增：「关于」补源码仓库链接（adj945，AGPL §13）

- **为什么必须有**：AGPL 第 13 条要求"通过网络与用户交互"的程序**向这些用户提供对应源码**；官网 / 在线版
  就是这种交互 ⇒ 「关于」里必须有一个**能直接点到源码**的入口（只有 `LICENSE` 全文不够）。
- 落地：`brand/copy.ts` 的 `aboutCopy.links` 增加 `{ label: '源码仓库', url: brand.repoUrl }`（地址取品牌层
  一处定义，这里只放显示名）。

### 修复：嵌入版「内容相同却提示外部改动」（adj943，用户实报）

- **用户实报 + 截图**：弹「文件内容已在其它地方被改动」，点「查看差异」却是「本地 17 行 · 外部 17 行 ·
  **改动 0 处**」，两边内容一样。
- **先立的猜测被推翻**：怀疑"弹条那一路没做归一化"，但 17 行夹具的复现脚本实测三条（纯 CRLF / 行尾空白 /
  末尾换行）**都是 `unchanged`** ⇒ 不是归一化漏做。
- **真因**：**两条路的参照物不同** —— 差异框比「本地缓冲区 vs 文件」，弹条比「**基准** vs 文件」，而基准只在
  "写盘**结算之后**"才刷新 ⇒ "文件已落地、基准还没跟上"时就出现"文件与本地逐字相同却仍弹条"（可达路径两条：
  ① 写盘在途 —— `setBaseline` 在 `await writeWorkspaceText` 之后，而宿主在 `adapter.write` 落地时就广播
  `fileChanged`；② 宿主逐字节回读校验报错 ⇒ `await` 抛 ⇒ `setBaseline` 被跳过，而文件其实已写成）。
- **新口径**：与**我们手里的内容**归一化后没有差异 ⇒ **一律静默刷新基准、永不弹条**；三份**任一同**即可
  （基准 / **在途写** `markWriteInFlight` / **本地缓冲区** `localText()` = 与差异框 `diff.localText` 同一个来源）。
  判据只有**一处实现**（`diff/textDiff.ts` 的 `normalizeForDiff` / `hasContentChange`）。**真外部改动仍然提示** ✓。
- 闸门：smoke `adj943` **19 条**（含"真外部改动 ⇒ 必须弹"单独一条，以及夹具矩阵上"弹条说要问"与
  "差异框 0 处"**从不同时成立**）。
- 排错条目 **E-2026-428**。

### 内部 / 工程

- **构建信息支持 `git worktree` 链接工作树**（adj945）：此前 `.git` 是**文件**（`gitdir: …` 指向真实 git 目录）
  时取不到 commit ⇒ 构建信息退化成 `dev` / 未知日期，并且**会被冻进插件的嵌入产物**。新增
  `scripts/git-dir.mjs`（跟随 `gitdir:` / `commondir` 解析真实 git 目录），`gen-build-info.mjs` 改用它。
- **闸门新增**：`check:installer`（随包文档三份 + `bin\ijipu.cmd` 在安装清单里，含负对照）；smoke 新增
  `[169]`（内嵌 CLI）/ `[170]`（PATH 注册）/ `[171]`（手册与随包）/ `[172]`（控制台垫片）四段；
  `cli-assert` 由 **39 项**增至 **63 项**。
- **引擎零改动**：`packages/ijipu-engine/src/engine/**` 本轮**一个文件都没动** ⇒ 引擎包版本保持 **0.36.0**，
  插件仓库的 `vendor/engine` **无需同步**（只有嵌入产物需要按新的应用版本重生成）。
- **插件侧**：嵌入产物重生成到 **0.59.0**（插件版本 0.39.0 → **0.39.1**，PATCH —— 插件自身源码本轮零改动，
  变的只有内嵌的应用产物；按 `docs/VERSIONING.md`「两库版本号各自独立」与插件历史（0.31.1 / 0.35.1 / 0.35.2 /
  0.36.3 都是"嵌入版重生成"档走 PATCH）判定）。

## [0.58.0] — 2026-10-13（**末行对齐口径重做**（按上一行小节线实位）+ `align_min_bars` 收窄成「只管末行撑不撑满」；**连音线弧顶改成常量 4.5px**；**嵌入版「外部改动」改成内容真变了才提示 + 两栏差异框**；**官网首屏启动层消灭 FOUC**；MINOR）

> 本轮由用户实测驱动，五条线：① **排版口径**（末行对齐的基准从"上一行小节**内容宽**"换成"上一行
> **小节线实位**"，并取消旧豁免；`align_min_bars` 的职责收窄成只剩"末行撑不撑满"）；② **连音线形状**
> （弧顶高度改常量）；③ **嵌入版**（外部改动判据 + 差异框）；④ **官网**（首屏启动层 / 顶栏入口标签与顺序）；
> ⑤ **示例谱**（去掉已不再需要的 `align_min_bars`）。引擎随改动同步到插件仓库。
> **`.jps` 语法零破坏性改动** —— 变的是渲染出来的几何与交互，谱面源码写法照旧。

### 变更：`align_min_bars` 只管「末行撑不撑满」、非末行一律两端对齐（adj925 / adj935）

- **用户裁定（10 月）**：「说到 `align_min_bars` 我希望的是**只针对末行有效**，上面的其它还都还是
  **两边分散对齐**」；随后口述再收窄一次「**整份谱的最后一行**」。
- 落地：`stretch = !isFinalRow || barCount >= config.align_min_bars`（单声部两条布局路径
  `placeMusicRow` 时值优先 / `placeMusicRowSpace` 空间优先，以及多声部 `placeVoiceBlock` 的
  `stretchBars`）。**非末行一律撑满**；**只有整份谱的最后一行**才看这个阈值
  （≥ 阈值 ⇒ 撑满；< 阈值 ⇒ 自然宽）。
- 「末行」的口径收窄（`adj935`）：**整份谱最后一个排版单元的最后一行**。原先"某曲部只有一行也算末行"
  那一档**不再算末行**；它现在只决定 `adj421` 的**预分槽**，且要"整份谱只有一行"才走
  （多行谱里"某段只有一行"⇒ 一律撑满）。
- 连带修复（`adj925`）：非末行被撑满后上一行每小节变宽，而末行的「对齐上一行」
  （`adj199` 参考每拍宽 / `adj355` 上一行小节宽下限）**只加宽不收窄** ⇒ 某些谱末行被推出纸外
  （实测 `678.00` vs 纸宽 `595.28`，越界 132.72px）。按 `adj601` 同一口径给单声部两条对齐补
  **越界闸门**：试算超预算就整体放弃对齐、退回自然宽（实测 `678.00 → 319.20`）。
- 断言：`adj925` ①②③④⑥ + `adj935` ①~⑤（含"末行 = 整份谱最后一行"的跨页/单行谱边界用例与负对照）。

### 变更：末行按「上一行小节线实位」对齐（adj940，用户裁定）

- **用户裁定（10 月）**：「末行自然对齐时，本该按小节序号对齐上一行、且不窄于上一行对应小节
  （`adj355`），但没对上」。诊断：末行走的是正确路径（`stretch=false`）、参考行也跨分组取到了 ——
  **唯一拦路的是 `adj925` 新加的越界闸门**（末行 `nonDurPad 32.10 + Σmax 467.50 = 499.60 >` 行可用宽 `495.28`
  ⇒ 整体放弃对齐），而超出量来自**两行小节线线组的宽度差**（`:| 14.10` + `| 7.50` + `|| 10.50`），
  不是内容画不下（末行自然内容只 116px）。第二层原因：`adj355` 对齐的是"上一行小节**内容宽**"，
  没补"内容右端 → 线中心"的偏移差（实测残差 `+3.3 / −3.4 / −5.2px`）。
- **新口径**：基准换成**上一行小节线实位**（`prevRowMeasW` 内容宽 → `prevRowLineX` **实测线位**）。
  **跨分组、跨页都不清空**（用户明确要求"新页第一行仍拿上一页最后一行的线位当基准"）。
  三条一起才算对齐：① 前 `k−1` 根**精确重合**（≤ 0.05px）；② **末根线贴右内容界**
  （末根线组更宽时按**半个线宽差**让位 —— `||`(4) 对 `|`(1) ⇒ 1.5px）；③ **逐小节宽 ≥ 上一行对应小节**。
- 两条路径：**空间优先**只加宽（自然宽 = 墨迹本体之和，压下去音符本体就重叠）；
  **时值优先**按线位公式反解 `w_b`、**允许压缩**（地板 = 该拍墨迹最小需求 `minNoteW/minDur`，旧 `adj199`
  一直就压着对齐）。
- **删除 `adj211` 的豁免**（"行末 `||` 且 ≤3 小节不参与对齐"）：用户看到的"没对上"里有一条就是它造的
  ⇒ 从此**与行末是什么线无关**。`align_min_bars` 也从此**只管"末行撑不撑满"、不管"对齐"** ——
  对齐是**默认行为**、不依赖任何 `# jps-config` 键（承接 AGENTS 五·12 的排版总原则）。
- 实测（空配置，用户谱 `壁上观.jps`）：上一行 `218.50 / 398.60 / 544.80` ⇒ 末行
  `218.50 / 398.60 / 543.30`（前两根 **0px 重合**，末根差 **1.5px**），逐小节宽
  `168.50 / 180.10 / 144.70`（上一行 `… / 146.20`）。
- 断言：新增 `[68f]` `adj940` **16 条**（固定夹具 = 用户给过的两行真实源码、空配置；四组 ——
  空间优先 / 时值优先 / 多声部（`adj601` 照旧）/ 跨页，每条配负对照）；`adj211` 按新口径改写；
  `adj935 ②` 的"自然"判据从"行尾留白 > 8px"改成"前两根与上一行逐根重合"；`[68e]` 补 3 条更强的
  （精确重合 ≤0.05px / 逐小节宽下限 / 负对照）。

### 变更：连音线弧顶高度改为常量 4.5px（adj929，用户口径）

- **用户原话**：「短连音线……感觉很塌，不美观，可以考虑一弧线形的连音线的**弧顶高度一样**，
  这样就会导致**长连音的曲度小**、短连音曲度大」（**取代 `adj649` 的"垂度随跨度自适应"**）。
- 常量落在 `engine/layout/spacing.ts`：`SLUR_APEX_H = 4.5`、`SLUR_SAG = 2 × SLUR_APEX_H = 9`。
  取 **4.5** 的三条依据：① = 被取代公式在**跨度 ≥ 32px** 时的弧顶（旧 `SLUR_SAG_MAX 9 ÷ 2`）
  ⇒ **长连音的视觉一字不变**；② 与 `LAYER_GAP` 等既有常量同档；③ 短弧不再塌。
- **一处口径**（`AGENTS` 六之二·4）：渲染端 `renderSlur` 用 `SLUR_SAG` 画弧、布局端算"两层最小间距"
  与净空用 `slurApexY(y) = y − SLUR_APEX_H`（按**墨迹顶**算）、`inkBox` 也按弧顶 —— 三处同源常量。
- 断言：`adj929` 组（弧顶高度与跨度无关、极差收紧到 **0.5px**，实测 0.01px；含 2 条负对照）。

### 修复：嵌入版「外部改动」改成「内容真的变了才提示」+ 两栏源码差异框（adj927 / adj928）

- **旧问题**：提示的判据太粗 —— **CRLF 换行、行尾空白、末尾换行**这类"字节不同、内容没变"的差异
  也会弹"文件内容已在别处被改动"，用户据此拒绝载入就会白丢一次改动。
- **新口径**（`adj927`）：判据改成按**归一化后的内容**比较，且基准是"我们最后一次写出去/读进来的
  **内容指纹 + mtime**"（`store/externalChange.ts` 纯判据 + 注入 IO 的编排，可在 Node 里断言）：
  **只把 CRLF / 行尾空白 / 末尾换行视为等同**，**真正的外部改动（哪怕一个字）仍然提示** ✗。
  自己写完立刻刷新基准（写回、另存、`Ctrl+S` 三处），否则会把我们自己的这一次写盘当成外部改动。
- **新增「查看差异」**（`adj928`，用户要求）：确认条上多一个按钮，打开**两栏源码差异框**
  （`dialogs/FileDiffDialog.tsx` + `diff/textDiff.ts`：**归一化 → 内容指纹（FNV-1a + 长度）→
  行级 LCS 对齐 → 行内字符级高亮**，默认折叠；超长输入**退化**而不卡死）。左 = 本地、右 = 外部，
  看完再决定「载入外部 / 保留本地」。**归一化只用于比较与展示，绝不回写用户内容**。
- 断言：`[168]` 之外的 `adj927`/`adj928` 组（归一化等同的三种情形 + 真外部改动仍判真 + 指纹稳定性
  + 差异框数据，均含负对照）。

### 清理：示例谱去掉已不再需要的 `align_min_bars`（adj941，用户要求）

- **用户原话**：「现在可以把**所有示例谱**里的 `align_min_bars` 设置**去掉**了」。
- 为什么现在可以去掉：`adj940` 之后「非末行一律两端对齐」与「末行按小节序号对齐上一行」都已是
  **默认行为**（不读任何 `# jps-config` 键），这个键只剩"末行撑不撑满"一个作用 ⇒ 按排版总原则
  （AGENTS 五·12：默认配置下就该出正规的谱，其它设置是锦上添花）示例谱不该自带它。
- 范围（`git grep` 查清）：`public/samples/*.jps` 里**只有《茉莉花》**带这个键（《送别》没有）；
  「新建」模板 `src/samples/未命名.jps` 本来就是 `# jps-config:{}`（无需改）。
  **改动只删这一个键的子串**（`git diff --word-diff` 逐字核对过），其余 **17 个键**与值、键序、嵌套对象
  **一个字没动**，那行仍是**非空对象**（不是清空、不是改成 `{}`）。《茉莉花》配置**没有**被清空 ✓。
- `src/landing/samples.ts`：`KEEP_CONFIG_KEYS` 白名单原本只有 `align_min_bars` 这一项 ⇒ 真源没有它了，
  首页副本的 `# jps-config` 整行自然丢掉（白名单机制的结果，不是另外去删），白名单置空、扩展点保留。
- 文档里"演示这个设置怎么配"的两处（`docs/PLUGIN-GUIDE.md` / `docs/SYNTAX.md` 的 playground 示例）
  **按用户口径不动**（他说的"示例谱"是 `.jps` 文件）。
- 断言：原「真源《茉莉花》自带 `align_min_bars`」等三条**按新真值改写**（没删、没放宽）——
  ① 全部示例谱都不含该键；② 那行仍是非空对象且**其余 17 个键逐个还在**；③ **去掉后渲染逐值不变**
  （负对照：把旧值改成 2 ⇒ 几何确实会变，证明"相同"是量出来的）。三条各带负对照。

### 新增：官网首屏启动层 —— 背景 + 转圈，消灭 FOUC（adj930，用户实测反馈）

- **用户反馈**：「首页、手册页等这些页面，在 css 还没加载完就开始显示了，结果就是先显示没有格式的
  文字版，再闪一下，显示 css 加持的正常版，不美观」；要求「**先显示背景，一个进度转转，css 所有
  资源加载完后再正常显示出来**」，并追加「**背景要与要显示的背景一致**，以免又是背景闪动」。
- **做法**：四个官网页（`/`、`/manual/`、`/syntax/`、`/plugin/`）的 `<head>` 里**内联**一小段 CSS
  + `<body>` 里静态放一个覆盖层。**必须内联** —— 外链样式表自己就要等网络，拿它防闪烁等于没防。
  背景与 `html`/`body` **同色**（`brand/siteVars.ts` 的 `SITE_BG` 一处定义、`brand/siteBoot.ts` 直接取）；
  深浅两套：`@media (prefers-color-scheme: …)` 兜"脚本模式还没挂上"的一瞬、
  `html[data-site-mode='light'|'dark']` 覆盖用户显式选择（故写在媒体查询之后）。
- **揭示时机**（`brand/siteBoot.ts`）：等「外链样式表**全部 loaded** + `document.fonts.ready`
  +（文档页）正文注入完成」再揭示，**只淡出透明度**（其下同色 ⇒ 不引入新闪动），揭示后**从 DOM 移除**；
  `prefers-reduced-motion` 下不淡出直接移除。
- **兜底不卡死**：2.5s 超时或任一资源失败 ⇒ **照样揭示**并把原因 `console.warn`；关掉 JS 走 `<noscript>`
  干脆不显示；模块自己没跑起来（404 / 被拦）走 `<head>` 里的 **8s 硬兜底**。SEO 不受影响
  （正文照旧静态写在 HTML 里）。
- **闸门**：`smoke [168]`（四页内联块**逐字相同** + 全部启动色值 == `theme.css` 的 `--jp-bg-app`
  深浅两套 + 揭示链路齐备，含 **4 条负对照**）＋ `scripts/verify-site.mjs` 的 `adj930` 段
  （真浏览器：内联 / 揭示后已移除 / 扣住 CSS 时启动层挡着 / 淡出与 reduced-motion 两态 / 资源失败兜底 /
  模块没跑起来兜底，含 **2 条负对照**）。图文产物见 `dist-site-shots/boot-{loading,revealed}-{home,manual}.png`。

### 调整：首页顶栏 GitHub 入口的标签与顺序（adj933，用户要求）

- 两条 GitHub 入口的标签写清楚：**「应用 Github」**（应用仓库）与 **「插件 Github」**（插件仓库）；
  用户随后澄清「链接没串，我是说把**应用放前面、插件放后面**」⇒ **两个 href 一个都没动**，
  只改标签与**顺序**（应用在前、插件在后）。
- 删掉顶栏那条「更新记录」（与本行两条 GitHub 入口重复）；首页**页脚**那条按用户"别顺手删别处"
  **暂时保留**（`siteLinks.ts` 的 `releasesUrl` 键仍在用、**不能删**）。
- **闸门**：`smoke`（顶栏标签逐字 + 顺序 + 无「更新记录」，负对照：改回旧标签 / 加回更新记录 / 顺序对调）；
  `verify-site adj933`（真浏览器按 DOM 顺序取两条入口，断言"标签 ↔ 实际 href"与"顺序"，负对照分别对调
  href 与对调顺序）。原 `adj896` 的"顶栏 + 页脚都要有「更新记录」"断言按新口径**收紧**为
  "顶栏 0 条、全页只剩页脚 1 条，且仍指向 `/releases`"。

### 引擎包 0.35.0 → 0.36.0

本轮引擎侧（`packages/ijipu-engine/src/engine/`）改动：末行对齐基准换成"上一行小节线实位"+ 取消 `adj211`
豁免（`adj940`）、`align_min_bars` 收窄成"只管末行撑不撑满"（`adj925`/`adj935`）、连音线弧顶常量
（`adj929`）⇒ 引擎包按自身内容递增到 **0.36.0**（`packages/ijipu-engine/package.json`），
并逐字节同步到插件仓库 `obsidian-ijipu/vendor/engine`。

---



> 本轮用户实测驱动，五条线：① 官网文档页（可交互预览 + 转义 + 示例换长谱）；② 手机端窄屏溢出；
> ③ 内容口径（新建模板与内置示例谱不再自带自述说明）；④ 宣传图重出；⑤ 引擎常量随之同步
> （**引擎包 0.34.0 → 0.35.0**）。**`.jps` 语法本身零破坏性改动** —— `playground` 只是文档页专有的
> 代码块参数，Obsidian 里一律忽略。

### 新增：文档页「代码块参数」可交互预览（adj914，用户要求）

- 用户口径：「插件手册中，代码块参数（`v=` 视图 / `z=` 缩放）这块最好能有调整设置项直观看到预览效果的设置」。
- 文档代码块多一个**网页文档专有**关键字 `playground`（形如 ` ```jps v=s z=150 playground `）：
  渲染成「控件 + 实时预览」—— 三档视图下拉（谱面（裁到墨迹）/ 满宽 / 整页）＋ 缩放滑块（25–300）
  ＋ 缩放数字输入（1–1000，照文档口径）＋「自适应（`z=*`）」勾选 ＋「重置」；
  控件初值 = **同一行写的 `v=`/`z=`**，「重置」回到它。
- 改任一个控件 ⇒ 下面的谱面**立刻重排**：控件只把选择写回 `.jps-block` 的
  `data-jps-mode`/`data-jps-zoom`，再走 `help/jpsPreview.ts` 里**唯一一份**组件与引擎
  （没有第二份渲染器、不另算几何）；首次渲染仍是"滚进视口才下引擎"。
- Obsidian 插件对"认不出的参数"一律忽略 ⇒ 同一份 `.md` 在笔记里仍是一个普通代码块（零副作用）。
- 两处落点：`docs/PLUGIN-GUIDE.md` §四「代码块参数」、`docs/SYNTAX.md`「附：代码块参数」。
- 闸门：`verify-site` 真浏览器两页各一批（含负对照：克隆一份解绑 ⇒ 判据必须全为假）＋手机视口两条；
  `smoke` 源码级 6 条（含负对照）。

### 修复：站点文档渲染器不认反引号转义（adj913，用户实测）

- 用户实测：文档里「句子中间显示字面三个反引号」的地方是用**转义写法**写的
  （`docs/PLUGIN-GUIDE.md` 4 处 / `docs/SYNTAX.md` 2 处）—— Obsidian 里正常，
  官网文档页却把**反斜杠原样显示出来**、后面还跟着一个代码片。
- 根因：站点文档页与应用内帮助**共用**的行内解析（`src/help/markdown.ts` 的 `inlineMd`）
  只认"反引号配对"、不做转义（不是"两份渲染器"，是同一份漏了转义）。
- 修法（保守，只认两种序列）：进 `inlineMd` 先把 `\`` 与 `\\` 换成私有区占位符
  （避免与"反引号配对成行内代码"打架），等行内代码 / 粗体 / 斜体 / 链接与 HTML 转义都做完，
  再把占位符还原成字面字符；其它反斜杠（`\n` / `\d` / `C:\new`）原样保留，不吃别人的正文。
- 闸门：`verify-site` `/plugin/` 与 `/syntax/` 各 5 条（正文有字面围栏 / 无「反斜杠 + 反引号」残留 /
  行内代码仍是 `<code>` / 两条负对照）；并把该组判据由"**按页写死**"改成
  "**凡源码里出现 `\`` 的文档页都要查**"（将来 `/manual/` 用了也自动被守）；`smoke` 9 条含负对照。

### 修复：手机端文档页整页被撑得很宽（adj911，用户实测）

- 用户反馈：「在手机端，网站使用手册的脚本/预览块会变得很宽，这个应限制在窄屏的宽度上」。
- 实测（390×844 手机视口）：`/syntax/` 页面宽 **4347px**、里面的 ` ```jps ` 块 **4327px**
  （横向溢出 3972px）；`/manual/` 1822/1802；`/plugin/` 1083/1063。
- **真凶不在预览组件**：把 `.jps-block` 整块 `display:none`，页面宽度一个字都不变（4347 → 4347）
  ⇒ 组件只是受害者（宽度 100% 跟随被撑宽的列）。真因是 `docs.css` 窄屏那行的列定义退成了裸 `1fr`
  （= `minmax(auto, 1fr)`，自动下限 = 内容 min-content），被表格顶宽（隐藏表格后 4347 → 878）。
- 修法：窄屏列定义与桌面同口径写回 `minmax(0, 1fr)`；窄屏 `.doc-body code` 加 `overflow-wrap: anywhere`
  （残余约 103px 是"长串行内代码中间没空格"没有断行机会）。两条都只在 `@media (max-width: 860px)` 里
  ⇒ **宽屏外观零变化**。
- 闸门：`verify-site` 手机视口 6 条（每个文档页：页面不溢出 / 每个 jps 块 ≤ 视口宽 /
  点「预览」插入谱面 SVG 后仍不溢出；含"把这两条放开 ⇒ 判据为假"的负对照）
  ＋ `smoke` 源码级 2 条（须在 860px 媒体查询里，含负对照）。

### 变更：文档页可调示例换成整首《茉莉花》（adj916，用户口径）

- 用户口径：「插件手册的 代码块参数（v= 视图 / z= 缩放）这个可测试的示例用一个比较长的示例会更好，
  如好茉莉花」。
- 两处文档的 `playground` 示例由 2 小节片段换成**整首《茉莉花》**：**14 小节、5 行曲 + 5 行歌词**
  （曲词与 `public/samples/茉莉花.jps` 一致，只少页面设置行）；`playground` 关键字与初值 `v=s z=150`
  **一个字不改**（机制没动，只换示例内容）。
- 理由：两小节片段三档视图几乎一模一样、缩放也看不出取舍 ⇒ 换长谱之后"裁到墨迹 / 满宽 / 整页"
  与缩放的差别一眼就能看出来（实测 `v=s` 下的 SVG 视框高度：2 小节 133.6 → 新示例 **408.7**）。
- 闸门：`smoke` 源码级 6 条（示例够长 / 仍是《茉莉花》且写法与初值未改 / 负对照）；
  `verify-site` 真浏览器 4 条（含"在浏览器里把示例换成两小节片段 ⇒ 判据为假"的负对照）。

### 变更：新建模板与两份样例谱去掉描述头 `S:` 行（adj919，用户要求）

- 用户要求：「模板文件中去掉描述头 `S:` 这行」，后确认两份样例谱（茉莉花 / 送别）里的同类行**一并去掉**。
- 改了 4 处内容 + 1 处真源：`src/samples/未命名.jps`（用户已删的那处）、`public/samples/茉莉花.jps`、
  `public/samples/送别.jps`、`packages/ijipu-engine/src/engine/samples/template.ts` 的
  `DEFAULT_NEW_JPS_TEMPLATE`（**真源**）。
- 新口径：「新建」空白谱与内置示例谱都只带**最小描述头**（版本/标题/署名/调号/拍号）+ 谱面主体
  + 页面设置块，**不再自带「本乐谱使用…编制」这类自述说明**；用户想在谱尾写说明，自己加 `S:` 即可。
  依据是用户早先对**首页示例**的同类裁定（`adj893`：首页展示副本当年靠 `simplifyJps()` **运行时**过滤掉，
  这几份**原文**当时只是漏改）。
- 收尾时冒烟真红了 2 条（`adj765` / `adj767`，根因是"只改应用那份文件、没改引擎常量"）⇒
  按「**改真源、不放宽比对**」处置；`adj652`（`S:` 谱尾说明渲染成可点链接）**功能一字未动**，
  样本换成就地构造的最小源码，从此**不依赖任何真源文件**；
  新增 `adj919` 组断言（4 份真源各自一条"不含 `S:` 行" + 负对照 + 反假绿）。
- **引擎包 0.34.0 → 0.35.0**（补记上一版 `0.56.0` 里漏升的引擎行为改动）。

### 清理：重生成宣传图（`public/site/*.webp`）

- 应用界面已更新多轮、旧图过期；本次由 `verify-site` 出图流程重新生成后入库。

### 插件侧同批修复（随插件 0.38.0 发布）

- 谱面菜单重排为**四组** + 新增「保存为 PNG / SVG」+ 导出分辨率升级为设置（adj912）；
- `.jps` 文件页「谱面」视图**一侧留大块空白**（adj915：`getBBox()` 是"元素自身坐标系"的盒、
  **不含自身 `transform`** ⇒ 量取改「先归位 → 再求交 → 后并集」，55 张真谱 30/55 超页 ⇒ **0/55**）；
- 嵌入块 / 代码块**跟随同上下文段落文字的左缩进**（adj917）。

### 排错记录

`ERRORS-LOG` 本轮新增 `E-2026-419`～`E-2026-422`（含：窄屏列定义丢掉 `minmax(0, …)` 的下限保护、
站点渲染器漏反引号转义、`scripts/smoke.mts` 分块作用域 ⇒ 运行期 `ReferenceError` 而 `tsc`/`lint` 全绿、
`getBBox()` 不含自身 `transform` 导致谱面视图一侧留白）。

### 待办（未修，已登记）

- **切「整页」时 `.jps` 文件页预览持续抖动**（嵌入块不抖）：疑为"整页拟合 ⇄ 容器尺寸"反馈回路，
  修法候选与验证线索见 `obsidian-ijipu/docs/TODO.md`。

## [0.56.0] — 2026-10-13（**官网新增「插件手册」页 + 手机端目录/交互修复**；**多声部试听三处修复**（连音合并按声部隔离 / 各声部按启用音色区分 / 谱面裁剪以引擎墨迹为准）；**小节序号落位口径**；MINOR）

> 本轮用户实测驱动，四条线：① 官网（新页 + 窄屏交互 + 文档口径）；② 多声部试听（两处真 bug + 一处裁剪口径）；
> ③ 排版口径（小节序号 / 时值格判定）；④ 概念订正（删掉文档里从未实现的「虚音符」）。
> **`.jps` 语法本身零破坏性改动**（只是把「括号紧贴数字」正名为**连音线连接点**）。

### 新增：官网 `/plugin/` 插件手册页 + 首页顶栏入口（adj905x）

- 新增 `/plugin/`（正文 `docs/PLUGIN-GUIDE.md`：功能 / 安装 / 两种编制方式 / `.jps` 文件 / 工具条 / 菜单 /
  试听 / 排版 / 导出与范围 / 设置 / 手机端差异 / FAQ）；首页顶栏那一排加「插件手册」。
- 接线一处不漏：`vite.config.ts` 入口、`public/sw.js` 离线回退、首页顶栏、三份文档页互切、`WEBSITE-PLAN` 站点图。
- 闸门：`smoke`（五份 HTML / 标题唯一 / favicon 逐页 / 顶栏入口 / 三页互切 / SW 回退）+ `verify:site` 真浏览器逐页量。

### 修复：手机端「目录」点了没反应（adj905x，用户实测）

- 真因：窄屏下目录抽屉是 `position: static` 的块、DOM 排在正文之前 ⇒ 滚到中部点「目录」，面板展开在
  **文档最顶部**（实测 `top=-1854/-2037`）⇒ 观感就是"点不动"。页眉本身一直是吸顶的 ✓。
- 修法：做成**贴在吸顶页眉之下的浮层**（与首页手机菜单同一手法）+ 三条关闭路径（点条目 / 点外 / ESC）；
  顺带修好"当前是哪份文档"的高亮（此前 `.active` 从没人加过，改由 `body[data-doc]` 消费）。
- 闸门：`verify:site` 的手机视口三条（页眉吸顶 / 面板必须落在视口内 / 点条目会跳走并收起），**含负对照**。

### 修复：多声部试听两处（adj907 / adj908，用户实测）

- **连音线跨小节被演奏成两个音**（`(5---|5)---|` 应为 1 个 8 拍音）：合并判据读的是**全局的"上一个已发事件"**，
  而多声部序列**按小节交替**拼 ⇒ 一过小节线就变成对声部的音 ⇒ 判据不成立。5 个全局量改为**按声部键控**。
  实测真谱末句 F4 起奏 3 次 → **1 次 6363ms**。
- **未设音色时各声部音色/色块不区分**：`voiceDefaultOf` 缺 `Y:` 时一律回落同一音色；色块按音色名去重 ⇒ 必然同色
  （MIDI 实测 `ch0/ch1 program=0`）。新增唯一口径 `playback/instruments.ts`（声部 ≥2 按启用音色列表顺延；
  不传列表时旧口径不变），`layout` 的"标注乐器名"共用同一函数。
- 闸门：`adj907` 9 条（含两条负对照 + 真谱缩略回归）、`adj908`（两声部音色/色块不同、显式 `Y:` 优先、旧调用方不回归）。

### 修复：谱面视图右侧留白（adj911→adj911d，用户实测）

- 真因链：DOM 量取的"墨迹盒"被**看不见却有 bbox** 的元素撑到 **952**（页宽仅 595）⇒ 裁剪盒 956 ⇒ 右侧一大块空白。
- 修法：① 墨迹盒**夹进页面**；② 量取时**排除完全落在页面外的子元素**；③ **墨迹以引擎 `inkBoxOfLayout` 为准**
  （与 CLI/应用导出/官网同一份几何），DOM 量取降为兜底；④ 显示端 `pad: 0`（用户要求：**正好裁到墨迹、不留白**；
  导出/复制的 2px 不变）。
- 顺带修复：谱面模式下**辅助虚线的盒与 SVG 视框不同源**（用"整页裁四边距"盒去定位"墨迹盒"里的虚线 ⇒ 整体错位），
  改为**直接读 SVG 的 `viewBox`**。

### 修复：小节序号落位 + 时值格判定口径（adj906 / adj906b）

- **小节序号**：方框上沿距小节线 **1px**（原 1.5）；**临时多声部**（`{dsb}`）下移到另一水平线时，
  序号**跟着主声明的小节线走**（`shiftEnvelopeDown` 补搬序号）；"主声部"改按 **`voice===1`** 认
  （不再取"最上面一排"——`Q2:` 写在 `Q1:` 前面时会挂错行 ✗）。
- **「时值格 ⊇ 墨迹」从"只打印"转为真断言**：原报的 16 处不合规**全是探针口径错**
  （名义时值宽漏格间隙 / 附点段拿 `rightX` 当墨迹 / 附点例外判 `el` 而时值优先路径不写 `el` / 跨层取边界），
  现按口径重写并覆盖**两条布局路径**，负对照按实测最小余量缩 2px。

### 文档：删掉「虚音符」这个幽灵概念、写入「连音线连接点」（adj909，用户裁定）

- 用户追问「`(1)` 紧跟 = 虚音符：没有虚音符的概念，这个概念是从哪里来的？」⇒ 查证：**实现里没有**——
  `ghost` 字段全仓无生产者、渲染分支永不执行（`adj23` 只写了规范、没落实现）。
- 按其口径改为**连音线连接点**（`adj321` 早已实现：`(2)` = 结束前一条连音线 + 起下一条）：
  `SYNTAX.md` 语法表 + §2.7 新增整段（含用户例子 `Q: (1 - (2) - | 3) --- |`）+ 报错排查表；
  `tokenizer` 三处提示、`types` 语法注释、死字段与死分支一并清除。

### 插件侧同批修复（随插件 0.37.0 发布）

- 手机端工具条**统一只图标**（原按容器宽度决定 ⇒ 收起/点开两副样子）；
- 点「编辑」**先收工具条再派发**、并在**打开 `.jps` 时清残留工具条**（用户建议的"打开时检查一下"做法）；
- 「编辑」跳转**进导航历史**（同一页签打开 + 换视图前先真·打开文件）⇒ 「返回」能回到笔记；
- 手机端"回谱面"的正名：**切「阅读视图」**（不是插件那个「📖 看谱」按钮 —— 用户实测纠正）。

### 排错记录

`ERRORS-LOG` 本轮新增 `E-2026-407`～`E-2026-418`（含：段层落位顺序、断言拿渲染量当基准、
站点加页面的接线清单、窄屏抽屉"点了没反应"、插件工具条"搬出去就变样"与"点完编辑不消失"、
导航历史、操作说明把平台路径写错、"时值格"判据四次踩同一个坑、谱面视图留白链、虚线盒不同源）。

### 待办（未修，已登记）

- **切「整页」时 `.jps` 文件页预览持续抖动**（嵌入块不抖）：疑为"整页拟合 ⇄ 容器尺寸"反馈回路，
  修法候选与验证线索见 `obsidian-ijipu/docs/TODO.md`。

## [0.55.2] — 2026-10-12（**段层逐拍对齐主旋律的「格」**（用户裁定 ①）＋ **增时线格内左对齐**；PATCH）

> 两组修复都在**「段层（`{bz}`/`{dsb}`/`{tp}`）与主旋律的上下对齐」**这条线上：前者是用户裁定，
> 后者是用户开「预览可视调试」看图复核后当场给出的根因。**`.jps` 语法零改动** —— 变的只是几何画法。
> 口径与验收依据：`docs/ALIGNMENT-PRINCIPLES.md` §五之四（含本轮补记）。

### 修复：段层逐拍对齐主旋律的「格」（adj905v，用户裁定 ①）

- 用户裁定：「**① 逐拍对齐主旋律的格，拍宽按最大本体宽度为基准**」。段层拍位映射改为

  ```
  beatToX(拍) = 主旋律该拍的格 segments[j].x + off     （off = 数字 x − 本音符第 0 格左缘）
  ```

  ——第 0 拍因此仍等于**数字位**（`adj435`/`AL1`/`O4` 守的"不许 11px 跳变"**自动满足**），
  其余各拍的**步进自动等于主旋律的格**（不再被"本音块宽 ÷ 本音时值"摊平）。
- **实测**（`{bz 1, 3, 5, 3,} 3 - - - ||`）：段层拍列由 `62.5/87.5/112.4/137.4`（步进 **25** ⇒ 越往后越偏）
  变为 `62.5/91.5/120.4/149.4`（步进 **29 == 主旋律**）；**空间优先**路径（应用默认）`off = 0`
  ⇒ 段层与主旋律的格**逐拍重合**。
- 连带三处（都是这条口径逼出来的）：
  - **撤销 `adj705` 的"末音相位夹紧"**：它按"线性相位 × 包络跨度"重算末音右缘，与"格"**不同源**，
    实测把 `3'/` 从格右缘 `304.3` 切到 `294.5`（段层占宽少 `9.8px`）；
  - **`fillWholeBarLongNotes`（`adj673`）前移到段层叠加之前**（`E-2026-407` 真缺陷：它声称"不动 x"，
    却**重写格列**，排在段层之后 ⇒ 空间优先路径段层错位 `14px`）；
  - 末格右缘取"本音收尾"（不取"格宽 × 拍数"，否则段层末音伸进拍间隙、占宽被切短）。
- 断言：新增 `adj905v`（6 个最小对照谱 × **两条布局路径**逐拍落格 + 例 1 步进相等，各带负对照）；
  `adj905i` 按"真格列 + off"重写并补上空间优先路径；`AK3` 改为"比照主旋律格宽"；
  `Y3` 口径改写；`AJ1`/`AJ2`/`AJ3` **仍然成立**（该例包络是"1 拍 = 1 格"，格内仍按时间线性，已写明前提）。

### 修复：增时线改为「格内左对齐」（adj905w，用户看图定标）

- 用户原话：「清楚了，是因为增时线在格里居中对齐导致的，那把增时线都按格里左对齐，与音符一致，
  此例应该就可以对齐了」。
- `-` 原来画在**所属拍段居中**（`beatStart + (pb − digitW)/2`），而数字落在"格左缘 + off"⇒ 两层看着错开。
  现改为**增时线墨迹左缘 = 该拍格左缘 + off**（与数字**同源**）。
- **实测**：空间优先路径（默认）增时线左移 `> 10px`（用户截图那处错开随之消失）；
  时值优先路径位移 ≈ `2px`（数字本就在拍槽内近似居中，属正常，**不是"没生效"**）。
- 断言：新增 `adj905w`（两条路径各两条：左对齐位置 + 与旧口径的关系）；
  ⚠ 连带修掉一条**假红**（`E-2026-409`）：`adj396` 原以"**渲染出来的**字符 x（居中）"为基准，
  字符一左移窗口就失效 ⇒ 改用**布局的增时线格右缘**（渲染端算 `augRight` 用的就是它）⇒ 口径同源。

### 验证

- `npm run smoke`：**ALL SMOKE TESTS PASSED** ✅
  （新增 `adj905v` 3 条、`adj905w` 4 条；`adj905i`/`AK3`/`Y3`/`adj396` 按新口径）
- `npm run lint`：**0 error**（53 warning，本轮无新增）；`npx tsc -b` exit 0；`npm run build` ✔
- 插件侧：`vendor/engine` 与应用引擎**逐文件哈希零差异**（49/49）；插件 `npm run smoke` **494 passed, 0 failed**

## [0.55.1] — 2026-10-12（**修桌面版「点官网首页没反应」**（opener 权限缺 URL scope）＋ 内置音源移到 `soundfonts/` 与许可同目录 ＋ 播放跟随滚动改「安全区」；PATCH）

> 三组修复都由用户实测 / 要求驱动。**前两组只影响桌面壳**（权限与打包布局），网页版不受影响。

### 修复：桌面版点「官网首页」/ 菜单「爱记谱官网」没反应（adj894）

- **根因**：Tauri 的权限是**两层**。`capabilities/default.json` 原来只有 `opener:allow-open-url`，
  而它的描述原文是 *"Enables the open_url command **without any pre-configured scope**"* ——
  只**允许调用命令**；该命令**还要**校验 URL 是否落在 **scope** 内，而 URL 的默认 scope
  由**另一个**权限 `allow-default-urls` 提供。
  ⇒ `https://ijipu.pages.dev` 不在 scope 里 ⇒ 命令被拒 ⇒ `openUrl.ts` 里那个**空 catch** 把它吞了
  ⇒ 落到 `window.open` ⇒ WebView2 默认不建新窗口、返回 `null` ⇒ **用户看到的就是"点了没反应"**。
- **改法**：能力清单改用 `opener:default`（= `allow-open-url` + `allow-reveal-item-in-dir` +
  `allow-default-urls`）；并把 `openUrl.ts` 的**空 catch 换成 `console.error`**（打出 URL 与错误对象）
  —— 那条静默正是这个 bug 能藏一整个版本的原因。

### 变更：内置音源 `generaluser_gs.sf2` 移到 `soundfonts/`，与它的许可同目录（adj894，用户建议）

- `tauri.conf.json` 的 `bundle.resources`：目标改为 `soundfonts/generaluser_gs.sf2`
  （原来落安装目录根，而许可在 `soundfonts/` —— 确实不一致）；
- Rust 侧 `builtin_soundfont_candidates` **两个候选都保留** ⇒
  ① 旧便携版布局照常可用；② **用户仍可把自备音色放安装目录根来覆盖内置那份**（根目录优先）；
- `check-installer.mjs` 同步：判定接受 `soundfonts\` 前缀，并**新增一条**"许可必须随包"
  （分发第三方作品的义务，机器守住而不是靠自觉）。

### 变更：播放跟随滚动改用「安全区」（adj895，用户要求）

- 用户口径：「试听时如果页面宽于预览视界，色块总是走到视界后再调整页面位置，这是不对的，
  要留有余量，在接近右视界时就应调整……另外调整时页面的移动要顺滑些，不要一跳一跳。」
- **根因**：跟随滚动原来**借用单击音符那条居中逻辑**，而那条被 `adj723y` 加过一道保护
  （"音符已完整可见就不滚"，为修双击播放失效）⇒ 必然**贴到边上才触发**；
  且触发时是 `scrollLeft = target` **直接赋值** ⇒ 瞬移。
- **改法**：把播放跟随**独立出来**（放在 `PlayheadLayer`，不影响 `adj723y`），
  用纯函数 `preview/followScroll.ts` 的「安全区」模型：视口 `[25%, 75%]` 带内**不滚**
  （低频调用 = 顺滑的前提）、越出右界**提前**拉回带内左端（右前方留出 3/4 视口的余量）、
  越左对称、目标钳在 `scrollWidth − clientWidth`；滚动用 `behavior: 'smooth'`
  并"目标几乎没变就不打扰"（避免连续 smooth 互相打断）。
- 纵向**未动**（用户明确"纵向不加余量"）。

### 修复：首页示例的两处口径（adj892 / adj893，用户反馈）

- **adj892**：茉莉花示例**保留 `align_min_bars: 3`** —— `adj883` 把整行 `# jps-config` 删掉是过头了：
  该字段直接决定"每行会不会两端对齐"，删掉后退回默认 **4**，那些 3 小节的行便不再撑满。
  改为**白名单保留**（`KEEP_CONFIG_KEYS = ['align_min_bars']`），其余仍剥掉。
- **adj893**：去掉示例里的描述头 `S:`（两份原文都写着"本乐谱使用「爱记谱」编制"，示例里是自述冗余）。

### 补充：首页加回「更新记录」入口（adj896，用户反馈）

- 用户：「官网首页少挂了个更新记录」。`adj890` 把指向主仓库的链接统一成「GitHub」时，
  顺手把 `adj889` 那个「更新记录」入口弄丢了。
- 本次在**顶栏与页脚**各加一个，指向 `…/releases`（**全部发布**：历次版本 + 每版改了什么），
  与 `desktopDownloadUrl` 的 `releases/latest`（直接拿最新安装包）区分开 ——
  两者都要有：一个用来"看更新"，一个用来"直接下载"。

### 验证

- `npm run smoke`：**ALL SMOKE TESTS PASSED** ✅（新增 `adj895` 6 条；`adj416` 组按新布局同步）
- `npm run lint`：0 error（warning == 基线）；`npx tsc -b` exit 0；`npm run build` ✔
- `npm run verify:site`：74 条全绿
- 桌面：`npx tauri build` + `npm run check:installer` **全部通过**（含新增的"许可随包"那条）
- **权限修复的机器证据**：打包后 `target/release/build/…/out/capabilities.json`
  同时含 `allow-open-url` 与 `allow-default-urls`

## [0.55.0] — 2026-10-12（**官网分层**：`/` 介绍首页 + `/app/` 应用 + `/manual/` `/syntax/` 文档页；MINOR）

> 主题：`ijipu.pages.dev` 的根路径从"直接是应用"改成**介绍性首页**，应用与两份文档各占一个子路径。
> 新用户先看到"这是什么、能干什么"，老用户与老书签仍然一步进应用。
> 涉及**桌面端入口、Obsidian 嵌入版入口、Service Worker、PWA manifest** 四处联动（见下）。

### 新增：站点分层与介绍首页（adj876）

- **URL 结构**：`/`（介绍首页）、`/app/`（应用，即原来的根 `index.html`）、`/manual/`（操作手册）、
  `/syntax/`（脚本语法说明）。构建改为 **Vite 多页面**（`vite.config.ts` 的 `build.rollupOptions.input` 列 4 个入口），
  Cloudflare Pages 不用改任何配置。
- **首页**：Hero（Slogan + 双按钮 + 版本号）、"一屏看懂"（左 `.jps` 源码 / 右渲染出的谱面）、
  **8 张功能卡**、三视图与复杂谱两段图文、**一排 6 个入口**（应用/手册/语法/桌面端/插件/赞赏）、
  6 条 FAQ、页脚；另含**微信赞赏弹层**（复用 `/icons/good.png`）与
  **「你以前用过 → 直接进应用」回访提示条**（只在 localStorage 有应用写入的 `ijipu.*` 键时出现，可永久关闭）。
- **首页刻意做得极轻**：正文写在 HTML 里（SEO 与首屏），JS 只做四件小事
  （注入品牌色、填外部链接、填版本号、少量交互）⇒ 首页 JS 约 **4KB**，**不含 React、不含引擎**，
  有 smoke 断言守着。
- **文档页**：`/manual/`、`/syntax/` 与应用内「帮助」**同源** —— 同一份 `docs/*.md`、
  同一个渲染器，左侧目录（滚动高亮）与正文标题 id 由同一套 slug 函数产出。
- **外部地址单一来源**：GitHub / 下载 / 插件地址集中在 `brand/tokens.ts`，
  页面里只写 `data-l="<键名>"`，由 `brand/siteLinks.ts` 填（换仓库只改一处）。

### 重构：Markdown 渲染器抽出为纯模块（adj876）

- `mdToHtml` / `inlineMd` / `esc` 从 `dialogs/DocDialog.tsx`（组件文件、且未导出）移到
  **`src/help/markdown.ts`**，并新增 `extractToc()` 与标题 id 生成。
  两个消费方（应用内帮助、官网文档页）因此**不可能各写一份**。
- 修一个真实缺陷：`extractToc` 原先**不跳过代码块**，而 `.jps` 的注释行就长成 `# 注释行…`
  ⇒ 目录里会混进一堆点不动的条目。现与正文用同一个围栏判据。
- 新增 smoke 段 `[160]`（**28 条**）：覆盖四份 HTML 的角色、首页体积、manifest、
  Tauri/嵌入版入口、SW 回退分派（抠 `sw.js` 原文执行 + 负对照）、
  以及**两份真实文档**的"目录锚点与正文标题 id 逐个相同 / 无重复 / 未混入代码块注释"。

### 修复/加固：四处联动（adj876）

- **桌面壳（Tauri）**：`app.windows[0].url` 指到 `app/index.html`、`devUrl` 改 `http://localhost:5173/app/`
  —— 不改的话双击图标打开的是介绍首页；
- **Obsidian 嵌入版**：`vite.config.embed.mjs` 的入口改 `app/index.html`，
  `embed-inline-plugin.mjs` 跟着改读 `app/index.html`（单文件产物仍写在 `dist-embed-app/index.html`，
  故 `embed-emit` / `embed-smoke` 的路径不变），并清理中间目录 `app/`；
- **Service Worker 升 `jps-shell-v4`**：
  ① **导航回退按路径分派**（`fallbackFor()`）—— 此前任何导航离线都回退 `/index.html`，
  分层后会把 `/app/` 喂成首页 HTML ⇒ **离线白屏**；② 写缓存改用"页面自己的键"；
  ③ 预缓存换成 PWA 启动页 `/app/index.html` + 首页 `/index.html`（`/manual/`、`/syntax/` 不预缓存：
  它们靠 JS 渲染，只缓存空骨架没意义）；④ 删除**已经死掉的** `/fonts/*.otf` 分支
  （字体早在 adj194 改为系统字体栈，全仓已无该路径引用）⇒ 换缓存名是**零代价**的，没有 30MB 要重下；
- **PWA manifest**：`start_url` 改 `/app/`（点桌面/主屏图标直接进应用），`scope` 保持 `/`
  （PWA 窗口里点首页/手册不会跳去浏览器）。

### 新增：官网实机验证 + 素材生成脚本（adj876）

- `npm run verify:site`（`scripts/verify-site.mjs`）：起只读静态服务托管 `dist/`（按 Pages 口径路由）
  + 无头 Chrome（CDP）逐页验证，**38 条断言全绿**（首页 DOM/图片/链接、应用挂载与草稿恢复、
  两份文档的正文/目录/表格/**点目录真的会跳**、无控制台错误与本站 4xx）+ 3 条负对照；
  支持 `--no-shots` / `--shots-only`。
- 同一脚本顺带产出首页素材：`public/site/{hero,demo-score,view-code,view-split,view-preview,voice-multi,export}.webp`
  与 `og.png`（分享卡片），外加 `public/favicon.ico`（4.8KB，从 Logo 生成，消掉浏览器对 `/favicon.ico` 的 404）。
- `dist-site-shots/`（仅供人工检查的整页图）进 `.gitignore`。

### 新增：首页「自己改一段试试」（真引擎现场渲染，adj877）

- 首页新增 playground 区块：两个标签「**脚本 / 预览**」，点「预览」用**应用自己的引擎**
  （`@ijipu/engine`）现场渲染——同一份引擎、同一套调用，结果与应用里逐像素一致。
- **引擎按需加载**：引擎 chunk 约 204KB（gzip 约 68KB），而首页原先只有几 KB JS；
  改为**点「预览」时才 `import()`**，不交互的人一分钱不花。默认停在「脚本」标签也是这个原因。
- 三个示例一键填入（最小示例 / 茉莉花 / 送别，取自 `public/samples/*.jps`——那两份本来就有冒烟断言守着）；
  空脚本明确提示（**而不是渲染一张空白页**，见 `E-2026-398`）；错误脚本给出行号与「正确写法」。

### 新增：Obsidian 插件专区（用户要求「加大插件的介绍」，adj877）

- 独立成一整块：7 条功能清单（代码块即乐谱 / 也能管 `.jps` 文件 / 桌面端带完整编辑器 / 试听 /
  排版可拖 / 默认裁到墨迹 / 电脑手机都支持）+ 两个按钮（社区市场、GitHub 仓库）+ 手动安装步骤。
- 配图 `public/site/obsidian.webp`：**窗口外壳是画的、谱面是引擎真实渲染出来的**——
  本机没有 Obsidian 环境，与其贴一张来路不明的截图，不如用真实渲染证明"笔记里长什么样"。

### 新增：回官网首页的入口（用户要求，adj877 / adj879）

- 应用**状态栏**右侧新增「官网首页」，**帮助菜单**新增「爱记谱官网」。
- 用户实测指出两者行为不一致（一个开新窗口、一个本窗口返回）⇒ 收敛为**一处实现**
  `brand/siteHome.ts` 的 `goSiteHome()`：网页版 / PWA **本窗口返回**，
  桌面壳交系统浏览器（那里没有"本窗口返回"这回事，跳过去会困在介绍页——不是不一致，
  而是同一语义在另一种宿主里的正确落地）。
- 两个文档页顶栏也补了明确的「← 首页」（原来只有 logo 与页脚能回，都不够显眼）。

### 新增：首页与文档页的深浅主题切换（用户要求，adj878）

- 右上角一个 🌞 / 🌙 开关：**跟随系统**打底，点一下切到另一模式并记住（存储键 `ijipu.site.theme`，
  属 `ijipu.site.` 前缀，不会被「你以前用过」的判定误当成"用过应用"）。
- 两套 `--site-*` 变量集中在 `brand/siteVars.ts`；浅色那一套**逐值对齐应用的浅色主题**
  （`styles/theme.css` 的 `[data-mode='light']`）——尤其强调色必须从霓虹青 `#00F0FF`
  换成 `#0891a6`，否则亮青压在浅底上根本看不见。
- **防闪烁**：变量由 JS 注入，所以每个页面 `<head>` 里有一小段内联脚本**先**把模式写到 `<html>` 上
  （配属性选择器的兜底底色）。那段脚本是模式的**唯一权威**，JS 只读它（`currentSiteMode()`），
  避免同一条判定写两处而漂移。

### 修复：把「默认左预览右编辑」说反了（用户指出，adj879）

- 首页 Hero、`meta`/`og` 描述、hero 图 alt 与 figcaption，以及 `docs/SYNTAX.md` §1.3、
  `docs/USER-GUIDE.md` §二、`docs/WECHAT-ARTICLE.md` 里都写成"左边代码、右边出谱"——
  而应用默认是 `splitHDir: 'previewLeft'`（**左预览、右编辑**，见 `src/store/uiStore.ts`）。
- 改法：**描述界面的地方**写明默认方向并注明可对调；**描述"输入→结果"关系的地方**去掉方位依赖
  （写成"一边……另一边……"），免得用户对调方向后文案又不准。

### 验证脚本扩充（adj877–adj879）

- `npm run verify:site` 从 38 条扩到 **55 条**：插件专区、playground（**真的点一下「预览」**、
  等引擎加载并渲染出 SVG——这是"引擎能在首页跑"的唯一硬证据）、主题开关（模式翻转 +
  变量真的换了 + 双向可逆）、回首页链接、两份文档页的首页链接。
- 该命令前置 `node --check`：语法错在**执行前**就报出来（不再白跑一整轮，见 `E-2026-396`）。
- 新增 `dist-site-shots/home-light.png`（浅色版整页图，供人工检查对比度与图片处理）。

### 新增：```` ```jps ```` 代码块 → 「脚本 / 预览」组件（adj882，用户口径）

- 用户澄清方向：首页那块**不该让人自己改代码**（"那还不如直接进应用去试"），
  而**文档里的每个 ` ```jps ` 示例本身**都该变成可切换的「脚本 / 预览」块。
- 落地：`help/markdown.ts` 识别 ` ```jps ` 围栏并产出 `.jps-block` 结构；
  `help/jpsPreview.ts` 负责挂载与按需渲染。**`/syntax/` 21 个示例、`/manual/` 1 个示例**全部生效。
- **三处共用同一份实现与样式**（`help/jpsPreview.css`）：官网文档页 / 官网首页 / **应用内帮助**
  （`DocDialog` 也挂载了 —— 不挂的话帮助里会出现一排点不动的按钮）。
- 参数沿用 Obsidian 插件的代码块参数：`v=<s|w|p>`（视图：谱面 / 满宽 / 整页）、
  `z=<1-1000|*>`（缩放）；裁切用引擎自己的 `inkBoxOfLayout` + `rangeBox` + `applyRangeToSvg`，
  与插件、应用导出**同源**。
- **无 JS 时降级正确**：源码留在 `<pre><code>` 里 ⇒ 就是一段普通可复制的代码块。
- 首页同一块结构改成"**切示例看效果**"（最小示例 / 茉莉花 / 送别），
  并剥掉示例里的 `# jps-config:{…}` 与装饰注释（adj883，用户口径"不要一开始就劝退了一帮人"）
  —— 只精简**首页展示**的副本，`public/samples/*.jps` 原文不动。

### 变更：视图参数由 `m=` 改名为 `v=`（adj887，两端同步）

- 理由（用户分析）：这三档本质是**视图**，插件内部类型本来就叫 `ViewMode`。
  `m`（mode）语义偏抽象。
- 用户口径"这个参数才设置的，可以直接改，减少代码臃肿" ⇒ **直接替换、不保留旧名兼容**。
- 应用侧 `parseJpsInfo` 与插件 `modeOfInfo` / `modeParamWarning` **同一次改完**；
  文档新增「附：代码块参数」一节（含取值表与一个自带参数的示例）。

### 变更：首页板块顺序 —— 先应用功能、再插件介绍（adj884 / adj888，用户要求）

- 顺序定为：写谱像写代码一样爽 → 复杂谱子也扛得住 → **Obsidian 插件** → 写给谁。
- 这个位置用户调过三次 ⇒ 已**钉成断言**，谁打乱会直接红灯，而不是等用户再说一遍。

### 新增：Obsidian 插件专区（adj877，用户要求"加大插件的介绍"）

- 独立成一整块：7 条功能清单 + 市场 / 仓库两个入口 + 安装说明 + 示意图。
- 示意图 `obsidian.webp` 的**谱面部分由引擎真实渲染**（verify-site 生成），
  只有外壳是仿笔记窗口 —— 不假装是真截图。

### 新增：深浅主题开关（adj878）+ 插图跟随主题（adj881）

- 首页与两个文档页顶栏都有 🌞/🌙 开关；配色来自 `brand/siteVars.ts` 两套 `--site-*` 变量。
- 防闪烁由各页 `<head>` 的内联脚本设 `data-site-mode`（**单一权威**，JS 只读，避免两处口径漂）。
- **插图也跟着换**：应用界面截图**深 / 浅各截一套**（7 张 × 2），切主题时换 `src`。
  刻意**不用** `<picture media="prefers-color-scheme">` —— 那只跟**系统**偏好，
  而官网主题是**用户点出来的**，两者可以不一致。

### 修复（用户反馈三则）

- **文档示例的拍数**（adj885）：用户实测"脚本语法说明里多个示例有警告，基本都是拍数不对"
  ⇒ 修掉 **8 处**；并新增闸门：`SYNTAX.md` **前三部分**的每个 ` ```jps ` 逐段解析，
  要求**零错误零告警**（第四部分「报错与排查」是故意写错的，不参与）。
  顺带补「弱起」示例与写法说明 —— 4/4 开头 2 拍**是正确写法**（首小节只要求整数拍）。
- **文档目录一级标题不可点**（adj886）：一级原先渲染成不可点的 `<p class="toc-group">`
  ⇒ 改成链接，滚动高亮一并覆盖。
- **首页版心宽度**（adj880）：`.playground` 与 `.obsidian` 漏在版心选择器列表之外
  ⇒ 撑满整屏、不居中。已加进列表并加注释提醒"新增区块必须加进来"。

### 文档：附录 A「与番茄简谱的兼容性」补差异清单（adj886）

- 重写为"沿用 / 与原站写法**不同** / 本应用**新增** / 待确认"四段，每条**标依据**
  （`@乐器名@`、倚音时值的确切规则等）；**不确定的单列出来请用户校正**，不混进正式清单充数。
- FAQ 措辞按用户口径改为"**高度兼容**它的写法……**基本即可使用**"。

### 仓库：正式开源 + 开源前清理（adj889–adj891）

- 主仓库 `snailhome/ijipu` 公开；官网所有 GitHub / 下载 / 反馈链接统一指向它
  （期间一度按"源码私有"设计了指向单独发布仓库的方案，用户决定整体开源后已撤销）。
- **`scripts/tauri-env.ps1` 去掉硬编码本机路径**（adj891）：原来写死 `D:\...` ⇒
  别人 clone 到别处这个脚本直接失效、**没法自己打包**；改为按脚本位置推导，
  推导不出来就什么都不改（普通开发者沿用自带 rustup/cargo）。
- **补音色库许可**（adj891）：`resources/soundfonts/` 原来**只有一个 30.8 MB 的 sf2、
  没有任何许可或来源说明**。补许可原文 + 来源署名与**必须如实说明的保留**
  （原作者声明部分采样来源无法 100% 追证），并加进 `bundle.resources` ⇒ **随安装包一起分发**。
- README 与实际对齐：去掉写死的断言条数、环境说明由"已建好"改为**如何准备**、
  修掉指向已废弃 `JPS-SPEC.md` 的链接（改指 `SYNTAX.md`）、目录结构与示例谱描述更新。

### 版本

- `APP_VERSION` / `package.json` / `tauri.conf.json` 三处 0.54.0 → **0.55.0**，
  并按 adj874 的闸门口径同步 **CLI 包** `packages/ijipu-cli/package.json`。
- **不涉及引擎改动**（`packages/ijipu-engine/src/engine/**` 未改）⇒ `obsidian-ijipu/vendor/engine` 不同步。
  但嵌入版的**应用外壳入口**变了，下次发插件前需照常重跑 `build:embed` + `embed-emit`。

## [0.54.0] — 2026-10-12（**命令行独立成 Node 包 `@ijipu/cli`** + 应用侧「能力宿主」命名管道；MINOR）

> 主题：把命令行从"在本仓库跑脚本"变成**能装的工具**（`ijipu --help` / `--version` 真的可用），
> 并把"只有应用才有的能力"（canvas / 音频）做成一条**只传能力、不传命令**的通道。
> `ijipu.exe` 保持**纯 GUI**：双击打开界面，`--help` 不会打帮助，也不做子命令分流。

### 新增：`@ijipu/cli` 独立 Node 包（adj874）

- `packages/ijipu-cli` 成为可安装包（`bin: ijipu`；`npm i -g ./packages/ijipu-cli` 即装即用）；
  产物 `dist/ijipu.cjs` **自包含**（引擎打进包内 ⇒ 运行期**零依赖**）；
- **`--version` 之前一直打 `iJipu dev`**（版本号从未注入）⇒ 现在打真实版本号；
- **`--help` 与实现对齐**：旧文案把 `render` / `play` / `batch` / `settings` / `config` / `doctor`
  写成「未实现（P2–P4）」，而这 6 个当时**早已可用**；现列全 10 个命令与 `--crop` / `--pad` / `--ink` / `--watch`；
- 需要 canvas/音频的两类输出（`-t png|jpg|pdf`、`play -t wav`）在没有宿主时
  **如实报退出码 4 + 原因**（不产出半成品、不假装成功）。

### 修复：打包与类型闸门的两个缺口（adj874，见 `E-2026-391`）

- **CLI 源码从未被任何 tsc 覆盖**（`tsconfig.app.json` 只含 `src`）⇒ `cli.ts` 里 `ParseIssue`
  （引擎中**不存在**该名字，正确是 `ProblemRow`）的类型错误潜伏至今；现补 `tsconfig.json` + `cli:typecheck`，
  并**串进 `npm run smoke`**；
- **lib 构建把应用 `public/` 整个拷进包目录**（CLI 包与引擎包**都有**这个缺陷）⇒ `npm pack` 55 文件 / 1.3MB；
  关掉顶层 `publicDir` 后 = **2 文件 / 219.6KB**，引擎 `dist/` 也只剩 `engine/`。

### 新增：应用侧「能力宿主」（Windows 命名管道，**默认关**）（adj875）

- `src-tauri/src/cli_host.rs`：管道名 `\\.\pipe\ijipu-cli-<USERNAME>`（**单一口径**，两端必须一致）、
  一行一个 JSON、方法白名单 `ping` / `capabilities` / `rasterize` / `synthesize`；
- **默认不开**：需 `IJIPU_CLI_HOST=1` 或内部开关 `--cli-host` ⇒ 双击打开的现状行为**一字不变**；
  管道用默认安全描述符 ⇒ 仅**同一用户**可连；
- `capabilities` **如实报 `false`**：把请求转交前端渲染的接线是**下一批** ⇒ `ijipu render -t png`
  目前仍报**退出码 4 + 原因**（宁可说"还没接"，也不给假象）。

### 验证

- `npm run smoke` → **ALL SMOKE TESTS PASSED** + CLI 断言 **39/39**
  （含 `--help` 列全命令与**负对照**、`-v/--version` 等价、包名/版本一致、产物 shebang 与**端到端真跑**）；
- `npm run test:rust` → **3 passed / 0 failed**（含 `pipe_round_trip`：**真建管道、真连、真收发 JSON**）；
- `npm pack` → `@ijipu/cli` 3 文件 / ≈220KB。

### 既有功能与数据

`.jps` 语法、谱面几何、导出结果**完全不变**；`ijipu.exe` 行为不变（只多了一个**默认关闭**的内部开关）；
设置与文稿**无迁移**。

## [0.53.1] — 2026-10-11（**修桌面版白屏**：JS 产物里的 PDF 魔数被 Tauri 当成 MIME 判据 ⇒ 模块被拒 ⇒ 界面全空；PATCH）

> 主题：**修 0.53.0 的桌面版"打开只有一个背景色、界面全空"**。根因不在渲染逻辑，而在**产物里出现了
> 另一种文件格式的魔数**，被 Windows 的内容嗅探认成了 PDF。**网页版（PWA）不受影响**，
> 因为它由普通 HTTP 服务器发出（按扩展名给 `text/javascript`），而 Tauri 的资源协议在 Windows 上
> **按内容嗅探**判 MIME。

### 修复：`src/export/pdf.ts` 不再让 `%PDF` 连续出现在 JS 产物里

- **现象**：桌面版双击后窗口只有一个背景色，界面完全没有（`#root` 始终为空）。
- **根因链**（真机 + CDP 实测，非推断）：
  ① `src/export/pdf.ts` 写了字面量 `'%PDF-1.4\n'` ⇒ **原样进 JS 产物**；
  ② 打包后该 chunk（`dist/assets/export-*.js`，3033 B）里魔数落在**第 390 字节**；
  ③ **Tauri 的 `tauri.localhost` 资源协议在 Windows 上按内容嗅探判 MIME**（开头一段里见该魔数 ⇒
     `application/pdf`）⇒ 这个文件以 `application/pdf` 发出（同目录其它 `.js` 都是 `text/javascript`）；
  ④ **WebView2 对 module script 严格校验 MIME** ⇒ 拒绝执行 ⇒ 动态 import 断掉 ⇒ 白屏。
- **修法**：把头部**分两次写入**（`put('%')` + `put('PDF-1.4\n')`）—— 写进 PDF 的字节与原来**完全一致**，
  但两个字符串字面量在产物里**永远相邻不了**。⚠ 试过的两种"看起来更聪明"的写法都**没扛住打包器常量折叠**：
  `'%' + 'PDF-1.4\n'` 会被拼回一个字面量、`String.fromCharCode(0x25)` 会被直接算出来（两次都实测又出现在第 390 字节）。
- **机器闸门 `adj869`**（三条，含负对照）：① 源码**任意位置**（含注释）都不许出现 PDF/ZIP/PNG/JPEG/GZIP 魔数；
  ② 构建产物 `dist/assets/*.js` **整份**不许含魔数（这一条就是本次白屏的直接判据）；
  ③ 负对照（往源码塞一行魔数字面量 ⇒ 判据必须为假）。
  ⚠ 魔数表刻意**不含 `MZ`/`GIF8`** 这类纯 ASCII 短序列 —— 本项目把音源 sf2 以 base64 打进产物，
  实测 `MZ` 在 base64 里**随机误报**。

### 为什么 0.53.0 才炸

这颗雷一直埋着（`pdf.ts` 从很早就写了那行字面量）；0.53.0 的模块切分/排序变了，
把这个 chunk 的魔数推进了嗅探窗口（第 390 字节）⇒ 才引爆。**修的是"产物里不许有魔数"这件事本身**，
不是只挪一下位置。

### 验证

- `npm run smoke` → **ALL SMOKE TESTS PASSED**（含 `adj869` 三条）；
- `npm run build` 后逐个扫描 `dist/assets/*.js`：**全文件已无魔数** ✓；
- 真机：重打安装包 → 装 0.53.1 → 启动 → 用 WebView2 远程调试口量 `#root`（0.53.0 是 0）。

### 既有功能与数据

`.jps` 语法、谱面几何、导出的 PDF 字节**完全不变**（只换写入方式）；设置与文稿无迁移。



## [0.53.0] — 2026-10-11（新增引擎「范围」（导出页面 / 导出谱面）与 **PNG 物理密度（pHYs/DPI）** 工具；嵌入版 IPC 支持范围盒；MINOR 级）

> 主题：把**导出/复制图片**需要的两件底层能力做进引擎，并让**嵌入版**能按宿主给的范围盒出图 ——
> 于是插件侧才能有「导出范围（页面 / 谱面）」「复制为图片（含 DPI）」这两组入口（见插件仓库 0.36.0）。
> 本版**不改** `.jps` 语法与谱面几何 ⇒ 既有谱面显示不变；应用自身 UI 无变化（新能力由插件/CLI 消费）。
> **涉及嵌入版产物**：本版之后必须按 AGENTS §五.8.1 执行
> `npm run build:embed && node scripts/embed-emit.mjs` 再发插件（否则插件内嵌的应用**不认 `params.crop`** ✗，
> 用户选了「导出谱面」却拿到整页图 —— 又是一次"静默错误结果"）。

### 新增：引擎「范围」唯一实现（`engine/render/range.ts`）
- `rangeBox()`：`page` = 整页盒；`score` = **墨迹包围盒 + 每边 N px**（缺省 2，钳制 0–64）。
- 两道**可信度闸**（判失败时给原因，让调用方**明确报错**而不是产出报废图）：
  **退化**（墨迹盒小于"一个音符的墨迹高"，阈值公式 `minInkFor()`，取不到音符 ⇒ 兜底 6；这是 `adj843` 的
  数据驱动口径，替代了此前写死的 40px 魔数）+ **近整页**（墨迹盒 ≥ 整页 98% ⇒ 多半把整页白底量进来了）。
- `applyRangeToSvg()`：**唯一**改写 SVG 外框的地方（`width`/`height`/`viewBox` 一起改；整页范围对渲染产物
  是**逐字恒等变换**，有断言守着）；`readViewBoxOf()` / `normalizeRangePad()` / `normalizeMinInk()` 辅助。
- 断言 `adj863`（12 条）：两种口径 / `--pad N` / 无墨迹 / 退化+边界 / 数据驱动阈值 / 近整页 /
  `applyRangeToSvg` 正负对照·幂等·整页恒等。

### 新增：PNG 物理密度（`engine/png.ts`）
- `insertPngPhys(bytes, dpi)` / `readPngPhys` / `crc32`（PNG 用的 IEEE 变体）/ `dpiForScale`（页面基准 72
  ⇒ 2× = 144 DPI）/ `pixelsPerMeterFor`；只跳过旧 pHYs 并在 IHDR 后插入（等价替换），非 PNG **原样返回**。
- 为什么：复制/导出的 PNG 没有 pHYs 时，Word / 微信 / 飞书按 **96 DPI 兜底**，把 2× 渲染的 A4 谱
  （1190×1684）插成 12 英寸巨图 ✗。
- 断言 `adj864`（7 条）：用**真实 1×1 PNG 字节**跑 CRC32 已知向量、插入位置、**替换而不是叠加**、幂等、
  非 PNG 原样返回、负对照（不插 pHYs ⇒ 读出 null）。

### 新增：嵌入版 IPC 支持范围盒（`src/ipc/obsidianBridge.ts`）
- `render.svg` / `render.png` 接受 `params.crop = {x,y,w,h}`：**只校验 + `applyRangeToSvg`**，
  **不重算几何**（几何只有引擎那一份）；非法 crop ⇒ `-32602` 明确报错，不静默当整页 ✗。

### 文档
- `docs/HANDOVER-CLI-AND-COMMAND-API.md`：T-3 两类导出的**落点状态表**（引擎/插件已落，CLI 与导出对话框待落）
  与 `z`（块级缩放）三处实施状态；`docs/ERRORS-LOG.md`：`E-2026-385/386/387/388`。

### 版本号
- 应用 **0.53.0**：`src/brand/version.ts` / `package.json` / `package-lock.json`×2 / `src-tauri/tauri.conf.json`；
- 引擎包 **`@ijipu/engine` 0.34.0**（独立版本序列：本版新增 `render/range.ts` 与 `png.ts` 两个模块 ⇒ MINOR）；
- 新增 L1 设置项 `exportRange`（Obsidian 插件侧）已登记进 `docs/SETTINGS-AUDIT.md` 的 `ijipu.*` 表。

## [0.52.1] — 2026-10-11（修：Obsidian 嵌入版 IPC 桥**未被安装**（挂在 `load` 回调里 ⇒ 单文件内联产物可能错过）＋ 桥装好即向父窗口报到；PATCH 级）

> 主题：修 0.52.0 的一个真 bug —— 插件侧的 PNG/MIDI 导出全部超时「未在 N 秒内应答」✗。
> 排查证据链（用户真机逐条报告）：嵌入版已开 ✓、总开关已开 ✓、本机服务无错误 ✓、窗口选取正确 ✓、
> **服务端发出的产物含桥=是 ✓** ⇒ 唯一剩下的可能就是"**桥没执行到安装**"✗。
> 本版两件事：① **`installObsidianBridge` 移到模块顶层**（原来在 `window.load` 回调里 ✗ ——
> 嵌入版是单文件内联 HTML，模块可能在 `load` 之后才执行 ⇒ 回调不再触发 ✓）；
> ② **装好即 `postMessage({__ijipuAppHello:1})` 向父窗口报到** ✓ ⇒ 插件可据此判定"桥到底有没有在跑" ✓。
> PATCH 级：对外行为不变，只修通道安装时机 + 加一条探活 ✓。

## [0.52.0] — 2026-10-11（新增**命令行 `ijipu`** 与 **Obsidian 嵌入版 IPC 桥**；MINOR 级）

> 主题：把"引擎能力"从 GUI 里解放出来，做成**可脚本化**与**可被宿主调用**的两条通道。
> 本版**不改** `.jps` 语法与谱面几何 ⇒ 既有谱面显示不变 ✓。
> **涉及嵌入版产物**：本版之后必须按 AGENTS §五.8.1 执行
> `npm run build:embed && node scripts/embed-emit.mjs` 再发插件（否则插件内嵌的应用里没有下面的 IPC 桥 ✗，
> 用户会看到「嵌入版无响应」✓——这条正是本轮实测抓到的）。

### 新增：命令行 `ijipu`（方案 A）
- **P1**：`format` / `lint` / `info`，`--json`（`schema: 1`）、稳定**退出码**（0/1/2/3/4/5）、stdin/stdout 管道友好；
- **P2**：`render -t svg|midi`（SVG 每页一段；MIDI 走 `buildPlaySequence` + `eventsToMidi`）、
  `batch`（目录批量：`svg` / `midi` / `fmt`，输出目录自动创建）；
- **P4**：`settings`（看某键的**值与来源**：命令行 `-s` > 源内 `# jps-config` > 代码默认 ✓）、
  `config -t effective`（全表 + 每项来源 ✓）、`doctor`（能力自检，**未实现就报 false** ✓）、
  `completions bash|zsh|powershell`、**`lint --watch`**（改一次查一次 ✓）；
- **P3 位图/音频**：CLI 侧**已就绪**（宿主注入 `rasterize`/`synthesize` ✓；独立 Node 环境**明确报错退出码 4** +
  给替代方案 ✓，不产半成品 ✗）；桌面端「隐藏窗口渲染」通道待实现（方案与 8 项验证清单见 `docs/CLI.md` §七之二）；
- 手册 `docs/CLI.md`；机器闸门 `scripts/cli-assert.mts`（**22 项**，接进 `npm run smoke`）。

### 新增：Obsidian 嵌入版 IPC 桥（方案 B / B3）
- `src/ipc/obsidianBridge.ts`：**入站 RPC**（应用 ← 插件）——`render.svg` / `render.png` / `export.midi` ✓；
  · 只在**被嵌入**时注册（独立浏览器空转 ✓）；只认 `event.source === window.parent` ✓；
    白名单 + 参数校验（`source` 长度、`scale` 1–4 ✓）；**诚实降级**（错误码 + 原因，不假装成功 ✗）；
  · PNG 复用**既有** `svgToCanvas` ⇒ 与 GUI 导出**同一套渲染** ✓（不另写一份 ✗）；
- `src/main.tsx` 接线（依赖用引擎直算：`parseJps→layoutScore→renderScoreToSvg` / `buildPlaySequence→eventsToMidi`）。

### 新增：播放无头化第一步（T-2 第①步）
- `src/playback/headless.ts`：`playHeadless(input, opts) → { totalMs, stop() }` ✓
  · **零 React / 零 DOM** ✓（进度只走 `onTick` 回调，不写 store ✓）；
  · 入参 `string | { parsed, layout }` ✓（传对象时**零重复解析/排版** ✓）；
  · 复用现成链路（`buildPlaySequence` / `schedulePlay` / `SpessaSynthBackend` ✓），不复制算法 ✗。

### 验证
- `npm run check:encoding` ✓（289 文件）、`tsc -b` ✓ 0 错、`npm run smoke` **ALL PASSED** ✅、
  CLI 断言 **22/22** ✅；
- 发布后：按 §五.8.1 重新生成嵌入版产物并发布插件 **0.35.1** ✓。

## [0.51.2] — 2026-10-10（构建戳改取**提交时间**并在 CI 侧兜底 ⇒ 真正跨环境可复现；PATCH 级）

> 主题：`0.51.1` 把构建戳改成 UTC 后，**本地跨时区**已可复现，但与 **CI 产物**仍差 1 分钟。
> 深挖发现：CI 的 `actions/checkout` 是**打包克隆**，脚本读不到松散对象 `.git/objects/xx/yyyy`
> ⇒ 旧代码回退成"**构建那一刻**" ⇒ 审核的 Build verification 依旧会判不一致。
> 本版让"提交时间"有**两条同值路径**（松散对象 / `git log -1 --format=%ct`），两条都失败时写"未知日期"
> ——**绝不回退到当前时间**。PATCH 级：对外行为不变，只修可复现性；**涉及引擎**（`0.33.1 → 0.33.2`，同批文档与脚本）。

### 修复

- **构建戳取提交时间 + CI 兜底**（`scripts/gen-build-info.mjs`）：读不到松散对象时用
  `git log -1 --format=%ct <sha>` 取同一个值；两条都失败 → 写"未知日期"（确定性优先）。
  应用侧原来干脆用 `new Date()`，一并改为"提交日期"。
- 验证方式升级为**拿 CI 产物逐字节比对**（本地重建只能证明"同环境稳定"，证明不了跨环境一致）。

### 排错记录

- `E-2026-384`（CI 打包克隆 ⇒ 构建戳回退成构建时刻；兜底分支不得写"当下默认值"）。

## [0.51.1] — 2026-10-10（修 Obsidian 社区审核未通过项：**移除 lookbehind** + 构建戳改 UTC；PATCH 级）

> 主题：Obsidian 社区审核判 **Failed**，一条 **Error**（`Lookbehinds are not supported on iOS versions
> before 16.4.`，指向插件里被内联的应用产物）加一条 **Build verification 警告**（Release 产物与从源码
> 构建不一致）。两条都查到根因并修掉：前者是本应用里一处 `split(/(?<!\\)\|/)`，
> 后者是构建戳取**本地时区**导致同提交跨时区不可复现。PATCH 级：行为对外不变，只修兼容性与可复现性，
> **涉及引擎**（引擎包 `0.33.0 → 0.33.1`：时钟的宿主全局改 member 表达式写法）。

### 修复

- **移除 lookbehind（阻塞项）**：`src/dialogs/DocDialog.tsx` 的表格单元格切分改为**手写扫描**
  （语义逐字等价：紧跟反斜杠的 `|` 不切）。lookbehind 在 **iOS 16.4 之前**的 WebKit 不支持，
  而本应用会被打包进 Obsidian 插件的嵌入版供手机端使用 ⇒ 审核按源码文本直接判 Error。
  重新生成嵌入产物后，`main.js` 与 `webappAssets.ts` **各 0 处** lookbehind。
- **构建戳改 UTC（可复现构建）**：`scripts/gen-build-info.mjs` 原用本地时区取日期，
  同一提交在两台机器（本地 CST / CI UTC）会得到不同 `BUILD_DATE` ⇒ 产物字节不同。
  逐字节比对确认"本地与 CI 产物只差这一个字符串"；改 UTC 后 `TZ=UTC` 与 `TZ=Asia/Shanghai`
  两次构建**哈希相同**，且等于 CI 产物。
- **引擎时钟的宿主全局写法**（`engine/playback/clock.ts`）：改为 `typeof window !== 'undefined' ? window : globalThis`
  取宿主对象、再以 `host.requestAnimationFrame?.()` 这类**成员表达式**调用 —— 满足审核对
  `window.` 前缀的要求（多窗口/弹窗兼容），同时引擎仍可在 Node 中运行（假时钟断言照旧全绿）。

### 排错记录

- `E-2026-382`（lookbehind ⇒ 审核 Error）、`E-2026-383`（构建戳本地时区 ⇒ 跨时区不可复现）。

## [0.51.0] — 2026-10-10（**共性能力下沉引擎**：色块 / 问题提示 / 音源顺序 / 高亮模型 / 色板 / 时钟 / 模板 / 分层判定；MINOR 级）

> 主题：用户要求「预览渲染、播放及色块显示、源码格式化、源代码高亮、错误信息显示提示等**共性的功能
> 都可以独立到引擎层面**」，并且「**应用端也应同样处理**」。本轮把 8 组"两端各写一遍"的纯逻辑收进
> `packages/ijipu-engine/src/engine/**`，应用与 Obsidian 插件改为**消费同一份实现**，
> 每一步都用两端**既有断言**证明行为等价，再补引擎侧断言，并新增收口闸门防止重复实现被加回来。
> 本版 MINOR 级：**9 个引擎模块**、8 组去重、4 条排错（`E-2026-378`~`E-2026-381`）、**涉及引擎**
> （引擎包 `0.32.0 → 0.33.0`）。

### 新增

- **引擎新增 9 个"共性层"模块**（纯 TS，零 DOM/React，`adj757`~`adj766`）：
  `highlight/jpsProblems`（错误 → 音符块换算）、`playback/playhead`（试听色块的分组/定位/配色）、
  `diagnostics/problems`（解析问题的分级/排序/计数/展示行）、`playback/soundbanks`（音源库清单 +
  取用顺序策略 + 失败文案）、`highlight/model`（整篇/逐行高亮模型）、`highlight/palette`
  （高亮与问题提示配色的**唯一来源**）、`playback/clock`（试听时钟：推进/暂停续播/取消/到点一次）、
  `samples/template`（新建空白谱模板）、`settings/layers`（值等价 / 是否等于默认 / 改动键）。
- **收口闸门**（`adj767`/`adj770`）：① 断言两端**不再各自实现**已下沉的规则（按代码判、剥注释）；
  ② 断言 `vendor/engine` 与应用引擎**逐文件 sha256 一致**（跨仓，插件 CI 自动跳过）；
  ③ 断言**引擎零 DOM/React**（宿主全局只允许 `typeof` 守卫下的用法，如 `clock.ts` 的 `now`/`raf` 注入）。

### 变更

- **试听色块**：单声部默认下界统一为 `y + 1.1×字号`（上下各留 0.5 字号延伸）—— 此前应用与插件各写一份、
  **已经不一致**（插件少了下沿延伸，同一份谱两端色块高度不同）。
- **解析问题提示**措辞统一为 `错误[第3行 第5列] 消息`（含分级标签）；宿主品牌文案经 `labels` 覆盖。
- **音源取用顺序**按**层级语义**定序：`宿主直供 → 用户文件 → 本机缓存 → 宿主内置 → 联网下载`
  （应用把"用户导入"存 IndexedDB、插件存插件目录 ⇒ 用同一组名字描述必然错位；两端行为均不变）。
- **试听时钟**收敛到引擎：`PlaybackDialog` 删掉 `timeBaseRef`/`startTimeRef`/自写 `rafLoop`。
- **高亮/错误块**：`EditorPane` + `editor/highlight.ts` 改用引擎高亮模型（不再自己攒"错误块/问题行集合"）。

### 修复

- `adj757`「错误 → 音符块」换算抽到引擎，并修正一处**口径不一致**：落在空白上的列**不属于任何块**
  （与应用既有 `c >= 块起点 && c < 块末尾` 判据逐字等价，避免两端给同一处错误画出不同的框）。

### 清理

- 删除两端各自的重复实现：应用的 `PLAYHEAD_COLORS`/`trackKeysOf`/`playheadPosIn`/`instrumentColorMap`/
  `playheadBaseOf`/`segVoiceColor`、本地音源清单与失败文案、`timeBaseRef` 时钟、自己攒的问题块；
  插件的 `src/playhead.ts`、`src/parseIssues.ts`、本地音源清单、本地 `blockSpanAt`、本地模板常量、
  本地 `sameConfigValue`/`isDefaultValue` 规则。

### 排错记录

- `E-2026-378`（同一份口径两端各写一遍且已漂）、`E-2026-379`（shell 文本管线改大文件 ⇒ 结构被毁）、
  `E-2026-380`（"用户导入"落点两端不同 ⇒ 顺序须按层级定）、`E-2026-381`（"每次显示都重新判定" ⇒ 落位振荡）；
  并升级 `AGENTS.md` §六之二·1 与 `src/AGENTS.md` 的引擎职责表（`adj768`/`adj771`）。

## [0.50.0] — 2026-10-09（**试听色块右界按墨迹夹紧** + 音源失败可一键去音色库 + 音源落插件目录；MINOR 级）

> 主题：把**嵌入版（进 Obsidian 插件）**那一串实测反馈收口——用户报的"色块右边界经常覆盖到
> 下一音符的位置"（应用与插件都有）、"音色库导入后希望随文库一起走"、"无法下载音色库的提示
> 太短、要能点进音色库"、"嵌入版赞赏码不显示"，逐条查到根因并修掉，且每条都落成断言。
> 本版 MINOR 级：1 项行为级修复（引擎：色块右界口径）、3 项新功能/新交互、3 条排错
> （`E-2026-371`~`E-2026-373`），**涉及引擎**（引擎包 0.31.0 → 0.31.1）。

### 新增

- **音源失败提示带动作按钮**（`adj728`）——试听面板打开时的后台预取失败、点播放时加载失败这两条提示，
  现在都带「**打开音色库**」按钮，点了直接落到「设置 → 音色库」。
  提示类型新增 `Notice.action = { label, run }`；**带按钮的提示不自动消失**（"要你去别处做一件事"，
  4 秒读完再点按钮本来就做不到）；`index.css` 加 `.toast-has-action`（横向排布 + `pointer-events: auto`
  ——基础 `.toast` 是 `none`，不放开点了会穿过去）。
- **音色库面板给"手动下载"入口与引导**（`adj728`）——新增「打开下载页」按钮（默认库指向 GeneralUser-GS 仓库页）
  与三步引导（① 下载 `generaluser_gs.sf2` ② 回来点「导入音色文件」 ③ 提示已导入即可试听），
  并把下载页地址以可复制文本列出。`HqSampleLibrary` 新增 `downloadPage`；`hqBankFailureText` 据此补一句
  「还没有这个文件就先点『打开下载页』」。起因：该直链在部分网络不可达（jsDelivr 又因单文件 20 MB 上限 403）
  ⇒ 自动下载**必然失败**，而旧提示 4 秒消失、也没有入口。

### 变更

- **音源改成"落到插件目录、随文库一起走"**（`adj729`）——嵌入版里宿主把插件目录那份音源的 URL 交给应用
  （`HostWelcome.bankUrls`），`resolveHqBank` 取用顺序变为 **宿主（插件目录文件）→ IndexedDB → 内置 → 下载**；
  取不到（404/空）自动退回老路径，功能不依赖宿主。另：嵌入环境里「导入音色文件」改由**插件**导入
  （新增桥操作 `importSoundbank`）——插件在 Obsidian 主窗口弹一次文件选择器、直接把字节写进插件目录；
  32 MB 走 `postMessage` 传要 base64（≈43 MB），慢且吃内存，这样搬都不用搬。非嵌入环境（独立网页/桌面壳）行为不变。

### 修复

- **试听色块右边界不再压到下一个音符**（`adj732`，引擎）——用户口径：
  「色块右界**不超小节线左界，不超下一音符(包括倚音)、滑音等属于下个音符的元素和 `&zkh`/`&ykh`/`&hx` 等独立修饰符**」。
  根因：右界把**步进右端**（`n.x + n.width`，= 本音到下一个音的推进量）当成了墨迹右端——
  等距音符时它恰好等于下一个音的 `x`（看着"还挺准"），下一个音排得更近时就压过去
  （截图那句里第 2 音 `x=133.2 w=58.2 ⇒ 191.4`，而附点音 `x=177.2` ⇒ 压过 **14.2px**）。
  现改为 `min(本音墨迹右缘, 下一个元素的**最左墨迹**, 小节线左界, 独立修饰符左界)`；
  "下一个"按**时间**取（和弦音同拍、x 只差零点几像素，不算"下一个"）；
  为此给放置结果新增 `PlacedToken.inkLeftX`（本音最左墨迹 = 数字左缘 − 变音角标/前倚音/滑音的左伸量）。
  同一串里还查出「嵌入版取不到 SpessaSynth worklet」（`adj727b`，插件侧修：本地服务补上该路径）。
- **嵌入版「支持作者」赞赏码不再破图**（`adj731`）——`DonateDialog` 用的是根绝对路径 `/icons/good.png`，
  嵌入版 iframe 跑在 `http://127.0.0.1:<port>/<token>/` 下 ⇒ 少了 `<token>` 段 ⇒ 插件本地服务一律 404
  （alt 文字还在，看着像"图没了"）。改用 `BASE_URL` 口径（与 `adj724b` 修 logo 时同一套）；
  并加闸门：全仓不得再有 `<img src="/…">` 字面根绝对路径。
- **`scripts/_tmp_*` 不再可能被误提交**（`adj731`/`adj732`）——本轮排错写的临时探针脚本两次被
  `git add -A` 顺手带进提交（已 amend 改掉）；两个仓库的 `.gitignore` 都加 `scripts/_tmp_*` 当闸门。

## [0.49.0] — 2026-10-08（**跳房子（volta）反复/跳跃规则重写** + 「文件 → 最近…」；MINOR 级）

> 主题：用户用一整天、十几轮对话把**跳房子的演奏口径**逐条定死（注释的语义、计数怎么减、
> `]`/`]/` 的区别、`&ds`/`&fine` 的生效条件），引擎按新口径重写；并新增
> 「文件 → 最近…」二级菜单。用**你逐字确认的 5 个例子**作验收判据，`smoke` 全绿。
> 本版 MINOR 级：跳房子口径属**规则级重写**（多项行为改变）、另有 1 项新功能、
> 3 条排错（`E-2026-367`~`E-2026-369`），**涉及引擎**（引擎包 0.30.2 → 0.31.0）。

### 新增

- **「文件 → 最近…」二级菜单**（`adj723z`）——最近 **10** 个打开过的 `.jps`，按**从最近到最早**排列。
  记录 = 工作区 id + 相对路径 + 文件名 + 时间戳，身份与 `docStore.binding` **同源**；
  落到已有的 IndexedDB 库（键 `recentJpsFiles`），不可用时静默降级；
  列表口径提成**纯函数** `applyOpenToRecent`（`smoke` 可断言）。

### 变更（**跳房子口径重写**，`adj723aa`）

用户 2026-10 逐条定案，**这四条合起来才是完整口径**：

1. **注释里 `.` 分隔出的编号 = 该房子所属的遍次**——`["1."` ⇒ 第 1 遍、`["2.3."` ⇒ 第 2、3 遍
   （计数 2，两遍各奏一次）、`["4."` ⇒ 第 4 遍；**无数字注释**（`["结束句"`）按**出现顺序**
   取一个还没被占用的遍次。注释**只用于**"判断是否同一个房子"与"得到计数"，
   真正的执行依据是**计数 + 谱面自然顺序 + 反复/跳跃**。
2. **同注释 = 同一个房子**：共用一份计数，在它所属那一遍里**走到哪处奏哪处**
   （不是"共用计数只奏一处"）；**不同注释属于不同遍次**。
   例：`Q: 1 1 |["1." 1 2 |]["2." 1 3 |]["1." 1 4 :|] 1 5 ||` ⇒ `11 12 14 · 11 13 15`。
3. **计数在"进入下一遍次"时减 1**（不是"走过房子末尾线就减"）——
   不管这个房子有没有都走完，这样"属于这一遍的任务"就完结了。
   走到房子入口：**还有计数 ⇒ 进入演奏**；**计数为 0 ⇒ 跳过该房子范围、继续往下演奏**。
4. **`]` 与 `]/` 的区别**：`]` 是**明确封闭**（范围就到这根线）；
   `]/` 是"**线画到此处、末尾延伸到后面的反复或跳跃处**"（首选 `:|`/`:|:`，其次 `&dc`/`&ds`/`&fine`）；
   **`||`/`||/` 不再是未封闭房子的末尾线**。同一根线上 **`]` 写在 `[` 前面**
   （`|]["2."` = 上一个房子结束 + 下一个房子开始，**画法不变**，只改内部拆分）。
   房子**不会嵌套**：分界在小节线上，小节内的音符才是演奏的主体。

配套修正：

- **`&ds`（跳花 S）必须有对应的 `&hs` 才生效**——没有花 S 就不跳（不再退回"跳到曲首"）；
- **`&fine` 只在"生效的大反复确实发生过"之后才终止**（第一次经过不停）；
- **转调遇到反复、跳跃不恢复调号**，除非有明确的再转调 `"d:X"` 或恢复调号 `"d:"`。

### 修复

- **跳房子 `]`+`[` 同线时丢失先后次序**（`E-2026-367`）——`|]["2."` 的 `]` 与 `[` 原本被并进
  同一个 token，走查用两个布尔量**表达不了先后**，导致上一个房子找不到自己的末尾线、
  整条走查错位。改为把**源码原文 `raw`** 透传到走查、**按 `[`/`]` 的出现顺序**配对。
- **跳房子注释按"出现顺序"编号会撞车**（`E-2026-368`）——`["2.3."`/`["4."` 失效、
  `["结束句"` 与数字组撞同一遍。改为按注释里的数字定遍次。
- **未封闭房子末尾线判据**（`adj723aa`）——改为"其后最近的 `:|`/`:|:`（首选）或
  `&dc`/`&ds`/`&fine`"，**不含 `||`**。

### 验证

`npx tsc -b` 0 错、`npm run lint` 0 error、**`npm run smoke` → `ALL SMOKE TESTS PASSED ✅`**。
用户逐字确认的 5 个例子全部通过：

```
|: 1 |["1." 2 :|]["2." 3 :|] 4 ||                         ⇒ 12 · 13 · 14
1 2 |["1." 3 4 |]["2." 5 6 |] 7 1 :|                      ⇒ 12 34 71 · 12 56 71
1 1 |["1." 1 2 |]["2." 1 3 |]["1." 1 4 :|] 1 5 ||         ⇒ 11 12 14 · 11 13 15
1 2 |["1." 3 4 |]/ 4 3 :|["2." 5 6 |] 7 1 :|             ⇒ 12 34 43 · 12 56 71 · 12 71
```

## [0.48.2] — 2026-10-07（**修 `:|:` 反复段重复、双击播放失效、`&ty` 重复跳越**；PATCH 级）

> 主题：用户连报三处演奏/交互缺陷——① `Q: 11:|: 12:| 13|: 14 :|` 里 `12` 被奏 **3** 遍；
> ② 「双击音符从当前音符播放又失效了」；③「每个反复、跳跃只执行一次」的口径澄清。
> 用 **CDP 真机驱动**与 **HEAD 对照实验**逐条定位，并顺带记下 **`To Coda` 无对应修饰符**
> 这一规则缺口（用户明确"暂时先不做规范"）。
> 本版 PATCH 级：3 项（`adj723w`/`adj723x`/`adj723y`）、3 条排错（`E-2026-364`~`E-2026-366`），
> **涉及引擎**（引擎包 0.30.1 → 0.30.2，已同步 `obsidian-ijipu/vendor/engine`）。

### 修复

- **`|:` 反复段被多奏一遍**（`adj723x`，`E-2026-364`）——用户报 `Q: 11:|: 12:| 13|: 14 :|`
  **正确应为 `11 11 12 12 13 14 14`、实际 `11 11 12 12 12 13 14 14`**。
  根因：**:|: 同时是"本段终点 + 下一段起点"**，而实现两处都把它当普通 `:|`——
  ① `repeatCountAt` 的段内计数没在 `:|:` 处归零 ⇒ 紧随的 `:|` 被算成"上一段第 2 个"（`count=3`）；
  ② 走查里的 `repeatStart` 只在"遍次走满"分支更新，而那一步**已经太晚**。
  两处改成同一口径后实测 `11 11 12 12 13 14 14` ✔。
  **HEAD 对照**（同一组用例跑改前/改后）证实：修好 4 类错乱
  （用户例、包围式 `\|: A :\|: B :\|`、三连 `:\|:`、`:\|:` 后接 `:\|:`），
  且**普通两遍 / 两段各自 / 无 `\|:` 从头反复**行为不变。
- **双击音符不再"从当前音符播放"**（`adj723y`，`E-2026-365`）——CDP 真机取证：
  第 1 次点击触发预览**居中滚动**把音符挪走 24px（`scrollLeft/Top` `0 → 24`），
  第 2 次点击（手不动）落到 `.preview-zoom-scale` 空处 ⇒ **浏览器不派发 `dblclick`**
  ⇒ 底栏不打开、不播放。改为**已完整可见就不滚动**（判据提成纯函数
  `isFullyVisibleIn()`，`smoke` 可断言）。修后真机复测：双击 ⇒ 打开试听并播放到曲末。
- **`&ty` 跳越重复执行**（`adj723w`，`E-2026-366`）——按用户澄清的权威口径
  「**跳跃只执行一次**」（`&dc`/`&ds` 全曲各一次、`&ty` 的跳越也只发生一次），
  给 `&ty` 加"每根最多扫一次"的登记；登记点必须在**判定时**（不是"找到落点之后"），
  否则"没有下一根 `&ty`"的那根不被登记、回跳后可能重复跳越。

### 说明（**未决**，等用户定记号）

- 用户给出全局跳转的完整规则（`&dc` 配 `&fine`、`&ds` 配花 S、**`To Coda` 配花段 ⊕**），
  实测**例 1、例 2 完全符合**；例 3、例 4 因 **`To Coda` 目前没有对应修饰符**
  （用户：「暂时先不做规范」）而做不到，已如实写入 `docs/SYNTAX.md` §2.8 的
  「全局跳转的配对与已知缺口」（含本引擎支持面表）。**本轮未改任何相关代码。**

### 验证

- `npx tsc -b` 0 错 / `npm run lint` 0 error（32 warnings）/ `npm run check:encoding` 通过 /
  `npm run build` ✓ / **`npm run smoke` ALL SMOKE TESTS PASSED ✅（0 失败）**。
- 新增断言：`adj723x` 六条（用户例 + 同形单音版 + 包围式 + 三连 `:|:` + 两条**行为不变护栏**）、
  `adj723w`（`&dc` 回跳后 `&ty` 不重复跳越）、`adj723y` 两条（纯函数四边越界/贴边 + 用纯函数作前置）。
- 真机（CDP 驱动 dev 页面）复验双击：底栏打开、切到试听、**开始播放**（按钮 `暂停(A)`、色块出现），
  约 10 秒播完复位；同时确认单击**不再滚动**（滚动值恒 0、音符坐标稳定）。

## [0.48.1] — 2026-10-07（**修"含 `{dsb}` 时播放/色块顺序乱"：`events` 按 `atMs` 稳定排序**；PATCH 级）

> 主题：用户报「什么时候又把播放的反复、跳跃顺序弄乱了」。逐层取证后定位到
> **`buildPlaySequence` 返回的 `events` 数组 `atMs` 不单调**——段层（`{dsb}`/`{bz}`）事件
> 是"跑到主旋律音符时补发"、整段 push 在数组**前面**，于是 `atMs` 形如
> `0,2000,0,2000,4000…`。下游两处**依赖数组有序**的逻辑因此失效（预览色块用**二分**）。
> 本版 PATCH 级：1 项（`adj723u`）、1 条排错（`E-2026-363`），**涉及引擎**
> （引擎包 0.30.0 → 0.30.1，已同步 `obsidian-ijipu/vendor/engine`）。

### 修复

- **含 `{dsb}`/`{bz}` 时 `seq.events` 的 `atMs` 非单调 ⇒ 预览色块来回跳、观感"顺序乱了"**（`adj723u`，`E-2026-363`）——
  段层事件在数组里被整段排在最前（实测 `Q: {dsb 1- 2- } 3- 4- | 5- 6- 7- 1'- ||` 修前
  `atMs` = `0, 2000, 0, 2000, 4000, …`）。两处下游**依赖有序**：
  ① 预览色块 `playheadPosIn()` 用**二分**找"最后一个 `atMs ≤ currentMs`"的段
  （应用侧注释本就写着"`atMs` 单调、含反复展开"）⇒ 非单调时二分结果错位；
  ② `adj723f` 的起播回退（"向前扫描取**同刻**最小下标"）要求同刻事件在数组里**连续**。
  修法：`buildPlaySequence` 返回前按 `atMs` **稳定排序**（ES2019 起 `sort` 保证稳定 ⇒
  同刻仍是"段内容在主旋律之前"，`adj723f` 语义不变）。

### 说明（**未决**，等用户定口径）

- 用户随后给出 `10 :| 11 |&hs 12 |["1," 13 |]/ 14 |:&ds 15 :|` 并说「这段反复、跳跃调整
  **暂时不再继续**，我想好再说」。已按事实核对过前一例
  `11 |&hs 12 |["1," 13 |]/ 14 ||/&ds 15 ||`：引擎演奏 `11 12 13 14 12 15`，
  成因是**该段没有任何 `|:`/`:|` 反复结构**，按 `SYNTAX.md` §2.8「`|]/` 不封闭房子的范围 =
  演奏到下一处跳跃或结束」⇒ `14` 落在房子 1 内、只在第 1 遍奏一次。
  **这一条没有改动任何代码**，留待用户确认预期顺序后再动。

### 验证

- `npx tsc -b` 0 错 / `npm run lint` 0 error / `npm run build` ✓ /
  **`npm run smoke` ALL SMOKE TESTS PASSED ✅（0 失败）**。
- 新增 `adj723u` 三条断言（`{dsb}+反复` / `{bz}+D.C.` / `{dsb}+重叠房子+:|&ds`）：
  `events` 的 `atMs` 必须**单调不减**——覆盖两类段型（AGENTS 六之二·5）。
  已按铁律验证"**不放排序时断言转红**"（再放回）。

## [0.48.0] — 2026-10-07（**连音线纵向定高口径收敛 + 修饰符让位查表 + `&ty` 定档**；MINOR 级）

> 主题：用户拿**多份真实原谱**连续 7 轮追问"连音线离音符太远 / 抬得过高 / 压在音符上 /
> 主旋律的线没了"，把连音线的纵向定高**从"整行统一"彻底改为"各按自己区间"**，
> 并把"让位一个修饰符"从**单值常量**升级为**按符号查表的真实墨迹高**；
> 同时把 `&ty`（大跳跃）的高度与位置按像素实测定档。
> 本版 MINOR 级：13 项（`adj723e`~`adj723t`）、3 条排错（`E-2026-360`~`E-2026-362`），
> **涉及引擎**（引擎包 0.29.0 → 0.30.0，已同步 `obsidian-ijipu/vendor/engine`）。

### 新增

- **修饰符"让位量"查表**（`adj723p`，用户："把上面说的这个查表做了"）——
  连音线为"本音符修饰符"让开多少，此前是**单值常量**（`10×s + LAYER_GAP×s`，`10×s` 是**符号字号**、
  不是墨迹高；后改单值 `6×s`），对各类符号**必然有偏**。新增 `MARK_INK_H_RATIO` /
  `markInkHRatio()` / `markReserveRatio()`，**按符号取真实墨迹高**再叠 `LAYER_GAP`：
  · **矢量图形**（`MODIFIER_GLYPHS`）——渲染端 `glyphMarkup()` 把源紧包围盒按
    `translate(tx,ty) scale(s)` 对齐到目标框，故**目标框的 `y` 就是墨迹顶**、墨迹高 = `box.h × s`：
    `sby 3.309×s`、`xby 3.435`、`sby+ 3.561`、`xby+ 5.518`、`shy 8.152`、`xhy 8.841`、`yc 4.773`；
  · **文字记号**（颤音 `tr`/`cy` 等）——`<text font-size="10×s">` 按字身比 `0.72` ⇒ `7.2×s`。
  `slurYFor()` 由"符号**个数** × 常量"改为**遍历符号名**累加；`smoke` 增设**同源闸门**
  （按 `MODIFIER_GLYPHS[].box` 现算并与表逐项比对，改了图形或宽度算式却忘改表就转红）。

### 变更

- **连音线纵向定高：取消全部"同行齐平"，改为"各按自己区间"**（`adj723o`/`adj723r`，用户口径：
  「**都就自己范围内的修饰符来定连音线高度，不要求整行的连音线水平对齐**」）——
  删掉 `alignRowSlurBaselines()` 里两段"行内统一"（`p.rowSlides` 那段、以及把**所有**行基础高度
  统一到行内最低者的 `adj723l` 那段），每条线**只由 `spanSlurY()` 按自己区间的 `hi`/`sym` 定高**，
  只剩跳房子下限 `voltaFloor` 仍钳制。实测用户例 `Q: 1'/ 7// (3// 3/) 5/ (6 1'/ (5'/ | 5')`：
  前一条 `y=142.2`（只覆盖 `(3// 3/)`、无高八度点 ⇒ 贴着自己音符）、
  后一条 `y=138.6`（区间含 `5'/ 1'` ⇒ 抬高避让）——**不再互相拖累**。
- **跨行连音线两半也用区间口径**（`adj723r`）——原用 `rowSlurY()`（**行级** `maxHiOfRow` /
  `maxSymListOfRow`），同行**任一**音符带高八度点就会把整条跨行线抬上去。现左半按
  `a.x → 行末`、右半按 `行首 → b.x` 求 `hi`/`sym`；顺带**删除**已无人用的
  `rowSlurY` / `maxHiOfRow` / `maxSymListOfRow`。
- **`&ty`（大跳跃）高度与位置定档**（`adj723h`，用户："&ty 高度调整 1.25 倍"→"还要上移一点，
  **不是**要高度增加"→"与小节线的墨迹间距 0.5px 试试"）——`TY_HEIGHT_SCALE = 1.25`（**宽度不变**、
  以**基线**为不动点纵向拉伸），"上移"改由 `TY_BAR_GAP` 承担；墨迹下端间距经**真实像素扫描**标定
  （不再靠估算 `0.15×fs`，那条估算错了导致"间距 0"老是差一截、白改四版）。
  本轮再按用户要求 **`TY_BAR_GAP` 0.5 → 2.5**（`adj723t`，"再往上调整 2px"）。

### 修复

- **连音线"离音符太远"**（`adj723i`，用户："有较多地方的连音线离音符太远"）——两处独立原因：
  ① 上方修饰符**抬整行**（`sym` 按行取最大）⇒ 改为**按本线区间**；② 线条只按**弦** `y` 留
  `LAYER_GAP` 而没扣**垂度**（弧顶 = `y − sag/2`，跨度越长越往上顶）⇒ 弧顶间隙由 8.4px 收敛到 4.8px。
- **连音线锚点改为"本线区间内最低音符"**（`adj723k`，用户：各线按自己区间定位、**能低就低**）——
  原用"整行最低音符的 y"，行内只要有一个低八度音符全行线都被顶上去；实测用户原谱三条线全骑在
  `y=142.2` 显得"整行偏高"。
- **修连音线"跳到第一行"的回归**（`adj723k`）——`spanSlurY` 改"按本线区间"时遍历了**整页所有行**
  却漏了行过滤（各行行首 x 相同 ⇒ 拿到第 1 行的 y），改为只用 `rows[rowIdx].notes`。
- **波音（`&sby` 类）与连音线不重叠**（`adj723m`/`adj723n`）——用户附例 `(1/ (1&sby)- | 1)` 指出
  "波音与连音线明显会重叠"，并**更正**："前面的前后连音**都应该抬高**，**与高八度点或其它修饰符一样**"。
  ⚠ 我在 `adj723j` 曾按"波音在连音线**下方**"把波音排除在避让之外——那是**我理解错了**
  （原话指的是"波音应当被连音线让开"，不是"不用让"），本轮撤销并恢复"所有上方修饰符都让位"（只排除不占纵向的 `hx`）。
- **`{dsb}` 段层连音线压在音符上**（`adj723q`）——同一段 `( … )` 被**两条路径各建一份线**：
  段层路径那份（带 `layerBase`，`y=154`，正确）与主旋律路径那份（按**行基线**定位，`y=183.8`）；
  后者又被 `shiftEnvelopeDown()` 当成"下层内容"再下移 `dy/2`（16.7px）⇒ **压到段层音符
  （墨迹顶 155.7）之下**，而渲染端 `for (const s of page.slurs)` **两份都画**。改为在段层叠加之后
  删掉"与段层线端点 x 相同"的主路径重复线。
- **主旋律连音线被误删**（`adj723s`，用户："主声部的 `(1'// 7// 6//)`、`(6// 6/)` 的连音线给修没了"
  ——**这是 `adj723q` 引入的回归**）——`adj723q` 只看**端点 x** 判"重复"，而实测存在
  "**两条完全不同的线、x 恰好重合**"：最小复现
  `Q: 6// 0/ 5/ | {dsb (3// 2// 1//) 1// } (1'// 7// 6//) 6// 0/ 5/ |` 里
  主路径那条是 `(1'// 7// 6//)`（`y=182.0`）、段层那条是 `(3// 2// 1//)`（`y=154.0`），
  两者 x 都是 `[208.4,240.0]` ⇒ 主旋律那条被当"重复"删掉。判据补上**纵向吻合**（`|Δy| ≤ 4`）。
- **`{dsb}` 播放只出声部一**（`adj723f`，用户：点 `{dsb}` 下声部（主声部）起播时上声部事件被整段切掉）。
- **预览区单击音符的语义**（`adj723g`，用户要求）——单击**只定位光标**、不再从该音符播放；
  播放只由**双击** / **Ctrl+单击**触发（`adj723e`：底栏未开时也从该音符播放并把焦点落到播放按钮）。

### 验证

- `npx tsc -b` 0 错 / `npm run lint` 0 error（**32** warnings，`v0.47.0` 基线为 **33**）/
  `npm run build` ✓ / **`npm run smoke` ALL SMOKE TESTS PASSED ✅（0 失败）**。
- 断言按**来源无关**与**墨迹口径**重写：`adj723o`（"基础高度不因同行其它线被抹平"）、
  `adj723p`（按**自己符号**的表值让位 + 同源闸门）、`adj723q`/`adj723r`（段层线只按来源区分、
  跨行两半各按自己区间）、`adj723t`（`&ty` 新间距）。
  **刻意未放宽**：`S2`/`S4` 改为只针对段层线（段内 x 区间里现在**也有**主旋律线，按来源区分才判得准）。

## [0.47.0] — 2026-10-06（**`{dsb}` 主副声部对换 + 色块三连修 + 试听单实例**；MINOR 级）

> 主题：用户拿**同一份真实原谱**（含 `{dsb}` 临时多声部、`["1."`/`["2."`/`["3."` 跳房子、
> `&ds` 跳转、多条 `C:` 行）连报"色块不对/没有色块"，并用 **Chrome DevTools Protocol 真实驱动
> dev 页面**逐层取证，最终定位到**色块链路的四个独立缺陷**；同时按用户口径把 `{dsb}` 的
> **主副声部对换**、给试听补上**进度读数**、新增 **`Ctrl+点击符`** 并保证**同一谱子只有一个试听态**。
> 本版 MINOR 级：8 项（`adj719`~`adj723d`）、3 条排错（`E-2026-357`~`E-2026-359`），
> **涉及引擎**（引擎包 0.28.0 → 0.29.0，已同步 `obsidian-ijipu/vendor/engine`）。

### 修复

- **`{dsb}` 色块"像没有"的第一因：宽度被"最窄那段"钳成 0**（`adj722b`，`E-2026-359`）——
  段层右界钳制取的是 `(页|组|声部)` 下**所有段右界的最小值**，本意"别越出任何一段"，
  实际成了"别越出**最窄**那段"。实测用户原谱第 1 行三段 `{dsb}` 的 `blockRight` =
  `151.5 / 303.5 / 530.1` ⇒ 取 min = **151.5**，而第 2、3 段包络外主旋律的 x 已在 `197.6` 之后
  ⇒ `width = max(0, 151.5 − 197.6) = **0**`，**实测 21 个色块段宽度为 0、完全画不出来**。
  改为按**本音符所属段**取 `blockRight`（`dsbSegmentOf`，与 `adj720` 同一口径），0 宽段 **21 → 0**。
- **色块曾依赖音源**（`adj723c`，`E-2026-359`）——`play()` 原顺序是"**先取音源、加载成功才建序列**"，
  而音源链有**三个环境依赖**（IndexedDB 缓存 / 安装目录内置 SF2 / 联网下载），任一步失败就 `return`
  ⇒ `setPlayheadTrack` **永不执行** ⇒ 一个色块都没有、播放高亮也没有。现改为
  "**先建序列 → 写色块/高亮 → 再取音源 → 最后调度发声**"，音源失败只降级为**无声**
  （提示明说"色块与播放位置照常显示"），空调度 `{ totalMs, cancel(){} }` 让视觉定时器照常走完。
- **色块上下界用了"行基点"反推 ⇒ 两块各错 3.3~7px、中间露缝**（`adj722`，`E-2026-358`）——
  两排边界原靠 `parentY` 反推对侧基线，而**段内容并不落在 `行基点 − dy/2`** 上
  （实测行基点 `168.2`、两排实际 `153.9 / 182.5`）。改为**两排基线都从段括号本身取**：
  新增 `PlacedSegmentBracket.yUpper`（段内容基线）+ 既有 `yBottomLower`（下排基线）。
  实测两块由"`157.8` vs `164.95`（7.15px 缝）"变为"`[154.2, 179.6]` / `[179.6, 204.9]`（共用分界）"。
  顺带修掉**段内容区间之外**的主旋律音（如 `(1'// 7// 6//) 5/ 6-` 里的 `5/ 6-`）拿不到定界
  ⇒ 色块退化成"默认单声部高度"的漏块。
- **下层色块右缘多算"网格间隙"**（`adj722`）——右界原取 `max(edge, 自己右缘)`，
  而 `edge`（下一个音符的块左缘）含"槽尾留白（约 1px）"与"**布置网格的间隙**"
  （实测 `5/` 墨迹到 `140.7`、下一个 `6-` 从 `151.5` 起，空 **9.7px**）⇒ 色块比自己的音符
  **宽出 10.8px、盖到后面那个音符上**。按 `AGENTS` 五·9「区间一律用墨迹算」改为**以本音符墨迹为准**，
  `5/` 越出量 **+10.8 → +1.1px**。
- **`{dsb}` 导出的 MIDI 里"不是双声部"**（`adj719`，`E-2026-357`）——`eventsToMidi` 只按
  `placed.id.voice` 分轨，而 `{dsb}` 上下两层**共用同一个声部号**（靠 `playVoice` 区分）
  ⇒ 两层塞进同一轨、同一通道，后一个 `Program Change` 覆盖前一个。分组键改为
  **`声部号 + 声部角色`**，实测轨数 2 → 3。
- **`{dsb}` 一行多段时色块定界串段**（`adj720`）——改用"**本音符所属那一段**"的基线。

### 变更

- **`{dsb}` 主副声部对换**（`adj722`，用户口径）——**段内容 = 副声部**、**包络外主旋律 = 主声部**
  （此前相反）。**显示效果完全不变**（段内容仍在上排、两层仍以行基线居中，实测坐标与翻转前一致
  `153.9 / 182.5`），只把**演奏音色/力度/色块**对调：
  段内容 → 第二音色（手风琴）+ 力度 `0.75` + 副色块；包络外 → **主音色**（= 单声部同款）+ 力度 `1`
  + **按音色取色 = 与单声部同色**（用户："下面声部的演奏音色、色块随单声部"）。
  落地涉及**四处消费同一个信号**（布局打标、色块上下界分支、色块取色、声部角色判定）与
  两处**间接依赖**（合并闸门"不吞起奏点"、段层右界钳制）——这也是前两次没收敛的原因；
  断言侧新增共用判据 `isDsbContent` / `isDsbOutside`（按**视觉层**判定，不再依赖 `playVoice`）。
- **跳过 `{dsb}` 两层都不合并连音**（`adj722`）——合并闸门由 `playRole !== 'second'` 改为
  `parentY === undefined`，否则对调后包络外主旋律又会丢 6 个起奏点。

### 新增

- **`Ctrl + 鼠标左键` 点预览区音符 ⇒ 立即试听并从该音符播放**（`adj723`，用户要求）——
  三种点击语义收敛到纯模块 `preview/noteClickAction.ts`：
  单击 = 光标跳转（试听已开着时顺带重播）；双击 = 重播但**要求试听已开着**（防误触）；
  `Ctrl+单击` = **不管试听是否开着都打开并从此处播放**（**不跳光标**：用户按的是"听"）。
  快捷键登记进 `KBD.tryoutFromNote` 与速查表。
- **试听对话框 `mm:ss / mm:ss` 进度读数**（`adj722`，用户要求）——`src/dialogs/playbackClock.ts`
  的 `fmtClock()`（**向下取整**到秒，避免 `59.6s → 1:00 → 0:59` 的倒跳；非法值归零）；
  用**本地 50ms 时钟**而非订阅 store 的 `currentMs`（后者由 RAF 每帧写入，订阅会让对话框 60fps 重渲染）。
- **色块链路只读自检钩子** `window.__ijipuPlayhead()`（`adj723b`）——播放时在控制台一句话即可取回
  "轨道段数 / 当前时刻 / 各组可见性与 DOM 实况"。这类"**只在用户环境复现**"的问题，
  下次不必再远程猜（本版正是靠它 + CDP 才拿到 `track=0 段` 这个决定性证据）。

### 修复（试听单实例，`adj723d`，用户要求）

- **`Ctrl+点击符` 不再另起播放进程，同一谱子只有一个试听态**——两个独立问题：
  ① `requestDockPanel('tryout')` 在 `ToolDock` 里被落地成 **`toggleDock`（开关）**，
  试听**已开着**时再 `Ctrl+点音符` 会把它**收起来**（面板 `lazy` 卸载 → 副作用 `dispose()` 掉
  音频后端并清空色块轨道），而调用方紧接着又要求播放 ⇒ 表现正是"另起一个播放态"；
  现改为 **`setDockPanel`（打开并聚焦）**：**有着就保持、没开着就打开**（最小化分支保留）。
  ② `play()` 重入——开头 `stop()` 只能取消**已调度**的 job，若上一次还卡在 `await`
  （音源那步可能下载 30MB），它恢复后照样 `schedulePlay(...)` ⇒ **两个播放进程同时发声**；
  新增纯模块 `dialogs/playbackSession.ts` 的**代次守卫**，`play()` 在**每个 `await` 之后**与
  **调度发声之前**核对代次，过期立即放弃且不落地。

### 断言

新增/改写约 20 条：`Z8b`/`Z8c`/`Z8d`（对换后段内容 = 副声部、包络外 = 主声部且仍在下排、两块相接）、
`Z8e`（下层色块不越出自己音符的槽）、**`Z8f`**（**可发声事件的色块段宽都 > 0**——旧实现必红，
已按"临时还原修复确认断言转红"验证）、`Z25`（下层右界 = 本音符墨迹右缘）、
`adj722 fmtClock 格式与边界`（10 个边界值）、`adj723`（Ctrl 点击动作集合）、
**`adj723d`**（代次守卫 3 条）、`adj619`（按新口径更新：两条分支都直接打开页签、
只判语义不判排版、兼容 CRLF）。既有 `Z8d`/`V3b`/`V5`/`Z24` 由红转绿。

**验证**：`tsc -b` 0 错 / `npm run lint` 0 error（31 warnings == 基线）/
`npm run build` ✔ / **`npm run smoke` ALL SMOKE TESTS PASSED ✅（0 失败）**；
以**用户原谱逐字**在 dev 页面用 **CDP 真实驱动**核对：修前 `track=0 段 / marker=0`，
修后 `track=110 段`、`marker=2`（上绿下红成对、宽度全部 > 0）。
引擎 4 文件改动 → 已同步 `obsidian-ijipu/vendor/engine`（引擎包 0.28.0 → **0.29.0**）。

## [0.46.0] — 2026-10-04（**临时多声部全面收官 + 歌词注释定规 + 修饰符层级栈立规**；MINOR 级）

> 主题：用户拿真实原谱（含 `{dsb}` 临时多声部、`["1."`/`["2."` 跳房子、多条 `C:` 行与红字注释）
> 连报二十余处。本版把三件事收口：① `{dsb}` 的**排版**（大括号留白/高度、两层间距、行高、占宽）
> 与**播放**（前两拍不按双声部）逐个修到与用户口径一致；② 歌词注释立**五条落点规则**并全部落地；
> ③ 把用户给出的**修饰符层级栈**升格为项目主规则（`AGENTS.md` 五·10），带机器闸门。
> 本版 MINOR 级：30 项（`adj665`~`adj718`）、7 条排错（`E-2026-350`~`E-2026-356`），
> **涉及引擎**（引擎包 0.27.0 → 0.28.0，8 文件 +1810 / −229；
> 已同步 `obsidian-ijipu/vendor/engine`）。

### 新增

- **修饰符「层级栈」成为项目主规则**（`adj714`，用户给定）——修饰符从音符往上/往下各有固定层级，
  叠加时以「**音符与修饰符的墨迹不重叠**」为主要原则，层级之间留 `LAYER_GAP`：
  ```
  音符往上：① 高八度点 → ② 本音符修饰符（波音/顿音/颤音/注释）
            → ③ 跨音符修饰符（连音线、渐强/渐弱）→ ④ 跨小节/章节修饰符（跳房子、反复）
  音符往下：① 减时线 → ② 低八度点 → ③ 其它
  ```
  规则写进 `AGENTS.md` 五·10（**自动加载**，每次会话生效）；`spacing.ts` 新增
  `MODIFIER_LAYERS_ABOVE/BELOW`（层级顺序的**唯一表述**）、`modifierLayerTops()`（逐层墨迹顶）、
  `layerSeparationViolation()`（净空的**机器闸门**）、`slurSagOf()`/`slurApexY()`
  （垂度与**弧顶**的公共纯函数，渲染/布局/断言同源）；smoke 新增 4 条断言钉住该栈。
- **`{dsb}` 第一声部按正常高度显示**（`adj693`，用户：「第一声部高度不再压缩」）——
  `{dsb}` 不再套 `SEGMENT_LAYER_YSCALE = 2/3`（`{bz}`/`{tp}` 仍压扁）；
  `docs/SYNTAX.md` §2.12 早已写明此口径，本版才在代码里落地。
- **`{dsb}` 不再自动合成圆括号**（`adj709`，用户：「并不需要添加额外的圆括号」）——
  此前与 `bz` 同分支合成圆括号、还占掉 `leadW+bgap ≈ 11.5px`、顶在左大括号内侧；
  用户显式写的 `&zkh`/`&ykh` 仍照画。

### 修复

- **`{dsb}` 前两拍不按双声部演奏**（`adj710`，用户点名四处）：连音合并
  （`prevEv.durationMs += dur2`）把后一个音的事件**整个吞掉**——上层 `(1// 1/)` 同音高同连线被合并、
  下层 `(6// 6/)` 音高不同不合并 ⇒ **两层音符数不再一一对应**，整曲 31 个上层音丢 **3 个起奏点**。
  现在 `{dsb}` 段内**一律关闭连音合并**（段层循环与主旋律走查两处都改；`bz` 与多声部块保持原样）。
- **大括号「墨迹留白」逐步收敛**（`adj692`/`adj704`/`adj711`~`adj718`，用户六轮追加口径）：
  落点从"贴内容"改为"**居中于左邻居↔段内容之间**"，留白总量 `2w → w → 1.5w → 1.4w(6:4) → 等分+封顶`；
  `leftLimit` 去掉多扣的 `barInset`（3.75px）使"引擎读数 = 用户红线读数"。
  ⚠️ 用户最后要求的「`a+b = 15`」**未达成**（实测 25.7）：该区间由**段内容拍位映射**决定
  （实测 30.9px），不是留白参数可控；已在提交信息与排错条里标明，待用户确认基准后再定。
- **大括号下端"探进歌词区"**（`adj691`）：`DIGIT_BOTTOM = 2` 是**像素**常量（内部已乘 `s`），
  代码又乘了一次 `ns` ⇒ 差 ≈ `1.89×ns`（13 号字约 24.6px）；改用 `digitBottomY()`。
- **歌词注释五项规则**（`adj700`/`adj701`/`adj708`/`adj711`）：
  ① **不占音符位**（只调注释自身，不推音符/歌词字）；② 不与歌词字**及其后缀标点**（`，。`）重叠
  ——后缀标点是墨迹但不占音符位；③ 水平放得下则**靠近其后的歌词字**；④ 放不下则**放在后字（锚字）的正上/下方**
  且**中心对齐锚字**（此前会飘到**前一字**上方）；⑤ 全部被占才退到"以锚字居中"兜底。
- **跳房子线穿过段层连音线 / 跳到上一曲部**（`adj696`/`adj698`/`adj699`）：
  抬升依据只算数字顶与高八度点顶、未算**连音线弧顶**；且 `page.slurs` 是**整页**的、
  不同曲部同一列 x 完全相同，仅按 x 区间判重叠 ⇒ 第二曲部把第一曲部的连音线算了进来
  （`voltaYTop` 写成上一曲部的行高）。现按「最高墨迹顶 + `VOLTA_INK_GAP = 2px`」抬升，
  并按**层基线**筛选候选。
- **`{dsb}` 段内容右界退化成 0**（`adj694`/`adj703`）：`xContent1` 的兜底初值 = `xContent0`，
  且**只有 `bz` 分支给它赋值** ⇒ `{dsb}` 内容宽度恒为 0、段内音符被最小占宽压成 2px
  （`1-` 的增时线因此紧贴数字；也是长期红灯的 `adj629m` 的同一根因）。
  现显式取 `min(内容自然终点, 右括号墨迹左缘 − w/2)`，末音块宽 **8.6 → 26.9px**。
- **`{dsb}` 更密的拍拿不到额外宽度**（`adj702`）：段内拍位被"四舍五入到整拍"，
  与主旋律的**绝对拍位**（`spans[].startBeat`）错位 ⇒ 改为 `s.startBeat + beat`
  （`bz`/`tp` 保留整拍口径）。
- **墨迹口径全库统一**（`adj706`/`adj707`）：避让判据此前用 `digitSlotW = noteSize × 0.62`
  （**槽宽估算**）代替逐数字**实测墨迹宽**（`1` 多算 `0.27em ≈ 3.5px`）⇒ 改用 `digitInkW`；
  `AGENTS.md` 五·9 按墨迹口径重写为**双向**规则（占宽块大 ≠ 重叠；块不相交 ≠ 不重叠）；
  `PlacedSegmentBracket` 导出 `availL`/`availR` 供断言同源消费。
- **临时多声部其余几何**（`adj665`~`adj689b`，`93a331a`/`634d3ec`/`39e0eee`/`c8abef9`）：
  段层间距改用多声部口径、新增 `segmentMinGap`/`segmentRowExtra`/`shiftEnvelopeDown`；
  连音线基准改**整行**取（原按本条区间取 max，含 `1'` 与不含的差 3.6px）；
  连音线**下移筛选**加视觉行号（原 `group+voice+x` 在跨行 x 天然重叠处重复下移，实测 32.5 应为 16.7px）；
  词部以**最低声部**为基线（新增 `alignLyricsToLowestVoice`）；
  独占小节的多拍长音**撑满**小节内容右界（`fillWholeBarLongNotes`）；
  转调后跳跃线/终结线改用**当前有效调号**（`adj665`，不再回描述头调号）。

### 重构

- **断言与引擎口径同源**（`adj709` 的 `868c898`）：新增 `inkRightOfPlaced`（与引擎 `noteInkRight`
  同一口径），替换 `B1`/`C2`/`adj692` 里残留的 `digitSlotW` 估算（`B1` 容差 **0.4 → 0.11px**）；
  `adj692` 的段切分改按 `blockLeft` 精确切（原固定 x 窗口会罩住邻段，实测假红灯 −145.8 → 2.6）。
- **防复发机制**（`adj688`，`93a331a`）：新增编码闸门 `scripts/check-encoding.mjs`
  （`npm run smoke` 前置，检测非法 UTF-8 / U+FFFD / BOM）＋ `.githooks/pre-commit`；
  `AGENTS.md` 增「六之二·五条必须机器化的铁律」与「六之三·提交节奏与边界」。

### 清理

- 删除误入库的临时脚本 `scripts/_tmp_*`（`7c6b807`）。

### 验证

- `npx tsc -b` **0 错**；`npm run lint` **0 error**（30 warnings == 基线）；
  `npm run smoke` **ALL SMOKE TESTS PASSED ✅（0 失败）**——含此前**长期红灯**的 `adj629m`
  （其根因就是上面的 `xContent1` 退化）。本批新增/改写断言约 60 条
  （`C1/C2`、`L1/L1b/L5/L7/L9`、`V6/V7`、`Z21`、`adj692`、`adj714` 四条层级断言等）。
- 用户原谱实测：`1-` 块宽 **8.6 → 26.9px**；跳房子 3 由 `142.2`（落在上一曲部）回归 `232.9`；
  5 处歌词注释**全部不压任何歌词**；`{dsb}` 上下两层**事件缺失 0 个**（修前 3 个）。
- 编码闸门通过（249 文件，无 BOM / 无 U+FFFD）。

## [0.45.0] — 2026-10-04（**重叠跳房子 + 替谱排版全面修复**；MINOR 级）

> 主题：用户用真实原谱（含 `&zkh`/`&ykh`、`[+++` 跳房子、同一行多个 `{tp}` 替谱段）连报十余处问题。
> 本版两件事：① 新增「**重叠房子**」写法与**演奏顺序**规则（`["2.3."` 这类"多个遍次共用一间房"）；
> ② 把 `{tp}` 替谱段的**排版**逐个修到与用户口径一致——占宽、歌词配对、两端括号间距。
> 本轮 MINOR 级：12 项（`adj653`~`adj664`，其中 `adj659` 经实测**已回退**为 `adj660`）、
> 7 条排错（`E-2026-343`~`E-2026-349`），**涉及引擎**（引擎包 0.26.0 → 0.27.0；
> 已同步 `obsidian-ijipu/vendor/engine`，插件发 0.25.2）。

### 新增

- **重叠跳房子 `["2.3."`**（`adj653`，用户要求）——一间房里写多个遍次：`[` 标签里的**所有数字**
  都算这间房服务的遍次（`2` 和 `3` 共用一间），演奏时**跳房子优先于反复**：
  `:|&ds` 这类"反复与跳转同处一根线"的写法，先按反复线走一遍、再跳转（`E-2026-343`）。
- **替谱段同一行多个 `{tp}` 自动分层**（`adj655`）——互不重叠的替谱段**共用一条视觉行**（不再各占一层、
  白留行高），真正重叠时才按层叠放。

### 修复

- **替谱段歌词配对**（`adj654`/`adj657`/`adj658`，用户报"`{tp}` 对应的歌词显示的乱的"）：
  歌词不再按"拍位区间"去猜，而是**按歌词槽位**对到替谱音——`@`（跳过一个音）**照占一槽**、
  标点不占槽；主旋律音符不够时**由替谱音补上**（不再丢字，用户报"`可做，` 不显示"）；
  连音线内的同音保持音**不额外占字**。
- **替谱段占宽**（`adj656`/`adj659b`，用户报"替谱里有些音符过密导致重叠"）：拍内细分改用
  "**覆盖该拍位那个主旋律音的槽内按相位插值**"（槽右端取下一个音的 x、末音取 `x + width`），
  替谱 16 分最小间距 **5.2 → 9.0px**；一拍内有多个主旋律音时**分段**处理（否则替谱音会倒退）。
- **替谱两端括号间距**（`adj657`/`adj661`/`adj662`/`adj663`/`adj664`，用户三次追加口径）：
  ① 右括号不再被"小节线内侧"钳进末音（实测 −6.2px 重叠）；② 兜底改成**页面边距线**而不是行右缘
  （用户："可以扩到小节线位置，但超过边距线就不合适了"）；③ 行末替谱**预留**"括号 + 间距"的行宽，
  末段 `)` 间距 **0.2 → 13.8px**；④ 左括号取**半个间距**（其基准是音符块左缘、数字墨迹还内缩），
  实测 **9.7 → 4.9px**。

### 清理

- **回退 `adj659`**（→ `adj660`）：试过"按拍需求重排整行占宽 + 提前断行 + 强制撑满"来治占宽失衡，
  实测**整行明显变差**（用户截图打回），三条全部撤销；根因其实只是"拍内映射端点用了墨迹宽"这一个
  **映射 bug**（`adj659b` 已修）。教训记入 `E-2026-348` 预防条。

## [0.44.0] — 2026-10-04（**谱面文本里的链接自动可点**；MINOR 级）

> 主题：用户要求"允许将预览页面里的链接文本自动转换为链接，点击即可打开链接"。
> `S:` 谱尾说明里那句「本乐谱使用「爱记谱 https://ijipu.pages.dev」编制」此前只是一串普通文字、点不动；
> 现在**谱面里的 URL 自动变成链接**：预览里带下划线 + 手型光标，点一下用**系统浏览器**打开。
> 本轮 MINOR 级：1 项（`adj652`）、1 条排错（`E-2026-342`），**涉及引擎**
> （引擎包 0.25.2 → 0.26.0；已同步 `obsidian-ijipu/vendor/engine`，插件发 0.25.1）。

### 新增

- **谱面文本里的 URL 自动变链接**（`adj652`，用户要求）——引擎在**自由文本**处（`S:` 谱尾说明、
  标题 / 副标题 / 作者 / 乐器名、音符注释、小节线备注）把 URL 包成
  `<a class="jp-link" href data-href target="_blank" rel="noopener noreferrer">`：
  - 识别 `http(s)://` / `ftp://` / `mailto:`；`www.` 开头**只给 `href` 补 `https://`**（显示文本保持原样）；
  - **句末标点 / 中文括号不算 URL 的一部分**（`见 https://x.com。` 的「。」、`「爱记谱 https://x」编制` 的「」）；
  - 引擎**只产出标记**，点击交给宿主（引擎零 DOM，不碰 `window.open`）：
    应用预览层 `src/preview/openUrl.ts`（桌面壳走 Tauri `plugin:opener|open_url`＝系统默认浏览器，
    浏览器 / PWA 走 `window.open`）；插件 `src/openExternal.ts` 的 `openUrlExternally()`
    （桌面走 `electron.shell.openExternal`，移动端 `window.open`）。
- **折行时 URL 不再被拆开**（`adj652`）——`wrapNotesLine` 把 URL 当**整块 token**：这一行放不下就整体挪到
  下一行（只有它比一整行还宽时才退回逐字符拆）。否则会渲染成两个半截链接，点哪个都不对。
- **桌面壳接入 `tauri-plugin-opener`**（`adj652`）——`Cargo.toml` + `tauri_plugin_opener::init()` +
  能力 `opener:allow-open-url`。为什么必须加见 `E-2026-342`：WebView2 下 `target="_blank"` / `window.open`
  并不保证打开系统浏览器（Tauri 默认既不建新窗口、也不交给系统）⇒ 不加就是"点了没反应"。

### 变更

- **新建模板的谱尾说明带官网链接**（`src/samples/未命名.jps`，用户改的）：
  `S: 本乐谱使用「爱记谱 https://ijipu.pages.dev」编制`——配合本轮的链接化，
  新建出来的空白谱里那句话点一下就能打开官网（导出/打印出来的 PDF 里同样可点）。

### 验证

- 应用：`npx tsc -b` 0 错 / `npm run lint` 0 error（**28 warnings == 基线**）/ `npm run build` ✔ /
  **`npm run smoke` ALL SMOKE TESTS PASSED ✅（0 失败）**。
- 新增断言：`adj652` **十四条**——URL 识别（裸 URL / 句末标点 / 中文书名号 / `www.` 补协议 / `mailto` /
  一行多个 / 无 URL 时零锚点且照旧转义）、标记形状（class + 绝对 `href` + `data-href` + `target` + `rel`）、
  前后文字原样保留、`S:` 行渲染出链接、**长行折行时 URL 完整落在一行**（不是两个半截），
  以及宿主接线（预览层拦截、Tauri opener 与 `window.open` 兜底、CSS 手型+下划线、Cargo/能力注册）。
- 真机：`http://localhost:5173` 以新建模板为草稿渲染，`S:` 那行 URL 已带下划线（4× 放大目视）；
  **桌面壳 `npx tauri build` 编译通过**（`tauri-plugin-opener v2.7.0` 编入、安装包产出正常）。

### 升级

- **无需改任何谱面**：不写 URL 的谱面渲染结果逐字不变（`linkifyText` 在无 URL 时就是原来的 `xmlEsc`）。
- 写法照旧：URL 直接写在 `S:` / `Z:` / `B:` / 音符注释 / 小节线备注里即可，**不需要任何新记号**。

## [0.43.2] — 2026-10-03（**连音线跨跳房子：演奏也并成一个长音**；PATCH 级）

> 主题：接着 0.43.0 / 0.43.1 把这条连音线补完——**谱面**对了，**演奏**还不对。
> 用户原话："对于连音线 `(5/|5/)` 我们只演奏一次音符 5，并且时值相加演奏 1 拍，而不是演奏两个 5 半拍。
> 对于上例的跳房子 1，因为谱子是连在一起的，因此能够正确地按 1 拍演奏，但**对于跳房子 2 和结束句**，
> 因为跨了小节或行，却是**按两个半拍演奏**，这是不对的，谱面现在是正确的，但演奏上还有不足。"
> 本轮 PATCH 级：1 项（`adj651c`）、1 条排错（`E-2026-341`），**涉及引擎**
> （引擎包 0.25.1 → 0.25.2；已同步 `obsidian-ijipu/vendor/engine`，插件随其新增功能发 0.25.0）。

### 修复

- **连音线跨跳房子：房子 2 / 结束句的首音各起奏半拍**（`adj651c`，`E-2026-341`）——
  播放端的同音连音合并判据是「**源码索引相邻** + 同属一条连音弧」，而房子 2 / 结束句的首音在
  **源码顺序**里与起音隔着一整段旋律（本例索引 5 → 43 / 48）；它们在**演奏顺序**里其实紧挨着
  （第 2 遍跳过房子 1 之后，房子 2 首音紧跟起音）。另外播放端**根本没有**"孤立 `)`"这条连线
  （它只按 `(`/`)` 配对，落单的 `)` 直接丢弃）。
  **解决**：① 排版端把延续类连音线随 `ScoreLayout.continuationTies` **交给播放端**
  （不让两处各写一份"跳房子连线"的配对规则，重复实现迟早漂）；② 播放端合并判据加一条
  「本音符是某条延续线的终点、且**上一个已发事件正好是它的起点**」（演奏顺序相邻）
  ⇒ 与普通口径一样**并成一个长音**（只起奏一次、时值相加）。
  实测（用户原谱、`bpm 60`）：第 2 / 3 遍由 `500ms + 500ms` 两次起奏 → **一个 1000ms**；
  播放事件数 68 → **66**，**总时长不变**（64000ms）。
  护栏：延续线**不并入**播放端的 `slurRanges`/`slurOf`（那套按源码区间铺满），否则区间内的
  相邻同音会被误判成连线而合并。

### 验证

- 应用：`npx tsc -b` 0 错 / `npm run lint` 0 error（**28 warnings == 基线**）/ `npm run build` ✔ /
  **`npm run smoke` ALL SMOKE TESTS PASSED ✅（0 失败）**。
- 新增断言：`adj651c` **五条**——① 排版端带出两条延续线（同一起音）；② 演奏三遍都并成 **1 拍长音**、
  色块两个拍段；③ 被并进来的两个首音**不再单独发声**；④ 起音仍按普通口径与房子 1 合并；
  ⑤ **护栏**：延续线区间内的相邻同音（非连线）照旧不合并。
- 文档：`docs/SYNTAX.md` §2.7 补「演奏与普通同音连线同一口径」。

### 升级

- **无需改任何谱面**：写法不变。带"跨房子延续线"的谱子，房子 2 / 结束句的首音由"两个半拍"
  变为"与起音合成**一个长音**"——这正是本次要修的。

## [0.43.1] — 2026-10-03（**连音线跨跳房子：隔多行也接续**；PATCH 级）

> 主题：补 0.43.0 的一处漏网。用户拿**真实原谱（3 行）**反馈"我并不能看到这两条一半的连音线"：
> 房子 1 的跨线连音（`(5/ |[++"1." 5/)`）在**第 1 个视觉行**，房子 2 / 结束句的首音
> （`:|[+++"2." 5/)`）在**第 3 个视觉行**——中间还隔着整行音符；而跨行连音线的渲染分支写死了
> **「相邻两行」**（`rowB === rowA + 1`，"相隔多行视为误输入，不渲染"）⇒ 两条延续线**一条都没画**。
> 0.43.0 的用例恰好只隔 1 行，正好绕过这条限制（教训：**要用真实文件回归**）。
> 本轮 PATCH 级：1 项（`adj651b`）、1 条排错（`E-2026-340`），**涉及引擎**
> （引擎包 0.25.0 → 0.25.1；已同步 `obsidian-ijipu/vendor/engine`，插件发 0.24.1）。

### 修复

- **连音线跨跳房子：起点与房子隔了整行音符就一条都不画**（`adj651b`，`E-2026-340`）——
  渲染条件由 `rowB === rowA + 1` 放宽为 `rowB === rowA + 1 || sp.houseTie`：
  **延续线允许跨任意行**，只在**终点所在行**画「该房子起始小节线 → 首音」那半条平顶弧；
  起点行仍不多画（左半部不画，保持房子 1 那条显式连线的干净观感）。
  **普通跨行连音线的「相邻两行」限制不变**（跨 3 行以上仍按误输入不渲染）。

### 验证

- 应用：`npx tsc -b` 0 错 / `npm run lint` 0 error（**28 warnings == 基线**）/ `npm run build` ✔ /
  **`npm run smoke` ALL SMOKE TESTS PASSED ✅（0 失败）**。
- 新增断言：`adj651b` **四条**（**用用户原谱逐字**）——① 原谱 3 个视觉行、起音在第 1 行、
  两个房子首音在第 3 行（中间隔整行）；② 两条右半弧分别锚在 `:|` 与 `||/`、终点落在各自首音；
  ③ 两条弧都落在**终点行**；④ 起点行不多画任何半条弧。`adj651` 十三条照旧全绿。
- 真机：`http://localhost:5173`（dev server 按源码服务）以用户原谱为草稿渲染，
  第 3 行 `:|` / `‖` 处各接一条半弧，4× 放大目视一致。

### 升级

- **无需改任何谱面**：既有 `.jps` 写法不变。只有"房子首音写了孤立 `)`、且前面存在一条跨越该房子
  起始小节线的连音线，且两者相隔 ≥2 个视觉行"的谱面会**多出这两条延续线**——这正是本次要修的。

## [0.43.0] — 2026-10-03（**连音线跨跳房子** + 段层低八度点口径；MINOR 级）

> 主题：两件都出在"记号跨结构"上。
> ① **连音线跨跳房子**（`adj651`，用户要求"跳房子 2、结束句和跳房子 1 的第一个 5 都是与跳房子 1 的
> 小节线前面的 5 都是连音线的关系"）：`(5/ |["1." 5/)` 这类"起点在房子起始小节线**之前**、终点是
> 房子**首音**"的连音线，在后面的房子里写**孤立 `)`** 即可延续——几条线共用**同一个起音**；
> 渲染上延续线只画「该房子的起始小节线 → 首音」这半条右弧（不再从页面左边距拉一条横贯 `0 2 :|`
> 的长线，也不在上一行多出一截短线）。`docs/SYNTAX.md` §2.7 已写成正式规则。
> ② **段层低八度点随整层等比压扁**（`adj650`，用户"`{bz 7, 7, }` 的低八度点离音符太远"）：
> 不再"整层压了、点没压"。
> 本轮 MINOR 级：2 项（`adj650` / `adj651`）、2 条排错（`E-2026-338` / `E-2026-339`），**涉及引擎**
> （引擎包 0.24.0 → 0.25.0；已同步 `obsidian-ijipu/vendor/engine`，插件按其自身更新量发 0.24.0）。

### 新增

- **连音线跨跳房子延续**（`adj651`，用户要求）——`(5/ |["1." 5/)` 之后，房子 2 / 结束句的首音写
  **孤立 `)`**（前面没有未闭合的 `(`）就"连回同一条连音线的起点"，几个房子**共用同一起音**：
  - **配对判据** = 「跨过跳房子起始小节线、且终点是该房子首音」那一条连线。**不能**用"最近闭合的一条"——
    房子之间常夹着别的连线（本例 `(5 |["1." 5/)` 后面紧跟 `(6/ 6)`），取最近闭合会连到 `6` 上。
  - **渲染** = 只画「该房子的起始小节线（`|` / `:|` / `||/`）→ 首音」的**平顶半弧**（跨行连线统一平顶）。
    锚点由新的 `voltaStartBarX()` 给出：同行、在该音符左侧、带 `voltaStart`、且线与音符之间不夹别的音符。
  - 没有"跨跳房子连音线"可延续时，**孤立 `)` 不产生任何连线**（老谱面零影响）。
- **`docs/SYNTAX.md` §2.7「跨跳房子延续」**——新增小节（示例 + 两条口径：起始线接续、零影响）。

### 变更

- **跨行连音线右半部的行内锚点**（`adj651`）——终点落在跳房子首音时，从**该房子的起始小节线**
  接进来，而不是一律从「行首小节线 / 页面左边距」：后者会拉出一条横贯 `0 2 :|` 这类与记号无关内容的长线
  （用户报"图 2 的表现不对"）。**普通跨行连音线不变**（仍左右两半、右半仍从左边距起）。
- **段层（`{bz}`）低八度点**（`adj650`）——位置改用 `lowDotY()` 原值（层内缩放交给整层 `<g>`）、
  半径随层一起压扁，与**高八度点同口径**；`adj629b` 的"减时线那一块原尺寸补偿"（`layerBlockDiv`）
  **保持不变**（线高仍 `0.8 ÷ k`，压扁后仍可见）。

### 修复

- **房子 2 / 结束句的连音线一根都没画**（`adj651`，`E-2026-339`）——`5)` 是**孤立右括号**
  （栈里没有未闭合的 `(`，上一行两个 `(` 早已各自闭合），LIFO 配对 `sQueue.pop()` 得到 `undefined`
  后被**静默丢弃**，于是"延续上一条跨房子连音线"的书写意图无处落地。现已按上面的规则接上。
- **段层低八度点离音符太远**（`adj650`，`E-2026-338`）——`adj629b` 把"基线以下那一块"（**减时线 +
  低八度点**）一起在存储坐标里 `÷k` 保原尺寸；减时线必须保，低八度点不该保（整层压 2/3、点却仍挂在
  "原尺寸"距离上）。实测 `Q: 5, {bz 7, 7,} 3, 4 |`：层内点离基线 **5.9 → 2.71px**（= 2/3 × 4.0，严格等比）。

### 验证

- 应用：`npx tsc -b` 0 错 / `npm run lint` 0 error（**28 warnings == 基线**）/ `npm run build` ✔ /
  **`npm run smoke` ALL SMOKE TESTS PASSED ✅（0 失败）**。
- 新增断言：`adj651` **十三条**（用户原谱：总数 6 条 + 无左半部 + 两条延续线的锚点与终点 + 平顶半弧；
  单行用例：延续线与显式连线 **x1 逐像素相同** = 证明连回的是同一条线的起音；反向两条：无跨房子连线时
  孤立 `)` 零影响、普通跨行连音线仍左右两半且右半仍从左边距起；`docs/SYNTAX.md` 示例逐字可跑）；
  `adj650` 四条。
- 真机：`http://localhost:5173`（dev server 按源码服务）以用户两行谱为草稿渲染，**4× 放大**与用户给的
  参考图 1（正确）/ 图 3（期望）并排目视一致，且第 1 行与图 1 一致（无多余短线）。

### 升级

- **无需改任何谱面**：既有 `.jps` 写法不变。下列情形会**多出连音线**（正是本次要修的）：
  房子首音写了孤立 `)`、且前面存在一条跨越该房子起始小节线的连音线。
- 孤立 `)` 且**没有**可延续的跨房子连线时，行为与升级前完全一致（不画线、不报错）。

## [0.42.0] — 2026-10-01（**编辑器查找替换** + 插件默认值口径对齐 + 多声部排版/变音角标/连音线一轮打磨；MINOR 级）

> 主题：三件事。
> ① **编辑器查找替换**（`adj641`/`adj642`，用户要求"编辑区只有 `Ctrl+F` 搜索操作，还缺少一个替换操作……
> 在底栏 dock 里增加一个查找替换页签，将查找和替换进行整合"）：底栏新增「查找替换」页签（查找/替换两个输入框、
> 命中统计、上一个/下一个/替换/全部替换），`Ctrl+F` 聚焦查找框并把**编辑区当前选区预填**进来。
> ② **插件默认值口径对齐**（`adj639`，用户要求"将插件的默认值体系与应用的默认值体系保持一致，以确保在应用
> 正常的谱面设置，在插件中不会有未随谱携带的提示项"）：引擎 `configCarryover` 增加第三个参数 `baseline`
> ＝**本库默认层**（代码默认 ← 插件设置，**不含** frontmatter），与它一致的值不再算"未随谱携带"。
> ③ **多声部排版 + 变音角标 + 连音线**（`adj643`–`adj649`，用户六轮反馈）：密集拍里变音角标压住前一音符、
> 多声部大括号离首音符太远、小节线与前后音符紧贴、变音角标占宽按**字宽**算（该按**墨迹**）、
> 描述头调号与音符变音的**净距**和**墨迹来源**两条规则各自统一、撑满行富余宽堆在拍与拍之间（拍内挤、拍间空）、
> 连音线圆弧垂度写死 9px（弧高≈跨度，看着悬在两个音符之间）。
> 本轮 MINOR 级：9 项（`adj639`、`adj641`–`adj649`）、8 条排错（`E-2026-330`–`E-2026-337`），**涉及引擎**
> （引擎包 0.23.1 → 0.24.0；已同步 `obsidian-ijipu/vendor/engine` 36/36，插件按其自身更新量发 0.23.0）。

### 新增

- **底栏「查找替换」页签**（`adj641`，用户要求）——页签排在「导入」之后（同属"改内容"的动作）：
  - `editor/findReplace.ts`：匹配/当前项/前后跳转/替换/全部替换的**纯逻辑**（`brand/copy.ts` 的 `findCopy`
    只管文案，两者分开、逻辑可被 smoke 直接断言 52 条）。
  - `ui/dock/FindPanel.tsx` + `editor/findHighlight.ts`：**编辑区与预览区同时高亮**命中项；
    查找框里 `Enter` = 下一个、`Shift+Enter` = 上一个；替换框**留空 = 删除**匹配内容。
  - `Ctrl+F` 是**聚焦**而非"开关"（连按不该把底栏收起来）——`uiStore.requestFind` 一次性请求，见 `brand/shortcuts.ts`。
- **`Ctrl+F` 选区预填**（`adj642`）——焦点在编辑区且有选中文字时，按 `Ctrl+F` 把选区填进查找框
  （`seedQueryFromSelection`，纯函数 + 断言），不必再手打一遍。

### 变更

- **`configCarryover(code, effective, baseline?)`**（`adj639`，引擎）——新增"本库默认层"参数：与它一致的字段
  **不算"未随谱携带"**，于是插件里的提示只剩**这篇笔记特有**的差异（典型来源 = frontmatter）。
  插件侧在 `src/config.ts` 的 `resolvePageConfig()` 里产出基线（`mergeJpsConfig('', settings)`）、
  `scorePane.ts` 传参；应用侧不传（无 L1 层）⇒ 口径不变。`docs/SETTINGS-AUDIT.md` 已同步。
- **变音角标几何改为"宿主实测优先 + 内置常量表兜底"**（`adj645`–`adj647`，引擎）——新增
  `LayoutFontMeta.accidentalInk`（`#`/`b`/`♮` 的墨迹宽与左偏，**比值**），宿主用 `canvas.measureText`
  一次性量好传入：应用新增 `src/preview/fontMeta.ts`（预览 / 打印 / 导出 / 试听色块**四条视觉路径共用同一份**，
  顺带修好"只有预览传实测值、导出与打印走估算"的旧不一致），插件新增 `measureAccidentalInk`。
  布局把解析结果写进 `PlacedToken.accidentalGeo`，渲染直接消费（不再两处各算一套）。
  ⚠ 宿主实测必须用**大基准字号**（100px）量：角标真实字号只有 ~8.67px，那个尺寸上浏览器会把墨迹包围盒
  量化到整像素（`#` 的 inkW 比值 0.605 → 0.808，偏大 33%）。
- **连音线圆弧垂度改为随跨度自适应**（`adj649`）：`垂度 = clamp(跨度 × 0.28, 2.5, 9)`——
  跨度 ≥ 32px 仍是原来的 9px（长连音线观感不变），两音符常见跨度 18~22px ⇒ 5.0~6.2px。
- 导出 `noteFontFamily()`（引擎）：宿主实测必须与渲染用**同一串 `font-family`**。

### 修复

- **多声部密集拍：变音角标压住前一音符**（`adj643`，`E-2026-330`）——块级"让位量"此前发给了**整拍所有音符**
  （拍宽里只加一次、落位却人人白拿一份，拍内游标又只按本体宽推进）⇒ 一拍内多个起步时后一个音符的左伸墨迹
  落进前一个音符的槽里。现在**只发给本拍第一个起步的音符**，槽宽与 `rightX` 同步把这笔借来的让位量算进去。
- **多声部块：大括号离首个音符太远 / 小节线与前后音符紧贴**（`adj644`，`E-2026-332`）——
  ① 大括号的固定 14px 下限（那是给"小节号方框"的）被无条件套用 ⇒ 只挪括号：实测间距 15.65 → **7.11px**
  （`braceInkRightOffset` 按括号墨迹右缘算，一份几何两处消费）；② 多声部小节线槽位只留了一个 `barlinePad`
  而不是"线宽 + 两侧净距" ⇒ 净距 1.10 → **3.20/3.30px**（与单声部一致）；③ 不等长拍的"时值位置溢出"吃到
  末小节线净距（实测 −0.10px）⇒ 新增 `barSpillPad` 把溢出补在小节末尾（溢出 3.35 → **0.05px**）。
- **变音角标占宽按字宽算（且字号取错）**（`adj645`，`E-2026-333`）——`7.62 × 字号/13` 是 keyline 处 `♯` 的
  **字宽**、还对应 13px 字号，而角标实际画在 `12×s ≈ 0.667×字号` 上 ⇒ 白留 ≈2.4px；`♮`（U+266E 在本字体栈
  里是**全角 CJK 字形**：字宽 1em、墨迹 0.355em 且居中）按字宽定位还会**压进自己的数字**。
  改为按**墨迹宽 + 净距**占宽、渲染锚点以**墨迹右缘**为基准（13px 音符：`#` 7.62 → **5.40**、`b` 4.66、`♮` 3.28）。
- **描述头调号与音符变音的"净距"是两条规则**（`adj646`，`E-2026-334`）——前者 0.2px、后者 `0.05 × 角标字号`
  ＝0.43px（**2.4 倍**）。统一成一条 `accidentalGap(所在字号) = 0.2px × 所在字号/13`（描述头数值不变）。
- **撑满行富余宽堆在拍与拍之间**（`adj648`，`E-2026-336`，用户"拍子里的音符没有合理分散，拍子之间空白过大"）
  ——拍内落位读的是"拍宽"，而拍宽只取"该拍各音符本体占宽之和"、富余全在拍外 ⇒ 一个数字一个槽宽挤在一起、
  拍间大空档。改为把富余按拍摊进**拍宽本身**：拍内按时值比例分开，拍间只剩 `NOTE_GAP`；**未撑满行
  `sBeat ≡ 0` ⇒ 与旧行为逐值等价**（`adj601` 链式对齐等不受影响），行总宽不变（末小节线仍严格落在 `targetEndBarX`）。
  实测（横向 A4）：两八分拍拍内笔距 **8.1 → 18.9px**、拍间空档 **22.2 → 14.8px**。
- **连音线"跑偏"**（`adj649`，`E-2026-337`，用户"`(5 5/)` 和 `(7 7/)` 的连音线跑偏了"）——按用户原文件
  （`D: F` + `# jps-config:{"height_ciqu":15}`）渲染**复现一致**：两端位置没错，错在圆弧垂度**写死 9px**，
  而两音符跨度只有 ~20px ⇒ 弧高≈跨度，立成半圆、像悬在两个数字之间。改为随跨度自适应（见上"变更"）。

### 验证

- 应用：`npx tsc -b` 0 错 / `npm run lint` 0 error（**28 warnings == 基线**）/ `npm run build` ✔ /
  **`npm run smoke` ALL SMOKE TESTS PASSED ✅（2772 条断言，0 失败）**。
- 新增/改写断言：`adj641`/`adj642`（查找替换纯逻辑 + 快捷键键名，含 52 处命中）、`adj643` 七条、
  `adj644` 六条、`adj645` 五条、`adj646` 四条、`adj647` 八条、`adj648` 五条、`adj649` 两条；
  `adj615` 打印路径的源码断言按新的实测接线更新。
- 真机：无头 Edge 4× 放大目视——变音角标三种字形（`#`/`b`/`♮`）× 三种密度、多声部大括号与小节线净距、
  拍内按时值分散（纵向 A4 / 横向 A4）、连音线三档垂度 A/B/C；`http://localhost:5173` 启动核对预览正常。
- 插件（CHAIN-B）：`npx tsc -noEmit -skipLibCheck` 0 错、`npm run smoke` **217 passed, 0 failed**；
  `vendor/engine` 与 `packages/ijipu-engine/src/engine/**` **36/36 逐字节一致**。

### 升级

- **无需改任何谱面**：写法没变。既有 `.jps` 打开后：带变音的音符左侧更紧凑（占宽按墨迹）、
  撑满的多声部行里拍内音符**按时值分开**、窄连音线**更浅**（更像"连住了"）、多声部大括号更贴首音符、
  小节线两侧净距统一。
- 插件侧同步后，"与应用默认值一致"的谱面**不再**出现「未随谱携带」提示（只剩本笔记 frontmatter 造成的差异）。

## [0.41.1] — 2026-09-30（**描述头调号 `D: C#` 的角标间距**：不再猜字宽，改为内联排版 + 右侧留白补偿；PATCH 级）

> 主题：用户连续四轮反馈"`♯`/`♭` 与调号字母要么**压字**、要么**间距过宽**"。根因是**引擎零 DOM、
> 拿不到字形度量**，只能估算（或依赖宿主实测）♯/♭ 的宽度，而各字体差异极大——它可能是西文窄字形，
> 也可能是**全角 CJK 字形**（占宽 1em、墨迹仅 0.62em、**右侧留白 1.75px**）。现在改成**角标与字母内联**
> 在同一条 `<text>` 内（相对位置由**字体真实推进量**决定），并把字形的**右侧留白**用宿主实测值补偿掉
> ⇒ **墨迹净距严格 = 0.2px**（用户口径）。
> 本轮 1 项（`adj638`）、1 条排错（`E-2026-328`），**涉及引擎**（同步 `obsidian-ijipu/vendor/engine`，
> 插件按其自身更新量发 0.22.2）。

### 修复

- **描述头调号 `D: C#` / `D: Bb` 的角标间距**（`adj638`，用户四轮反馈）——此前角标与字母的相对位置靠
  "让位量"手工算，两条路都会在某个字体上出错：`0.9 × 占宽` 在西文窄字形（墨迹顶满占宽）上**压字**；
  `1.2 × 占宽` 或"墨迹右缘 + 净距"在**全角 CJK 字形**上又会**多出一整个右侧留白**（用户看到的
  "明显过宽"）。现在：
  - **内联排版**：角标写成同一条 `<text>` 内的 `<tspan font-size="0.75×字号" dy="-0.35×字号">♯</tspan>`，
    字母紧随其后（`<tspan dy="+0.35×字号">F</tspan>`）——**相对位置由字体真实推进量决定**，
    引擎不再估/量字宽；字母只带固定的 **0.2px** 净距（随调号字号等比）。
  - **右侧留白补偿**：宿主实测 `♯` 的**占宽**与**墨迹右缘**，二者之差（13px 调号实测 9.75 − 8.00 =
    **1.75px**）由引擎补偿掉（`dx = 0.2 − 1.75 = −1.55`）⇒ **墨迹净距严格 0.2px**；
    没传实测值时保留字体自然留白（≥0.2px、绝不压字）；实测值不合理（墨迹右缘 ≤0 或 > 占宽）时拒绝补偿。
  - 描述头调式行与临时转调记号 `转1=Ab` 共用 `drawKeyName()` ⇒ **两处同时修好**。

### 变更

- **角标度量的实测接线上移**：渲染选项新增 `accInkRight`（♯/♭ 的墨迹右缘）与 `wAcc`（占宽）——
  应用 `PreviewPane` 与 Obsidian 插件 `render.ts` **都实测后传入**（插件此前**一个实测值都不传**，
  只能吃引擎的估算；这次顺带把 `1 = ` / `1 ` / `♩` 也一并实测，adj629v 的 = 号对齐在插件里也做实的）。

### 验证

- `tsc -b` 0 错 / `npm run lint` 0 error（28 warnings == 基线）/ `npm run build` ✔ /
  **`npm run smoke` ALL SMOKE TESTS PASSED ✅（0 失败）**。
- 断言按**内联结构**重写：`adj638` 八条（字母 `dx` = 0.2px、♯/♭ 一致、随字号等比、**补偿后
  `dx` = 0.2 − 留白**、补偿后拍号跟着文字末端一起走、拒绝不合理实测）；`adj174/175/179/189/190/190b/191`
  与 `adj627c`（"两处笔法一致"）同步改成"验结构 + 验那 0.2px"。
- Chrome `measureText` 实测（13px 调号）：`♯` 占宽 9.75、墨迹 `[2.00, 8.00]`（右侧留白 1.75）、
  `♭` 墨迹 `[3.00, 8.00]`；4× 放大目视 `1 = ♯C` / `1 = ♯F` / `1 = ♭B` / `1 = ♭E` 与字母**紧贴成一体**
  （不压字、不留缝）。

### 升级

- **无需改任何谱面**：写法不变，只是 `D: C#` 这类调号的角标与字母贴得更紧（墨迹净距 0.2px）。
- 描述头字号变了也一致（净距随字号等比：16px 调号下 0.25px）。
- 插件侧同步后同样生效（`vendor/engine` 逐文件一致）。

## [0.41.0] — 2026-09-28（**演奏细节四连**：倚音上的波音、打音/叠音、滑音的线状滑行、段层补齐；MINOR 级）

> 主题：让谱面上"画了记号却不发声"的一批记号真的奏出来——**倚音也能挂上/下波音**（`2[3/&sby]`）、
> **打音/叠音**按竹笛、葫芦丝的传统技法演奏（辅助音极短）、**上/下滑音**奏成逐半音的连续滑行
> （`6&shy` = `5 → 5# → 6`），并把这套演奏细节**同步到临时段**（`{bz}`/`{dsb}`/`{tp}`，连段内倚音一起）；
> 滑音记号按"滑进本音"的语义**改画在音的左侧**（主音符与倚音同侧）。
> 另有一条编辑器体验：**点预览区音符，光标落在音符块末尾（空格之前）**，接着写修饰符更顺手。
> 本轮 7 项（`adj633`–`adj637`）、2 条排错（`E-2026-326`/`E-2026-327`），**涉及引擎**
> （同步 `obsidian-ijipu/vendor/engine`，插件按其自身更新量发 0.22.0）。

### 新增

- **倚音上的波音**（`adj633`，用户要求）——`2[3/&sby]`、`&xby`、`&sby+`、`&xby+` 画在该倚音**正上方**，
  墨迹宽按「波音 : 所属音符」**同一比率**（`mordentInkW`，与主音符同一把尺子）随倚音等比缩小
  ⇒ 正好是主音符上的一半大；倚音支持的 `&` 编码由 5 个扩到 **9 个**（`&sby`/`&xby`/`&sby+`/`&xby+`）。
- **打音 / 叠音的演奏**（`adj635`，用户说明）——`&da` = 主 → 下邻 → 主、`&die` = 上邻 → 主；
  辅助音 `clamp(P/16, 30, 70)ms`（约波音 `P/8`、45–110ms 的**一半量级**——用户口径"辅助音占的时值极小，
  否则会变成普通的倚音"），同样**总时值守恒、最多占 `P/2`**；带打音/叠音的音符**不再被同音连音合并**
  （打音的用途正是"把两个相同的音断开"，`(3 3&da)` 里两个 3 都奏出来）。
- **滑音的演奏**（`adj636`，用户说明）——上/下滑音奏成**逐半音的连续渐变**：`6&shy` = `G4 → G#4 → A4`、
  `5&xhy` = `A4 → G#4 → G4`（正是用户举的"5 → 5# → 6"）；每格 `clamp(P/8, 30, 60)ms`、整段滑行 ≤ `P/2`，
  **不改变任何音符的时值**（滑行只占本音符开头，之后按住本音到结束）。口径（用户确认）：两种记号都
  "**从上／下一个音滑进本音**"（`&shy` 从下方、`&xhy` 从上方，起点取本音的调内二度邻音），
  全谱第一个音也成立。导出 MIDI 即一条 glissando，与听到的一致。
- **段层（`{bz}`/`{dsb}`/`{tp}`）补齐演奏细节**（`adj637`，用户要求"一起补齐以保持一致"）——
  段内音符此前只发**一个整音事件**（倚音不奏、`&sby` 自 adj502 起也没覆盖段层），现在**倚音（前/后、长/短）、
  波音/打音/叠音、滑音**都按与曲行同一套口径奏出；时值仍只从本音符里匀（**不改段内总时长**），
  色块仍挂在本音符的首个非倚音事件上。

### 变更

- **滑音记号改画在音的左侧**（`adj636b`/`adj636c`，用户要求）——主音符与倚音**同侧**：墨迹**右缘**贴数字左缘
  （再让开变音角标 / 前倚音组，不压 `#` 与倚音），**高度与大小不变**；布局端把滑音占宽改记到
  「数字左缘偏移 + 本体宽」（与变音角标/前倚音同一套账），紧排谱面不再压到**前一个**音符。
- **点预览区音符 → 光标落在音符块末尾（空格之前）**（`adj634`，用户要求）——此前落在块首；
  反向定位新增 `anchor`（默认仍是 `'start'`，既有 round-trip 契约不变），落在块末可直接接着写 `&` 修饰符。

### 修复

- **"记号画了不奏"的老账**（`E-2026-327`）——`&da`/`&die` 自 adj334、滑音自 adj458 起就**只有画法没有奏法**；
  本轮连同"段层不展开演奏细节"一并补齐（段内倚音、装饰、滑音都发声）。
- **滑音记号画错了侧**（`E-2026-327`）——"滑进本音"的记号写在音的左边才读得通；改侧时**占宽口径同步换边**
  （本体宽 + 数字左缘偏移），否则紧排谱面必然压到另一侧的音符。
- **块末落点的兜底边界**（`E-2026-326`）——临时段 / 替谱段里的"块末"必须以 `}` / 段内容末尾为界，
  不能退到整行末尾（`adj634` 实现中修正）。

### 验证

- `tsc -b` 0 错 / `npm run lint` **0 error（28 warnings == 基线）** / `npm run build` ✔ /
  **`npm run smoke` ALL SMOKE TESTS PASSED ✅（0 失败）**。
- 新增断言：`[adj633]` 20 条、`[adj634]` 7 条、`[adj635]` 14 条、`[adj636]` 16 条、`[adj636b]` 6 条、
  `[adj636c]` 5 条、`[adj637]` 9 条；并把 `adj479`（"不压后一音符"→"不压**前一**音符"）与
  `adj632`/`adj632b` 的滑音几何断言改到左侧口径（多倚音：左伸量进 `leftExt0`、相邻倚音回到紧凑间距）。
- 真机 6× 放大目视逐例核对：左/右滑音、`#4&shy`、前倚音+滑音、倚音上的波音/打音/叠音/滑音、
  多倚音、主音符与倚音滑音混排。
- 引擎 8 文件改动（含新增 `playback/slides.ts`）→ 同步 `obsidian-ijipu/vendor/engine`（36/36、0 差异）；
  插件 tsc + smoke 全绿。

### 升级

- 在倚音上加波音：`2[3/&sby]`（单）、`2[3/&sby+]`（长）；括号内可用的 `&` 编码现在是 9 个。
- 想让打音 / 叠音真的发声：照旧写在音符后即可（`3&da`、`3&die`）——现在会奏出极短的辅助音。
- **滑音**：写法不变，但**记号位置（改到音的左侧）与奏法（逐半音滑行）都变了**——既有谱面无需改源码，
  外观与听感会随之变化。
- 临时段里的倚音 / 装饰 / 滑音**从此会发声**（此前静默不奏）；若某段原本靠"不发声"来对齐听感，
  请听一遍再决定是否保留记号。

## [0.40.0] — 2026-09-28（**倚音自身的修饰符 `&tu`/`&die`/`&da`/`&shy`/`&xhy`**；MINOR 级）

> 主题：倚音括号内、**某个倚音数字之后**可以再挂一个修饰符（`6/[5/&tu]`）——`&tu`/`&die`/`&da`
> 画在该倚音**正上方**、`&shy`/`&xhy` 画在该倚音**右侧**；字形/图形与主音符同名编码同款，
> 尺寸随倚音一起等比缩小。本轮 2 项（`adj632`/`adj632b`）、1 条排错 `E-2026-325`，**涉及引擎**
> （同步 `obsidian-ijipu/vendor/engine`，插件按其自身更新量发 0.21.0）。

### 新增

- **倚音上可挂 `&tu`/`&die`/`&da`/`&shy`/`&xhy`**（`adj632`，用户要求）——编码写在**倚音括号内、该倚音数字之后**：
  `6/[5/&tu]`、`3[2/&shy]`、`6/[5/&shy2/]`（多倚音时只挂在紧挨着它的那一个倚音上）。
  - **位置与尺寸**（`adj632b`，用户要求"记号要随倚音变小，别比倚音还大"）：
    **上方三个**字号 = `倚音字号 × 10/18`（与主音符的记号**同一把尺子**，随倚音等比缩小）；
    **右侧两个**墨迹**与倚音数字等高**、纵向与数字**齐平**（同顶同底）、左缘**紧贴**数字右侧。
  - **只认这 5 个**：力度 / 波音 / 颤音 / 独立标记 `&zkh`/`&ykh`/`&hx` 写在括号里会**告警**（不静默丢弃）；
    编码写在数字**之前**也告警。编辑器在倚音括号内输入 `&` 时**只提示这 5 个**。
  - 倚音修饰符**只影响谱面**，不改变演奏时值。
- **倚音槽位几何抽成单一来源**（`adj632`，引擎）——新增 `graceSlotLayout()` / `graceSlideInk()`
  （`layout/spaceLayout.ts`）：渲染（摆放）与布局（占宽）**共用同一份几何**，右侧记号会把**后一个倚音**
  与**本音符占位**一并推宽，不会压到相邻数字或主音符（同 `adj479` 的教训）。

### 修复

- **倚音记号的尺寸口径**（`E-2026-325`）——首版把"与倚音一样大"实现成**同字号**，实际渲染出来比倚音数字还大
  （CJK 字形「又 / 扌」墨迹高 0.91 / 0.97em，而数字只有 0.785em）；右侧滑音又直接沿用了**主音符**那套
  `slideGlyphInk`（从数字**槽**右缘起、墨迹高仅 0.507em、纵向偏数字上半截），三条都与用户对倚音的要求相反。
  改为按**数字墨迹**定尺（`SYM_FONT_RATIO` + `DIGIT_INK_ASC/DESC/W`，Chrome `measureText` 实测）后，
  T 墨迹高 ÷ 数字墨迹高 = **0.538**，与用户示例图实测的 **13 ÷ 24 = 0.542** 吻合。

### 验证

- `tsc -b` 0 错 / `npm run lint` **0 error（28 warnings == 基线）** / `npm run build` ✔ /
  **`npm run smoke` ALL SMOKE TESTS PASSED ✅（0 失败）**。
- 新增 `adj632`/`adj632b` 断言共 **22 条**（解析 4 + 槽位几何 2 + 渲染 12 + 补全池 4），
  其中一条把「倚音 T 墨迹高 ÷ 数字墨迹高」直接锁在用户示例图实测的 **13/24**（±0.02）上。
- 用户示例图用**连通域分割**实测当尺子（T 13×12、倚音 5 24×15、主音符 6 37×23）；
  改后 20 倍放大截图与示例图目视比对一致。
- 引擎 7 文件改动 → 已同步 `obsidian-ijipu/vendor/engine`（35/35、0 差异）；插件 tsc + smoke **205 passed, 0 failed**。

### 升级

- 想在倚音上加吐音 / 叠音 / 打音 / 滑音：把 `&编码` 写在括号里那个**倚音数字之后**，如 `6/[5/&tu]`；
  多倚音时写在要挂的那个倚音后面（`6/[5/&shy2/]` ⇒ 只有 5 带滑音）。
- 括号内写别的 `&` 编码会提示「倚音不支持修饰符」——这是有意的：倚音只有主音符一半大小、又成组紧排，
  再堆力度/波音这些记号必然与主音符自己的记号挤在一起。

## [0.39.2] — 2026-09-26（GM 音色分类表收敛到引擎；Obsidian 插件设置面板改版；PATCH 级）

> 主题：把 **GM 音色分类表**从应用的对话框里搬到**引擎**（`GM_GROUPS`，与应用 `GM_VOICES` 同一文件），
> 应用与 Obsidian 插件**共用一份**；应用侧行为不变，插件侧据此把「收藏音色」做成
> **同款流式分类列表**，并把设置面板改成**多页签**、修掉「保存为插件默认」把本谱设置写成全库默认的错。
> 本轮 1 项（`adj631`）、1 条排错 `E-2026-324`，**涉及引擎**（插件按其自身更新量发 0.20.0）。

### 变更

- **`GM_GROUPS` 收敛到引擎**（`adj631`）——GM 128 音色的 14 类分类（钢琴家族 / 色彩打击乐 / … / 声音效果）
  原先只写在应用 `src/dialogs/VoicePickerDialog.tsx` 里，插件够不着 ⇒ 移到
  `engine/playback/gmVoices.ts`（与 `GM_VOICES` 同处）并从引擎入口导出；
  应用的「指定音色」对话框改为引用它（**行为与外观不变**，只是分类表不再有两份）。
  插件侧的「收藏音色」因此能与应用长成同一套（分类折叠、整组选/消、搜索、已选计数）。

### 验证

- `tsc -b` 0 错 / `npm run lint` 0 error（28 warnings == 基线）/ `npm run build` ✔ / **`npm run smoke` ALL SMOKE TESTS PASSED**（0 失败）。
- 引擎 3 文件改动 → 已同步 `obsidian-ijipu/vendor/engine`（35/35、0 差异）；插件 tsc + build + smoke **205 passed, 0 failed**。

### 升级

- 应用侧无需做任何事（音色分类表换了存放位置，界面与行为一致）。
- Obsidian 插件 0.20.0 起：设置面板分页签（页面/字体/行距/渲染/音色库/说明），
  「收藏音色」是分类流式列表；「保存为插件默认」只记录那次真正改动过的项。

## [0.39.1] — 2026-09-26（**`S:` 谱尾说明靠右下边距线** + **「显示小节计数」默认勾选**；PATCH 级）

> 主题：两处**默认值/默认位置**按用户口径收口——`S:` 谱尾说明从"左边距、离下边距线 24px 往下排"
> 改为**紧靠边距内的右下角**（右缘贴右边距线、末行贴下边距线，两条边距线一改整块跟着走），
> 「显示小节计数」默认由关改为**勾选**。本轮 3 项（`adj630`/`adj630b`/`adj630c`）、1 条排错
> `E-2026-323`，**涉及引擎**（同步 `obsidian-ijipu/vendor/engine`，插件按其自身更新量发 0.19.1）。

### 变更

- **`S:` 谱尾说明默认放在"边距内的右下角"**（`adj630`，用户要求）——整块**右对齐到右边距**
  （`text-anchor=end`）：多段 `S:`、以及一段里因超宽自动换行的**每个子行**，右缘都贴同一条线。
- **紧靠下边距线 + 随两条边距线调整**（`adj630b`，用户要求）——纵向改为**自下而上**：
  **末行紧靠下边距线**（字底距线 2px，`NOTES_BOTTOM_GAP`）、往上逐行（行距 = 说明字号 × 1.4）；
  改 `margin_right` / `margin_bottom`，整块跟着两条线走（不再有"离线下 24px"的固定偏移）。
  行基线抽成引擎纯函数 **`notesRowBaseline()`**（`layout/spacing.ts`），**渲染端与预览端拖拽基准共用同一个函数**
  （渲染时把 `data-notes-row` / `data-notes-total` 写在 `<text>` 上）——否则拖拽零点与新默认位置不一致，一拖就跳。
- **「显示小节计数」默认 = 勾选**（`adj630c`，用户要求）——`defaultPageConfig.showBarCount: false → true`；
  没写过该项的谱面（含新建模板）都显示方框小节序号（第 4、8、12… 小节，间隔仍默认 4）。
  显式写过 `true` 的谱面保存时会顺手去掉这一项（等于默认，文件更干净）；写过 `false` 的照旧不显示并亮红 `*`。

### 修复

- **多行/多段/超宽换行的 `S:` 会越过下边距线跑出页面**（`E-2026-323`）——旧实现是"首行 = 下边距线上方 24px、
  然后**往下**逐行排"，3 行以上必然压过下边距线（页脚/页码区域）。改为"整块自下而上、末行贴线"后，
  行数再多也只往上长。顺带把"预览拖拽说明时的基准 y"从页面内联算式改为调用引擎同一函数
  （原来写死 `height − margin_bottom − 24 + (line+sub)×1.4×字号`，多段时行号也不对）。
- 拖过位置的谱面（`metaPos["notes_i"]` / 旧 `metaPos["notes"]`）仍按原口径加偏移渲染，
  「恢复默认」后回到右下角。

### 验证

- `tsc -b` 0 错 / `npm run lint` 0 error（28 warnings == 基线）/ `npm run build` ✔ / **`npm run smoke` ALL SMOKE TESTS PASSED**（0 失败）。
- 新增断言：`adj630` 6 条 + `adj630b` 7 条 + `adj630c` 3 条；改写 adj151/153/154/625 共 11 条旧断言
  （`OFF` 对照态改为显式 `showBarCount: false`、写回用例改用 `false`、正则容纳新增的 `data-notes-*` 属性）。
- 真机 4 倍图（无头 Edge + 边距参考线）三种情形目视：默认边距两段（末行贴线）、下边距 90/右边距 120（整块随两条线）、
  多段 + 段内换行共 3 行（自下而上、末行贴线）。
- 引擎 4 文件改动 → 已同步 `obsidian-ijipu/vendor/engine`（35/35、0 差异）；插件 tsc + smoke **189 passed, 0 failed**。

### 升级

- 谱尾说明现在自动靠右下角，不用再手动拖；想微调就在预览区拖它（写进 `metaPos`），「恢复默认」回到右下角。
- 不想要方框小节序号？「谱面设置 → 音符布局」取消「显示小节计数」并保存（会写进 `# jps-config`）。

## [0.39.0] — 2026-09-26（**替谱段 `{tp … }`** + 临时段/描述头/设置口径一轮打磨；MINOR 级）

> 主题：**替谱段**——在歌词行里写 `{tp … }`，第 2 遍（反复）由它替换主曲部那一小段；配套把
> 临时叠加段（`{bz}`/`{dsb}`/`{tp}`）的占宽、播放、虚线、格式化、光标联动全部收口，并按用户口径
> 把**描述头的默认排布改成"贴角"**、**两个行距默认值**改掉、把**「恢复默认」真正清空 `# jps-config`**。
> 本轮 `adj629a`–`adj629z` 共 26 项、12 条排错（`E-2026-311`~`322`），**涉及引擎**
> （同步 `obsidian-ijipu/vendor/engine`，并按插件自身更新量发插件版本）。

### 新增

- **替谱段 `{tp … }`**（`adj629`/`629a`–`629h`）——写在**歌词行**里（`C…:` 行内，紧跟"被替换区间第一个字"之前）：
  - **语义**：段内音符**不占主曲部拍位**，只在该结构**第 2 遍（反复）**演奏时**替换**主曲部对应区间的音；
    其余各遍照原样。段内以 `( … )` 连音、`[h…]` 倚音、`|` 小节线等**曲部全部写法**通用。
  - **排版**：替谱层单独成层，画在**所属歌词行的上方**，与主旋律**逐拍同位**（层首音 x 与该拍主旋律音对齐，
    右端不越出该小节的小节线）；为该行**预留高度**、把下方歌词行整体下推，曲行本身不动；
    自动画一对圆括号（段内自己写了 `&zkh/&ykh` 则用写的）。
  - **虚线**：替谱层虚线是紫色的**段层线**，拖动改 `segmentRowGap.tp`（**只动替谱层**，下方歌词行纹丝不动）；
    拖歌词行虚线仍只改歌词间距（`adj629e`–`629g`：歌词行序号取自 `PlacedLyric.line`，替谱层不会让序号重置）。
  - **编辑器**：`{tp … }` 段内按**曲行规则**格式化与着色（段头/段尾用行头色、段内数字用曲部色），
    没有替谱段的歌词行原样不动（`adj629h`，含按视觉行折行的变体）。
  - **光标联动 + 试听起点**（`adj629d`）：点替谱层任一音 → 跳到脚本里该音的位置（反向也闭合）；点替谱音试听 →
    **从该音开始**。段内音有专属 id 命名空间（组号 + 歌词行号 + 行内序号，可反解）。
- **段层的"多声部占宽规则"真正生效**（`adj629m`）——`{bz}`/`{dsb}`/`{tp}` 三种临时段里**更密的拍**
  会按多声部规则**撑宽主旋律那一拍**（行总宽不变），此前只在时值优先路径算过、空间优先路径空转。
- **描述头默认排布 = 贴角**（`adj629u`，用户要求）——空设置（`# jps-config:{}`）下：左侧（`D:`+`P:` 调式拍号、
  `J:` 节拍）**贴描述头区域左下角**（末行在下、上行往上排；只有一行时它自己贴下沿）、右侧（`Z:` 作者）**贴右下角**、
  居中（`B:` 标题/副标题、`Y:` 乐器）**贴区域上沿**；行距随字号缩放。公式集中在
  `engine/layout/metaAnchors.ts` 的 `metaCornerOffsets()`/`metaAuthorRowY()`（渲染与 smoke 共用一份）。

### 变更

- **描述头两行的 `=` 号严格对齐**（`adj629v`，用户要求）——`D: Bb` 预览成 `1 = ♭B`、`J: 62` 预览成 `♩= 62` 时两个 `=` 同列。
  两处真因：① `adj190` 把"给升降号角标让位"改成**字符串内部** `<tspan dx>` 后，节拍行还留着 `adj181` 时代的 `+ accShift`
  （带升降号时右偏一个角标宽，`Bb` 实测 8.8px）；② 字形宽表里 `♩` 的估算宽 7.0 是 GDI 实测值，浏览器里 YaHei 没有
  U+2669、回退 CJK 字体占**全角 13px**（不改它应用里仍偏 6px）。现在节拍行 x 不再叠加 `accShift`、`♩` 改 13.0，
  且 `PreviewPane` 用 `canvas.measureText` **实测**「1 」「♩」「1 = 」宽传入渲染（导出/插件无实测时回退估算）。
- **两个行距默认值按用户要求调整**（`adj629w`/`629y`）：`height_ciqu_lyric`（曲部与上词部间距）10 → **−5**、
  `height_quci`（曲部与词部间距）15 → **20**。没写过这两项的谱面会跟着变；显式写过的谱面保持原样（设置里显示非默认 `*`）。
- **「恢复默认」= 整份替换草稿**（`adj629x`，用户复报）+ 保存时**清空为 `# jps-config:{}`**（`adj629s`/`629t`）——
  引擎新增 `defaultConfigForReset()`（默认值 + 移除 `metaPos`/`heights`/`segmentRowGap`/`lyricShrink`/`showInstrument`
  这些**可选字段**），差量写入遇到"无内容"时**保留该行并写成 `{}`**（不再整行删除）；
  面板侧必须**整份替换**而不是复用字段编辑的浅合并（`{...draft, ...reset}` 删不掉键 ⇒ 可选字段会留在草稿里被写回谱面）。
- **`{bz}` 伴奏层不再强加两侧圆括号**（`adj629l`，用户要求）——只有自己写了 `&zkh/&ykh` 才画（主曲部上的伴奏部分不再多一对括号）。
- **段层整体高度压到 2/3、字号不变**（`adj629b`）——整层一个 `<g>` 纵向非等比压扁（以层基线为不动点），
  减时线线高预先补偿；段内连音线两端落在段内首末音上；括号贴内容、右括号贴末音墨迹。
- `layout/spacing.ts` 新增 `SEGMENT_ROW_GAP_DEFAULT`（bz 22 / dsb 22 / tp 14）与段层字号压缩常量；
  `layout/guides.ts` 的 `RowGuide` 增加 `segType`/`segLayer`（段层虚线拖 `segmentRowGap.*`，不再当行距拖）。
- 页面白底 `<rect>` 加 `data-page-bg="1"` 标记 —— 预览 CSS 按它透明白底，不再用裸 `rect:first-child`
  （那段 CSS 会误伤**段层 `<g>` 里的第一条减时线**，`adj629n`）。
- 插件侧（`obsidian-ijipu`）：设置项/范围/默认值/文案与应用**逐项对齐**（`adj629q`），新增 `numRanges.ts`
  （范围取自引擎 `GUIDE_LIMITS(_EX)`）、设置项补 `segmentRowGap.{bz,dsb,tp}` 三行、frontmatter 模板嵌套字段写成
  一行流式映射（`adj629z` 再补：README 对照表默认值跟着引擎走、面板登记表反向核对）。

### 修复

- **播放**：① 替谱音拍位**保留精度**（0.75/1.25 不再被"圆到 0.1"成 0.8/1.3 ⇒ 被盖住的主旋律音不再漏奏/重奏，
  `adj629i`）；② 替谱静音判据改为**按重叠**且**带组号**（多行谱里"某几拍没演奏出来"是它跨行误伤，`adj629k`/`629o`）；
  ③ 段层内的**同音连音合并**成一个长音（`(6// 6/)` 此前奏成两次起奏，`adj629p`）；
  ④ **跨小节同音连线 + 末尾后倚音**合成"一个音奏满 + 末尾一个倚音"（`(6- | 6[h1'/])` 此前 `6` 奏两次，`adj629r`）。
- **预览**：① 段层（`{bz}`/`{tp}`）**第一条减时线不见了**（CSS `rect:first-child` 误伤 `<g>` 内元素，`adj629n`）；
  ② `{bz … }` 段内**末音静默丢失**（段层音符不再因挤不下被丢弃，`adj629l`）；③ 替谱两端括号与音符**留出间距**
  （此前左括号压住首音，`adj629k`）；④ 覆盖区里的**歌词对齐替谱层的音**（不再停在主旋律音上，`adj629k`）。
- **设置**：「恢复默认 + 保存设置」后 `# jps-config` 仍有残留（`metaPos`）——见上「变更」两条（`adj629s`/`629x`）。
- **插件**：`README.md` 的 frontmatter 对照表仍写 `margin_left/right = 40`（引擎早已是 50）、缺 `showBarCount`/
  `barCountInterval`/`segmentRowGap` 三行；应用侧 `TAB_CONFIG_KEYS` 漏登记方框小节两项（`adj629z`）。

### 验证

- `tsc -b` 0 错 / `npm run lint` 0 error（28 warnings == 基线）/ `npm run build` ✔ / **`npm run smoke` ALL SMOKE TESTS PASSED**（0 失败）。
- 新增断言：替谱段 60+ 条（解析锚点/层几何/逐拍同位/括号间距/歌词跟奏/光标往返/试听起点/格式化着色）、
  `adj629l`–`629z` 各段共 100+ 条（多声部占宽、减时线、播放合并与静音范围、描述头贴角 15 条、`=` 对齐 6 条、
  默认值 6 条、恢复默认 5 条 + 真实路径 2 条、登记表/文档守卫 3 条）。
- **真机验证**：无头 Edge 4 倍图核对描述头贴角与 `=` 同列（并用 `getStartPositionOfChar('=')` 读实际渲染色标，
  估算/实测两条路径均差 0.00px）；**CDP 驱动真实 UI** 走「顶栏谱面 → 恢复默认 → 保存设置」，
  修复前设置行 = `# jps-config:{"metaPos":{…}}`、修复后 = `# jps-config:{}`（同一脚本在旧写法上 FAIL，证明断言可区分新旧）。
- 引擎 12 文件改动 → 已同步 `obsidian-ijipu/vendor/engine`（35/35、0 差异）；插件 tsc + smoke **189 passed, 0 failed**。

### 升级

- 想让某段"第 2 遍换个奏法"？在对应**歌词行**里、被替换区间的第一个字之前写 `{tp … }`（段内用曲部写法）。
- 空设置下的描述头现在是**贴角排布**（左栏贴左下、右栏贴右下、居中贴上沿）；想微调就在预览区拖那些文字（写进 `metaPos`）。
- 「恢复默认」现在会**真的清空**谱面设置行（保存后为 `# jps-config:{}`）；注意 `曲部与上词部间距`（−5）与
  `曲部与词部间距`（20）两个默认值也一起变了——想保留旧观感就在设置里显式填回。

## [0.38.0] — 2026-09-24（**方框小节计数** + **PDF 走系统打印为矢量**；MINOR 级）

> 主题：**谱面设置里加两个新项**（方框小节序号的开关/间隔），**PDF 导出改走系统打印 → 另存为 PDF**——拿到矢量、避开弹窗拦截、默认文件名取谱面第一个 `B:`。本轮 2 项（`adj625`/`adj626`）、
> `E-2026-307`/`308`/`309` 排错，**涉及引擎**（同步 `obsidian-ijipu/vendor/engine` 并升插件 0.16.0 → 0.17.0）。

### 新增

- **方框小节序号：「显示小节计数」+「序号间隔」**（`adj625`，用户要求）—— 在「谱面设置 → 音符布局」底部两个 L2 谱面级项
  （`showBarCount` 复选框默认关、`barCountInterval` 整数 1–99 默认 4 ⇒ 第 4、8、12、16 小节）。
  - **位置**（用户四条口径）：① 画在该小节**左侧**那根小节线**正下方**，高度 = 那根线底缘；
    ② **行首第一个小节**通常不画小节线（隐藏小节线） ⇒ 序号落在**边距线**位置（x = `margin_left`）；
    ③ **多声部**块首的序号落在**大括号与音符之间那条空隙里**（`braceX` 与 `blockStartX` 中点），高度按**最上面声部**的小节线底缘算；行中间仍画在该线正下方；
    ④ **字号 = 倚音音符字号 × 3/4**（`max(6×s, note_size × 0.5) × 0.75`，与渲染倚音同一算式），框内空隙与线宽同步 ×0.75。
  - **不影响排版**（用户原话："显隐不应影响排版"）—— 序号**算在曲部行自己的空间里**：画在小节线底下、落在「曲下间距 `height_quci`（默认 15px）」/
    「行尾间距 `height_ciqu`（默认 20px）」这段本来就空着的区域内，**不参与行高计算**（行高公式不再加 `barNumberExtraH`；开/关两态音符/词部/小节线/分页**逐项完全一致**，smoke `[148]` 用 `JSON.stringify` 全量对比已钉死）。
  - **多声部**块的"大括号与音符之间"原本只有 12px（括号占 3px + 框 ≈10px 放不下）—— 开着该选项且块首带序号时自动把留白撑到
    `barNumberGapNeed`（`boxW + 5`），方框不压括号。
- **PDF 改走「系统打印 → 另存为 PDF」**（`adj626`，用户要求"使用之前打印 PDF 的方式、但不要弹窗拦截"）——
  - **导出面板的「PDF 文档（打印·矢量）」**与 `Ctrl+P` / 菜单「打印」同一条路（`printScore()`，调 `window.print()` 在**当前窗口**）。
    浏览器/桌面壳都把**文档标题**当"另存为 PDF"的默认文件名 ⇒ 打印期把 `document.title` 临时换成 `printNameOf(...)`，`afterprint` / `clearPrintRoot` 还原。
  - **矢量输出、放大不糊**；且**不开新窗口**（`window.open` 0 次、CDP page 目标 1→1），不存在"弹窗拦截"问题（E-2026-145 / E-2026-301 已证伪该顾虑）。
  - **默认文件名 = 谱面第一个描述头 `B:`（标题）的值**（用户原话）：纯函数 `printFileNameOf(titles, fileName)` ⇒ 没有 B: 退文件名（剥 `.jps/.md/.txt`）⇒ 还退「未命名」；
    非法字符（`\ / : * ? " < > |` 与控制字符）替换空格、收敛空白、超长截 80 字。
  - **位图 PDF 保留为二级入口**「PDF 图片（位图）」：一键出文件，清晰度跟随 2x/4x/6x（不需要过对话框就要文件时用这个）。
  - 面板底部加了一行说明（点 PDF 文档 → 在打印对话框里目标选「另存为 PDF」），否则用户不知道要点哪里。

### 变更

- `src/export/print.ts` — `printPages(pages, fileName?)` / `installPrintHooks(getPages, getFileName?)`：打印期 `usePrintTitle` 临时改 `document.title`、`restoreTitle` 收尾。
  名字别用 `use*` 前缀（会被 React Hook 规则误判）。
- `src/store/docStore.ts` — `currentPrintTitle(s)` = `printFileNameOfResult(s.parseResult, s.fileName)`；
  `printScore` 与 `installPrintSupport` 都把"取名字"这一项接上去。
- `docs/USER-GUIDE.md` §七 导出 + §十 疑难：PDF 两条路径说清、FAQ 把"被弹窗拦截"+"文件名不对"两行更新到新口径。

### 验证

- `tsc -b` 0 错 / `npm run lint` 0 error（28 warnings == 基线）/ `npm run build` ✔ / **`npm run smoke` ALL SMOKE TESTS PASSED**。
- 新增断言（`[148]` 16 条 + `[149]` 12 条）：
  - adj625：编号/位置/多声部/歌词让位/钳制/`# jps-config` 往返/渲染字号与居中；**开/关两态几何全量逐项一致**（`JSON.stringify`）防排版漂移。
  - adj626：命名规则 6 条 + **DOM 桩**下真实调 `printPages` 验证标题临时替换与 `afterprint` 还原；docStore/ExportPanel/copy 接线。
- 引擎 `packages/ijipu-engine/` 5 文件改动 → 已同步 `obsidian-ijipu/vendor/engine`（35/35、0 差异）。
- 插件 tsc / smoke：**166 passed, 0 failed**（新增 `[3b]` 6 条：frontmatter `ijipu_showBarCount` / `ijipu_barCountInterval` 双向识别，`DEFS` 同步两项）。
- 应用 `preview:render` 与改动前基线完全一致（`samples/` 的 4 条错是历史样例自带的，stash 对照确认过）。

### 升级

- 想给谱子编号？**「谱面设置 → 音符布局」**勾选「显示小节计数」、按需调「序号间隔」→ 保存设置即可写进 `# jps-config`（谱面自包含、复制给他人显示一致）。
- 想导出**矢量** PDF？点导出面板的「**PDF 文档（打印·矢量）**」→ 在系统打印对话框里目标选「另存为 PDF」；默认文件名 = 谱面第一个 `B:`。
- 想要一键出 PDF 文件、不过对话框？用「**PDF 图片（位图）**」（清晰度跟随上方档位）。

## [0.37.0] — 2026-09-24（倚音时值口径重写：占用本音符时值 + 短倚音"本体 < 1/2 拍取一半"上限；MINOR 级）

> 主题：**"前倚音占用本音符的时值，不向相邻音符借；本体不足半拍时只取本体的一半"**——把
> adj507/508 的"借上一个音符、抢在拍点之前"那一支完全砍掉，让所有短倚音（不论前/后、不论
> 几个减时线）在物理上**永远装得进本音符**。本轮 2 项（`adj623`/`adj624`）、2 条排错
>（`E-2026-307`/`E-2026-308`），**涉及引擎**（同步 `obsidian-ijipu/vendor/engine` 并按其
> 自身更新量升插件版本）。
>
> 两块判定都靠一组对照表钉死：短倚音的本因子法 `主音符因子 × 倚音因子` 不变，再加一条
> 上限 `min(值, 本体 ÷ 2)`；长倚音口径不变（adj505）；前后倚音同一把尺子。详见
> `docs/SYNTAX.md` §2.5。

### 新增

- **前倚音改为"占用本音符的时值"（`adj623`，用户口径）**——`1 3[2/] 1` 由「前音 750、倚音
  750–1000、主音 1000–2000」变为「前音奏满 1000、倚音 1000–1250、主音 1250–2000」；**长前倚音
  与后倚音行为不变**，仅与短前倚音归于同一口径。`sequence.ts` 里"借上一个音符 / 抢拍前"的
  旧分支整段砍掉，配套 `prevConsumeMs` 与"回改上一个主音符事件"的 patch 一并清掉。
- **短倚音时值补一条 `本体 < 1/2 拍取本体一半` 的上限（`adj624`，用户口径）**——`graceGroupBeats`
  短倚音分支多了一道 `min(主音符因子 × 倚音因子, 本体 ÷ 2)`，"本体"= `tokenDuration({augmentCount:0,
  dots:0})`（增时线与附点都抹零）；**前后倚音同一把尺子**。结果：短倚音**永远装得进本音符**，
  不再出现 `3///[2/]` = "把整个 1/8 拍音符吃光、主音符 0 拍"的情况；`3///[2/]` = 1/16 拍、
  `3////[2/]` = 1/32 拍。`3 -[h2/]` 时值仍按本体 1 拍算 = 1/4 拍（位置在增时线之后）。

### 变更

- 引擎播放侧两条 `graceGroup > principalBeats` 借时值分支按新规则**已不可达**——保留作兜底，
  注释改为"按现行时值规则不再触发，仅留防御"。
- `docs/SYNTAX.md` §2.5 第 1/3 条重写（短倚音上限 + 时值来源 + "永远装得下"），4/5 条文字微调
  （保持力度不变、明确"前后同尺子"）。
- 输入条 `[h]`/`[]` 键 `hint` 文本与"前后同尺子"补一致。

### 修复

- `E-2026-307` adj623 前倚音改为占用本音符时值（替代 adj508 的"抢拍前"）。
- `E-2026-308` adj624 短倚音加"本体不足半拍取一半"上限，防止把整个音符吃光。

### 验证

- `tsc -b` 0 错 / `npm run lint` 0 error（28 warnings == 基线）/ `npm run build` ✔ /
  **`npm run smoke` ALL SMOKE TESTS PASSED**（`[92]` 改写 1 条 adj623 借用边界、`[119]` 新增
  5 条 adj624：本体 < 1/2 拍 ⇒ 半、增时线·附点不计入本体、上限与倚音因子并存、后倚音同尺子、
  `3 -[h2/]` 时值按本体）。
- 引擎 `packages/ijipu-engine/` 0.17.0 → 0.18.0；插件 `obsidian-ijipu/` 0.15.0 → 0.16.0（同步引擎）。
# iJipu 更新日志（Changelog）

## [0.36.0] — 2026-09-23（底栏 dock 的整轮键盘与最小化行为收口 + 应用标题/状态栏/试听/工作区右栏四处 UI 收口；MINOR 级）

> 主题：**"底栏按钮响应快捷键时，如果此时底栏 dock 为最小化，则应是展开到建议高度"**——加上
> 用户当天反复微调的键位（最终口径：`Ctrl+O` = 打开文件 / `Ctrl+Y` = 导出 / `Ctrl+Shift+Z` = 重做 /
> `Alt+F1` = 快捷键速查）和"菜单瘦身"，再加六项 UI 收口：应用标题统一来源（页签 + 桌面窗口）、
> 状态栏文件名格式「工作区/路径/文件名」、试听热键 `Alt+A`/`Alt+S`、工作区右栏顺序调整、
> 状态栏行/列紧凑格式 `[i,j/k]`、状态栏告警文本去「个」。本轮
> 11 项（`adj614`/`adj616`/`adj618`/`adj619`/`adj620`/`adj621`/`adj621b`/`adj622`/`adj622b`/`adj622c`/`adj622d`）、
> 7 条排错（`E-2026-300`–`306`），
> **不涉及引擎**（无 CHAIN-B）。
>
> 沿用一个口径——**键名只在 `src/brand/shortcuts.ts` 的 `KBD` 表里定义一次**，菜单项 `kbd` 角标、
> 顶栏/底栏/浮动栏按钮的 `title`、快捷键速查表 五处都引用它 + 用 `withKbd(text, kbd)` 拼成
> `说明（Ctrl+X）` 的统一格式，避免"菜单写 Ctrl+B、速查表写 Ctrl+I"这类漂移。

### 新增

- **底栏入口快捷键在"最小化"时先展开到建议高度（`adj619`，用户口径）**——`Ctrl+Q/Y/B/I/\`` 五条
  不再直接 `toggleDock`，改为发**一次性请求**（`uiStore.requestDockPanel(panel)`），
  `ToolDock` 在最小化时**退出最小化 + 切页签**（与"最小化下点页签"同一条规则），没最小化时维持开关语义。
  App 那一层不再判"是否最小化"（那是 `ToolDock` 的内部状态）——与 `requestDockSizeStep` 同一套路。
- **`Alt+F1` 打开快捷键速查（`adj619c`）**——原方案是把 `Ctrl+~` 也赋给"速查"，但用户让给了 `Alt+F1`（避开 `Ctrl+O`
  这类浏览器加速键，且 F1 在多数应用里也用作"帮助"），并顺手把反引号 Shift 档还给告警（不留死键）。
- **`Ctrl+O` = 打开文件 / `Ctrl+Y` = 导出开关 / `Ctrl+Shift+Z` = 重做（`adj619b`）**——三键位来回了两次：
  用户先要求 "`Ctrl+O` 响应导出"，后又要求 "`Ctrl+O` 还是保持打开对话框、导出改 `Ctrl+Y`"。
  ⇒ 最终 `Ctrl+O` 回打开文件、导出改 `Ctrl+Y`；`Ctrl+Y` 原是**重做** ⇒ **冲突显式处理**：重做挪到
  跨平台惯例 `Ctrl+Shift+Z`（`Ctrl+Z` 那条本来就带 `!e.shiftKey`，两条天然不抢键），菜单/速查表/`KBD` 三处同步。
- **应用标题统一来源：`爱记谱 iJipu - v0.36.0 (2026-09-23 @4ed877a3)`（`adj621`，用户要求"方便查看应用版本"）**——
  浏览器页签、PWA 页签、Tauri 桌面窗口标题都从这里出：`brand/version.ts` 新增 `APP_TITLE_PREFIX` +
  `APP_TITLE_FULL`，`App.tsx` mount 后 `document.title = APP_TITLE_FULL`（覆盖浏览器 + PWA），并在
  桌面壳里 `__TAURI__.window.getCurrentWindow().setTitle(APP_TITLE_FULL)`（覆盖 OS 任务栏 / Alt+Tab）。
  capability 声明 `core:window:allow-set-title`。`index.html` 静态 `<title>` 故意不带版本号——
  避免每次 commit 让源文件出无意义 diff（运行时覆盖完整形式）。
- **状态栏文件名按用户口径改成「工作区/路径/文件名」（`adj622`）**——`src/ui/docLocation.ts` 单一来源
  `formatDocLocation({ binding, nativePath, fileHandle, fileName })`：工作区绑定 ⇒
  `wsName/路径/文件名`；桌面 `nativePath` ⇒ `dir/filename`（`\` 标准化为 `/`）；浏览器 `fileHandle` ⇒ 仅文件名；
  无任何来源 ⇒ `未命名`。`.footer-file` 加 `text-overflow:ellipsis` + `max-width:50%` 防止长路径撑爆。
- **试听播放/停止按钮加 mnemonics + `accessKey="a"`/`accessKey="s"` 让 Chromium 原生响应 `Alt+A`/`Alt+S`
  触发（`adj622`，用户要求"响应 Alt+字母 的热键"）**——播放按钮在「播放/暂停/继续」三态共用字母 A
  （`accessKey` 是按钮的属性、不随状态切换），停止按钮用字母 S。
  Firefox 走 `Alt+Shift+accessKey`，跨浏览器口径不变。按钮 title 提示里同步加上 Alt+A 热键说明。
- **试听按钮文本去 `&` 改成 `(A)`/`(S)`（`adj622b`，用户口径"让用户清楚按相应热键可操作按钮即可"）**——
  `&` 是 Win32 菜单"先按 Alt 看下划线再按字母"两步引导的语法残留，但 HTML `accessKey` 实际是
  `Alt+字母` **直接激活**按钮（Chromium），`&` 是误导信息。改后：播放按钮三态 `播放(A)` / `暂停(A)` /
  `继续(A)`，停止按钮 `停止(S)`；title 提示里的"Alt+A"字面量保留（那是描述触发方式本身）。
- **工作区右栏顺序调整为「操作按钮 → 过滤框 → `*` 按钮 → x 按钮 → "匹配 n 个" 提示」（`adj622`，用户要求）**——
  `.ws-side` 是 `flex-direction:column`，DOM 顺序即视觉顺序。操作▾ 下拉挪到顶部（视觉落点优先），
  状态信息（命中数 / 选中项）挪到底部（背景信息）。`.moving` 分支（移到这里 / 取消按钮）保持原顺序不动。
- **应用标题在桌面端真正生效（`adj621b`，用户报"桌面版窗口标题没按显示版本的要求实现"）**——
  之前 `App.tsx` 调 `__TAURI__.window.getCurrentWindow().setTitle(...)`，实测在 mount 那一刻
  `__TAURI__.window` 子树尚未就绪、调用被 `.catch(()=>{})` 静默吞掉 ⇒ `document.title` 改对了、
  **OS 任务栏 / 窗口标题栏却仍是 `tauri.conf.json` 的静态「爱记谱 iJipu」**（WebView2 下两者是独立状态）。
  改为裸 IPC `core.invoke('plugin:window|set_title', { label: 'main', value: APP_TITLE_FULL })`
  并包进 `requestAnimationFrame` 等 IPC 通道就绪；Tauri v2 该命令参数名是 `value`（不是 `title`）。
- **状态栏行/列/总行数改为 `[i,j/k]` 紧凑格式（`adj622c`，用户要求）**——原 `行5,列10/共123行`
  改 `[5,10/123]`；`title` 保留中文「行 X / 列 Y / 共 Z 行」可读形式。注意 JSX 文本节点用裸 `{...}`
  （不是 template literal，写 `$` 会渲染出字面 `$`）。
- **状态栏告警文本去「个」（`adj622d`，用户口径"直接输出 n告警..."）**——单等级 `5告警` / `3错误`，
  两等级 `5问题 (3错误/2告警)`；ProblemPanel 头部不受影响（仍走 `problemCopy.title()` 完整形式）。

### 变更

- **菜单去掉「视图」分组（`adj620`，用户口径"以节省不必要的菜单项"）**——只删**汉堡菜单**里那一组
  （"文件 / 设置 / 帮助"三组保留），视图切换的另外三个入口都不动：
  顶栏「视图」下拉、「`Ctrl+M` 循环」（`ui/viewCycle.ts` 单一定义）、「`Tab`」（编码 ↔ 预览）。
  `VIEWS`（下拉用）仍在，`renderViewEntries` 也在——它们只服务于**下拉**那一处。
- **`Ctrl+T` 在浏览器里被内核占用（新标签页）、`Ctrl+P` 被占（打印对话框），均拦不住**——
  网页版这两条按不动；桌面壳（WebView2 没有标签页/打印 UI）正常可用，已用真机 CDP 验过
  （详见 `E-2026-300` 的对照表）。

### 修复

- **`E-2026-300` 浏览器占用 `Ctrl+T`（新标签页）**——`preventDefault` 拦不住，桌面壳无此问题。
  桌面壳实测四条都到页面。
- **`E-2026-301` 打印会不会被"禁止弹窗"限制拦掉**——**不会**：打印走的是**当前窗口**的 `window.print()`
  （不开新窗口，弹窗限制只针对"新开浏览上下文"，实测 `window.open` 调用 0 次、CDP 目标数 1→1）。
  `Ctrl+P` 在浏览器里被收走弹自己的打印对话框 → `beforeprint` 兜底（与 "插件自己弹打印" 兼容），
  桌面壳实测 `Ctrl+P` 到页面、走应用自己的路径。
- **`E-2026-302` 同一批快捷键连加六个的工程教训**——加一条键前查三件事（现状归属 / 内核是否收走 / 是否与 UI 共用状态）、
  键名只一处定义、提示要落到五处。
- **`E-2026-303` "底栏按钮响应快捷键时如果最小化要展开到建议高度"**——最小化时按 `Ctrl+Q/Y/B/I/\``
  现在会**展开到建议高度 + 切页签**（之前会收底栏 / 静默切页签但内容区仍是 0 高，像"按了没反应"）。
  以及键位改主意时的**冲突链**（`Ctrl+O` ↔ 导出 ↔ `Ctrl+Y` 重做）和**多入口回收**（视图在顶栏下拉 /
  快捷键 / 菜单各有一份 → 删菜单里的）。

### 验证

- `tsc -b` 0 错 / `npm run lint` 0 error / **28 warnings == 基线** / `npm run build` ✓ /
  **`npm run smoke` ALL SMOKE TESTS PASSED（0 失败）**——新增 `[144]` adj619 4 条 + `[145]` adj620 3 条 +
  `[146]` adj621 5 条 + `[147]` adj622 9 条 + `[147]` 追加 adj622c/adj622d 2 条；并把 8 条钉旧键位的断言改到最终口径
  （`Ctrl+O` = 打开文件 / `Ctrl+Y` = 导出 / `Ctrl+Shift+Z` = 重做 / `Alt+F1` = 速查），
  以及 adj545/adj549 那条右栏顺序断言同步改为 adj622 新口径。
- 真机 Chrome CDP **12/12**：最小化（43px）下 `Ctrl+Y` ⇒ 155px 并切「导出」、相位回"建议"；按同页签也展开；
  非最小化仍是开关语义（再按收起）；`Ctrl+O` 真的调起 `showOpenFilePicker`、底栏不动；`Ctrl+Shift+Z`
  撤销后重做内容一致；菜单分组 = 文件 / 设置 / 帮助、不再有编码/拆分/预览。
- 真机桌面壳（WebView2 + CDP）**5/5**：最小化下 `Ctrl+Y` ⇒ 380px 并切「导出」；`Ctrl+` → 告警；
  `Alt+F1` → 速查；`Ctrl+O` 不开关底栏（走打开文件）；五键都到页面。
- 真机 Chrome + 桌面壳 `document.title` **均等于** `爱记谱 iJipu - v0.36.0 (2026-09-23 @…​)`；
  **桌面端 OS 窗口标题也已实测生效**（`adj621b` 修复后 PowerShell `MainWindowTitle` 读到完整版本串，
  修复前只有「爱记谱 iJipu」）；
  试听面板里两枚按钮均带 accessKey；adj622b 实测渲染为 `播放(A)` / `停止(S)`（无 `&`），accessKey 仍是 `a` / `s`。
- 真机 Chrome 状态栏实测（adj622c/d）：`[1,1/18]` + title「行 1 / 列 1 / 共 18 行」；告警 `3告警`
  （单等级，无「个」字）、title 仍是完整「3 个问题（3 个告警）」。
- **不涉及引擎**（`packages/ijipu-engine/src/engine/**` 未改）⇒ 不走 CHAIN-B。

## [0.35.0] — 2026-09-23（手机端工作区索引两处真因修复 + 底栏 dock 的 ESC / Ctrl+D / Ctrl+H 一整套键盘与最小化行为；MINOR 级）

> 主题：**"点下去要有反应，而且反应的是我以为的那件事"**。本轮 7 项（`adj607`–`adj613`）分两摊：
> 前半（`adj607`）是把用户报的"手机端 `*` 过滤什么都没出"和"进目录慢"追到根上——
> 一个是**没授权就先扫**（0 命中的空结果被当成扫描成功装进索引），一个是**列目录时逐条 await 取 mtime**；
> 后半（`adj608`–`adj613`）是围绕底栏 dock 的一整套键盘操作：ESC 最小化、Ctrl+D 展开/收起、
> Ctrl+H 调档位，以及"焦点在哪、谁先用掉这个键"的口径收敛。
> 共 **7 项**（`adj607`–`adj613`）、**4 条排错**（`E-2026-296`–`299`）、**不涉及引擎**
> （`packages/ijipu-engine/src/engine/**` 未改 ⇒ 无需 CHAIN-B）。

### 修复

- **手机端 `*` 过滤"什么都不出"，只有自己点进去过的目录才出谱（`adj607`，`E-2026-296`）**——真因是
  **没授权就先扫了**：面板激活时 `ensureIndexFresh()` 排在权限查询**之前**，"空闲建索引"在用户点授权之前
  就跑起来；未授权句柄的读取原语一律 `NotAllowedError` ⇒ 每个目录都进 `blocked`、命中 0，
  而这份"0 命中"被当成**扫描成功**（装进内存索引 + 落盘 + 弹"索引完成：0 个谱"）；
  `filterFromIndex()` 认它（空数组也是"有索引"）⇒ **之后按 `*` 永不重扫**，用户只看到
  "自己点进去过的目录"那几层。现在：扫描前先查权限（`prompt`/`denied` 直接拒绝），
  根目录读不动一律判定为"**没扫到**"（不装、不存、如实提示，与"工作区里确实没有谱"分开），
  面板改成 **先列目录、授权之后再准备索引**，`onGrant`（"刷新后重新授权"这条最常见的手机路径）补一次。
  真机（61 / 201 / 1201 个谱三档）：修复前根目录 `*` 只有 1 条、进目录才出该目录的 10 条；
  修复后 `*` = **61 / 201 / 1201**（与工作区实际谱数一致），且授权前不再产生任何空索引。
- **手机端"打开工作区后进入目录慢"（`adj607`，`E-2026-297`）**——`listRaw` 在 `for await (dir.values())`
  循环里**逐条 `await getFile()`** 取 `lastModified`（只为"新的在上"排序）⇒ 进一个目录的往返次数 =
  枚举 N 次 + 取时间 N 次、全串行（注入每趟 10ms、50 个谱的目录实测 **1267ms**）。
  改为 mtime **与枚举并发**读、**限流 8 路**（排序口径与"读不到按 0"完全不变）⇒ **615ms（2.06 倍）**；
  并让后台索引扫描**给前台让路**（前台正在读目录时不再派新活，最多等 2s）。

### 新增

- **ESC 最小化底栏（`adj608`，用户要求）**——焦点在底栏里按 ESC ⇒ 切到"最小高度"档（只留抓手 + 页签栏，
  内容区收起），**高度档位按钮状态同步**：相位拨到"当前 = 最小、下一按 = **建议**高度"（图标上箭头）。
  最小化**不是**收起（底栏仍在、页签栏还在，点页签即回建议高度）。
- **`Ctrl+D` 展开 / 收起底栏、`Ctrl+H` = 按一下高度档位按钮（`adj610`，用户要求）**——展开动作收进
  `uiStore.expandDock(preferProblems)`（**唯一实现**，含 adj591"有告警先看告警"），
  编辑区左下角「展开底栏」按钮 / `Ctrl+D` / `Ctrl+H` 三个入口共用；档位循环的状态（相位、各面板当次高度、
  实测外壳高）都在 `ToolDock` 内部，快捷键只发**一次性请求**（nonce），由它跑**同一个** `cycleDockHeight()`；
  底栏没展开时 `Ctrl+H` 先展开（那个按钮不存在）。两条都进「快捷键速查」。

### 变更

- **ESC 最小化的判据与落点（`adj609` / `adj612` / `adj613`，用户要求）**——① 最小化后**焦点归编辑区**
  （用户口径："通常最小化 dock 就是 dock 碍事不方便编辑才会最小化"），档位按钮那条路**不抢焦点**；
  ② 判据从"焦点在底栏里"放宽为"**底栏开着、且没有更内层的东西用掉这个键**"——用户实测"底栏**最高**时
  ESC 不响应"，追问后定位到"**焦点在内容区**时不响应、在页签上可以"，真因是**点内容区的空白/文字根本不会
  移动焦点**（`document.activeElement` 仍是编辑器），而当时 ESC 挂在 `<section>` 上、收不到事件；
  ③ 焦点在**底栏内容区的输入框**里时：**第一次 ESC 退出输入框、第二次才最小化底栏**。
- **"最小化"改成底栏的一个状态；最小化时点页签即回建议高度（`adj611`，用户要求）**——原来最小化写的是
  "该面板的高度 = 外壳高"，等于那个面板**记住自己收缩了**（切走再切回内容区仍是 0 高，实测「导出」43px）；
  现在 `minimized` 是**独立状态**（`dockH = minimized ? 外壳高 : clamp(heights[面板] ?? 建议高度)`），
  最小化**不破坏**用户给该面板拖出来的高度；**最小化时点底栏页签 = 切到该页签 + 回到建议高度 +
  档位按钮相位回「建议（点击 → 最大）」**（点当前页签同样生效）。

### 清理

- **设置里的数字框：ESC 以前"取消输入"实际是提交（`adj608`，`E-2026-298`）**——按 ESC 会 blur，而 blur 触发
  `commit()`，`commit` 读的又是本次渲染的 `draft`（刚敲进去那串）⇒ 实测输入 `999` 按 ESC 被钳成 `26`
  写进了设置。加一次性标记让这次 blur 不提交，ESC 才是真的放弃。
- **拖拽抓手时"按下即聚焦"被 `preventDefault` 连带挡掉（`adj612`）**——抓手从来拿不到焦点，
  文档里写明的"抓手 ↑↓ / PageUp·PageDown 调高度"鼠标用户根本够不到；`startDrag` 里补一次显式聚焦。
- **档位循环到"最小"时相位被拨两次（`adj611`）**——`min` 分支一度调用 `minimizeDock()`（它自己会把相位
  拨到"最小"那一格），函数末尾又自增一格 ⇒ 跳格，按钮显示成"建议（点击 → 最大）"与实际高度不符。

### 验证

- `npx tsc -b` 0 错 / `npm run lint` 0 error（28 warnings == 基线）/ `npm run build` ✓ /
  **`npm run smoke` ALL SMOKE TESTS PASSED（0 失败）**——新增 `[135]`~`[139]` 五个块共 **43 条**
  （工作区索引 10 条、底栏 ESC 10 条、键盘与最小化 10 条、最小化点页签 7 条、ESC 判据与"两次 ESC" 6 条），
  并同步更新 6 条被本轮口径取代的旧断言。
- **真机（无头 Chrome + CDP，派真实按键）37/37**：工作区索引三档（61 / 201 / 1201 个谱）与
  "进目录 1267→615ms"；ESC 在"页签 / 抓手 / 内容里的按钮 / 内容区空白 / 编辑器 / 输入框"各处的表现；
  `Ctrl+D` / `Ctrl+H` 整圈序列（建议 → 最大 → 建议 → 最小）与档位按钮文案/图标；最小化点页签回到建议高度；
  输入框"第一次退出、第二次最小化"；顶栏菜单与对话框开着时"内层优先"（底栏不动）；拖拽后焦点落在抓手上。
- **不涉及引擎**（`packages/ijipu-engine/src/engine/**` 未改）⇒ 无需同步 `obsidian-ijipu/vendor/engine`。

## [0.34.0] — 2026-09-23（设置拆成「全局 / 谱面」两个底栏页签 + 谱面非默认项红 `*` 标记 + 多声部块跨块小节线对齐 + 工作区索引后台预热；MINOR 级）

> 主题：**"这份谱到底改了哪些设置，一眼看得见"**。本轮 8 项（`adj599`–`adj606`）里，大半围绕同一件事——
> 设置面板按"归属"拆成「本机偏好（全局）」与「随谱保存（谱面）」两半之后，把"哪些项与默认不同"变成**可见信息**；
> 另有工作区索引后台预热、多声部排版两处改进，以及两条把上面这些功能自己绊倒的排错。
> 共 **8 项**（`adj599`–`adj606`）、**6 条排错**（`E-2026-290`–`295`）、**涉及引擎**（`adj601`/`adj605`/`adj606`
> ⇒ 发布时走 CHAIN-B 同步插件 `vendor/engine`）。

### 新增

- **工作区索引后台预热（`adj599`，用户要求）**——用户口径："打开网站后就在后台异步进行，对历史工作区的目录进行索引缓存，
  先当前工作区，再其它工作区……新工作区就只能立即索引缓存。"新增 `src/store/workspaceIndexWarm.ts`：启动后在**空闲时段**
  （`requestIdleCallback`，无则回退 1.5s 超时）按"当前工作区 → 其余历史工作区"顺序预热；只扫**已授权且过期**的
  （`INDEX_STALE_MS` 30 分钟），跳过 `prompt`/`denied`（**绝不主动弹权限**），全程**静默**（只 `console.info`）；
  工作区面板的扫描**复用在跑的预热扫描**（同一个 Promise），写操作经 `markWorkspaceDataChanged()` 作废在跑的扫描。
- **多声部块之间的小节线对齐（`adj601`，引擎）**——用户口径："第二组多声部，当自然对齐时，应尽量与上一组的小节线对齐，
  除非第二组的小节宽度比上一级对应小节宽。"`layoutScore` 现在记住"上一组多声部块每小节的内容宽"，下一组以此为**下限**
  排布（换页清空；中间夹单声部行不清）；与上一组内侧小节线对齐时补回 `小节线宽/2` 的笔迹偏移；整组放不下则整体放弃对齐。
- **设置拆成「全局」/「谱面」两个底栏页签（`adj603`，用户要求）**——用户口径："将底栏 dock 里的设置页签拆分为两个页签，
  全局 和 谱面 页签……"「全局」= 版面/主题/音色库（本机偏好，改完即时生效），「谱面」= 布局/字体（随谱保存）；
  入口成对：菜单「全局设置 / 谱面设置」、顶栏「全局 / 谱面」两个按钮；「恢复默认 / 保存设置」只出现在「谱面」那一半。
- **「谱面」页签里给非默认项加红色 `*`（`adj605`，引擎）**——用户要求："当谱面上的设置为非默认值时，在设置项的标签后加一个红色 `*`"。
  判据与差量写出**同一份**（引擎新增 `nonDefaultConfigKeys`，= `writeJpsConfig` 差量写的键集）⇒ **带 `*` ⇔ 保存后会写进
  `# jps-config`**；值一变就重算（改一项立刻亮、改回默认立即灭）；标记位宽度恒定，字段网格不横跳；面板末尾按当页给一行图例。

### 变更

- **「两端对齐最小小节数」从「间距(px)」挪到「音符布局」组（`adj602`，用户要求）**——它决定的是"行内怎么排"，
  放在"间距"里会被当成"调间隙"去找。
- **子页签「视图」改名「版面」（`adj603`）**——与父页签「全局」重名会让人以为点错；`docs/USER-GUIDE.md` 的导航路径同步。

### 修复

- **打开另一份谱后设置面板不重新取种子（`adj600`，`E-2026-295`）**——底栏面板常驻挂载，`draft`/快照只在挂载时取一次
  ⇒ 打开另一份谱后面板还停在上一份谱/默认值上；此时动任何字段都会把**错值**当主体应用（预览被打回默认观感），
  保存的基线也是错的（会把谱面设置打乱）。改为"外部变化就重新取种子"（引用比较 + JSON 兜底，自己写进去的那份不算外部变化）。
- **「谱面」页签内容整个不可见（`adj604`，`E-2026-293`）**——只看得见左列子页签和右列按钮。根因是一段说明写成了
  **裸块注释**（JSX 子节点位置只有 `{/* … */}` 是注释），它被当**文本节点**渲染，成为 `.pcfg-root` 网格里的匿名项——
  它的 max-content 宽（不折行的整行文字，实测 671px）把 `minmax(0,1fr)` 的内容列挤成 **0px**。改回 JSX 注释，
  并在 `.oxlintrc.json` 打开 `react/jsx-no-comment-textnodes: error` 做永久防呆。
- **可选布尔字段取消勾选后仍算"非默认"（`adj606`，`E-2026-294`）**——「乐器显示」勾上有 `*`、取消后 `*` 不灭。
  根因：`showInstrument`/`lyricShrink` 不在 `defaultPageConfig` 里（默认 `undefined`），而复选框取消勾选写的是 `false`。
  改为取消时写 `undefined`（"未设置"），并让 `sameValue` 把**布尔**的 `false` 与 `undefined` 视为同一状态
  （老文件里已写进去的 `"showInstrument":false` 也不再亮星，下次保存会被清掉）；归一化只针对布尔，`0`/`''` 不在此列。

### 验证

- `npx tsc -b` 0 键 / `npm run lint` 0 error（28 warnings == 基线）/ `npm run build` ✓ /
  **`npm run smoke` ALL SMOKE TESTS PASSED（0 失败）**——新增 `[128]`~`[134]` 七个块（adj599 预热 8 条、adj600 取种子 4 条、
  adj601 跨块对齐 6 条、adj603 页签拆分 7 条、adj604 面板可见性 5 条、adj605 标记 10 条、adj606 可选布尔 5 条）。
- **真机（无头 Chrome + CDP 走真实 UI）**：索引预热按"当前 → 其余"顺序且不弹权限；多声部两组小节线实测
  `[176.5, 299.8]` 对齐（修复前第二组 `[115.9, 161.7]`），"自然更宽"的那组照旧不对齐（`184.3 > 176.5`）；
  设置两页签在 1600/1280/1024/760/560 五档宽度下内容列 **592/512/821/557/471px**（修复前**全为 0px**，只剩子页签与按钮）；
  非默认标记：勾选亮 `*`、取消即灭，导入带 `# jps-config` 的谱后布局页标「边距/两端对齐最小小节数」、字体页标「音符」，
  保存写出的正是这三项；页签内容与按钮在两档宽度下都不被裁。
- 涉及引擎改动 ⇒ 发布时同步 `obsidian-ijipu/vendor/engine` 并按其自身更新量发插件版本（CHAIN-B）。

## [0.33.1] — 2026-09-23（未封闭房子 `|["n." … |]/` 的演奏范围按用户口径收紧；PATCH 级）

> 主题：**"未封闭房子是演奏到下一处跳跃或结束"**。用户口径（原话）："对于 `|["n." … |]/` 更严格的说法是
> 演奏到下一个 `:|` 或 `&ds` 或 `&dc` 或 `&fine` 或 `||`，即演奏到**下一个跳跃或结束**。"
> 共 **1 项**（`adj598`）、**1 条排错**（`E-2026-289`），**涉及引擎改动**（发布时走 CHAIN-B 同步插件）。

### 修复

- **未封闭房子 `|]/` 的范围判定不严（`adj598`，`E-2026-289`）**——此前只认**线型**（`:|`/`:|:`/`||`/`||/`），
  带 `&ds`/`&dc`/`&fine` 修饰的小节线**不算**"跳跃或结束"⇒ 房子会一路吞到更远的 `:|`，
  把本不该跳的音乐也吞掉；而且"跳过房子后落到的那根线"上，**它自己的跳跃/结束被直接跳过**
  （落点分支以前是 `i++`），于是 `|&fine` 形同没写。
  现在：判据扩到"**反复线 + 结束线 + `&ds`/`&dc`/`&fine` 线**"（`isJumpOrEndBar`），
  且落点线上**只抑制 `:|` 回跳**（该反复已在跳过时越过），它的 `&ds`/`&dc`/`&fine`/`&ty` **照常执行**。

### 验证

- `npx tsc -b` 0 错 / `npm run lint` 0 error（28 warnings == 基线）/ `npm run build` ✓ /
  **`npm run smoke` ALL SMOKE TESTS PASSED ✅（0 失败）**——新增 adj598 4 条，且既有跳房子/`&ds`/`&dc`/`&fine`
  断言（adj126、adj295、adj359 的三房子用例）全绿，说明"已封闭房子"与既有跳跃语义未受影响。
- 新增断言是可区分的：未封闭房子撞到 `|&fine` 时只奏 3 小节 / 12 音 / 6000ms（旧口径 4 小节 / 16 音 / 8000ms）；
  撞到 `|&ds` 时从该线之后继续（6 小节 / 24 音 / 12000ms，旧口径 5 小节 / 20 音 / 10000ms）。
- `docs/SYNTAX.md` §2.8 已把该口径写成正式规则（三类"跳跃或结束"线 + "落点线的动作照常生效"）。
- 涉及引擎改动 ⇒ 发布时同步 `obsidian-ijipu/vendor/engine`（CHAIN-B）。

## [0.33.0] — 2026-09-23（小节时值校验（弱起/临时拍号）+ 混排单多声部的演奏顺序修正 + 多声部块行宽越界修复；MINOR 级）

> 主题：**"写错了会告诉你，演奏也按你写的顺序来"**。这一轮的三个改动全部来自实测反馈：
> ① 用户报"检查下面脚本的谱面，一行放不下，是什么情况？"——两声部那块的内容顶出右边界；
> ② 用户要求"脚本应能检查小节的时值……如一个 4/4 的小节，总长度应为 4 拍，不等于 4 拍则应告警，
> 也要考虑到临时节拍的情况如果有 `"p:2/4"`"，随后明确"**首小节检查是否整数拍**"（弱起合法）；
> ③ 用户给出 `Q:` / `Q1:`+`Q2:` / `Q1:`+`Q2:` / `Q:` 的形态，说明"第 1 行单声部单独用第一音色演奏、
> 第 2、3 行第一组多声部同时演奏、第 4、5 行第二组……**现在的演奏没遵循这个规则演奏，请优化**"。
> 共 **3 项**（`adj593`–`adj595`），**5 条排错**（`E-2026-280`–`284`），**涉及引擎改动**（发布时走 CHAIN-B 同步插件）。

### 修复

- **多声部组末尾的 `:|` 让"后写的声部晚一整遍"（`adj596`，`E-2026-285`）**——用户报"第二组多声部只演奏了
  第一声部，第二声部没有演奏"。根因：反复回跳沿**扁平播放序列**推进，而序列此前按"曲行"拼接 ⇒
  同一多声部组的 `Q1:`/`Q2:` 两行前后排列，走查到 `Q1` 行末的 `:|` 就立刻回跳，`Q2` 那一行还没走到
  （实测该声部首个事件 **58286ms** vs 另一声部 30857ms，整整晚一遍）。改为"先按行切成小节格、再按单元拼装"：
  多声部单元**按小节交替**、各声部同一小节线**合并为一项**；单声部单元照旧。顺带修被这次重排暴露的
  "跨声部连音合并 / 跨声部借时值"（按小节交替后"上一个事件"在每小节边界会变成另一声部）。
- **末尾 `&ykh` 压在小节线上、块首 `&zkh` 让"大括号 → 声部"多出一段空白（`adj596`/`adj597`，`E-2026-286`）**——
  ① 小节线是**以"小节内容右端"为中心**画的（行末那根后间隙为 0 且被钳到页边距），线墨迹向左伸
  `barlineTotalW/2`（`:|` 更宽）⇒ 贴在内容右端的 `&ykh` 正好压上线；改为给"内容 → 小节线"补一段间隙
  （`endPad = 线半宽 + 1`，行末用尾间隙、中间用加宽的小节间距）——**记号与音符都不动，只把线推离**。
  ② 块首的 `&zkh` 自己就占 5px 前置占位，而块级留白照旧 ⇒ "大括号 →（空白 11px）→ 记号 → 音符"；
  改为块级留白扣掉该槽位宽 ⇒ 记号填进原本空着的位置、**音符相对大括号的位置不变**（实测空白 11 → 6px）。
- **多声部块"一行放不下"（`adj593`，`E-2026-280`）**——空间布局里同一个量在"测算富余量"与"实际构建"
  两条路径上**两套账**：测算时把"本体宽为 0 的拍"按 **0** 计入（`baseBarSum=307` ⇒ 估出拉伸比 152），
  实际构建却按 `BPW_NATURAL` **占位**（实建 `ΣbarRelW=529`，需要 557、可用只有 481）⇒ 末音符右缘
  **590 vs 右边距 545（溢出 45px）**。改为两处同口径 `(s > 0 ? s : BPW_NATURAL)`，并补一道
  `shrink = targetBarSum / baseBarSum`（**只收缩不放大**）兜底。真机量**渲染出来的 SVG**
  （`.preview-svg [data-notepos]` 的 `getBBox()`）：**519.6 ≤ 545.3**。行末小节线仍会超 ≤5px——
  那是单/多声部**两条路径都有的既有口径**（线自身笔画宽），本轮不动并写进断言。
- **混排单/多声部的演奏顺序（`adj595`，`E-2026-283`）**——播放时间轴旧实现"先排完所有多声部块、
  再排剩下的单声部行"，且块内按"该声部**下一个未被占用**的行"配对：于是 ① 穿插在多声部块之间的
  `Q:` 被挪到最后；② 块**前面**那行 `Q:`（声部号也是 1）被吸进第一个多声部块，第二组又取走第一组的
  `Q1:` 行（实测 `g0=0、g2=0` ⇒ 前导单声部竟与第一组 `Q2` 同刻，两组双声部整体错位）。改为
  **按源码顺序切块**（与排版同一规则：声部号在本块内重复即断块，`---` 分页标记也断块），
  逐块累加、块时长取最长声部。真机听感顺序：单声部 0~3.42s → 第一组 3.48~6.84s →
  第二组 6.90~10.26s → 单声部 10.32~13.68s（默认 70bpm）。**MIDI/WAV 导出同步受益**（复用同一序列）。

### 新增

- **小节时值校验（`adj594`，`E-2026-281`）**——每个小节"带时值元素"之和应等于当前拍号
  （`4/4` → 4 拍、`6/8` → 6 拍），不符给**告警**（`severity='warning'`，**不阻断**预览/导出）并附
  「正确写法」提示与行/列定位（点击可跳转）。细则：**临时拍号** `|"p:2/4"` 从**这条小节线之后的小节**
  起生效、延续到该音轨的下一个临时拍号（`Q1:`/`Q2:` 各算各的，**跨行也延续**）；**小节号按音轨累加**
  （同一旋律折成多行 `Q:` 不回到"第 1 小节"）；记号/括号/渐强渐弱/乐器切换/临时段/倚音/空小节不计入；
  末尾没写收尾 `|` 的那一截也算一小节；没写 `P:` 时按 4/4 兜底。用户那份脚本实测恰好 1 条：
  `第 8 行 第 69 列 第 5 小节共 3.5 拍，与拍号 4/4（每小节 4 拍）不符`。
- **首小节按弱起只查"整数拍"（`adj595`，用户要求）**——每个音轨的**第 1 小节**允许不满拍号
  （`1 |` = 1 拍、`1 2 |` = 2 拍都合法），但 2.5 拍这种"半拍"仍告警；第 2 小节起必须等于拍号。
- **`engine/measures.ts`**（纯函数模块，零 React/DOM）：`meterBeatsOf` / `inlineMeterBeats` /
  `inlineMeterText` / `measureBeatsOf` / `checkMeasureBeats` 等；解析器在 `parseJps()` 末尾把结果
  并入 `ParseResult.errors`。

### 验证

- `npx tsc -b` 0 错 / `npm run lint` 0 error（28 warnings == 基线）/ `npm run build` ✓ /
  **`npm run smoke` ALL SMOKE TESTS PASSED ✅（0 失败）**——新增 adj593 行宽 4 条、adj594 时值校验 18 条、
  adj595 弱起 5 条 + 混排演奏 8 条、adj596 多声部反复与末尾记号 7 条；含"**3 份真实示例谱/新建模板零误报**"
  与"**没有末尾记号时版面零位移**"两条回归断言。
- 真机（Chrome CDP，**走真实 UI**）：布局与告警 6/6（渲染 SVG 右缘 519.6 ≤ 545.3、状态栏橙点
  「1 个问题（1 个告警）」、底栏自动切到告警页签并列出该条、点阅跳转到第 8 行）；
  混排演奏顺序 4/4（各块首/末点亮时刻与期望一致）；用户那份谱的时间轴：两组多声部各声部**同刻起奏**、
  总时长 99429 → 58286ms（不再多出一整遍）；末尾 `&ykh` 墨迹与 `:|` 已分开、块首大括号→记号空白 11 → 6px。
- 涉及引擎改动 ⇒ 发布时同步 `obsidian-ijipu/vendor/engine`（CHAIN-B，插件版本按自身更新量递增）。

## [0.32.1] — 2026-09-22（桌面端窗口最小尺寸放宽到 480×360；PATCH 级）

> 主题：**桌面端窗口能缩小到该有的程度了**。用户反馈"安装起来的 PC 端的应用不能自由调整窗口宽度，
> 我的屏幕是 3120×2080，而窗口高宽大概最小只能调到 **2/3** 的大小"——`tauri.conf.json` 里的
> `minWidth: 960 / minHeight: 600` 是很早定的保守值（当时界面还没做响应式），而 3120×2080 在 200% 缩放下
> **逻辑尺寸 1560×1040** ⇒ 960 恰好是屏宽的 **61.5%**，窗口自然拉不下去；
> 反观**网页端早就能在 390px 手机宽度下工作**——下限没跟着这个事实更新，于是像 bug，其实是**配置残留**。
> 共 **1 项（`adj592`）**、**1 条排错（`E-2026-279`）**；**不涉及引擎改动**。

### 修复

- **桌面端窗口最小尺寸 960×600 → 480×360（`adj592`，`E-2026-279`）**——**先证明再放宽**：
  在同一份产物上做**尺寸扫描**（960×600 → 480×360 共 8 档，每档都开底栏量一遍），确认
  **横向溢出恒为 0px**（`documentElement.scrollWidth === clientWidth`）、7 个页签全部可见、
  `✕` / 档位按钮 / 编辑区 / 预览 / 汉堡菜单都在 ⇒ 480×360 完全可用，才把下限落到这里。
  真机（打包后的桌面版）再把窗口往小于下限拉，确认被系统钳在 480×360（逻辑像素）。

### 验证

- `npx tsc -b` 0 错 / `npm run lint` 0 error（28 warnings == 基线）/ `npm run build` ✓ /
  **`npm run smoke` ALL SMOKE TESTS PASSED ✅（0 失败）** / `npm run check:installer` 全部通过 ✓。
- 尺寸扫描 **8/8 通过**（480×360 档：`hOverflow=0`、页签 7/7、`✕` ✓、档位 ✓、编辑区 ✓、预览 ✓、汉堡 ✓）；
  真机窗口钳制复核：向 320×240 拉，实际停在 480×360。
- 不涉及引擎改动 ⇒ `obsidian-ijipu/vendor/engine` 不同步，插件版本不动。

## [0.32.0] — 2026-09-22（底栏提示与高度收口 + 工作区过滤大提速（27s→20s→11s 量级）+ 索引按工作区各存一份 + 「展开底栏」优先看告警；MINOR 级）

> 主题：这一轮从"手机端提示占地方"起手，最后落到**工作区过滤的性能结构**上——① 长说明收进**可点击的 `?`**
> （触屏也能看，且收起时高度为 0）；② 底栏**六个页签的按钮高度**统一到「保存设置」的实测 28px；
> ③ 「选择工作区」那一屏**以清单为主**（说明全进 `?`、清单默认 5 行、去掉"像按钮"的只读目录框与
> 「继续访问」按钮）；④ **导入 / 设置 / 工作区三个页签同一个建议高度**；
> ⑤ 过滤提速：索引改成**一个工作区一份（整棵树）**⇒ 进子目录**零扫描**、首次扫描**有进度**、
> 并发按"延迟受限"实测调到 **8**、打开面板就**空闲预扫**、写操作只**局部对齐**那一层；
> ⑥ 索引**按工作区各存一份**（切回来秒开）+ 索引操作有**进度/完成/失败**提示；
> ⑦ 「展开底栏」**有告警先切告警页签**、没有告警不切换。
> 共 **7 项（`adj585`–`adj591`）**、**5 条排错（`E-2026-274`~`278`）**；**不涉及引擎改动**
> （`obsidian-ijipu/vendor/engine` 不同步，插件版本不动）。

### 新增

- **通用「?」提示徽标（`adj585`，`src/ui/HelpBadge.tsx`）**——`?` 从 `<span role="img">` 改为
  **`<button>`**：**点一下就地展开/收起**说明（PC 仍保留 `title` 悬浮提示），说明块独占下一行
  （收起时高度为 0）。旧的 `.help-hint-touch` + `@media (hover: none)` 分支整体删除。
- **索引操作有提示（`adj590`）**——建索引时列表**最上方**显示「正在建立索引：已扫描 N 项 / 找到 M 个谱」，
  完成给 toast「索引完成：N 个谱（用时 Xs）」，失败给可操作提示（去「操作 ▾ → 重新扫描工作区」）。
- **「展开底栏」优先看告警（`adj591`，用户要求）**——脚本**有告警**时点「展开底栏」**先切到告警页签**
  （tooltip 也写明「展开底栏（先看告警：N 条）」）；**没有告警就不切换**（维持上次用的页签）。
  顶栏/菜单里**点名**要开某个页签的入口（试听/导出/设置/关于/工作区/导入）不受影响。

### 变更

- **底栏动作按钮高度统一到「保存设置」（`adj585`）**——普查发现六个页签混着**六套高度**
  （工作区「新工作区」31 / 导入三个 31 / 试听播放停止 31 / 导出 8 个格式按钮 **27** /
  关于「支持作者」31 / 设置「恢复默认·保存设置」**28**），统一到 `--jp-dock-btn-h: 28px`（实测值）；
  **刻意排除**工作区清单/最近列表的"行"（手机点按热区）与设置页内部页签（`.jp-tab` 36px）。
- **「选择工作区」以清单为主（`adj586`，用户反馈）**——常驻说明（为什么要重授权 / 为什么看不到完整路径 /
  目录已不在 / 待校验绑定）**全部进标题后的 `?`**，左栏只剩清单；清单**默认 5 行高**
  （`.ws-panel .ws-list.ws-choose-list` 的 `min-height` 压过窄屏那条给文件列表定的 72px）；
  删掉被当成坏按钮的**只读目录框** `.ws-grant-dir`；**取消「继续访问（需授权）」按钮**——
  改为**点当前工作区那一项**即补授权并回到文件列表（目录已不在时如实提示）。
- **导入 / 设置 / 工作区三个页签同一个建议高度（`adj587`，用户要求）**——原来各算各的
  （工作区 = 5 项列表算式；设置 = 内容区固定 6 行；导入 = 固定 300px），切页签高度乱跳；
  统一成同一条算式，内容各自滚动；死的设置专用常量与实测 effect 一并删除。
- **工作区过滤提速（`adj588`/`adj589`，用户反馈"手机上 `*` 过滤的时间还是有点长"）**：
  · 索引改成**一个工作区一份、覆盖整棵树**（`indexScopeKey(rec) = rec.id`），"只看当前目录及其下级"
    改由纯函数 `filterHitsInScope()` **前缀裁剪** ⇒ **进子目录/换目录零扫描**；
  · 首次扫描与后台重扫合并成 `runScan()`（同时只跑一份），**从一开始就有进度与渐进结果**；
  · 过期重扫挪到 `requestIdleCallback`（TTL 10min → 30min）+ **扫描代际**（扫描期间动过文件就丢弃）；
  · `searchWorkspaceJps` 新增 `preferFirst`：**先枚举"当前目录"那一支**（索引仍是整棵树的）；
  · 并发默认 **4 → 8**、上限 8 → 16（依据是**延迟受限**实测：5616 条目串行 32331ms → 并发 8 的 4702ms，
    **比并发 4 快 1.86 倍**；而快速的 OPFS 基准里 4 就已到平台期——两套基准结论相反，原因在瓶颈是
    延迟还是 CPU）；
  · **打开面板就把索引准备好**（内存没有就装落盘的，缺失/过期才空闲扫）；
  · **写操作不再丢掉整棵索引**：`invalidateCache()` 只清目录列表缓存，`patchIndexDir()` 用 `refresh()`
    刚拿到的那一层列表**局部替换**索引里这一层（删目录则 `dropIndexSubtrees()` 摘整棵子树）
    ⇒ 改名/另存/新建/移动/删除之后再按 `*` **不再整树重扫**且结果立刻是新的。
- **索引按工作区各存一份（`adj590`）**——落盘键从"固定单键 + 值里带 wsId"改成**数组键
  `['workspaceIndex', at, wsId]`**（键里带时间 ⇒ 清理只读键排序即可；带 wsId ⇒ 互不覆盖），
  同 wsId 只留最新、总量保留 3 份，旧的字符串单键**照旧能读**；三条切换路径（打开面板 / 选新目录 /
  从「最近的工作区」切过去）都接上"立刻准备索引"。

### 修复

- **触屏看不到长说明 / 常驻说明吃掉清单高度（`adj585`/`adj586`，`E-2026-274`/`E-2026-275`）**——
  根因是"PC 用 `title` 悬浮、触屏只能常驻"这套分叉；改为**可点击展开**后两边都能看且默认不占高度。
- **「粘贴源码」标题曾高得离谱与底栏按钮高矮不一（`adj581` 遗留、`adj585`）**——统一按实测口径收口。
- **损坏记录会让整份工作区清单静默变空（`adj586`）**——`normalizeRecord()` 遇到 `path` 不是数组的
  坏记录会抛错，而它被包在 `listWorkspaces()` 里、又在 async effect 中被 await；
  改为 `Array.isArray()` 兜底（与"localStorage 损坏回退默认值"同口径）。
- **性能基准选错模型会得出相反结论（`E-2026-277`）**；**索引键选错维度 = 切回来就得重算（`E-2026-276`/`278`）**。

### 验证

- `npx tsc -b` 0 错 / `npm run lint` 0 error（28 warnings == 基线）/ `npm run build` ✓ /
  **`npm run smoke` ALL SMOKE TESTS PASSED ✅（0 失败）**；新增 adj585–adj591 各组断言，并更新
  adj541/adj554/adj558/adj562/adj575/adj578/adj579 等因口径变化而失效的旧断言。
- 真机（Chrome CDP + OPFS 真树，390×844 触屏模拟与 1400×900 两档）：底栏按钮 **20/20**、
  选择界面 **18/18**、三页签同高 **14/14**（PC 287/287/287、手机 296/296/296）、
  过滤提速 **9/9**（进子目录扫描次数 +0 且 85ms 出结果、重开页面 163ms 秒开）、
  写操作局部对齐 **5/5**（改名后过滤 348ms 且新名字立刻在结果里）、
  索引按工作区各存一份 **5/5**（IndexedDB 两个键并存、切回 13~69ms 秒开）、
  展开底栏优先告警 **7/7**。
- 不涉及引擎改动 ⇒ `obsidian-ijipu/vendor/engine` 不同步，插件版本不动。

## [0.31.0] — 2026-09-21（工作区选择界面改左右分栏 + 过滤范围收到当前目录 + 底栏标题/按钮口径统一；MINOR 级）

> 主题：用户连续几轮把底栏 dock 的交互与视觉收口——①「工作区选择界面」改成**左右分栏**（左=清单、右=操作），
> 「打开其它目录」改名**「新工作区」**，取消「返回文件列表」（改为**点当前工作区那一项**回到文件列表），
> 当前项**不给 ✕**，并做到**同一目录只有一个工作区**（新选到历史目录时复用历史那条记录）；
> ② **过滤范围改成"当前目录及其下级"**（不再是整个工作区）；③ 底栏**内容标题统一**成设置→谱面里
> 「纸张与边距」那种**行标题**样式（选择工作区/粘贴源码/深浅模式/主题配色/音源/音色启用六处），
> 长说明收进 `?` 悬浮提示；④ 底栏**动作按钮统一**到基础 `.btn` 一档（工作区右栏/过滤 `*`✕/试听播放停止）；
> ⑤ 修设置面板左栏页签轨道**没延伸到底**（横向页签基础样式的 `margin-bottom` 被带进竖向轨道）。
> 共 **8 项（`adj577`–`adj584`）**、**1 条排错（`E-2026-273`）**；**不涉及引擎改动**
> （`obsidian-ijipu/vendor/engine` 不同步，插件版本不动）。

### 变更

- **「工作区选择界面」改左右分栏（`adj577`，用户要求）**——面板左上的「切换工作区目录」不再直接弹系统对话框，
  先进入该屏；结构改成与文件列表同构的 `左栏清单 | 右栏操作`：
  · 「打开其它目录」→**「新工作区」**并移到右栏；**取消**「返回文件列表」按钮，
    改为**点当前工作区那一项**回到文件列表（因此当前项**没有 ✕**——"已打开的工作区才能成为当前工作区"，
    它必须一直留在清单里）；非当前项才有 ✕（只动这份清单，不动磁盘、也不动当前工作区）；
  · 用 `.ws-panel + .ws-body + .ws-left + .ws-side` 这套现成弹性布局 ⇒ 清单拿到真实高度
    （实测 201px）——这正是用户叮嘱的"确保清单能显示出来"；收起面板时复位。
- **同一目录只保留一个工作区（`adj577`，用户要求）**——新选中的目录若已是历史工作区，就**复用历史那条记录**
  （保留身份 id 与名字）并提示"这个文件夹已经是工作区「X」了，已直接切过去"。两套后端分别判定：
  桌面按**规整后的绝对路径**（忽略大小写与末尾分隔符）；网页用规范的 `isSameEntry()` 比对句柄，
  **两个方向都试**（任一侧句柄失效时另一侧仍能认出）、都比不了就不算命中。这也顺手修好了网页端
  "重选同一个文件夹会在清单里堆出一串重复工作区"的老毛病。
- **过滤范围 = 当前目录及其下级（`adj580`，用户反馈）**——`searchWorkspaceJps()` 新增 `options.from`
  （工作区内相对段）：传了就从该目录起走，不传/空数组才是整个工作区；命中项仍是**工作区相对路径**，
  所以"打开文件 / 显示所在目录"的语义不变。面板把当前 `path` 当起点，目录一变**作用域键**（`indexScopeKey`）
  就变 ⇒ 旧索引不会被拿去过滤；落盘索引也按目录分开缓存（`CachedIndex` 增 `from` 字段，
  `loadWorkspaceIndex(wsId, from)` 两个维度都得对上；旧记录没有该字段 ⇒ 只当"整个工作区"的索引，兼容）。
  文案同步改成"当前目录"口径（`*` 的提示、空结果、索引进度、通配符说明）。
- **底栏内容标题统一样式（`adj581`/`adj578`/`adj579`，用户要求）**——六处标题
  （选择工作区 / 粘贴源码 / 深浅模式 / 主题配色 / 音源 / 音色启用）统一到设置→谱面里
  「纸张与边距」那种**行标题**（`.pcfg-group-title`：强调色 + 600 字重 + letter-spacing + 左侧强调竖条 + 下边框）。
  为此把该规则的作用域从 `.tool-dock .pcfg-panel .pcfg-group-title` **放宽到 `.tool-dock .pcfg-group-title`**
  （不在 `.pcfg-panel` 里的两处也能复用，只有一处出处）；原先"选择工作区"自带的 13px 加粗样式
  `.ws-grant-title` 与"粘贴源码"的表单标签样式一并删除。长说明收进 `?` 悬浮提示：
  工作区标题后的 `?` = 内核敏感目录黑名单说明（`adj578`）、「新工作区」按钮的 = 用法说明（`adj578`）、
  「粘贴源码」后的 `?` = 原两行说明（`adj579`，同时去掉冒号）；**触屏没有 hover ⇒ 这些说明在
  `@media (hover: none) and (pointer: coarse)` 下仍直接显示**（否则手机用户永远看不到）。实测粘贴框
  因此从 211px 涨到 224px+。
- **底栏动作按钮统一到基础 `.btn` 一档（`adj584`/`adj582`，用户要求）**——普查发现一个底栏里混了五套口径
  （基础 `.btn` 13px/6px 16px/31px、工作区右栏 12px/6px 4px/30px、过滤 `*` 13px/5px 8px/27px、
  `✕` 12px/5px 6px、试听播放停止 12px/0 14px/**24px**）；现在工作区右栏（保存/新建/操作/新工作区）、
  过滤 `*`/`✕`、试听播放/停止**全部**对齐基础档（只覆盖字号/内边距/高度/行高，
  布局声明 `width:100%`、`flex:1 1 0` 各自保留）。「新工作区」另去掉 `primary`
  （该应用里 `primary` 是"透明底 + 强调色描边"，与相邻的"浅底填充"按钮观感不一致）。

### 修复

- **设置面板左栏页签轨道没延伸到底（`adj583`，E-2026-273）**——用户截图指出"页签栏没到底、下面留一小段空白"：
  根因是**横向页签那套基础样式**（`.jp-tabs { border-bottom: 1px; margin-bottom: 14px }`，为对话框顶部
  横排页签写的）在 dock 的**竖向**轨道里仍然生效，而它是 grid 项（`align-self: stretch`）⇒
  `margin-bottom` 从拉伸高度里扣掉 14px（实测可用高 176 → 实际 162），右侧分隔线于是在离底 14px 处断掉。
  竖向轨道显式清掉这两条（分隔线只留 `border-right`）⇒ 实测高度 162 → **176**、底部与内容区对齐。
- **「粘贴源码」标题过高（`adj581`，E-2026-273）**——用户报"标题高度太高、应是一行高"：
  `.pcfg-group-title` 在 dock 里带 `flex: 0 0 100%`（横向 flex 里=占满整行**宽**），而导入面板是
  **纵向** flex ⇒ 主轴变成高度，标题被撑成 **300px**、粘贴框只剩 120px。把那句从共用规则里删掉
  （字段区本来就是 grid，跨行靠 `grid-column: 1/-1`），"独占一行"只在横向场景（`.ws-choose-title`）
  显式声明 ⇒ 标题 **300 → 21px**（一行高）、粘贴框回到 224px。
- **底栏按钮还有一处 4px 落差（`adj584`，E-2026-273）**——统一后发现 `*` 仍是 27px：它自带
  `line-height: 1`（而其它按钮是默认行高）⇒ 统一规则里补上 `line-height: normal`。

### 排错

- `E-2026-273` 共 **1 条**（本轮三个高度/尺寸问题的同一类根因）：**样式类被跨场景复用或继承时，
  尺寸口径会"隐性漂移"**——① `flex: 0 0 100%` 在横向 flex 里是宽度、在**纵向 flex 里就是高度**；
  ② 给"横向页签"写的 `margin-bottom` 会跟着类名进入**竖向轨道**，把 grid 拉伸结果扣掉一截；
  ③ `line-height: 1` 这类"为某个字形定制"的声明会让该按钮比同排其它按钮矮 4px。
  ⇒ 预防：**同一个类换轴向/换容器时，必须显式声明受影响的尺寸属性**（不要指望继承来的值还合适）；
  统一尺寸时**用实测数据逐项比对**（本轮就是靠 `getBoundingClientRect` + `getComputedStyle` 一份普查表
  抓出五套口径与那 4px），而不是靠肉眼看截图。

### 验证

`npx tsc -b` 0 错；`npm run lint` 0 error（28 warnings == 基线）；`npm run build` ✓；
`npm run smoke` **ALL SMOKE TESTS PASSED ✅**（新增 adj577 两条含 `findSameWorkspace` **行为级**单测、
adj578/adj579/adj580 各条含**行为级**范围测试、adj581/adj583/adj584 结构与 CSS 断言，并更新
adj482/adj540/adj543 等因口径变化而失效的旧断言）；真机（打包桌面版 + CDP）本轮累计验证：
选择界面 13/13、标题样式与「纸张与边距」**逐项一致** 7/7、按钮统一 **9/9**（13px/6px 16px/31px）、
过滤范围（根=4 个命中、进 A 只出 A 子树 2 个）、页签轨道高度 176 且底部对齐。

## [0.30.1] — 2026-09-21（先出「工作区选择界面」（清单 + ✕ 移除 + 打开其它目录）+ 换工作区后缓存不刷新修复；PATCH 级）

> 主题：两项用户反馈——① **先出"工作区选择界面"再选目录**：清单列出"之前打开过的工作区"供点选、
> 每项后面一个 **✕** 从清单里移除、底部 **「打开其它目录」** 才去开系统选择对话框（不再一按就弹）；
> ② 修掉"**换工作区后列表还显示上一个工作区的内容**"——缓存键缺工作区身份 + 换工作区时没清缓存
> （`E-2026-272`）。
> 共 **2 项（`adj575`/`adj576`）**、**1 条排错（`E-2026-272`）**；**不涉及引擎改动**
> （`obsidian-ijipu/vendor/engine` 不同步，插件版本不动）。

### 新增

- **工作区选择界面（`adj575`，用户要求）**——用户口径："先显示界面，有一个清单列出之前已打开过的工作区
  以供选择，每个工作区后面有个叉用于遗忘该项，有一个「打开其它目录」按钮用于打开选择目录的对话框"。
  于是面板左上那个「切换工作区目录」按钮**不再直接弹系统对话框**，而是先进这一屏；
  没有工作区 / 待授权 / 目录已不在时也**自动落在这里**（把原先"待授权"那一屏并了进来，一屏解决三件事：
  清单点选、重新授权、目录已不在的说明）。
  · 清单每项：`📁 名字` + **「当前」小标**（正在用的那个）+ **✕**；悬停给出**完整磁盘路径**（桌面端）；
  · **✕ 的语义刻意收窄成"只动这份清单"**——不删磁盘上的文件夹、**也不动当前正在用的工作区**
    （所以误点不会把正在编辑的绑定踢掉；要移除当前那个，先切到别的再移除）；
  · 底部「打开其它目录」开系统选择器；有可用工作区时另给「返回文件列表」退路；
  · 收起面板时复位，不会"下次打开还停在选择界面"。
  真机验证（CDP，10/10）：标题按钮进入该屏、清单两项各带 ✕ 且当前项带小标、✕ 移除后**界面与 IndexedDB
  的 `workspaceList` 同步**只剩余项、「返回文件列表」回到当前工作区。

### 修复

- **换工作区后列表还显示上一个工作区的内容（`adj576`，E-2026-272）**——用户反馈"打开其它工作区后列表
  应重新刷新缓存"。**根因两处叠加**：① 目录列表缓存的键是 `joinPath(path)`——**只有"区内相对路径"、
  没有工作区身份**，两个工作区的根目录都是 `''` ⇒ 切过去直接命中上一个工作区的缓存；
  ② 换工作区的"选新目录 / 从最近列表切回"两条入口都没清缓存（`invalidateCache()` 原先只在写操作与
  打开面板时调），激活 effect 也只清过滤索引、没清目录列表缓存。
  修法：缓存键改成 `` `${rec.id}|${joinPath(path)}` ``（不同工作区天然不同键），并让三条"换工作区"入口
  （选新目录 / 从最近列表切回 / 打开面板）统一调 `invalidateCache()`——一次同时作废目录列表缓存与过滤索引。
  真机验证：两个工作区**根目录各放一个名字不同的 `.jps`**，切过去后列表显示的是**新工作区的内容**
  （修前会显示旧工作区的）。

### 排错

- `E-2026-272` 共 **1 条**：**缓存键必须包含"作用域标识"**——凡是"同一份相对路径可属于多个父容器"的场景
  （工作区 / 项目 / 会话 / 账号），键里少一个作用域就等于让两份数据互相串；
  以及**"切换上下文"要与"写操作"同等对待**：本轮 `invalidateCache` 只在写操作后调用，而"换工作区"
  这种把上下文整个换掉的动作影响更大却漏了 ⇒ 动手前列一遍**所有"上下文会变"的入口**逐条过，
  比等用户报"看到旧内容"便宜得多。

### 验证

`npx tsc -b` 0 错；`npm run lint` 0 error（28 warnings == 基线）；`npm run build` ✓；
`npm run smoke` **ALL SMOKE TESTS PASSED ✅**（新增 adj575 两条 + adj576 一条，并更新 adj540 面包屑与
"面板不会无限刷新"三条因本次改动失效的断言——激活 effect 的依赖数组多了稳定的 `invalidateCache`、
"打开面板即重读"那段变长故放宽了匹配窗口）；真机（打包桌面版 + CDP）**10/10**。

## [0.30.0] — 2026-09-21（桌面端工作区换用原生后端（可直接把「下载」设为工作区）+ 顶栏/底栏一批布局与可读性调整；MINOR 级）

> 主题：用户报"**工作区无法打开下载目录**，说是有系统文件，工作区只允许操作 .jps 文件，应该不影响才对"，
> 并追问"是基于什么考虑"。查下来 **这条限制不在 iJipu 里，而在 Chromium 内核的敏感目录黑名单**
> （`GenerateBlockPaths()`：`下载 / 桌面 / 文档 / 用户主目录`这几个目录**自身**不可授予网页、
> **子文件夹放行**；被拦时弹框写"包含系统文件"，抛的错却与"用户取消"同为 `AbortError`，网页层既绕不过也分不清）。
> 于是做两件事：① 网页版把这条规矩**在选目录之前**讲清楚（`blockedHint`）；
> ② **桌面端整条换后端**——原生选文件夹 + Rust 侧按路径读写，绕开这条 **Web** 安全策略，
> 顺带去掉"重开应用要重新授权"，并让"反复选同一目录"被认成同一个工作区。
> 另有 6 项 UI 调整：切换工作区按钮换专用图标、顶栏主题/设置对位、工作区右栏收窄、
> 列表行悬浮显示完整路径、过滤结果左移、过滤结果的**文件名/路径分两行**、字体沉进「更多」后不再列为菜单项。
> 共 **7 项（`adj568`–`adj574`）**、**1 条排错（`E-2026-271`）**；**不涉及引擎改动**
> （`obsidian-ijipu/vendor/engine` 不同步，插件版本不动）。

### 新增

- **桌面端工作区换用「原生选择器 + 路径读写」后端（`adj568`，E-2026-271）**——桌面壳**不再用 FSA**：
  选目录走系统原生对话框（`tauri-plugin-dialog`，**仅 Rust 依赖**，不需要 npm 包与 ACL 权限），
  拿到的是**完整磁盘路径**；读写交给 Rust 的 `std::fs`（新增 9 个命令：`ws_pick_dir / ws_list_dir /
  ws_dir_exists / ws_is_dir_empty / ws_read_text / ws_write_text / ws_create_dir / ws_remove_file /
  ws_remove_empty_dir`，一律 `#[tauri::command(async)]`——同步命令跑在主线程，而列目录一次扫描要调几百次）。
  **两套后端共用同一组 IO 原语**（`listRaw / readTextRaw / writeTextRaw / isDirEmptyRaw / makeDirRaw / removeRaw`），
  路径规整、`.jps` 过滤、排序、搜索等纯逻辑**一行未改** ⇒ "网页版行为不变"是结构上成立的。
  安全口径不变：Rust 侧**逐段校验**相对路径（`..`/分隔符/控制字符）再拼绝对路径（前端 `normalizeRelPath` 不是唯一防线）、
  写入**回读校验**、目录**只删空的**（不递归，用户目录里可能混着其它文件且没有回收站）。
  真机验证（打包桌面版 + CDP 直连 WebView2，**15/15 通过**）：9 条命令在真实文件系统上往返全对、
  **「下载」目录能读出内容**、面板标题显示 `C:\Users\…\Downloads`（完整路径）并正确列出目录内容、
  **杀掉进程重启后无授权提示直接列目录**。

### 变更

- **工作区面板**：右栏固定宽度 **132 → 112px**（窄屏 `@container` 116 → 100px），列表多拿 20px
  （`adj571`）；过滤（平坦）结果**本来没有复选框**，去掉 16px 占位并把行左内边距收到 4px
  ⇒ 🎼 图标与文件名**左移 30px**（实测距列表左边框 39 → 9px，`adj572`）；
  过滤结果的"文件名 + 所在目录"由"挤一行"改为**两行**——**文件名左对齐、目录右对齐**，
  两行各自吃满整行宽度 ⇒ 谁都不再互相截断，行高 **44px** 正好当手机点按热区，
  于是行内上下留白 9 → 5px、行距 2 → 1px 一并收紧（`adj574`，用户建议）；
  列表行整行加 `title` ⇒ **悬浮显示工作区内完整相对路径**（窄列表把文件名截断时也能看全，`adj571`）。
- **「切换工作区目录」按钮**改用专用图标 `public/icons/切换工作区.png`（`adj569`；底栏「工作区」**页签**
  仍是 `工作区.png`——页签是"打开面板"、这个按钮是"换一个目录"，两处语义不同）。
  图标三处同步（PNG / `toolIcons.ts` / `sw.js` 预热清单，顺序一致），体检为合规（32×32 RGBA、形状像素纯黑 + 带 alpha）。
- **顶栏「主题」与「设置」对换位置**（`adj570`，用户要求）：功能组显示顺序改为 …导出 → **设置 → 主题** → 缩放；
  `TOOL_PRIORITY`（折叠先后）**同步对换**——折叠的语义是"先把显示顺序最右端的收进「更多」"，
  只改一边会出现"右边还在、左边先没了"。真机实测：宽屏 设置@490 < 主题@555；窄到 740px 时
  **主题先被收起、设置仍在栏上**。
- **「字体」沉进「更多」后不再列为菜单项**（`adj573`，用户要求）：新增 `OVERFLOW_EXCLUDE = ['font']`。
  它原先在「更多」里只是个"转开设置底栏"的替身（adj563），与同一菜单里**真能直接调**的「字号」、
  以及「设置」都重复。安全前提：折叠顺序末两位是 `font, fontSize` ⇒ 字体沉下去时「更多」里至少还有
  「字号」，按钮不会消失、入口不会断（有断言钉住这条顺序）。真机 10 档宽度实测：字体不在栏上的
  8 个档位，菜单里**都没有字体项**，同时字号仍在、更多按钮未消失。

### 修复

- **网页版：选工作区目录之前就把内核的敏感目录黑名单讲清楚（`adj568`，E-2026-271）**——
  被拦时错误与"用户取消"同为 `AbortError`，**事后补不出任何提示**，所以只能事前说明：
  "浏览器不允许把「下载 / 桌面 / 文档 / 用户主目录」这几个目录**本身**当工作区（与目录里有没有 `.jps` 无关）；
  在它们里面新建一个子文件夹再选即可；桌面版不受此限制"。该提示**只在网页版渲染**。
- **桌面端工作区目录被外部删/改名时给出正确说明（`adj568`）**——原来会落到网页版那套
  "浏览器把目录权限重置了 / 继续访问（需授权）"上（桌面路径后端根本没有"授权"这回事，点了也没用），
  现在改为"**工作区目录已不在**（可能被移动、改名或删除），请重新选一个文件夹"。

### 排错

- `E-2026-271` 共 **1 条**：「下载」当不了工作区**不是应用的规则**——排查第一步是在仓库里搜"这条规则"，
  搜不到就把"到底谁在拦"查到**源码级**（本轮因此定位到 Chromium 的 `GenerateBlockPaths()`），
  否则会顺着用户的前提去改一个**根本不存在的判断**；另一条通用教训：平台能力里有一类**"看不见的拒绝"**
  （内核黑名单 / 企业策略 / 权限壳），其错误常被折叠成**与"用户取消"同形**的码
  （`AbortError` / `NotAllowedError`）⇒ 凡是"用户说点了没反应/被拒"的入口，都要先问一句
  "这个错误码是不是被复用了"；能区分才谈得上事后提示，**不能区分就必须事前说明**。
  附：换后端要换在**最薄的一层**（本轮把差异关进 6 个 IO 原语、纯逻辑零改动）；
  同一份数据两种来源时**身份定义必须显式**（桌面端用绝对路径当 id 反而修好了 FSA"重选同一目录算新工作区"的旧毛病）。
  也记下一条工具链事实：本项目（**GNU 工具链**）下 `cargo test` 的测试进程起不来
  （`STATUS_ENTRYPOINT_NOT_FOUND 0xc0000139`，即便把 `WebView2Loader.dll` 放到 exe 同目录也一样），
  所以后端改动的真机级验证只能走"打开应用点一遍 / CDP 直连"。

### 验证

`npx tsc -b` 0 错；`npm run lint` 0 error（28 warnings == 基线）；`npm run build` ✓；
`npm run smoke` **ALL SMOKE TESTS PASSED ✅**（新增 adj568 六条 + adj569/adj570/adj571/adj572/adj573/adj574 各条，
并更新 adj530/adj540/adj544/adj546/adj556/adj557/adj558/adj561/adj563 等因签名或列表口径改动而失效的旧断言）；
桌面端 `cargo check` 通过；真机（打包 `ijipu.exe` + CDP）分三轮验证共 **15/15 + 10 档顶栏宽度 + 3 档列表宽度**，
并出截图目视（两行布局、过滤行左移、顶栏顺序）。

## [0.29.0] — 2026-09-21（底栏页签图标全面设计图化 + 「关于」内容狂闪修复 + 点视界外的页签自己滚进视界；MINOR 级）

> 主题：三件事——① 底栏**最后两个字符图标**（告警 `⚠` / 关于 `ⓘ`）换成设计图，至此
> **7 个页签全部是设计图标**、字符兜底分支**从代码里删净**（`E-2026-268`）；
> ② 修掉「关于」页签在编辑区列宽 ≈880px 时的**内容狂闪**——dock 滚动条 ↔ 可用宽 ↔ 内容软折行
> ↔ AUTO_FIT 高度的**四方互锁回路**，一行 `scrollbar-gutter: stable` 根治（`E-2026-269`）；
> ③ 补上"**当前面板的页签要自己滚进视界**"（`E-2026-270`）——这一条**第一次修错了地方**
> （只挂在页签自己的 `onClick` 上，而用户的真实入口是**顶栏/菜单**，那条路根本点不到页签），
> 用户复测"我测试是没有实现"后重做，并在真机复测中又抓出**两个连锁 bug**（箭头增删导致
> tabstrip 宽突变 21~42px 推翻刚对齐的位置 / 点已激活页签不触发对齐），最终 390px 视口
> **14/14 通过**。
> 共 **3 项（`adj565`–`adj567`）**、**3 条排错（`E-2026-268` ~ `E-2026-270`）**；**不涉及引擎改动**
> （`obsidian-ijipu/vendor/engine` 不同步，插件版本不动）。

### 变更

- **「告警」「关于」页签改用设计图标；字符兜底**整体删除**（`adj565`，E-2026-268）**——用户要求
  "关于、告警按钮图标使用 `public/icons` 里的 png 文件"：告警从 `⚠`、关于从 `ⓘ` 换成
  `public/icons/告警.png` / `关于.png`。至此底栏 **7 个页签全部是设计图标**，于是把 `glyph` 字段与
  `t.icon ? <ToolIcon/> : t.glyph` 那条分支**一并删掉**（`icon` 在类型上变为**必填**），
  从结构上杜绝"再借某个字符当图标"（与 adj458 删掉 `rotate` 复用同一思路）。
  **用户给的这张 `关于.png` 混了灰值**（形状像素 7 种颜色，集中在 `50,50,50`~`55,55,55`）——
  图标走 CSS mask **只取 alpha**，所以屏幕上肉眼看不出差别，但它破坏"图标集统一纯黑"的口径
  （adj457/458）且 smoke 有逐张断言 ⇒ 按老办法**归一化为纯黑**：只改 RGB、**不动 alpha**
  （验证方式：归一化前后"有形状像素数"完全一致，307 → 307）。真机 CDP 实测 7 个页签
  全部 16px 的 `ToolIcon`、图标位**无任何字符残留**、`mask` 分别指向 `告警.png` / `关于.png`，
  并出 3 倍（整条栏）与 8 倍（两个页签）截图目视确认线稿风格一致。

### 修复

- **「关于」页签内容狂闪——`.tool-dock-body` 加 `scrollbar-gutter: stable`（`adj566`，E-2026-269）**——
  用户在编辑区列宽 ≈ 880px 时点到「关于」后内容**一直闪**（调宽/调窄都不闪），且自己定位到
  "**换行与不换行之间闪**"。按其跑的诊断片段实测：`dockH` / `paneW` / `taClientH` **三者同步跳 89 次
  / 120 帧**，而 `taScrollH` 始终不变（**不是**内容长高）、`gutterW` 恒 46（也不是 gutter）。
  真相是**四方互锁回路**：`.tool-dock-body` 的垂直滚动条出现/消失 ↔ 面板可用宽 ↔ 内容软折行
  ↔ AUTO_FIT 高度。修法是**一行 CSS**：`scrollbar-gutter: stable`（永远预留滚动条宽度 ⇒
  clientWidth 不再跳 ⇒ 回路断开）。因依赖用户的字号/缩放/字体把临界推到 880，**本机 6 组探针都复现不到**，
  是用户跑诊断片段拿到的决定性证据（诊断片段留在 `.ui-preview/_diag_about_flicker.txt`）。
- **点了视界外的页签后，页签自己滚进视界（`adj567`，E-2026-270）**——用户反馈"设置在页签视界外时，
  我点了设置、内容打开了，**但设置页签还在视界外**"。面板切换的入口（顶栏按钮 / 菜单 / 状态栏 /
  快捷键）原先**只**调 `setDockPanel`，而页签栏是横向滚动容器 ⇒ 内容切了、页签看不见。
  修法：对齐函数 `alignActiveTab` 由**两处**调用——`dockPanel`/`dockOpen` 的 effect（覆盖
  顶栏/菜单/状态栏/快捷键这一整类入口）+ 页签自身的 `onClick`（覆盖"点的是**已激活**页签"，
  此时 `dockPanel` 没变、effect 不跑）；按 `data-key` 找 DOM 后比较它与 tabstrip 的
  `getBoundingClientRect()`，**就近**对齐（左越界贴左缘 / 右越界贴右缘 / 已在视界内不动），
  用**绝对** `scrollTo` + `behavior:'auto'`（幂等、不受平滑动画干扰）而非 `scrollBy`，
  更不是 `scrollIntoView`（后者会连祖先 `body`/`.app` 一起滚）；末尾 `setTimeout(pass, 60)`
  做**一次**幂等补正、**不做循环**（不与用户手动滚动打架）。⭐ **第一次修错了地方**：只写在页签
  `onClick` 里，而用户是**从顶栏打开的**（页签在视界外、根本点不到）⇒ 用户复测"没有实现"；
  重做时又在真机复测中抓出两个连锁 bug——**箭头按"该方向还有内容"增删会让 tabstrip 宽突变
  21~42px**（把刚对齐好的页签又挤出去），改为**一旦溢出两个箭头就始终占位、只切 `visibility`**；
  以及**点已激活页签不触发对齐**（`dockPanel` 没变），由页签 `onClick` 补调解决。
  真机 CDP 390px（溢出 152px）**14/14 通过**：从顶栏打开视界外的「设置」→ 页签自己滚入视界；
  滚到最右点「工作区」→ 左缘对齐、`scrollLeft` 归 0；滚到最左点「关于」→ 右缘对齐；
  点已在视界内的页签 → `scrollLeft` 不变；**任一滚动位置下 tabstrip 的 `left/right/width` 恒定**。

### 排错

- `E-2026-268` ~ `E-2026-270` 共 **3 条**：**图标混灰值肉眼看不出来但口径已破**（mask 只取 alpha；
  归一化**只改 RGB 不动 alpha**，用"形状像素计数守恒"验证；脚本要幂等）/ **"内容在闪"可能是
  布局回路而非渲染 bug**（`overflow-y: auto` 的滚动条出现/消失 = 隐形宽度跳变，与内容软折行、
  AUTO_FIT 高度互锁 ⇒ 统一加 `scrollbar-gutter: stable`；这类问题**写文本断言完全抓不到**，
  只能靠用户跑诊断片段拿到"数值在两组之间反复跳"的证据）/ **"点了它但它自己还看不见"是一类独立
  UX 缺陷**（可滚列表/标签栏必须显式"把选中项滚入视界"；`scrollIntoView` 会滚祖先，要手算
  `scrollTo`；⭐ **CDP 假阳性**：脚本点 DOM、用户点屏幕，测试必须复现**用户的真实入口**；
  ⭐ **不要写"随状态增删的占位元素"**——元素出现/消失本身就是宽度突变，会推翻刚刚算好的位置）。

## [0.28.3] — 2026-09-21（底栏「导入」页签 + 页签箭头/滚动修复 + 字体折叠不再消失；PATCH 级）

> 主题：四件事——① **修好一条"从交付起就是死的"功能**（底栏页签的 `<` `>` 箭头与横向滚动，
> 真机 A/B 实测确认，见 `E-2026-264`）；② 把「粘贴源码导入」搬进底栏（新增「导入」页签，
> **排在工作区之后**，用户要求）；③ 顶栏**字体按钮沉入「更多」后不再消失**，并顺带修掉两处
> "模态早已迁走、调用还在"的**死接线**；④ 滚动指示按钮与「导入」页签**换成设计图标**
> （`左.png` / `右.png` / `导入.png`，不再用 `‹` `›` `⤓` 字符，见 `E-2026-267`）。
> 共 **4 项（`adj561`–`adj564`）**、**4 条排错（`E-2026-264` ~ `E-2026-267`）**；**不涉及引擎改动**
> （`obsidian-ijipu/vendor/engine` 不同步，插件版本不动）。

### 新增

- **底栏新增「导入」页签（`adj562`，E-2026-265）**——「粘贴源码导入」（adj406 引入，手机端绕开
  系统文件选择器对 `.jps` 不友好的兜底入口）从**弹窗**迁入底栏 dock，页签**紧跟在「工作区」之后**
  （用户要求"就在工作区后面加一个「导入」页签"）；顶栏菜单「粘贴源码导入」改为**开关该页签**。
  粘贴框做成"**吃掉剩余高度**"：dock 往上拖时框跟着变高，长源码不必在小框里来回滚。
  弹窗那条路**整体下线**（`ModalKind` 里不再有 `pasteImport`），避免"弹窗 + 页签"两条路并存。

### 变更

- **滚动指示的 `<>` 按钮与「导入」页签改用设计图标（`adj564`，E-2026-267）**——用户要求
  "滚动指示的 `<>` 按钮图标使用 `public/icons` 下的 `左.png` / `右.png`，导入标签图标使用 `导入.png`"：
  · 底栏页签区的左右翻看按钮（adj556）与**输入条的左右翻看按钮（adj553）**都从 `‹` / `›` 字符
  换成 `<ToolIcon name="left|right" size={14} />`（两处观感一致）；· 「导入」页签从 `⤓` 字符兜底
  换成 `icon: 'import'`（`导入.png`）。三张 PNG 同步登记进 `ui/toolIcons.ts` 的 `ICON_FILES`
  **与 `public/sw.js` 的预热清单**（顺序必须一致，smoke 有断言；该清单历史上漂移过两次，
  漏登记会让 PWA 离线时图标空白）。新图标经像素体检为合规（32×32 RGBA、形状像素**只有一种颜色
  `0,0,0`**、alpha 均值 216.9，与 `工作区.png` 的 209.7 同级）⇒ **无需归一化处理**，
  重新构建让 `dist/` 用上新文件即可（真机 CDP 实测：按钮内是 14px 的 ToolIcon、
  `mask` 指向 `/icons/左.png` / `右.png` / `导入.png`、资源 200 且字节数一致）。

### 修复

- **底栏页签的 `<` `>` 箭头与横向滚动「从来没生效过」（`adj561`，E-2026-264）**——用户先报
  "手机端页签过多时没显示箭头，PC 端有"，再报"**PC 端发布的版本里也没有**"；第二条推翻了
  "平台差异"这个假设。真因是那个负责"算溢出 + 挂 `scroll`/`wheel` 监听 + 建 `ResizeObserver`"
  的 `useLayoutEffect` 依赖写成了 **`[syncTabOverflow]`**（`useCallback(…, [])` ⇒ 引用永久稳定）
  ⇒ **整个 effect 只运行过一次**，而那一次发生在应用启动、**底栏关闭**时（组件走
  `if (!dockOpen) return null`，`.tool-dock-tabstrip` 不在 DOM）⇒ `tabstripRef.current === null`
  ⇒ 第一行就 return ⇒ 箭头状态、滚动监听、滚轮转横向、尺寸观察**全都没装上**。PC 上偶尔"看起来有"
  只是因为切视图/分屏会让 `ToolDock` 重挂载、恰好那次底栏开着。
  修法：① 依赖补 **`dockOpen`**（底栏一开就重跑，此时 DOM 已挂载）；② `ResizeObserver` 从
  "只观察容器"扩到 **"容器 + 每个页签"**（页签内容变宽时容器盒宽不变、`scrollWidth` 却变了，
  只盯容器收不到回调），并补 `fonts.ready` / 首帧 `rAF` / `window.resize` / `MutationObserver`；
  ③ `setTabOverflow` 改**同值短路**，避免箭头出现/消失导致的额外重渲染。
  **真机 A/B**（headless Chrome 153 + CDP，真实点击打开底栏）：手机 390 溢出 72px 时修复前
  `arrows=[]` 且滚轮无效、修复后 `["›"]` 且滚轮把 `scrollLeft` 推到 93、箭头变 `["‹"]`；
  PC 420 同理（50→71px）；PC 620/1280 **真的放得下 6 个页签** ⇒ 无箭头是**设计正确**而非 bug。
- **顶栏「字体」按钮沉入「更多」后消失（`adj563`，E-2026-266）**——`isApplicable` 里 adj407 留了一条
  `k === 'font' ? !isNarrow : true`：`isNarrow`（视口 ≤1024px）时字体被判"不适用"，而
  **「更多」下拉的 `hiddenList` 也按 `isApplicable` 过滤** ⇒ 它**在顶栏和「更多」里同时消失**
  （用户看到的"沉到更多里就隐藏了"）。现在字体**永远适用**：放得下留在顶栏（带字体下拉）、
  放不下就走正常折叠链**进「更多」**（下拉里那项点击打开「设置」底栏）。
  **真机 A/B**：360–560px 六个宽度，修复前 **0/6**（顶栏无、更多里也没有），修复后 **6/6**
  （更多里有「字体」，点击真的打开设置底栏）。
- **两处"模态已迁走、调用还在"的死接线（`adj563`，E-2026-266）**——`ModalKind` 里一直躺着
  `about` / `pageConfig` / `playback` / `export` 四个"早已迁入底栏 dock、却仍留在联合类型里"的残留，
  于是下列调用**能通过类型检查、运行时却什么都不发生**：
  · 「更多」下拉里的**字体项** `openModal('pageConfig')`（页面设置在 adj462 已迁入底栏）；
  · **Ctrl+Q**（菜单上印着的试听快捷键）`openModal('playback')`（试听同样在 adj462 迁入底栏）。
  两处都改为 `toggleDock(...)`；并把 `ModalKind` **收窄为真正还有渲染分支的 6 种**
  （`samples` / `shortcuts` / `manual` / `syntax` / `donate` / `voicePicker`）——收窄后这类调用
  **直接编译报错**（本次收窄当场又抓出 `PreviewPane` 里一处 `modal === 'playback'` 的失效判据，
  已按"只认底栏试听页签"简化）。

### 排错

- `E-2026-264` ~ `E-2026-266` 共 **3 条**：**"依赖了一个恒定的回调"= 高危写法**（`useCallback(fn, [])`
  放进 effect 依赖等于没依赖，真正的触发条件必须显式列出）/ **条件渲染 + 副作用读 DOM** 的经典陷阱
  （组件早退 `return null` 时 ref 是 null）/ **文本断言证明不了运行时生效**（交互类改动必须真机点一次）/
  **"平台差异"是危险先验**（先怀疑时序/挂载差异）/ 迁移一个模态到 dock 时要**同时**改入口、删渲染分支、
  收窄类型，否则留下"点了没反应"的死接线（编译器能帮上忙：类型收窄当场抓出第 3 处）。

## [0.28.2] — 2026-09-21（dock 三处收口：告警 5 行 + 工作区 5 项 + 页签始终显图标且可滚动；PATCH 级）

> 主题：底栏 dock 的一轮**高度/可读性**收口——把 0.28.0/0.28.1 沿用下来的几条"近似值 / 临时方案"
> 替换成与用户口径一致的精确算式，并修掉一条**窄屏看不见、鼠标够不到**的真 bug；
> 另补 **工作区"新建目录"的文案 + 行为**（`adj558`，E-2026-261）、**设置面板预览即时更新**
> （`adj559`，E-2026-262）、**触屏拖动 tabstrip 不再误选中非当前页签**（`adj560`，E-2026-263）。
> 共 **7 项（`adj554`–`adj560`）**、**7 条排错记录（E-2026-257 ~ E-2026-263）**；**不涉及引擎改动**
> （`obsidian-ijipu/vendor/engine` 不同步，插件版本不动）。

### 新增

- **告警建议档 5 行（`adj555`，E-2026-258）**——按用户口径"2→5 行"，并显式定义新规则
  **「≤ N 按实际、> N 按 N 封顶」**：0/1/2/3/4 条按内容自然高收缩、5 条 = 156px、≥ 6 条统一按 5 行（156px）
  封顶后由列表内部滚动查看。同一份常量（`PROBLEMS_MAX_VISIBLE_ROWS = 5`）控制建议档行数 / 兜底高度 /
  内容 cap 三处，smoke 新增 n=4/5/6 三档边界断言钉死"≤N 不放大、>N 封顶"。
- **底栏页签左右翻页箭头 + 滚轮转横向（`adj556`，E-2026-259）**——页签**始终显示图标**
  （窄屏不再 `display:none` 隐藏 adj540 那条临时方案），靠 `.tool-dock-tabstrip` 横向滚动兜底；
  PC 端补全鼠标路径：滚轮转横向（adj553 同款三条：不劫持触摸板横向 / Shift+滚轮）+ 左右两端箭头
  按钮 `‹ / ›`（只在"该方向还有内容"时才渲染，滚到尽头就消失），与输入条 adj553 那套操作保持一致。

### 变更

- **工作区窄屏建议高度 = 列表 5 项 + 面板头（`adj554`，E-2026-257）**——替换 adj540 沿用下来的
  `settingsDefaultH + 44px` 近似：窄屏改为按"chrome + pane padding + 实测面板头 + 8px gap + 5×实测行高
  + list padding/border"精确算出，行高 / 面板头用 useState 实测（空目录 fallback 36/28），**宽屏口径不变**
  （仍走 `maxH()`）。同时把 `defaultH` 模块级函数的参数扩成 6 个（传入 `workspaceRowH`/`workspaceHeadH`），
  避免模块级函数误读组件局部状态（顺手堵一个潜在坑）。
- **底栏三个固定按钮"在 `.tool-dock-tabstrip` 之外"是结构性约定（`adj557`，E-2026-260）**——
  原本 `.tool-dock-collapse` / `.tool-dock-size-btn` / `.tool-dock-close` 三者就是 tabstrip 的**兄弟节点**，
  本轮新增 smoke 断言用正则截取 tabstrip 块并断言这三个 className **不在块内**，把这条"为什么是兄弟
  而不是子节点"钉死——避免后续重构把它们误包进去、被页签溢出顶走（adj525 同款教训再次固化）。
- **工作区"新建夹" → "新建目录"（`adj558`，E-2026-261）**——文案统一为"目录"（"夹"偏口语，
  "文件夹"在 notice 里也改成"目录"）；同时创建完成后**自动进入**新目录（与文件管理器一致），
  不再停在父目录让用户再点一次进去。空目录里 "当前目录为空" 占位 + 操作▾ 的「新建」「另存」
  立即可用，省一次手动导航；smoke 用假 FSA 端到端验证 `createSubdir` 后 `readDirEntries` 立刻看到
  新条目（不依赖缓存重建）+ 同名重复创建抛 `EXISTS`。
- 告警建议高度**新口径**：adj524 的 4 行 → adj555 的 5 行（全局生效；宽屏空间富余，多 1 行无副作用）。
- 文档：告警面板"内容自然高"算式（`problemsContentHeight`）+ `cap` + 常量三处 doc 都写明
  「≤ N 按实际、> N 按 N」（`ui/dock/problemsHeight.ts`）；`ToolDock` 的相关注释（5 处）同步。

### 新增

- **设置面板调整预览即时更新（`adj559`，E-2026-262）**——用户在「字体」「谱面」标签里改任何
  字段（字体名 / 字号 / 边距 / 行距 / 布局模式 / 歌词压缩等）都通过 `updateDraft → setPageConfig(_,
  false)` 走**预览层**临时应用到 `docStore.pageConfig`；smoke 新增 8 项断言把"数据层
  + 渲染层"端到端钉死——`setPageConfig` 后 store 立即反映 + `layoutScore`/`renderScoreToSvg`
  立即用新值出 SVG（含新 `font-family` / `font-size`），避免后续有人把"预览态"误改成"不更新"。

### 修复

- **窄屏页签图标被藏 + PC 端看不到也够不到后面页签（`adj556`，E-2026-259）**——adj540 为"窄屏 6 个页签
  整栏放下"那条临时方案 `display:none` 隐藏了图标（用户反馈"图标被藏了不容易分辨"只是表象，深层问题是
  PC 端既看不到"后面还有页签"、鼠标滚轮又只驱动纵向滚动、没有箭头翻页）；本轮**彻底去掉那条兜底**，
  让图标准时显示，靠 tabstrip 横向滚动 + 滚轮转横向 + 翻页箭头三件套兜住视界外的页签（与输入条 adj553
  完全同套路）。
- **工作区窄屏"5 项 + 面板头"算式（`adj554`，E-2026-257）**——旧 `settingsDefaultH + 44px` 的 hack
  在两个方向都不准：① 44 是凑出来的，没对应任何真实结构；② 用的是设置面板的 `rowPitch`（≈29px），
  不是列表行高（≈36px），数值错位；改用 `.ws-list .ws-row` 与 `.ws-head` 实测值精确算，实测不到位前
  用 `*_FALLBACK` 兜底、到位后覆盖（首次空目录打开不崩）。
- **工作区创建完目录后找不到（`adj558`，E-2026-261）**——旧代码 `createWorkspaceDir(path, value)`
  成功后 `refresh(ws, path)` 仍**停在父目录**，用户既看不到父目录列表刷新（新目录没出现），
  也没自动进入新目录（位置记忆还停在父目录），"新建"动作像是**凭空消失**了；用户的两条反馈
  （"默认应该是进入创建好的目录" + "创建完目录后没有刷新，找不到新创建的目录"）实际上是同一个 bug
  的不同侧面——父目录的 listing **技术上**有刷新（`refresh` 被调了），但用户**视觉上**根本看不到那个
  新条目（因为他预期自己应该"进去了"）。修法：把 `refresh(ws, path)` 改成
  `refresh(ws, [...path, value])`——`refresh` 内部走 `resolveDir` 按 segs 走到底层
  `getDirectoryHandle`，新目录句柄即时生效（实测假 FSA 端到端验证 + 同名重复抛 `EXISTS`）。
- **触屏拖动 tabstrip 时非当前页签呈"选中态"（`adj560`，E-2026-263）**——用户在手机上拖动
  页签区横向滚动时，**最先按下的页签**被 `.tool-dock-tab:hover` 描边 + 染色（触屏 `(hover: none)`
  在按下时也会触发 `:hover` 且**粘住不放**），视觉上与真正的当前页签 `.is-active` 重合，
  看起来"两个页签同时被选中"——其实是误选。修法两步：
  ① **把 `:hover` 高亮收窄到 `@media (hover: hover) and (pointer: fine)`**——只有真正能 hover
  的设备（鼠标 / 触控板）才看 hover 高亮，触屏直接不触发；
  ② **`.tool-dock-tabstrip` 声明 `touch-action: pan-x`**——告诉浏览器"这是横向滚动容器"，
  按下 + 横向移动直接判为滚动，**不冒泡到子按钮的 `:active`**，拖动过程中没有任何页签
  看起来"被选中"。smoke 钉住两条 CSS 契约，避免后续重构把它拆出 `@media`。

### 排错

- `E-2026-257` ~ `E-2026-263` 共 **7 条**：adj540 的 `+44px` 近似 + 用设置面板行高算工作区列表（数值错位）
  / 告警"建议档行数"既是兜底又是 cap（多处共用同一常量，要新规则必须三处一起改 + smoke 钉死边界）/
  窄屏 `display:none` 隐藏图标（adj540 凑宽度留下的临时方案，PC 端够不到后面页签的根因之一）/
  三个固定按钮的兄弟节点位置是结构性约定（不是巧合，误改会被页签顶走，重蹈 adj525 覆辙）/
  工作区"新建"操作位置没变（用户看不到新目录 = 父目录列表与视觉预期都不一致的两面性）/
  设置面板"预览态"——确认数据层 + 渲染层完整闭环（避免后续重构把"预览态"误改成"不更新"，用户调字体看不到效果）/
  触屏 `(hover: none)` 也触发 `:hover` 且粘住 + 没有 `touch-action: pan-x` ⇒ 拖动 tabstrip 时
  最先按下的页签被 hover 染色，与 `.is-active` 重合造成"误选中"。

## [0.28.1] — 2026-09-21（宽屏拆分底栏归属 + PC 输入条可横向翻看 + 打包自检钉住快捷方式；PATCH 级）

> 主题：0.28.0 之后的三处**收口**——两个"看着能用、真用起来缺一条路"的界面问题（宽屏左右拆分时底栏横跨整窗、
> PC 上输入条排不下就再也够不着后面的按键），加上把**用户关心却没人守着**的快捷方式中文名/备注钉进发布前自检。
> 共 **3 项（`adj551`–`adj553`）**、**3 条排错记录（E-2026-254 ~ E-2026-256）**；**不涉及引擎改动**
> （`obsidian-ijipu/vendor/engine` 不同步，插件版本不动）。

### 新增

- **输入条溢出时的左右翻页箭头（`adj553`）**——只在 `.pad-scroll` **确实溢出**时才出现，按一屏 80% 翻页；
  目的不只是"能用鼠标翻"，更是让「后面还有按键」这件事**看得见**（此前只有手机能滑、PC 只能猜）。
  箭头放在 `.pad-scroll` **之外**，不改动「撤销 → 重做 → 分隔点 → 主键组」的既有次序。

### 变更

- **宽屏左右拆分：底栏 dock 成为「编辑区的底栏」（`adj552`，E-2026-255）**——布局改为
  「左：预览（**通高到底**）｜右：上编辑 / 下底栏」，底栏只占编辑那一侧，与编辑列左边界和宽度
  **逐像素对齐**；**窄屏 / 上下拆分 / 纯编辑 / 纯预览一律不变**（底栏仍在窗口底部、整幅宽度）。
- **打包自检钉住快捷方式名与备注（`adj551`，E-2026-254）**——`check:installer` 新增 8 条断言：
  中文名与备注**逐字**比对、`nsis/hooks.nsh` 必须被 include、钩子必须挂在 `NSIS_HOOK_POSTINSTALL`
  与 `.onGUIEnd` **两个时机**、钩子里的 exe 名/AUMI 与本次构建生成的一致；自检输出里直接打印名称与备注，
  发布时肉眼可复核。**只改自检脚本，不改安装器行为。**

### 修复

- **PC 端输入条显示不下就"没有办法"（`adj553`，E-2026-256）**——`.pad-scroll` 虽是 `overflow-x: auto`，
  但**藏了滚动条**（`scrollbar-width: none`）且没有任何滚轮/拖拽处理 ⇒ 鼠标滚轮只驱动纵向滚动，
  PC 上既看不到"后面还有按键"、也没有可用的滑动方式（手机端可触摸滑动，故一直没暴露）。
  现在滚轮在**确实溢出**时把 `deltaY` 投给 `scrollLeft`（触摸板横向滚动与 Shift+滚轮**原样放行**，
  不劫持正常滚动），并补左右箭头按钮（`ResizeObserver` + `scroll` 监听实时同步两端可用状态）。

### 排错

- `E-2026-254` ~ `E-2026-256` 共 **3 条**：把"用户报的**旧**快捷方式"当成安装器 bug（先查清归属再决定改不改代码）/
  弹性横排里**直接并列**子元素会被挤成 **0 宽**（拆分布局里嵌套列必须显式建列容器）/
  "藏了滚动条"等于**没有滚动入口**（溢出可达性要按输入设备分别验，不能只看手机）。

## [0.28.0] — 2026-09-20（**工作区=文件夹即谱夹** + 底栏展开/收起 + 一批交互与性能修复；MINOR 级）

> 主题：手机端"**选一个文件夹当工作区**"从"可用"打磨到"敢用"——绑定带身份（不会再写错文件）、
> 位置记忆（四条进入路径都回到上次的目录）、过滤提速（5550 份谱从 27 秒到秒开），
> 以及面板交互的一轮**用户驱动重排**；桌面端顺带修好 `.jps` 关联打开与安装后白屏。
> 共 **17 条排错记录（E-2026-237 ~ E-2026-253）**、约 30 个文件；**不涉及引擎改动**
> （`obsidian-ijipu/vendor/engine` 不同步，插件版本不动）。

### 新增

- **工作区 = 文件夹即谱夹（`adj540`，E-2026-241/242/243）**——底栏 dock 新增「工作区」页签（**排第一**，图标
  `public/icons/工作区.png`）：一次授权后，**打开 / 保存 / 另存 / 新建 / 新建文件夹 / 改名 / 移动 / 删除**
  都在这个文件夹里完成，**支持子目录**。手机端「打开 / 保存」默认走工作区（不再撞系统文件选择器对 `.jps`
  的不一致行为与"点了没反应"）；iOS / Firefox 没有 `showDirectoryPicker` ⇒ 面板**明确提示不支持**并保留原路径。
  可行性来自真机探针实测（Chrome 151 / Android 10，见 `docs/DESKTOP-ASSOC-AND-ANDROID.md` §3）⇒ **不需要 Android 壳**。
- **过滤框（`adj540`）**——列表默认**层级浏览**；一输入过滤词就把**整个工作区（含子目录）**符合条件的 `.jps`
  收成**平坦列表**（每行标注所在目录，点一条**直接打开**并收起底栏）；支持 `*` `?` **通配符**，
  旁边另有**一键 `*`** 列出全部（再点一次清空）。
- **底栏展开 / 收起（`adj541`）**——底栏收起时，编辑区**行号栏位置**浮出「展开底栏」按钮（不遮代码内容、
  且位于输入条**上方**不占其位置）；底栏页签栏**最左端**是「收起底栏」按钮（点它收起并让悬浮按钮回来）。
- **每个工作区记住目录位置（`adj548` / `adj550`，E-2026-253）**——每切换一次目录就**立即记录**；
  **进入工作区 ⇒ 定位到该工作区的最新位置**（「授权」只是前置条件）：切页签回来 / 收起再展开底栏 /
  切到某个工作区 / **关掉浏览器重开并重新授权**，四条路一致；位置已被外部删除或移动 ⇒
  回到**仍存在的最外层**并提示「上次所在的「A/B/C」已不在，已回到「A/B」」。
- **最近工作区列表（`adj544`）**——一键切回上次那个工作区（顺带解决"重新选同一个文件夹会被当成新工作区"，
  因为 FSA 不提供稳定磁盘路径）。
- **扫描进度与结果封顶（`adj546`）**——索引扫描时显示「正在扫描…已查 N 项 / 找到 M 个 / X.Xs」并**边扫边出结果**；
  命中超过 300 条只渲染前 300 并如实提示（手机上一次画几千行要几百毫秒）。
- **桌面端（`adj538` / `adj539`）**——`.jps` **文件关联 + 双击打开**（含单实例转发与队列回写）；
  快捷方式命名「**i记谱 iJipu**」并写入备注「爱记谱 - 码即成，谱自现，代码式简谱制谱引擎。」，
  右键动词「**使用 iJipu 打开**」。

### 变更

- **面板布局（`adj545` → `adj549`）**——**上面包屑整行**（切换工作区按钮 + 路径），**下面分左右**：
  左 = 目录/文件列表，右 = 固定宽度（过滤 / `*` / `✕` / 操作▾）。目的是让深目录面包屑拿到整个面板宽度。
- **面板交互（`adj540`）**——点名字 = 打开/进入、**点复选框 = 选中**（两件事互不打架）；
  右侧**只留一个「操作▾」**（点它**弹出菜单**再选 保存/另存/新建/新建夹/改名/移动/删除）；
  列表与过滤**都跳过 `.` 开头的条目**（`.git`/`.obsidian` 这类系统目录既不是谱、又会吃光搜索配额）；
  「操作」的下三角改用 **`下.png` / `上.png` 图标**（原 9px 的 `▾` 字符太小）；未勾选时不再显示"勾选后可操作"。
- **行号栏宽度（`adj542`）**——默认**两位数**宽，滚到超过两位数的行号时才加宽（**只增不减**，避免滚动时左右跳动）。
- **切换工作区按钮（`adj543`）**——改成与底栏「收起底栏」按钮**同款样式**（1px 边框 + 7px 圆角 + 主文字色 + hover 三联动）。

### 修复

- **换工作区后按保存会写错文件（`adj544`，E-2026-251）**——绑定从"只有相对路径"改为
  `{ 工作区身份, 相对路径 }` 并**随草稿持久化**；保存前**三道校验**（身份 / 原文件是否存在 / 写权限），
  身份不符**拒绝写盘**并说清"东西在哪 / 为什么没写 / 怎么办"（此前会拿新工作区句柄 + 旧相对路径去写，
  没同名就新建、有同名就**覆盖**）。
- **工作区面板内容一直闪、点目录/文件没反应（`adj540`，E-2026-249）**——`invalidateCache` 是每次渲染新建的
  普通函数却进了 `refresh` 的 `useCallback` 依赖 ⇒ `refresh` 每渲染都变 ⇒ 激活 effect 每渲染重跑 ⇒ **无限刷新循环**。
- **点目录后到列表出来之间"黑的"（`adj547`）**——点目录**同一瞬间**面包屑就变成该目录、列表顶部出现
  「转圈 + 正在进入「X」…」、旧内容变淡；打开文件与读取目标目录同理（不再让用户猜"不能点/没响应/在忙"）。
- **装好的桌面版打开白屏（`adj538`，E-2026-238）**——陈旧的 Service Worker 把旧 `index.html` 变成"毒丸"，
  而页面自救代码正被它自己挡着；改为 Rust 侧**建 WebView 前清理 SW** + `sw.js` 自毁兜底。
- **过滤"每敲一个字就把整棵目录树重走一遍"（`adj543` / `adj546`，E-2026-250/252）**——改为"走一次建索引 +
  内存过滤"，并把索引**落盘**（10 分钟内直接秒开，过期或点「操作 → 重新扫描工作区」才重扫）；
  目录**并发枚举**、进度回调不再拖慢扫描。
- **换工作区 / 重开浏览器后目录位置丢失（`adj550`，E-2026-253）**——授权成功后用的是组件状态 `path`
  （授权视图下它还是空的）⇒ 永远回根目录；改为三条入口共用同一条"定位到最新位置"的规则。

### 排错

- `E-2026-237` ~ `E-2026-253` 共 **17 条**：Tauri NSIS 文件关联的三件漏项 / SW 陈旧缓存白屏 /
  NSIS 中文与快捷方式的五个硬约束 / 临时探针脚本两次自伤 / 移动端"一律降级"的适用范围 /
  FSA 没有 `move()` 也没有回收站 / dock 面板的受限高度链 / CSS 覆盖顺序与图标纯黑口径 /
  二义交互与一列按钮过多 / 弹出菜单的两处坑（dock 裁切、portal 溢出屏幕）/ "没搜到 vs 没搜完" /
  把"旧包"当 bug / 图标加粗把细节糊平与"图标发虚"的三条真因 / 无限刷新循环 /
  过滤重走整棵树 / 绑定缺身份写错文件 / **授权这条入口漏测**。

## [0.27.5] — 2026-09-19（界面一致性微调：按钮高度统一 + 浅深模式反色 + 调整线主题色 + 输入条撤销/重做；PATCH 级）

> 主题：自 0.27.4 起用户连报的几处**一致性**与**可达性**问题——输入条/试听按钮比顶栏高、浅色模式主题按钮几乎看不见、两条调整线
> 在面板里"埋"得太深、撤销/重做在手机端没有入口——共 **5 项（adj534–adj537）**，**全部应用层 + 不涉及引擎**。
> **无新设置、无新变量、无新持久化键**（严格保持 0.27.3 已砍掉的"本机页面设置"分层）。

### 变更

- **界面按钮统一高度（`adj534`）**——顶栏组内按钮、输入条按键、试听面板的播放/停止按钮三者原分别写死 24/30/31px，
  看着高低不齐。**新增共用 token `--jp-btn-h: 24px`**（取自顶栏按钮实测 24px = 上下 padding 4+4 + 12px 字行高），
  三处一律 `height: var(--jp-btn-h)` 引用，**日后改顶栏按钮的内边距/字号时记得同步这个数**（smoke 有断言钉住"三处同源"）。
  顺带修一个潜伏 bug：`.playback-btn` 原写的 `padding: 4px 14px` 一直被文件末尾 `.btn { padding: 6px 16px }` 盖掉（声明更靠后），
  只设 `height` 会被 padding 顶开——现在纵向内边距清零，`height: 24px` 才是真正生效的 24px。
- **两条调整线加主题色（`adj536`）**——`.split-divider` 与 `.tool-dock-resize` 原底色为纯面板色、握把为灰 `--jp-text-muted`，
  在所有主题里都"和边框混在一起、看不出可拖"。改为**两处同一配方**：底色 `color-mix(in srgb, var(--jp-accent) 10%, var(--jp-bg-panel))`、
  居中握把用 `var(--jp-accent)` (opacity .55)，让"可拖区域"在视觉上自成一类；
  hover/按住仍是底色转满强调色 + 白握把（与之前完全一致）。
- **输入条行首插入撤销 / 重做图标按钮（`adj537`）**——手机端不依赖 Ctrl+Z 的入口；放在**最左**（左手拇指第一落点），
  与后面的主键组用分隔点隔开。两个 16px 内联 SVG 图标（不走 `ToolIcon`，因为本轮没有对应的设计图；
  且 SVG 走 `currentColor` 自动跟随按钮文字色，不受字体区别影响——E-2026-234 的同类教训），空栈时 `disabled` 置灰。
  与其它按键一致用 `onMouseDown.preventDefault()` 保住 textarea 焦点（否则手机上点完撤销后编辑器失焦、后续按键落空）。

### 修复

- **设置→主题「深浅模式」选中项在浅色模式下几乎看不见（`adj535`，见 `E-2026-236`）**——
  选中态是「实心强调色底 + 反色字」，但字色**写死成 `#101010`**——只对深色模式成立：
  深色主题 `--jp-accent` 全是亮色（霓虹青 `#00f0ff`…），深字压亮底 ✓；
  **浅色模式**下强调色本来就是深色（黛蓝浅 `#0891a6`…），于是"深字压深底"——无头 Chrome 实测黛蓝浅色下对比度仅 **1.1:1**（等于看不见）。
  改为 `color: var(--jp-bg-panel)`（"面板底色"），两个模式下都恰是强调色反色，**随主题自动成立**，
  不必给 6 个主题 × 2 个模式各写一个字色。实测：浅色 **3.74:1**、深色 **11.73:1**（与改前一致 ⇒ 深色行为不变）。
  顺带（用户同一条要求）把文案「浅深模式」统一改为「**深浅模式**」（设置标签、顶栏 title/aria、更多菜单组标题；
  代码注释与活文档一并更新；`docs/ERRORS-LOG.md` 的**历史条目按"不改写历史"原则保持原样**）。

### 排错

- `E-2026-236`（adj535 浅色模式选中项对比度 1.1:1 的根因：反色字被写死 + 术语不统一 + 修后实测数据）
- `E-2026-235` 仍是 v0.27.4 时的余项（发布流程两次自伤：`write` 覆盖整份文档、`Get-Content` 读 UTF-8 无 BOM 回写乱码）——本轮已按其预防把
  "改已有文档只用 `edit`、追加用临时文件 + .NET 字节流" 写进 `.dsh/skills/版本发布/SKILL.md` §3。

### 验证

- 无头 Chrome + CDP 实测 **三处按钮均为 24px**（顶栏组内 / 输入条按键 / 试听播放停止）；
  输入条整条 41 → 35px。
- 输入条行首 DOM 顺序为「撤销 → 重做 → 分隔点 → 主键组」；空栈 `disabled`，行为 文本 173 → 编辑 179 → 点撤销 **173** → 点重做 **179** ✅。
- 两条调整线：底色 `rgb(20,50,78)`（原 `#161d3a`，明显偏青蓝），握把 `rgb(0,240,255)`（强调色）✅；
  hover/按住行为未变。
- 深浅模式选中项在页面里**用 `getComputedStyle` + WCAG 公式现算对比度**（不再靠肉眼看截图）：
  浅色 **3.74:1**（白字压 `#0891a6`）、深色 **11.73:1**。
- `tsc -b` ✅ / `npm run lint`（0 error，26 warnings == 基线）✅ / `npm run build` ✅ / `npm run smoke` **ALL SMOKE TESTS PASSED ✅**
  （新增 adj534–537 **13 条**断言；另**更新 2 条**钉在旧画法上的断言——adj495/499 的"握把 muted/opacity .6" 现已改为"两条线同款强调色配方"）。
- **不涉及引擎改动**，`obsidian-ijipu/vendor/engine` 不同步；**无新设置、无新持久化键、无新变量**。

## [0.27.4] — 2026-09-19（顶栏重排 + dock 档位左移 + 告警三角字符换 + 新菜单图标；PATCH 级）

> 主题：自 0.27.3 起的三类连续反馈——**顶栏挤在中间、左手够不到档位按钮、告警三角箭头太小**——
> 分别对应一轮调整（**`adj530` / `adj531` / `adj532`**），最后又按"偏大了，改 3/4 大小"微调一次（**`adj533`**）。
> 顺带换了**新的菜单图标**（用户提供）；全部应用层（**不涉及引擎**）。
> 共 **5 项**，全部不引入任何新变量、新设置（**严格保持 0.27.3 已砍掉的"本机页面设置"分层**）。

### 变更

- **顶栏重排成两组：功能组靠左 + 编辑设置组靠右（`adj530`）**——按你给的分组——
  - **功能组（靠左）**：视图 / 排版 / 试听 / 导出 / 主题 / 设置 / 预览比率缩放；
  - **编辑设置组（靠右）**：折行 / 输入条 / 字体 / 字号；
  - **「支持」独立成组、靠右**（优先级里排第 2，正常宽度下不会被折叠；折叠后进「更多」）。
  原顶栏"弹性间距"div 取消（两层弹性叠加打架），改由工具条吃满剩余宽度 + 编辑设置组 `margin-left: auto`；
  两组外框照旧；按钮文字/图标/hover/激活态全部不变。
- **折叠判定抽成纯算式 `src/ui/topbarFold.ts`**：可见优先级（视图 > 支持 > 排版 > 试听 > 导出 > 主题 >
  设置 > 预览比率 > 折行 > 输入条 > 字体 > 字号），窗口变窄时**从末位开始逐个收进「更多」**，
  每收一个就把「更多」自身槽位算进预算；空组不占位、组框开销/间距全部按实测值算。
  注：这是按"从最右端先少显示"的理解来排的——若你要的是"反过来"，只需改 `TOOL_PRIORITY` 这一行。
- **底栏档位按钮从 ✕ 旁边移到页签栏最左端（`adj531`）**——按你说的"手机上左手更顺手、
  也避免误按关闭"：档位与 ✕ 之间隔着整条页签区，✕ 独自留在最右端贴屏边。
  改 DOM 顺序，不做 `order` 反转（视觉 = 焦点序 = 读屏序一致）；两个按钮**仍在可滚页签区之外**，
  `flex: 0 0 auto` 常驻口径不变。

### 修复

- **告警行首三角箭头"太小 / 又偏大了"（`adj532` + `adj533`）**——根因不是字号，是字符本身：
  原 `▸`（U+25B8 **BLACK RIGHT-POINTING *SMALL* TRIANGLE**）是"小号"变体，
  `canvas.measureText().actualBoundingBox*` 实测墨迹/字号 ≈ 0.4×0.33em
  （**18px 字号下只有 7×6px**，36px 也才 12×12——所以 adj515/516/517 三轮调字号几乎看不出变化）。
  换成常规实心三角 `▶`（U+25B6）：**同样 18px 字号墨迹 17×18px**（约 2.5 倍），可见性立竿见影。
  口径不变（仍单字符 + `rotate(90deg)`，收起右指 / 展开下指）。后按"偏大了，改 3/4 大小"
  把字号回收到 **13.5px**（= 18 × 3/4），盒子/展开列刻意不动（盒子是旋转占位 + 点击热区，
  等比缩会把热区一起缩小）；行高实测 21 → 22px，因盒子基线随字号略移，
  而告警面板高度本来就按**实测行高**算（adj528），无写死常量需要同步。

### 其他

- **菜单图标换新（用户提供 `public/icons/菜单.png`，289 → 299 字节）**——处理方式不变，
  `ToolIcon` 同一套 CSS mask 上色，纯黑 + alpha（**adj457 口径由 smoke `[103]` 逐图标守**）；仓库内**只此一份**，
  无插件副本；`dist/icons/菜单.png` 同步更新、已装 PWA 通过 `cache:'reload'` 刷新图标缓存。

### 排错

- `E-2026-232`（adj530 顶栏重排的两处暗坑：视图下拉会被工具条裁切 / 宽度预算子项数重排必须重新数）
- `E-2026-233`（adj531 档位按钮与 ✕ 相邻 ⇒ 手机误触）
- `E-2026-234`（adj532–533 告警三角字符选错 ⇒ 调字号治不好的根因）

### 验证

- 无头 Chrome + CDP **逐宽度实测 21 档**（1400 → 320）：每档「工具条无隐藏溢出（`scrollWidth===clientWidth`）、
  最右子项右缘 ≤ 视口 − 内边距、文档无横向滚动」全过；折叠序列与你的优先级完全一致；
  520/620 档确认"先图标化"后能放回更多按钮；420px 视口下打开视图下拉做四角命中测试，**未被裁剪**。
- 告警面板逐像素扫：箭头墨迹 3×4px（▸ 18px）→ 12×15px（▶ 18px）→ **10×12px 实心**（▶ 13.5px）。
- `tsc -b` ✅ / `npm run lint`（0 error，26 warnings 全在 smoke.mts 既有基线）✅ / `npm run build` ✅
  / `npm run smoke` **ALL SMOKE TESTS PASSED ✅**（新增 `[119]` 20 条 + adj531/533 补充共 22 条断言）。
- **不涉及引擎改动**，`obsidian-ijipu/vendor/engine` 不同步；**无新设置、无新持久化键、无新变量**。

## [0.27.3] — 2026-09-18（dock 修复 + 数值/比例交互调整；PATCH 级）

> 主题：自 0.27.2 起用户连续实测反馈，聚焦两件事——**"dock 高度调不动 / 看着不对"** 与**"数字 / 比例改起来不顺手"**。
> 这次把告警高度改用"条数 × 单行实测"（彻底不读 scrollHeight）、把"按宽度适配"做成双击比率值的瞬时动作（不新增任何状态 / 设置）；
> 顺带把"页签样式对齐顶栏按钮 / 页签区可滚 + 右侧按钮常驻 / 步进钮只在触屏显示 / ✕ 视觉盒子收窄"
> 这类一连串小整理做了。
> 共 **5 项（adj525–adj529）**，全部应用层（**不涉及引擎**）。

### 修复

- **手机端底栏最小化时"页签栏被裁掉"（`adj527`）**——
  "page-sign area too narrow"是**视觉问题**的两个并列根因之一：
  `index.css` 的页签 `padding: 5px 10px`（与顶栏一致）、图标文字间距 5、栏间距 4、栏左右内边距 6
  ⇒ 单签 67px，5 个 351px + 栏开销 ≈ **420px**，手机宽 360/375/390 装不下 ⇒ 必须横滑才见"关于"。
  同时 `padding: 10px 14px` 让 ✕ 视觉盒子在触屏下变 **38px**，与档位钮之间空出一截。改成：横向内边距 **10→7、5→4、6→5**、页签区与按钮间距 4→3，并新增 `@container (max-width: 400px)` 进一步收为 **5px** ⇒ **360px 也能整栏放下 5 个**；
  ✕ 改用 **"小视觉盒子 + 隐形 `::before` 上下扩命中区"**（adj527 另一个根因：横向 padding 会推开相邻按钮）。
  桌面仅保留原生 spinner、步进钮在 `@media (pointer: coarse)` 才显示——观感不变但手机上目标变大。

- **预览缩放实际是"平方关系"，按宽度适配越窄越偏小（`adj531`，与 `adj529` 配套）**——
  `.preview-zoom-scale` 同时声明了 `width: 760×z%` **和** `zoom: z%`；而 CSS `zoom` 会**把元素自己声明的 width 再乘一遍**
  （MDN `zoom` 示例：`width: 25px` + `zoom: 200%` ⇒ 50px）。结果实际渲染宽 = `760×z²`（平方）：
  可用宽 552px 时 z=73% 渲染 **405px**（容器的 73%，越窄差得越多，正是你报的"按宽度算出的差异越大/缩得更小"）。
  改为只声明 `width: 760`（基准宽），缩放全部交给 `zoom` ⇒ 线性，`fitZoomFor(paneWidth) / 760×100` 因此精确。
  拖拽换算 `scale = (PREVIEW_W / page.width) × z%` 用的就是线性模型——说明作者本意就是线性，`width` 上那次乘法是多余的。
  `zoom` 必须保留（虚线线宽 / 播放头等 px 子元素靠它一起缩放）。
  顺带修正了**手动缩放从 adj51 起一直是平方**（50% 实际 1/4、200% 实际 4×）；现在比例=显示宽，名字与含义终于一致。

- **告警面板"从最大切建议"的高度还是不对（`adj528`，同一坑第三次复发）**——
  告警那条 pane 必须"填满 dock"（`.pane-problems` 是弹性列——列表要受限高度才能滚），
  于是 `pane.scrollHeight` 在内容不足以撑满可用高度时等于**可用高度**，被"dock 当前多高"充气。
  `E-2026-226`（`adj523`）那次只覆盖了"有告警且列表已展开"的路径，`if (!head || !list) return pane.scrollHeight`
  这条**旁路**仍会触发——"0 条告警（`.dock-empty` 占位）"和"面板被收起（只剩头部）"两种情况都掉进污染分支。
  这次**换量法**，把告警面板的"内容自然高"拆到独立纯函数模块 `ui/dock/problemsHeight.ts`：
  行数 ← **数据**（`summarizeProblems().total`，不来自布局）；
  单行高 ← 实测 `.problem-line`（**不含**展开的「正确写法」，那是它的兄弟节点）；
  面板头 / `.dock-empty` 占位块 ← 实测各自元素（都是内容尺寸的弹性项）；
  收起态按 `内边距 + 面板头`、0 条按 `内边距 + 占位块`、超 4 行按 4 行。
  **根本不再读任何总量**——无论 dock 多高都一样。`ToolDock` 的高度常量与 cap 算式**一并引用该模块**
  （不抄数字），于是算式可被 smoke 直接断言。

- **"更多"下拉里的预览比率是纯文本 `span`（`adj531`，与 `adj527/529` 配套）**——
  顶栏工具条折叠进"更多"后，"`−`/`+` 步进 + 按住上下拖 + 双击适配"三条路径**全部丢了**（因为那一行被写成了简化版 JSX）。
  改用与工具条**同一个 `ScrubValue` 组件**（拖动 + 双击 + 方向键 + 提示全等值），样式类 `.menu-scrub-val` 保持下拉里的等宽小字号。
  一并补了一条**结构断言**（`<ScrubValue` 共 3 处），防止以后又把折叠版写成了简化 JSX。

### 新增

- **预览比例"按宽度适配"：双击顶栏的预览比率值（`adj529`）**——**不新增任何状态 / 设置 / 持久化键**：
  双击顶栏的预览比率值（更多下拉那处同样可用）→ 现量 `.preview-pane.clientWidth` → 按 `preview/zoomFit.ts` 的反算算出比例
  （(clientWidth − 左右内边距 24×2) ÷ 基准宽 760 × 100，钳到绝对范围 [30,400]）→ 直接写进**已有的** `previewZoom`。
  是一次性"跳到适配值"的动作，**不是**长期模式：之后窗口变宽变窄比例不动（再双击即可）。
  配套把"缩放范围"拆成两层——`PREVIEW_ZOOM_RANGE = [50,200]`（手动 ± / 拖动，**不动既有手感**）与
  `PREVIEW_ZOOM_LIMITS = [30,400]`（"按宽度适配"用 + `setPreviewZoom` 钳制），手动手感与既有边界一点没变；
  窄预览区（手机分屏 ~340px → 38%）和很宽的预览区（4K 全宽 → 388%）现在都能贴合。
  顺带修了 `ScrubValue` 的 ARIA 健壮性（值可能落在手动范围外，`aria-valuemin/max` 按当前值放宽，读屏边界始终自洽）。

### 变更

- **底栏页签区：常驻按钮 + 可横向滚动（`adj525`，用户报）**——
  此前页签与档位按钮 / ✕ 在同一个 `overflow-x: auto` 容器里 ⇒ 页签一溢出，右侧两个按钮被一起推出可视区（要先滑到底才能点 ✕——与顶栏 adj453 "更多/支持"按钮被顶栏顶出视口是同一类 bug）。
  改为两段式：「可滚的页签区」（新类 `.tool-dock-tabstrip`，`flex: 1 1 auto` + `min-width: 0` + `overflow-x: auto`）+ 两个常驻按钮（`flex: 0 0 auto`）。`role="tablist"` 随之移到页签区（它才是页签的容器）。⚠️ 只向上下扩命中区、不向左右扩 —— 向左右扩会吃掉相邻的档位钮命中区。

- **数值统一调节（adj526，用户报手机端数字改不动）**——同一根因有两条，都修了：
  1. **手机端没原生 spinner + 输入即钳制**：新 `NumInput` 改**本地草稿文本**（onChange 只写草稿，**失焦 / 回车**才 commit 钳制）→ 想输 `50` 可以慢慢打到 `50` 再提交，不会中途被弹回。**空串视为放弃编辑**（不会把 `0` 写进配置）。加 `inputMode="numeric"`（手机弹数字键盘）+ `enterKeyHint="done"` + `Esc` 取消。
  2. **`−`/`+` 步进（按住连续）**：新 `useHoldRepeat`（长按 420ms 后每 90ms 一步；松手那次 click 被吃掉）。桌面靠原生 spinner → 按钮用 `@media (pointer: coarse)` **只在触屏显示**（不改变桌面观感）。
  3. **按住数值上下拖（你设想的统一方式）**：新 `ui/numberScrub.ts`（纯换算 `scrubTarget`）+ `ui/numberScrubGesture.ts`（手势 + 两个 hook）。纯函数 = 上拖增大、每 **8px** 一档、横向位移超 24px 转 **×10 粗调**、有范围则钳制、**无范围只做相对增量**（保住"设置里能填极值"的既有口径）。
     触屏**先长按 250ms** 才进入调节（先长按期间位移 > 10px 即判定"滚页面"并放弃，长按成功后挂 `touchmove` `preventDefault`——`touch-action` 中途改不了，`preventDefault(pointermove)` 又拦不住原生滚动，这步是关键）。
     **鼠标无需长按**（按住即拖，桌面更顺手）。接通处：设置里全部数值输入框 + 顶栏预览比率与编辑器字号（新组件 `ui/ScrubValue.tsx`，`role="spinbutton"` + 方向键步进）。
  4. **范围"单一来源"**：新 `ui/numFieldRanges.ts`，谱面字段**逐项引用**引擎 `GUIDE_LIMITS` / `GUIDE_LIMITS_EX`
     （预览虚线拖拽用的同一份范围；adj527 之前预览建议高度随 dock 高度走的真根因 = 抄数字抄出来两份）。
     字号 `EDITOR_FONT_SIZE_RANGE`、缩放 50/200 提为导出 `PREVIEW_ZOOM_RANGE`（adj529 进一步拆成手动 `RANGE` 与绝对 `LIMITS`）。
  5. 文案入 `brand/copy.ts` 的 `numCopy`（步进钮 title / 拖动提示 / 顶栏适配提示）。

- **告警建议档最多 4 行（adj524，用户确认）**——依据是底栏有了高度档位按钮（adj526/adj520），
  "默认多给一点"不再挤占编辑区（嫌高按一下到最小、想更高按一下到最大）。
  0/1/2/3 条告警仍按内容自然高收缩；只有超过 4 条才由列表自身滚动。
  `PROBLEMS_MAX_VISIBLE_ROWS` 一个常量控制建议档行数 / 兜底高度 / 内容 cap 三处，已加 smoke 断言钉住。

## [0.27.2] — 2026-09-18（dock 高度：外壳实测 / 告警滚动修复 / 建议高度去污染；PATCH 级）

> 主题：0.27.1 的档位按钮上线后，用户连续实测报出三处"高度不对"，本轮一次查到底——
> ① 手机端最小档**比页签栏还矮**（外壳高度写死，没跟上触屏加粗的抓手）；
> ② 告警展开「正确写法」后**没有滚动条、内容看不见**（滚动容器没有受限高度链）；
> ③ 建议高度**随"从哪一档切过来"而变**（测量被当前 dock 高度污染）。
> 三处的共同点都是**"某一处的尺寸/取值没有单一来源"**，因此修法统一为"要么实测、要么只有一个定义"。
> 另按用户要求把告警建议档从 2 行放宽到 4 行。共 **4 项（adj521–adj524）**，全部应用层（**不涉及引擎**）。

### 修复

- **手机端底栏最小化时"下压"，最小高度小于页签栏高度（`adj521`）**——用户推测"可能是放大的调整条高度导致的"，
  完全正确：外壳高度写死为 `RESIZE_H(5) + TABS_H(38) = 43px`，而抓手高度其实由 CSS 变量决定，
  `@media (pointer: coarse)`（手机/平板）下 `--jp-resize-h` 是 **14px** ⇒ 真实外壳 = **52px**，
  最小档 43px 装不下"抓手 + 页签栏"，页签栏被 `overflow: hidden` 裁掉 9px。
  现改为**运行时实测**：`useLayoutEffect` 量 `.tool-dock-resize` + `.tool-dock-tabs`，
  `ResizeObserver` 盯住这两个元素（媒体查询改了抓手高度会自动重测）+ `window.resize` 兜底；
  `clampH` / `defaultH` / `settingsDefaultH` / 三档取值 / `aria-valuemin` 一律改用实测的 `chromeH`
  （`CHROME_H` 只作首帧兜底），并删除已无用的 `MIN_DOCK_H` 常量；上限补 `Math.max(maxH(), chromeH)`
  防极矮视口出现"下限 > 上限"的反向钳制。详见 `E-2026-224`。
- **告警展开「正确写法」后内容超过视界却没有滚动条（`adj522`）**——adj510 为了"列表自己滚、头部固定"，
  关掉了 dock 内容区的滚动并给列表加了 `overflow-y: auto`，但**没有给出受限高度链**
  （告警那条 pane 是普通 block，`.problem-panel` 高度 auto）⇒ 列表的 `overflow` 永不触发，
  超出内容被 `.tool-dock{overflow:hidden}` 裁掉——**展开的「正确写法」根本看不到**（比缺滚动条更严重）。
  现：① 告警 pane 改为弹性列容器（与设置面板同一手法）；② 列表 `flex: 1 1 auto → 0 1 auto`
  （按内容取高、不够时可收缩，收缩后滚动条才生效；也保证 `scrollHeight` 恒为内容高，不会污染测量）；
  ③ 头部 `flex: 0 0 auto`（滚到底也能点到"收起"）；④ **删掉**"关掉内容区滚动"的覆盖，恢复 `auto` 作兜底
  （失效模式从"丢内容"降级为"多一条滚动条"）；⑤ 告警的"内容自然高"改由「头部 + 列表 `scrollHeight`」量取。
  详见 `E-2026-225`。
- **建议高度随"从哪一档切过来"而变（`adj523`）**——用户报"从最高切到建议高度并不合适，应该用从最小切过来算出的高度"。
  根因：`pane.scrollHeight === max(内容高, clientHeight)`，而 pane 当时被拉伸到 dock 高度
  ⇒ 从最大切过来时量到的是**拉伸后的可用高度**（≈417px，建议档因此算成 452px），
  从最小切过来时才量到真实内容高。现让 pane **按内容取高**（`flex: 0 0 auto`），
  测量与 dock 高度彻底解耦；设置/告警两条必须填满 dock 的 pane 各自显式覆盖回 `1 1 auto`
  （它们不依赖这个读数）。顺带：pane 尺寸不再随 dock 变化 ⇒ 不再因"拖高度/切档"反复触发测量；
  `flex-shrink: 0` ⇒ 内容过高时由内容区滚动兜底而不是被裁。详见 `E-2026-226`。

### 变更

- **告警建议档 2 行 → 4 行（`adj524`，用户要求）**——依据是底栏有了高度档位按钮：
  "默认多给一点"不再挤占编辑区（嫌高按一下切最小、想更高按一下切最大），
  于是建议档承担"一次看全常见告警量（4 条）"，减少"还得先拖大才看得见"的次数。
  0/1/2/3 条告警仍按内容自然高收缩，只有超过 4 条才由列表滚动。
  （`PROBLEMS_MAX_VISIBLE_ROWS` 一个常量控制建议档行数、告警兜底高度与内容 cap 三处，已加断言钉住。）
- 说明：按用户确认，**"设置/试听/导出/关于的建议高度继续按实测自动适配"**——
  设置 = `6 行 × 实测行高`，试听/导出/关于 = 实测内容自然高，不改为一组写死的常量。

## [0.27.1] — 2026-09-18（dock 高度：拖拽修复 + 档位切换按钮；PATCH 级）

> 主题：把 0.27.0 之后暴露的"**dock 高度调不动**"查到底，并给底栏加一个把高度在三档之间循环的小按钮。
> 三件事连在一起——**修一个真 bug**（除设置外其它页签的手工高度**完全没生效**）、
> **加一个控件**（高度档位单按钮，4 相位循环 `建议→最大→建议→最小`）、
> **统一一处隐式规则**（高度下限原本按面板/告警数给出 0 / 95 / 133 三种结果，现统一为外壳高度）。
> 共 **3 项（adj518–adj520）**，全部应用层（**不涉及引擎**）。

### 修复

- **底栏除「设置」外的页签都无法调整高度（`adj518`）**——用户报"目前除了设置页签是可以调整高度的外，
  其它几个页签都不能调整"。根因在高度取值表达式：AUTO_FIT 面板（告警/试听/导出/关于）走
  `baseH = forPanel(dockPanel)`，**完全绕过**用户拖拽写入的 `heights[dockPanel]`——拖拽值写了、却从不被读取。
  现改为 `baseH = heights[dockPanel] ?? forPanel(dockPanel)`（"用户拖过的值优先"，AUTO_FIT 只负责给出
  **初始**默认高度）；并删掉"切换面板时清掉 AUTO_FIT 面板拖拽值"的那条 effect（保留"重新打开 dock 才清"）。
- **档位按钮只能在两档间切换、没有第三档（`adj520`）**——用户报"现在的高度只能在两段里切换，没有三段切换"。
  三处叠加（详见 `E-2026-222`）：
  1. 循环状态机的三个分支里 `next` **从未被赋值为 `'min'`**（`suggested→max`、`max→suggested`、
     其余→`suggested`）⇒ "最小"这档在代码上不存在；
  2. 就算生成得出，`clampH` 的下限（普通面板 `MIN_H=95`、设置 `MIN_H_SETTINGS=133`）会把它钳回去；
     而告警面板在"无告警"分支给的下限是 **0px**（真到 0 会把整个 dock 连同页签、按钮一起藏掉）；
  3. 设置面板的"建议高度"取 `forPanel('settings')`，而它在宽屏下**等于 `maxH()`**（adj509 为看全左栏
     5 个页签把默认高度拉满）⇒ 三档里有两档重合。
  修法：`min` 改为物理下限 `MIN_DOCK_H = CHROME_H`（抓手 + 页签栏 = **43px**，只留外壳，内容区可滚）；
  `clampH` 下限统一为它；设置面板的"建议"改用 `settingsDefaultH`（6 行 ≈235px）；并夹一道
  `(min+8, max−8)` 把"三档两两不同"变成结构性保证。

### 新增

- **底栏高度档位切换按钮（`adj519/adj520`）**——关闭按钮**左侧**一个按钮，把 dock 高度在三档间循环：
  ```
  打开   建议（图标 上.png）→ 点击1 最大（下.png）→ 点击2 建议（下.png）
        → 点击3 最小（上.png）→ 点击4 建议（上.png）→ 回到点击1 …
  ```
  图标方向 = "点一下会往哪走"（向上＝变高、向下＝变矮）；三档 = `最大 maxH()` /
  `建议 "刚好装下内容"` / `最小 43px 外壳`。实现要点：
  - 循环用**模块级 `SIZE_PHASES` 4 相位表 + `sizePhase` 状态**——序列里"建议"出现两次、两次方向相反，
    只记"当前是哪一档"**推不出下一步**（这正是旧版两段循环的根因），必须显式记住相位；
  - 相位同步**只在手动路径**（拖拽 / 键盘 ↑↓ / PageUp·PageDown）拨，不用 effect 监听高度——
    否则"点击设相位 → 高度变化 → effect 按高度改回相位"会互相触发把循环卡死；
  - 重新打开 dock、切换面板时相位归零；`aria-valuemin` 与 `clampH` 共用 `MIN_DOCK_H` 同一个常量。
  - 图标用 `public/icons/上.png` / `下.png`（新增 `toolIcons.ts` 的 `up: '上'`，
    并同步 `public/sw.js` 预热清单——两处清单漂移有 smoke 断言守着）。

### 变更

- **高度下限口径统一（`adj520`）**——删除 `MIN_H` / `MIN_H_SETTINGS` / `minFor()` 与"按告警条数特判下限"
  的 `noProblems` 逻辑，全部收敛为 `MIN_DOCK_H`。原口径下同一个"能到多小"的问题按面板给出
  0 / 95 / 133 三种答案（还让 ARIA 与实际钳制值不一致），是"最小档到不了"的直接原因；
  统一后"内容不够高"由内容区的 `overflow-y: auto` 兜底，不再用抬高下限来保护内容。
- 鸣谢：本轮三项均由用户实测反馈驱动——"除设置外都调不动高度"、"只能在两段里切换"。

## [0.27.0] — 2026-09-18（dock 二次打磨：底栏页签样式统一、告警自适应、AUTO_FIT 全覆盖；MINOR 级）

> 主题：把 0.26.0 的「dock 入口一切就绪」再收一遍——**视觉一致性**与**自适应高度**两条主线；
> 顶栏按钮、底栏页签、设置面板底部按钮三处样式收紧到同一套（顶栏 `.topbar-btn`），
> 告警面板纳入 AUTO_FIT 并 cap 在「最多 2 行可见」+「少于 2 条按内容自然高收缩」，
> 主题配色、音色库管理两项小幅重排版以获得更一致的体验。
> 共 **12+ 项调整（adj509–adj517）**，全部应用层（**不涉及引擎**）。

### 新增

- **底栏页签样式全面对齐顶栏按钮（`adj509/511/514`，应用）**：
  - **页签按钮**与 `.topbar-btn` 同源——同款 7px 圆角、同款边框/字号/padding（5×10 + 12px + 同款 hover 联动 border+color+background）；页签栏高度固定 38px（不再随拖拽变高，避免"调整线拖动时页签跟着变高"的视觉跳动）。
  - **页签图标尺寸**与顶栏按钮图标一致（`ToolIcon` 默认 size=16；此前 size=14 比顶栏小 2px，"偏虚"，用户报）；`smoke` 断言由 `size={14}` 改为正则 `<ToolIcon name={t.icon} />`，把"对齐顶栏 16px"写进断言。
  - **设置面板底部按钮**（恢复默认 / 保存设置）同样参照顶栏——恢复默认 = 普通顶栏按钮，保存设置 = 顶栏 `.topbar-btn.active-guide` 同款（实心背景板 + 强调色文字 + 强调色边框，hover 用 `filter: brightness(1.05)` 微亮）；特异性 `.tool-dock .pcfg-foot > button.btn`（0,3,1）严格压过全局 `.btn`（0,1,0）——只影响设置面板底部两按钮，不污染其它对话框（试听/关于/捐赠/快捷键）使用的 `.btn`。
- **音色库「指定音色」对话框（`adj509`，应用）**：128 种 GM 音色列表从 `SoundBankPanel` 内嵌展开拆出为独立浮窗 `VoicePickerDialog`；底栏音色库面板改为「音源状态 / 音色启用 / 收藏与音色文件 / 说明」四块小节排版，「全选 / 指定音色 / 全消」三个按钮横排（指定音色按钮用 accent 色突出，作为打开对话框的入口）；对话框按 GM 10 大类分组（钢琴/打击/风琴/吉他/贝斯/弦乐/合奏/铜管/簧管/笛管/合成/民族/打击/音效），含「全选/全消/反选/搜索」快捷操作与每组的「选本组/消本组」；`ModalKind` 新增 `'voicePicker'`。
- **dock AUTO_FIT 全覆盖告警（`adj510`，应用）**——与试听/导出/关于同源，**始终**按"能显示全内容的最小高度"定 dock 高度：
  - 0 条告警 = `dock-empty` 一行文字高度；
  - 1 条告警 = 头 + 1 行；
  - ≥ 2 条告警 = cap 在头 + 最多 2 行的可见高度，**面板内 `problems-list` 自身滚动**查看余下告警；
  - `.tool-dock-body:has(.problem-panel) { overflow-y: hidden }` 关闭 body 滚动，与列表自身滚动不打架。
  - `smoke` 断言 AUTO_FIT = `['problems','tryout','export','about']`。

### 修复

- **无告警时底栏 dock 显示「至少 4 行高度」（`adj513`）**——根因是 `clampH` 用 `MIN_H=95` 作为告警面板的下限，无内容时也被硬撑到 95px。`clampH` 新增第三参数 `noProblems`：告警面板在 `noProblems=true` 时下限改为 0 ⇒ dock 按内容自然高收缩；拖拽/键盘 bump 同步透传，与 dockH 计算保持一致。
- **设置面板左栏页签在宽屏下"滚一档跳 3 个、第三个'音色库'一直显示不到"（`adj509`）**——把 dock 上限从 `min(50vh,420px)` 抬到 `min(55vh,460px)`；宽屏下设置面板默认高度直接取 `maxH()`（用户要求"调大 dock 高度让左栏页签至少显示 3 个"），narrow 时仍走 `settingsDefaultH` 避免矮屏默认过高撑爆视口。
- **告警面板右向/下向三角箭头偏小（`adj512/515/516/517`）**——`▸`/`▾` 两个 Unicode 字符在不同字体下尺寸不一致（用户报"展开后的下方向三角箭头太小"），统一改用同一个 `▸` 字符 + CSS `transform: rotate(90deg)` 旋转成下三角（旋转前后视觉大小完全一致）；glyph 字号从 10 → 14 → 16 → **18px**（按用户连续反馈逐步放大），父按钮容器 flex 0 0 16 → 18 → 20 → **22px** 保证字符旋转后仍居中不抖不偏。
- **告警面板"无告警显示 ≥ 4 行高度"扩展为"少于 2 条告警都按最小高度"（`adj516`）**——`noProblems = problemCount < 2`：1 条告警时仅"头 + 1 行 ≈ 80px"也不再被 `MIN_H` 拉高。

### 变更

- **主题配色列表改为流式单选框（`adj509`，应用）**——`.theme-list` 从 `flex-direction: column`（竖向列表 + 单选色块勾选）改为 `flex-wrap: wrap` 流式布局；输入从 `<div onClick>` 改为 `<input type="radio" name="ijipu-theme">`，行为仍为单选（`setTheme(id)` 不变），视觉与全局页签里的"输入条/折行/排版"等复选框选项统一；选中态用 `:has(input:checked)` 高亮（背景板 + 强调边）；描述 `max-width: 140px` + `text-overflow: ellipsis`，窄 dock 下自动换行。
- **音色库面板重新梳理排版（`adj509`，应用）**——按"音源状态 / 音色启用 / 数据导入导出 / 操作结果 / 说明"五块分节（每块以小节标题明确边界，间距 12px 与「设置 → 谱面」一致），保留「全选/全消」快捷按钮作为「指定音色」对话框里的复选框操作的平级入口；取消内嵌展开的 128 音色列表（避免面板被压高）。
- 鸣谢：本次打磨全部由用户当面反馈驱动——"页签样式虚"、"无告警却显示 4 行"、"三角箭头太小"、"主题配色列表不像复选框"、"音色库要能选具体音色"。

> 主题：四组用户反馈 + 演奏时值规范完整落地——
> **底栏 dock** 的页签懒加载 + 关闭按钮修复 + 页签栏移到底部（dock 高度变化时不再上下找）+ 调整线统一；
> **「关于」对话框迁入 dock** 并修正用户报告的"调整线不统一 / 标题颜色 / 图标贴齐"；
> **播放 / 试听**：点击音符跳转、`&hx` 与 `&bc` 的口径修复；
> **倚音 + 波音** 的演奏时值按用户规范完整实现（adj505/507/508，含力度分级与"短前倚音抢拍前"），
> 引擎改 6 个文件、新增 2 个纯函数模块（`playback/ornaments.ts`、`ui/dragGesture.ts`）。
> 共 **15+ 项调整（adj487–adj508）**，横跨引擎（演奏时值 / 涟音 / 连音合并方向）与应用 UI / 文档口径。

### 新增

- **dock 全套调整（`adj487-adj491, adj495-adj501`）**：
  - 五个面板（告警/试听/导出/设置/关于）改为**全部 `React.lazy`**，首次打开才加载对应 chunk；
    入口 chunk **418 KB → 248 KB（−170 KB / −41%）**，245 KB 的 SpessaSynth WASM chunk 也彻底离开启动路径
    （用户面的"页面拖慢"+"首次打开慢"两条反馈一起解决）。详见 `E-2026-213`。
  - **页签栏移到 dock 底部**：dock 的**底边钉在窗口底部**、顶边随拖拽与各面板默认高度上下移动 ⇒ 页签跟在顶边就得"每次上下找"；
    改为 flex `order`（抓手 0 / 内容 1 / 页签 2），DOM 顺序不变（读屏与 Tab 序不受影响）。
  - **dock 调整线与分屏线统一**：两者共用一个 `--jp-resize-h` 厚度 token，光标都用 `row-resize`，
    背景/边框/握把逐字段对齐；删除窄屏「只把分屏线加粗到 8px」特例，避免鼠标形状/粗细不一致。
  - **`&bc` 修正为"保持音"（`adj496`）**：原补全/文档都写作「波音（横线）」，与渲染代码（保持音 tenuto）矛盾，已纠正并同步 `SYNTAX.md`。
- **关于对话框迁入 dock（`adj492/adj500/adj501`）**：去掉弹窗，改在 dock 内显示品牌块 + 正文 + 署名 + 版本 + 支持作者；
  按用户口径把"标题 / 版本 / '用代码的严谨…' / 支持作者"四行**居中**，图标与标题**贴合成一组居中**（`.about-brand { justify-content: center }`）。
- **波音（mordent）演奏时值（`adj502-adj504`，引擎）**：此前**只画不奏**（`render` 读 `symbols`，`playback/sequence` 不读）。
  新增 `playback/ornaments.ts` 纯函数（`mordentOf/mordentShortMs/neighborDegree/mordentPlan`，已从引擎入口导出，
  插件 vendor 可直接复用）：
  - 每个短音 = `clamp(P/8, 45, 110)ms`；单波音 2 个短音 ≈ P/4、复波音 4 个 ≈ P/2，两者波动速度一致（复只是多波一下）。
  - **不抢太多**：装饰部分最多占 `P/2`，主音至少留一半；极短音符上**复波音自动降级为单波音**（音乐上必然，听感上不损失）。
  - 邻音取**调内二度**、**不继承主音的临时变音**；`7` 上翻八度、`1` 下翻八度。
  - 与**涟音合并**互斥：带波音的音符**自己不能被并进前一个**（必须重新起奏并波动），但**后一个同音可以并进**它（并的是"按住的主音"那段，
    波动短音在开头不受影响）——顺带修了一个老毛病 `(5/&sby 5)` 与 `(3/[3/5/] 3)` "邻居后又弹了一次"。
  - **顺带修了 tokenizer 的潜在 bug**：`3[2/]&sby`（`&` 写在倚音括号**之后**）时 `sby` 此前**丢成独立 decoration**，不挂音符 symbols ⇒ 演奏端读不到。
    现 `graceGroupBeats` 解析完括号后**续接依附音符的 `&` 编码**（`&zkh/&ykh/&hx` 仍独立化）。
- **倚音演奏时值按用户规范完整落地（`adj505/adj507/adj508`，引擎）**：
  - **长倚音 = 本体 ×（附点 2/3、否则 1/2）**：`graceGroupBeats` 借引擎自己的 `tokenDuration` 把 `augmentCount` 抹零（**增时线不计入**）；
    `3[2]` 1/2 主 1/2、`3.[2]` 1 拍 主 1/2、`3 -[2]` 1/2 主 3/2（旧的 `3.[2]` 各 3/4 已不对齐规范，改）。
  - **短倚音 = 主音符因子 × 倚音因子**（`adj507`，用户提出：同样写 `[2/]`，主音符 1 拍还是 1/2 拍，听感不同）：
    主音符因子 — 不带减时线 `1`、有减时线 `1/2`；倚音因子 — 1 条 `1/4`、2 条 `1/8`、≥3 条 `1/16`（封顶）；
    ⇒ `3[2/]` 1/4 拍、`3/[2/]` 1/8 拍（后者恰是前者一半）、`3[2//]` 1/8 拍、`3/[2//]` 1/16 拍。
  - **力度分级（`adj505`，用户选"只做力度区分"方案）**：短倚音（不占强位、重音在主音符上）取 **90%**、长倚音不变；
    逐事件 `gain` 经 `0.5 × gain` → `velocity = round(127 × gain)`，是**真力度差**不是标记。
  - **摆放（`adj508`，用户要求"保证主音符总在拍点上"）**：**短前倚音总是抢在拍前**——主音符保持原时值、稳落拍点；
    时间从**上一个主音符**匀（把它截短，**最多让出一半**安全下限）；前面没时间可借（谱首第一个音）时退回"占拍点、主音符后移"。
    长前倚音仍**占拍点**（拍点上是重音），后倚音占自己主音符尾部（不变）。
- **`dragGesture.ts`（应用）**：抽出 `beginDrag(e, handlers)` 工具，封装 Pointer Events 的 `pointerdown→pointermove→pointerup` +
  `setPointerCapture`，手机/触屏拖拽不再失效（之前的 `mousedown` + `mousemove` 写法在手机上不响应）。
- **OBS-PWA 说明等小幅补全（`docs/DEPLOY-PWA.md` / `docs/VERSIONING.md`）**：把"看 `关于` 里的版本号核对"改成"看底栏『关于』页签的版本号"。

### 修复

- **dock 调整线拖不动（用户报"调整线又拖不动了"）**：实际测试 mouse / touch 两套 pointer 事件序列都正常改分屏比，
  真正原因是**视觉上 5px 细条手指点不中**——手机桌面只要偏离一两像素就落到窗格上变成滚动。改为 `@media (pointer: coarse)` 下
  给调整条一个**放大的隐形命中区**（`::before` ±12px），桌面体验完全不变。详见 `E-2026-208`。
- **dock 关闭按钮（右上角 ✕）点不动（`adj491`）**：根因是 `adj487` 重构时**误删了 `if (!dockOpen) return null` 守卫**（`✕` 把 `dockOpen=false` 但 dock DOM 仍渲染 ⇒ ✕ 被推出可视区外）；
  还原守卫 + 显式注明"不要删"；窄屏下页签栏宽度被 `container-type` 撑到 974px，✕ 在 494px 处（dock 外）不可点，现改用 `overflow-x:auto + flex:0 0 auto` 把 ✕ 收在 dock 内。
- **试听：暂停/停止时点击预览区音符应从该音符起再播放（用户报）**：现有逻辑已支持（点击事件带 `playheadSegs` 的 `noteId` → 从该音符起 `buildPlaySequence` 重算），
  实测点击音符块能正确重启，本轮把"播放位置 / 起奏音符"的耦合文档化（`E-2026-210`）。
- **波音：`3[2/]&sby` 与 `3&sby[2/]` 渲染不一致**：`adj502` 顺带修了 tokenizer 的 `&` 续接后，二者**渲染的 SVG 字节相同**（强等价断言钉住）。
- **涟音 / 连音合并的方向性错误（用户连报两次，`adj503/adj504`）**：
  - `(5/&sby 5)` 此前因"带波音不许被并入"一刀切 ⇒ 第二个 5 又弱响一次。现区分两方向：带波音音符**自己不能并进前一个**（必须重起奏），但**后一个同音可以并进它**（并的是"按住的主音"，波动在开头不受影响）。
  - `(3/[3/5/] 3)` 此前同样一刀切 ⇒ 倚音后又弹了一次 3。**前倚音**可以并入（前倚音在**开头**，合并只延长主音事件，倚音在原位不受影响），
    **后倚音**仍不能并入（占尾部，合并会让它在延长的音里"插一嘴"）。变更记录详见 `E-2026-208`。
- **旧引擎口径：`3. -` 显示为 3 拍（而非 2.5 拍）**：引擎的 `tokenDuration` 是「附点作用在含增时线的整体上」`(1+aug)/2^dim` → `3. -` = 3 拍；
  这条是既有口径未改，"本体 = 把增时线抹零后的引擎值"已正确处理（详见 `E-2026-215`）。

### 变更

- **`docs/SYNTAX.md` §2.5/§2.6 完整重写**（按 `adj505/adj507/adj508`）：长倚音新口径、**短倚音=主音符因子×倚音因子**、
  短/长/后三种**摆放规则**、短/长四种**力度分级**；§2.6 波音新增「演奏时值」子节，`&bc` 改名"保持音"。
- **`docs/ERRORS-LOG.md` 新增 E-2026-208/213/214/215/216 五条**：dock 关闭 + 拆分条命中区（208）、dock 五页签懒加载 + 调整线统一（213）、
  波音 + tokenizer 顺带修复（214）、倚音规范三阶段（215）、短前倚音抢拍前 + 修正 `mainShiftMs` 兜底分支（216）。
- **`scripts/smoke.mts` 新增/调整 ~25 项断言**：`[113]/[117]/[118]/[119]` 段集中收纳本次改动（拆分条命中区、`&bc` 文案统一、
  懒加载触发链、调整线光标/光标关键字、波音整套事件序列 + 八度回卷 + 自动降级 + 连音合并方向、倚音规范新口径 + 借用例、力度分级四向）。
- **以 token 替代字面量**：`--jp-resize-h`（拆条 / 分屏线 / 底栏抓手 三处共用，adj499），下一次改粗细只改一处。

## [0.25.0] — 2026-09-18（多声部占宽元素、谱面自包含、新建模板文件化、底栏设置对齐；MINOR 级）

> 主题：四组用户反馈——**多声部里"无时值但有占宽"的元素**（呼吸记号/括号/滑音/附点）显示不对；
> **"把源码复制给别人效果不一样"**（本机页面设置层作祟，改为"谱面自包含"）；
> **「新建」的模板改为文件驱动**；**底栏设置面板按"当页最长标签"对齐**（含窄栏与浅色主题下的两处渲染缺陷）。
> 共 **8 项调整（adj479–adj486）**，横跨引擎（多声部排版 / 设置分层）、应用 UI 与文档口径。

### 新增

- **多声部里的独立标记与滑音占宽（`adj479`，引擎）**：`&zkh`/`&ykh`/`&hx` 此前在多声部块内
  **算进了拍宽却从不绘制**（写了等于没写，空位照留）；滑音 `&shy`/`&xhy` 是音符修饰符、布局端完全不占宽，
  多声部每拍紧密排布时墨迹压到后一个数字。现改为：标记按源码位置算出「所在拍 + 拍内偏移」，
  拍首的成为该拍**前置占位**（块级取各声部最大 ⇒ 同拍数字仍纵向对齐）、拍中的按「本体游标 / 时值比例」落位；
  滑音墨迹宽度计入音符本体宽（渲染与布局**共用同一份几何** `slideGlyphInk`）；本体宽改为**逐拍归位**
  （首拍 = 数字槽+变音+附点+滑音墨迹、第 i 拍 = 第 i 条增时线、末拍 = 尾部倚音），附点也不再压字。
- **`configCarryover()`「未随谱携带」检查（`adj480`，引擎，新 API）**：列出"生效值与代码默认值不同、
  但谱面 `# jps-config` 没写（或值不一致）"的字段——宿主侧（Obsidian 插件）据此提示
  「本谱有 N 项来自插件设置/frontmatter，复制给他人前请随谱固化」。
- **「新建」模板改为文件驱动（`adj481`）**：模板就是 `src/samples/未命名.jps`（构建期以 `?raw` 内联），
  想改"新建出来的空白谱"直接编辑该文件即可；代码里不再内嵌模板（只留最小兜底）。
- **底栏页签图标改用顶栏同一套设计图标（`adj486`）**：试听/导出/设置三枚页签不再用 `▶/⬇/⚙` 字符，
  改为 `ToolIcon`（`play`/`export`/`settings`，size 14），并按"统一占位 + 居中"重排图标位。

### 修复

- **多声部里「无时值但占宽」的元素显示不对（`adj479`）**：`&hx`/`&zkh`/`&ykh` 现在会正常显示在
  「6 与 5 之间 / 首音符之前 / 末音符之前」；滑音与附点不再压到相邻数字（详见 `E-2026-201`）。
- **声部间距（`height_shengbu`）虚线拖不动负数（`adj479`）**：范围由 `[0,300]` 放宽为 `[-30,300]`
  （−30 ≈ 默认配置下"上下两行内容刚好不压字"的极限），并顺带把声部序号判定下限放宽——负间距会把靠后的
  声部行压到块顶之上，原判定会落空并误判成"单声部行"（详见 `E-2026-203`）。
- **「我把源码复制给别人，别人显示的不一样」（`adj480`）**：根因是**本机页面设置层**——
  `localStorage['ijipu.pageConfig']` 只对"谱面没写的项"兜底，而写入是差量的 ⇒ 复制出去后由**对方的**
  缓存/默认决定；且这一层本身是"脏"的（`setPageConfig` 无论是否持久化都回写整份生效配置）。
  现**取消该层**：生效配置 = **代码默认值 ← 谱面 `# jps-config`**，保存即自包含；旧缓存一次性清理并提示；
  设置面板的「固化到谱面」按钮删除（已无必要）（详见 `E-2026-202`/`E-2026-204`）。
- **底栏设置面板「标题与字段挤在同一行」（`adj483`）**：窄底栏下 `grid-column: span 2` 会在**单列**网格里
  新建**隐式列**，而标题的 `1/-1` 只跨显式列 ⇒ 标题被当成字段格。现把跨格数**钳到当前实际列数** +
  容器宽度变化重测 + 窄栏 CSS 兜底（详见 `E-2026-207`）。
- **浅色主题下部分文本看不清（`adj483`）**：主题属性原先挂在 `.app`（body 的子元素）上，而
  `body { color: var(--jp-text-primary) }` 是在 **body** 处求值的 ⇒ 只能拿到 `:root` 的**深色**默认值，
  "没有显式设色的文本"（如音色库的库名）在浅色主题下继承到深色主题的浅字（实测对比度 1.18 →
  属性改挂 `<html>` 后 **15.13**）（详见 `E-2026-207`）。
- **声部间距在设置里没有入口（`adj479`）**：此前只有预览虚线可拖，现设置 → 谱面 → 间距里补上「声部间距」（详见 `E-2026-202`）。

### 变更

- **设置分层口径（`adj480`）**：`PageConfig` **不再有 L1 层**（应用侧无"本机页面设置"）；
  `docs/SYNTAX.md`（唯一对外口径）、`AGENTS.md` §七、`docs/SETTINGS-AUDIT.md`、`docs/USER-GUIDE.md` 同步改写。
- **底栏「设置」字段布局（`adj482`）**：由"分组一行 + 字段流式排列"改为**按当页最长标签对齐的等宽字段网格**
  ——`--pcfg-label-w`（当页最长标签）给标签列定宽、`--pcfg-field-w` 给字段格定宽，宽字段（如"边距"四个数值框）
  按 `--pcfg-span` **跨格**不折行；分组标题/说明文字跨整行；窄底栏单列且仍用同一标签基准。
  测量用**离屏克隆探针**（不改真实 DOM、不闪），标签/字段基样式从组件内联搬到 CSS（内联会压过 dock 覆盖规则）。
- **浅深模式按钮（`adj484`）**：改为 `inline-flex` 居中 + 两侧内边距 + `min-width: 72px`，图标用 14。
- **Obsidian 插件侧口径对齐（`adj480`）**：插件设置 / 笔记 frontmatter 仍是"只对源内没写的项生效"的默认层，
  但**不随谱走**——新增保真徽标「未随谱携带 N 项」，设置对话框的「随谱固化（分享用）」把与引擎默认不同的
  全部生效项写进谱面（差量口径，取代原 `mode:'full'` 全量），拖拽写回统一为"只写本次改动"。

## [0.24.0] — 2026-09-17（底部 dock：告警/试听/导出/设置合一；两处引擎修复；MINOR 级）

> 主题：把原先散在**对话框**里的四块内容（告警 / 试听 / 导出 / 设置）集中到编辑区底部的**一条 dock**，
> 同一时间只显示一块；入口保持原位并改为「开关」。顺带修掉两处引擎缺陷。
> 共 **20 项调整（adj459–adj478）**，横跨应用 UI、引擎（连音线弧线 / 格式化）与 4 套默认高度规则。

### 新增

- **底部 dock（`adj462`）**：新增 `src/ui/ToolDock.tsx` + `src/ui/dock/ProblemPanel.tsx`、`ExportPanel.tsx`。
  四个面板**互斥切换**（标题栏 tab + 右侧 `×` 显式关闭）；入口即开关（**告警**在状态栏告警文本、
  **试听/导出/设置**在顶栏按钮）：dock 关 → 展开并切到该面板；已开且正是该面板 → 收起；已开但不是 → 只切面板。
- **面板状态跨切换保留（`adj462`）**：面板**首次激活才挂载**（避免试听面板一进编辑器就下载音源），
  之后常挂载、切换仅用 `hidden` 隐藏 → 面板内部状态（播放进度 / 导出选项 / 设置页签）**天然保留**；
  试听/导出/设置仍走 `React.lazy`，首屏不加载对应 chunk。
- **导出进行中的状态栏动态指示（`adj462`）**：导出把任务名写进 `uiStore.exportJob`，
  状态栏右侧显示「⟳ 导出中：PDF 文档」；**切走或关掉 dock 仍在**，点击跳回导出面板。
- **告警每条「正确写法」默认收起（`adj462`）**：行首 `▶/▾` 按钮按需展开（此前一律铺开）。
- **各面板默认高度按用途分别定义（`adj465`–`adj478`）**：告警固定 5 行；设置**内容区**固定 5 行
  （与告警高度**解绑**、按字段行高实测计算）；试听/导出取「能显示全内容的最小高度」（实测）；
  **当次拖拽按面板各自记住，重新打开才复位**（试听/导出每次打开或切换过去都重新贴合内容）。

### 修复

- **跨行连音线端点弧线不统一（`adj459`，引擎）**：音符靠近左边距时端点弧线明显偏小；
  半径改为同时受「层级间距」与「两端水平距离」约束（单音符取 `|Δx| - 1`、多音符取 `|Δx|/2 - 1`）。
- **`+`/`-` 变号未断开（`adj460`，引擎）**：`5"注释"++++---` 现格式化为 `5"注释"++++ ---`；
  连音线前缀 `(y…` 内部不插空格。
- **`[hidden]` 被面板自身的 `display` 顶掉（`adj465`）**：`.pane-settings { display:flex }` 与
  `.tool-dock-pane[hidden] { display:none }` 特异性相同、后者靠前 → 设置内容在**所有面板**里都显示；
  改为 `.tool-dock .tool-dock-pane[hidden]`（特异性 0,3,0）。
- **窄屏设置面板不滚动、按钮不可见（`adj468`–`adj477`）**：改用 **grid 轨道定高**（不再依赖 flex `min-height:0` 链），
  并修掉被误删的 `.modal-inline { display: contents }`（详见 `E-2026-199`）。

### 变更

- **设置面板布局（`adj462`–`adj478`）**：左侧**竖向页签**（窄屏只留图标）｜中间内容**分组一行、字段依次流式排列**
  （标签与输入框恒同行、上下对齐）｜右侧**操作按钮竖排靠上固定**；窄屏改为「页签左通高 | 右上内容、右下按钮横向」。
  「固化全部到谱面」按钮文本改为「固化到谱面」。组标题独占一行并加左侧强调竖条。
- **试听面板布局（`adj471`–`adj473`）**：宽屏按钮**横排靠右**；宽窄两档均为「内容左流式、按钮右」，
  右栏在窄屏为**固定宽度**（104px / 极窄 84px）。
- **导出面板布局（`adj466`）**：图片清晰度与导出动作**分两行**（原按「信息左 / 操作右」挤在一行）。
- **dock 页签固定高度（`adj466`）**：顶栏页签 30px、设置左栏页签 36px。
- **`Modal` 新增 `inline` 模式（`adj462`）**：只交出内容、不渲染遮罩/标题栏/`✕`，供 dock 复用对话框内容。

### 清理

- 删除 `src/dialogs/ExportDialog.tsx`（重写为流式的 `src/ui/dock/ExportPanel.tsx`）、
  `src/ui/ProblemsBar.tsx`（拆为 `src/ui/dock/ProblemPanel.tsx`）。
- 移除已无用的 `--dock-cols-h` 兜底变量与重复的 `.pcfg-*` 规则块。

## [0.23.0] — 2026-09-17（全面换用用户设计的图标集：顶栏按钮 + 谱面波音/滑音/延长记号改矢量图，MINOR 级）

> 主题：**把"界面与谱面上的图形"全部换成用户提供的成套设计**，并顺手把此前"图标靠借用/旋转凑、
> 颜色口径靠约定维持"这两类隐患一并钉死。共 **1 项调整（adj458）**，但横跨应用顶栏、谱面渲染（引擎）
> 与 Obsidian 插件三处。

### 新增

- **谱面修饰符改用用户提供的矢量图**（`adj458`，**引擎改动**）：`&sby`/`&xby`/`&sby+`/`&xby+`（波音）、
  `&shy`/`&xhy`（滑音）、`&yc`（延长记号）七枚符号，从引擎手绘的矢量近似改为**内联用户 SVG 路径**
  （`<g transform>`），既保留用户设计的原始图形、又保住无损矢量（导出 SVG/PDF 放大不糊）。
  新增生成器 `scripts/gen-modifier-glyphs.mjs`（从 `public/icons/*.svg` 重新生成常量，含无头 Chrome
  `getBBox()` 量紧包围盒）与生成物 `engine/render/modifierGlyphs.ts`；换图后一条命令即可重生成。
  **语法与语义零变化**（`docs/SYNTAX.md` 无需改），纯图形替换；尺寸沿用既有占位口径
  （波音 9s/13.5s、延长记号 9.6s、滑音按高度贴合），**排版不会位移**。
- **图标 PNG 像素口径的自动守卫**（`adj458`）：`smoke` 新增零依赖 PNG 解码器（`node:zlib` + 逐行反滤波）
  **逐张解图**断言「按钮图标的有形状像素一律纯黑（adj457 口径）」「都带 alpha 通道」「形状非空」，
  并把顶栏六个按钮的「图标键 → 期望 PNG → 源码绑定处」做成表驱动断言。
- **插件工具条图标改用应用同一批 PNG**（`adj458`）：`obsidian-ijipu` 的试听/排版/设置/谱面/满宽/整页
  改为与应用同源的 PNG（`vendor/icons/`，逐字节一致），取代此前"照着应用手绘一套内联 SVG"；
  图标在构建期**内联成 base64 data URI** 编进 `main.js`（发布物仍是自包含的三个文件）。

### 变更

- **顶栏图标全面更换**（`adj458`）：视图组「编码」→`编码.png`、「预览」→`预览.png`、拆分两方向各用
  专属图标（`左右.png` / `上下.png`）、「导出」→`导出.png`、「折行」换新图、「输入条」→`输入.png`。
  `ICON_FILES` 的 `file` 键更名为 `code`（图标已是代码块，键名不该再叫 file）。
- **不再靠"借用 + 旋转"复用图标**（`adj458`）：此前五处按钮用着别的语义的图标（拆分共用「收起」并
  `rotate(90)`、导出借「下载」、编码借「文件」、预览借「查看」、输入条借「键盘」）。`ToolIcon` 的
  `rotate` 参数随之删除；`ICON_FILES` 与 `sw.js` 预热清单、被替换的 5 个图标文件同步清理。
- **插件图标上色改为 CSS mask + `currentColor`**（`adj458`）：只取 PNG 的 alpha 通道当形状、颜色交给
  CSS，于是亮/暗主题、悬停、`.is-active` 选中态**全部自动跟随**（与应用顶栏同一手法）。
- **插件构建新增资源内联**（`adj458`）：`esbuild.config.mjs` 增加 `png-dataurl` 插件、`vite.config.ts`
  设 `assetsInlineLimit` —— 发布物只有 `main.js`/`manifest.json`/`styles.css`，
  **任何新增素材都必须编进 bundle**，不能加资源目录（否则社区发布/`copy2ob.bat` 会静默丢文件）。

### 修复

- **新一批图标又混进灰值，`adj457`「统一纯黑」口径当场漂移**（`adj458`，用户报「图标颜色没统一」）：
  本轮新加的 `菜单.png`(`#323232`)、`页宽.png`(`#7d7d7d`)、`导出.png`(`#303030`)、`预览.png`(AA 边缘
  31 种色)、`折行.png`(`#333`~`#555`)、`输入.png`(`#030000`~`#080000`) 共 6 个都不是纯黑。
  **根因是"形状编码在 alpha、颜色由 CSS mask 决定"⇒ 屏幕上看不出差别，而 `adj457` 只留了一句口径、
  没有任何断言守着它**。已把 RGB 一律归零、**alpha 逐像素保留**（观感零变化）；**真正的解法是新增的
  smoke 断言**——它在本轮**第二批图标接进来时当场报错**并精确列出那三个灰图标（归一化前先跑一次即可复现）。
- **iconfont SVG 不能按 `viewBox` 直接定位**（`adj458`）：源图 `viewBox="0 0 1024 1024"` 而**画面留白
  很大且各图不同**（上波音墨迹只占 `x 36..988 / y 327..677`），直接归一化会让符号偏移 + 大小不一。
  改为按 **Chrome `getBBox()` 量出的紧包围盒**换算。
- **滑音按"旧弧线包围盒"等比内缩导致明显偏小**（`adj458`）：正方图形塞进扁框只能受宽度约束缩得很小
  （实测箭头只有数字高的 1/3）。改为**按高度贴合**，并把**左缘锚在数字右缘**（居中摆会压字约 0.8px）。
- **源图自带写死的灰色填充会盖住统一墨色**（`adj458`）：`延长记号.svg` 路径上带 `fill="#686868"`，
  外层 `<g fill="#1b1b1b">` 盖不住子元素自己的 `fill`。生成器改为剥掉非 `none` 的 `fill`
  （保留 `fill="none"` 的描边语义），并新增「生成路径不带写死颜色」断言。
- **八条断言钉在被替换掉的旧画法上**（`adj458`）：`adj115`/`adj116`（波音锯齿粗细、下波音竖线）与
  `adj109` 的 yc/滑音两条（圆点+半圆弧、弧线 Q）随实现替换而失败。按"当前设计"改写为
  「该用例里的 7 个修饰符全部渲染为矢量 `<g>` 且 `<g>` 内紧跟源 `<path>`」，完整口径另立 smoke `[108]`。

### 清理

- **`public/icons/` 精简**（`adj458`）：被替换的 `收起.png`/`下载.png`/`文件.png`/`查看.png`/`键盘.png`
  五个图标从清单与磁盘一并移除（`adj417` 口径：只放用得到的）。新增 9 个按钮图标 PNG +
  7 个修饰符 SVG 源图。

> 排错条目见 `E-2026-197`（图标颜色口径漂移 + 借用/旋转复用）与 `E-2026-198`（修饰符换矢量图的三个坑）。

## [0.22.0] — 2026-09-16（顶栏手机端不再丢按钮 + 设置/试听口径收口 + 控制台与测试基线清零，MINOR 级）

> 主题：**把"谁是权威"这一类口径一次说清并钉死**——页面设置的读/写优先级、试听音色的两档语义、
> 设置行的合法写法；同时修掉手机端顶栏「更多」被挤出视口、控制台 React 报错、
> 以及长期存在的「18 条 smoke 预存失败基线」（内含 1 个真 bug）。共 **5 项调整（adj453–adj457）**。

### 新增

- **试听「指定音色 = 全篇统一音色」**（`adj455`）：引擎 `buildPlaySequence` 新增第 6 参数
  `instrumentOverride`——选定具体音色时，主声部 / `{bz}`·`{dsb}` 伴奏与第二声部 / 曲内 `@乐器名@` 切换
  **全部**改用该音色；覆盖设在**序列层**（同时喂音频事件与色块轨道，避免"音频一个音色、色块五颜六色"）。
  传空/不传时完全不介入（= 自动模式按谱面路由）。配套：`gmVoiceRef(program)`（program → 音色名 ref 的
  逆映射，与 `gmVoiceProgram` 逐项互逆）与 `countScoreInstrumentSwitches(result)`（曲内 `@` 处数，含段内子 token）。
- **设置行校验与告警**（`adj454`）：新增 `inspectJpsConfig` / `inspectJpsConfigLine`——`# jps-config:` 的
  坏 JSON、值类型不对、键拼错、**行被缩进**都会给出**带行号**的告警，并接入既有问题条 + 状态栏橙点
  （附「正确写法」提示）；不合法的那一项被忽略并回退下一层，谱面照常渲染（分级为 warning，不阻断导出）。
- **写回只固化「用户本次改动」**（`adj454`）：引擎新增 `mergeConfigEdits(code, base, next)`，
  `setPageConfig(cfg, persist, base?)` 接收「编辑前快照」——对话框打开时 / 虚线按下时传入。
- **试听界面的覆盖提示**（`adj455`）：选定具体音色时说明"全篇（含伴奏与 `@`）都用它"，
  若谱面确有 `@` 切换再补一句「谱面里有 N 处 `@` 已被统一覆盖，要按谱面演奏请选「自动」」。

### 变更

- **页面设置分层口径定稿并写进文档**（`adj454`）：**读取** = 源码 `# jps-config` > 本机缓存（`ijipu.pageConfig`）
  > 代码默认（`mergeJpsConfig` 的展开顺序即优先级）；**写回** = 只写用户真正改过的字段，
  本机缓存里的值不再被固化进别人的谱（此前点一次「保存设置」就会把本机设置写进 `# jps-config`）。
- **试听「音色」两档语义明确**（`adj455`）：**自动** = 按谱面路由（曲内 `@` > 描述头 `Y:`（按声部）>
  启用音色列表第一 > 音色库第一）；**选定具体音色** = 全篇统一（此前的"半覆盖"——主声部跟随、
  伴奏与 `@` 保留——已取消）。两档口径写进 `docs/SYNTAX.md`。
- **导出（MIDI/WAV/MP3）始终按谱面音色**（`adj457`，用户决策）：不跟随试听音色选择，
  新增断言守住三条导出路径不传覆盖。
- **顶栏右侧三按钮常驻**（`adj453`）：「浅深三状态 / 支持作者 / 更多」移出带 `overflow: hidden` 的工具条、
  直接挂在顶栏并 `flex-shrink: 0`；工具条改 `flex-shrink: 1` 作安全阀（宽度不足时裁自己，不挤走右侧按钮）。
- **全部按钮图标像素色统一为纯黑**（`adj457`）：19 个图标此前有深灰/灰蓝混杂（`更多`/`设置`/`字体`/
  `浅色主题`/`深色主题`/`停止`），统一为 `#000000` 并**逐像素保留 alpha**（界面颜色本就由
  `currentColor` 掩膜决定，观感不变、文件层面口径一致）。

### 修复

- **手机端顶栏「⋮ 更多」只露一半 / 整颗看不到**（`adj453`，用户报）：宽度预算漏扣「浅深三状态」按钮
  且顶栏 flex 间距只按 1 个计 ⇒ 预算虚高约 40px，工具条又把最后一个子项顶出视口右缘。现按实测逐项扣预算
  （含外边距）+ 按实际子项数算间距 + 恒定预留「更多」槽位（用隐形副本实测宽），并让常驻按钮一律不收缩。
- **控制台 `flushSync was called from inside a lifecycle method`**（`adj456`）：宽度测量 effect 的初次调用
  落在生命周期内却用了 `flushSync`（dev 下 StrictMode 双跑 ⇒ 2 条）。改为 `useLayoutEffect` + 初次走普通
  setState（layout effect 内的 setState 本就在本帧绘制前提交），ResizeObserver 回调保留 `flushSync`。
- **PWA 离线时顶栏「浅深模式」按钮图标空白**（`adj456`）：`public/sw.js` 预热清单漏了 `adj426` 新增的
  3 个主题图标（图标是 CSS mask URL，缺文件即无形状）。清单补齐，断言改为零容忍。
- **撤销/重做漏掉「字体覆盖」层**（`adj454`）：`restoreEntry` 由 `mergeJpsConfig` 改走 `resolveConfig`，
  与其它入口口径一致（开启「用我的字体覆盖谱面字体」时撤销不再短暂失效）。
- **`# jps-config` 坏值静默生效 / 坏 JSON 静默整层失效**（`adj454`）：见上「新增」的设置行校验；
  此前 `{"margin_left":"abc"}` 会把字符串直接塞进排版配置且毫无提示。
- **长期存在的「18 条 smoke 预存失败基线」清零**（`adj456`）：逐条分类为 **1 条真 bug + 17 条过时断言**
  （乐器口径：序列带的是乐器名 ref 而非合成预设 id；默认 BPM：`adj343` 起无 `J` 默认 70 而非 60；
  调号角标：现行设计已改为 3/4 字号 + `y = 基线 − 0.35×字号` + `<tspan dx>` 让位，旧断言漏加 dx）。
  **渲染代码未改一行**，`npm run smoke` 首次全绿（0 失败），并把"必须 0 失败"写进 `docs/VERSIONING.md`。
- **换图后 PWA 可能仍显示旧图标**（`adj457`）：`sw.js` 图标预热改用 `fetch(..., { cache: 'reload' })`
  强制走网络校验（仍逐个非致命，避免 `addAll` 整体失败拖垮安装）。

### 清理与文档

- **失效 CSS 删除**（`adj456`）：`adj281` 把原「状态栏工具条」并入顶栏后，`.footer-settings` /
  `.footer-btn*` / `.footer-toggle` / `.footer-zoom*` / `.editor-font-split-btn` 已无人引用
  （窄屏媒体查询里还在为不存在的按钮隐藏标签），整批删除。
- `inferBpm` 函数头注释修正（"默认 90" → **70**，实际口径自 `adj343` 起即为 70）。
- `sw.js` / smoke 的图标数量文案改为**动态计数**（清单已从 16 项增至 19 项）。
- 文档同步：`docs/SYNTAX.md`（音色优先级两档 + 设置行写法要求 + 导出按谱面音色）、
  `docs/SETTINGS-AUDIT.md`（读写分层口径与实施清单）、`docs/VERSIONING.md`（验证条款改为"必须 0 失败"）、
  `docs/ERRORS-LOG.md`（`E-2026-193`~`E-2026-196`）。
- 引擎包版本 `packages/ijipu-engine` 0.12.0 → **0.13.0**（新增 4 个导出 + 1 个可选参数 + 校验行为）。

## [0.21.0] — 2026-09-16（临时段打磨：行间距可调 + 色块全面校准 + 多声部音色修复，MINOR 级）

> 主题：**把 v0.20.0 引入的临时伴奏 `{bz}` / 临时多声部 `{dsb}` 打磨到可用**——
> 段层与主旋律逐拍对齐、色块按曲行几何分块不互相盖、光标联动打通；
> 并修掉多声部试听「只响一种音色」的两条根因。共 **21 项调整（adj428–adj452）**。

### 新增

- **临时段上下层纵向间距可调 `segmentRowGap`**（`adj428`）：新增谱面级设置 `segmentRowGap.{bz,dsb}`
  （单位 px，缺省 22，钳制 10–80），「设置 → 谱面 → 临时段」两个输入框可调；拖预览区**紫色段层虚线**也能改
  （段层行标记 `guide-seg` 与普通曲行虚线区分开，不再误拖 `height_ciqu` 等行距设置）。
- **力度变量贯通音频与色块轨道**（`adj451`）：`PlayheadSeg.gain`（力度倍率，与 `PlayEvent.gain` 同源，缺省 1）
  ——目前由「重叠伴奏/第二声部 = 0.75」写入，**预留给后续强弱单（渐强/渐弱）与力度记号**：
  后续只要算出逐音力度，音频与色块会自动一致。
- **色块按曲行几何动态定界**（`adj429`）：多声部按**声部中线**分块、临时叠加段按**上下层中线**分块，
  色块不再互相覆盖、也不再压到歌词；`adj429b` 让 `{dsb}` 上下两层**严格等高**。
- **色块按音色着色**（`adj427` 收尾）：同一音色恒定同色；段层按声部角色取固定色
  （`{bz}` 上层 = 蓝、`{dsb}` 上层 = 红、`{dsb}` 下层 = 绿）。

### 变更

- **试听「音色」默认回到「自动」**（`adj448`）：选定具体音色会**覆盖谱面 `Y:` 乐器**，
  此前它会被记住 ⇒ 之后每份谱子的 `Y:` 都被它盖住，容易被误判成「谱面 Y: 不生效」。
  现在该选择**会话级**（不落盘，本次运行内记住、重启回到自动），选定具体音色时下拉下方给出明确提示。
- **音色名解析补全**（`adj447`）：把 GM 128 音色表收敛为唯一来源（`engine/playback/gmVoices.ts`），
  `Y:` / `@乐器名@` 可写**音色库列表里的任意名称**（此前 128 个名称有 101 个解析不到自己的音色，
  如「弦乐合奏1/2」都变成同一个 48、「高音/中音萨克斯」都变成 65），也支持列表里的编号写法（`Y: 21`）。
  > 注意一处**行为变化**：`Y: 电钢琴` 由旧口径的 4 改为按应用内列表 = **2**（GM 标准：2 是电钢琴、4 是电钢琴1）。
- **曲内 `@乐器名@` 优先于试听音色**（`adj434`）：谱面里显式写的音色不再被全局「试听音色」压掉。

### 修复

- **段内音符的光标联动**（`adj445`，用户报）：`{bz}`/`{dsb}` 段内音符此前**双向联动全失效**
  （预览点音符不定位、编辑区点音符不标红）。根因：段内音符不在 Q 行的「全局音符序号」流里，
  且旧 id 编码跨距只有 10（段内音 >10 个就撞号）。改为**独立 id 命名空间**（组号 + 段头下标 + 段内序号）
  并按源码次序编号，两端共用同一套编解码。
- **多声部试听「只响一种音色」的两条根因**（`adj446`/`adj447`，用户报）：
  ① MIDI 播放通道此前按**乐器族**分配，同族两个音色（钢琴+电钢琴、小提琴+大提琴、长笛+竖笛…）撞同一通道，
  后设的 program 把先前声部一起改掉、且「发过就不再发」⇒ 整首只剩一种音色（实测 17 个事件错 11 个）；
  改为**一个音色独占一个通道**（`GmChannelAllocator`，跳过 GM 打击乐通道）。② 音色名解析不完整（见上「变更」）。
- **多组多声部时色块跑到第一组的位置**（`adj449`，用户报）：一页里有多组多声部块时，
  「按声部号取本页第一个块」的匹配把第 2 组及之后的音符（以及中间的单声部行）都算成第 1 组，
  色块整块画到第 1 组那一行；改为**按行归属**匹配（块的纵向范围必须包含本音符）。
- **段层与主旋律逐拍对齐**（`adj433`/`adj437`/`adj441`，用户报「上下层拍子没对齐」「子拍宽之和与主旋律不一致」）：
  `beatToX` 改为音符内部插值（不再跨音符/跨小节线把空隙算成时值）；`segScale` 只在**真正越过小节线**时才压缩；
  段层同拍子拍宽之和 = 主旋律该拍字距跨度。
- **段内内容丢失 / 末音丢失**（`adj430`/`adj444`，用户报 `{bz 8 &zkh @手风琴@ 2'/ 3'/ }` 只显示到 `2'/`）：
  拍位映射越界导致内容溢出内容区后被丢弃 → 加比例适配 + 拍区间右端不跨小节线。
- **段层色块左右边界**（`adj438`/`adj439`/`adj440`/`adj442`，用户规则）：
  段内小节线为**硬上限**；`{bz}` 以前后**小节线**为界、`{dsb}` 以**大括号**为界；
  首个色块**从起始音符开始**（不外扩到左括号）；末音色块延伸到段层右界（`&ykh` 不占时值）。
- **`&zkh` 位置**（`adj431`）：靠近段内**第一个发声音**（隐藏休止符 `8` 不再充当「已发声」分界）。
- **倚音音色**（`adj436`，用户报）：演奏到 `3/[3/5/]` 处又切回主音色——倚音事件现继承主音符的
  声部角色与音色来源。
- **重叠区占宽**（`adj435`，用户报「音符挤在一起」）：重叠区按**多声部方式**算占宽，`beatToX` 统一坐标系。
- **桌面端重装后仍显示旧界面**（`adj443`，用户报）：Tauri v2 在 Windows 用 `http(s)://tauri.localhost`
  是**安全上下文**，Service Worker 能正常注册并返回旧缓存 ⇒ 磁盘上是新版本、界面还是旧的（要 Ctrl+R）。
  现桌面端**不注册** SW，并主动注销旧 SW + 清缓存（一次性、带幂等标记）。

### 内部

- 引擎新增 `layout/segments.ts` 能力扩展、`playback/channels.ts`（GM 通道分配）、
  `playback/gmVoices.ts`（128 音色表唯一来源）；`PlayheadSeg` 增 `gain`；
  `cursorMap` 支持段内音符双向定位。
- smoke 断言大幅扩充（adj428–adj452 各期均有断言，含两套布局），失败项 18 == 既有基线。
- 涉及引擎改动 → 已同步 `obsidian-ijipu/vendor/engine` 并发插件 **0.9.0**。

## [0.20.0] — 2026-09-16（临时伴奏 `{bz}` / 临时多声部 `{dsb}`，MINOR 级）

> 主题：**一段旋律里临时加一层伴奏、或临时分成两个声部**——不必把整首曲子都改成多声部。
> 用 `{bz … }` / `{dsb … }` 直接写在曲行中间：段与主旋律**同拍位对齐**（可包住上下两层）、
> 谱面正确显示，**试听时两个声部按各自音色同时演奏**，色块上下两块同步移动。

### 新增

- **临时伴奏 `{bz … }` 与临时多声部 `{dsb … }`**（`adj427`）：写在曲行中间的叠加段，**不占主旋律拍位**。
  - **`{bz … }`**：段内是**伴奏声部**，画在主旋律**上方**、与主旋律同一拍位**垂直对齐**。
  - **`{dsb … }`**：段内是**主声部**；该段覆盖范围内的主旋律自动成为**第二声部**，两层上下叠放、
    同一拍位对齐，并用一对大花括号 `{ }` 把两层括在一起。
  - 括号两种写法任选：**自动括号**（段内不写，程序给整段加一对圆括号）或**显式括号**
    （段内自己写 `&zkh` / `&ykh`，程序按其位置绘制并**预留占宽**）；段内可正常写音符、时值、小节线。
- **试听的两个声部**（`adj427`，用户规格）：
  - **`{bz … }`**：上层（段内容）= **伴奏声部** → 第 2 可用音色（脚本第 2 条 `Y:` 行；没有则「手风琴」）、
    力度 **0.75**；下层（包络内主旋律）= **主声部** → 音色与力度**完全不变**。
  - **`{dsb … }`**：上层 = **主声部**（该曲行音色、力度 1）；下层 = **第二声部**
    （第 2 可用音色、力度 **0.75**）。
  - 段层与主旋律**同一拍位同刻发声**（时间由排版坐标决定，反复/跳房子下也同步）；
    落在 `|: … :|` 里时**每一遍都会演奏**。
- **力度字段 `PlayEvent.gain`**（`adj427`）：按事件的力度倍率（乘在基础增益上，缺省 1）——
  本次用于「重叠的伴奏/第二声部 = 0.75」，同时为后续力度记号（`&mp` 等）预留。
- **播放色块按音色着色**（`adj427`，用户要求）：不同音色不同颜色，播放中用 `@乐器名` 切换音色时
  色块颜色随之变化；**重叠区按多声部呈现**——上下两层**各有一个色块、同步移动**。

### 变更

- **色块层的分组键**（`adj427`）：由「每曲行一个」改为按「**页 + 曲行 + 声部 + 音色**」逐组定位
  （既有 Q1/Q2 多声部靠"不同曲行"显示多块；段层与主旋律**同一曲行**，须再按音色分组）。
  单声部仍是红块、Q1 红 / Q2 蓝——**既有观感不变**。
- **「试听音色」全局覆盖的作用范围**（`adj427`）：只作用于**主声部**，不会把重叠区两个声部
  压成同一种音色（`AudioBackend.play` 新增可选 `opts.keepInstrument`）。

### 修复

- **段层音符污染色块右边界 → 主旋律色块被拉长到整个小节**（`adj427`，`E-2026-163`）：
  adj320 的「色块右边界」遍历 `page.notes` 取"下一个时值元素"，而段层音符与主旋律**同 x**（叠加对齐），
  互为"下一个元素" ⇒ 边界退化为小节线 ⇒ 色块铺满整小节。现排除段层音符，段层改按"同段内下一个段层音符"算。
- **第二声部音色被全局覆盖压掉**（`adj427`，`E-2026-164`）：`voiceOverride ?? instrumentToProgram(instrument)`
  会把每个事件自己的音色压平；次级声部现在保留自己的音色。
- **「拍位 → x」只锚定音符**（`adj427`，`E-2026-156`）：小节线拍位被映射到**小节线之后的音符** ⇒
  段内 `|` 与右括号右偏一个小节线占宽（实测 15.7px）。新增**小节线锚点**映射后精确对齐。
- **段层括号纵向基准传错**（`adj427`，`E-2026-157`）：括号比数字高 0.3×字号、且紧贴音符无间距。
- **大括号按 `x ± bulge` 外扩**画到小节线外面 / **轮廓控制点以尖端为基准**（`adj427`，`E-2026-158`/`E-2026-160`）。
- **段边界"给音符加权"腾地方 → 段内每拍占宽是其它小节的 2.35 倍**（`adj427`，`E-2026-161`，用户实测发现）：
  改为把这份空间记在**边界小节线**上并计入非时值占位预算（等比让出）⇒ **各小节每拍占宽保持均匀**。
- **段内 token 的位置没随切片偏移**（`adj427`，`E-2026-155`）：错误列号偏小 + 光标↔谱面联动错位。
- **`rightEdgeByNoteIdx` / `startNoteId` 定位**（`adj427`）：段层音符 id 在高位段，会被误判为"起点音符"。
- **段层右括号的右缘落在小节线中心**（`adj427`，`E-2026-162`）：压在小节线上、左右净距不对称
  （用户报「右括号明显偏右」）；现统一留「小节线半宽 + `barlinePad`」净距。

### 文档

- `docs/SYNTAX.md` 新增 **§2.12 临时伴奏与临时多声部（`{bz … }` / `{dsb … }`）**：写法、两种括号、
  对齐与宽度规则表、试听效果（声部与音色）表、限制（成对闭合、不支持嵌套）；后续小节顺延重编号。
- `docs/ERRORS-LOG.md` 登记 **E-2026-154 ~ E-2026-164**（共 11 条：映射基准、括号几何、占宽均匀性、
  叠加层污染既有几何、全局音色覆盖范围、以及"用 PowerShell `Set-Content` 改源码导致 UTF-8 被重编码"的工具链教训）。

### 验证

- `tsc -b` + `npm run build` 通过；`npm run smoke` 失败项 **18 == 已知基线**（零新增），
  本轮新增断言 **100+ 条**（token 解析 8 + 包络 30 + 出图 26 + 括号几何 14 + 每拍均匀 5 +
  试听 22 + 文档示例 2 段零告警）。
- `npm run preview:render` 7 个示例谱全部 `errors=0`（无段谱面几何零影响）。
- **涉及引擎改动**（新增 `layout/segments.ts` + 8 个文件）→ 已同步 `obsidian-ijipu/vendor/engine` 并发 **0.8.0**。

## [0.19.0] — 2026-09-16（顶栏浅深模式快捷切换 + 预览暗纸，MINOR 级）

> 主题：① **顶栏新增浅深模式三状态按钮**（在「支持」之前），与「设置 → 主题 → 浅深模式」共用 store；
> ② **预览区在深色模式下跟随暗主题**（CSS `filter: invert(1)` 适配所有中国色主题，引擎内 SVG 写死色值暂时不改）。

### 新增

- **顶栏「浅深模式」三状态按钮**（`adj426`）：在「支持作者」按钮**之前**新增一个常驻按钮，点击循环切换 `自动 → 浅色 → 深色 → 自动`，图标与文字标签随当前档位切换（自动主题/浅色主题/深色主题 三个 png 图标，`public/icons/` 已收录）。与「设置 → 主题 → 浅深模式」三个按钮共用 `uiStore.themeMode`，状态实时双向同步；`localStorage: ijipu.themeMode` 持久化（已有）。
- **设置面板「浅深模式」三个按钮改用 ToolIcon**（`adj426`）：原「跟随系统 / 浅色 / 深色」三个文字按钮改为图标 + 文字，与顶栏新按钮视觉一致；点击直接选中该档（不走循环）。
- **预览区在深色模式下跟随暗主题**（`adj425`，用户要求）：所有主题的深色模式下，`.score-page` 加 `filter: invert(1)`，把整页（含 CSS 背景 + 内嵌 SVG 全部音符）反相——白纸黑字 → 黑纸浅字，与深色编辑区柔和过渡。浅色模式保持白纸黑字不变。
  - **底层约束**：引擎 SVG 内 89 处 `fill="#1b1b1b"` / `stroke="#1b1b1b"` 写死墨色、第 1446 行 `<rect fill="#ffffff"/>` 写死白底，`--jp-paper-bg/ink` CSS 变量不生效；CSS filter 是「快速适配」的零引擎改动方案。
  - **不会冲突**：`adj244` 已把 SVG 自带白底 rect 透明化（白底由 `.score-page` CSS 提供），filter 反相后只反相 div 自身背景 + SVG 内黑墨，不会出现"双重底色"。
  - **正式落地建议**：改引擎把 `#ffffff` / `#1b1b1b` 抽成参数（接收 `paperConfig`，或读取当前主题 CSS 变量），即可去掉 filter。

### 验证

- `tsc -b` + `npm run build` 通过（无类型错误）。
- dev HMR 验证：所有 7 个中国色主题在深色模式下预览区统一反相，浅色模式保持白纸黑字；顶栏三状态按钮与设置面板三个按钮双向同步。
- 不涉及引擎改动，`obsidian-ijipu/vendor/engine` **不同步**。

## [0.18.1] — 2026-09-16（菜单分组重排，PATCH 级）

> 主题：**汉堡菜单的「文件 / 设置」分组更顺眼**。把「试听播放」「导出」从原「播放 / 设置」组挪到「文件」组末尾，并取消「打开示例」前的分隔线；「设置」单独成一组，与顶栏「设置」按钮一一对应。

### 变更

- **菜单分组重排**（`adj424`）：
  - 「文件」组顺序改为 **新建 → 打开 → 打开示例 → 粘贴源码导入 → 保存 → 另存为 → 试听播放 → 导出**——「打开示例」紧跟「打开」且**无分隔线**（与文件操作直接相连，语义相邻），「试听播放」与「导出」相邻在末尾。
  - 「设置」从「文件」组拆出来**单独成一组**（仅一项「设置…」），与文件组用分隔线隔开；与顶栏工具按钮的「设置」一一对应。
  - 原「播放」分组随之取消（仅「试听播放」一项，已挪走；音色库入口仍在「设置 → 音色库」标签内）。
  - 顶栏工具按钮顺序保持原样（`排版 → 试听 → 导出 → 设置`），与菜单内的「试听-导出-设置」顺序对齐。

### 验证

- `tsc -b` + `npm run build` 通过（无类型错误）。
- 不涉及引擎改动，`obsidian-ijipu/vendor/engine` **不同步**。

## [0.18.0] — 2026-09-16（设置与帮助大修 + 短曲排版规则 + 打开示例，MINOR 级）

> 主题：**「用得顺」与「看得懂」**。
> ① **设置**：八个页签收敛为**五个**（全局 / 主题 / 音色库 / **谱面** / 字体），页签等分对话框宽度、
> 面板铺满不留空白，**底部三个按钮永远可见**（只有中间滚动）；「页面设置」统一改名「**设置**」；
> 左右边距默认 40 → **50px**。
> ② **帮助文档合并成两份**：**操作手册**（界面怎么用）+ **脚本语法说明**（脚本怎么写）——
> 后者由原「脚本语法」与「脚本规则说明」**合并**而来，重排为「五分钟上手 → 语法参考 → 组合示例集 →
> 报错与排查」，新手能照抄、老手能查表；里面的 **14 段示例会被 smoke 逐段解析**，保证永远能跑。
> ③ **短曲排版**：只有一行的曲部若少于 4 小节，整行按 4 个小节**预分占宽**（每小节一个槽、槽内音符
> 摊开），短谱不再挤在左边一小块里。
> ④ **打开示例**：菜单「文件 → 打开示例…」列出随应用提供的示例谱（《茉莉花》《送别》…），
> 目录驱动——往 `public/samples/` 放 `.jps` 即出现在列表里。

### 新增

- **「文件 → 打开示例…」**（`adj423`）：选择列表列出随应用提供的示例谱（名称取文件里的 `B:` 标题、说明取首个 `S:`），点一条即载入编辑器，可直接改、也可另存为自己的谱。示例谱放在 **`public/samples/*.jps`**，由构建期 `import.meta.glob` **自动发现**——**加/改文件即生效，不需要改代码**；本次随功能收录《茉莉花》《送别》。
- **《脚本语法说明》**（`adj422`/`adj419`）：原「脚本语法」与「脚本规则说明」（独立 HTML 页）**合并为一份**（`docs/SYNTAX.md`，帮助菜单里直接打开），结构为「第一部分 五分钟上手（零基础，5 步递进、每步给可整段粘贴的 `.jps`）→ 第二部分 语法参考（全部表格化，含 `-` 归谁、哪里要空格等易错边界）→ 第三部分 组合示例集（7 段完整谱）→ 第四部分 报错与排查（现象 → 原因 → 正确写法）+ 附录：与原「番茄简谱」的兼容性」；`docs/JPS-SPEC.md` 改为指向它的占位说明，`public/doc/jps-spec.html` 删除。
- **设置对话框的「谱面」页签**（`adj418`）：原「页面 / 音符布局 / 间距 / 连音线」四组合并为一个页签（内部用小节标题分组），并新增「单行曲部小节槽」相关说明。
- **短曲的小节槽排版规则**（`adj421`，用户规则）：**只有一行的曲部**（新建文件、示例谱那种）且小节数少于「两端对齐最小小节数」（默认 4）时，整行占宽按该数**预分小节槽**——每小节领一个槽、槽内音符按空间优先摊开，行尾留白；某一小节内容超出槽宽时该小节保持自然宽（不压缩）。实测单行 1 小节的每小节几何与「4 小节铺满行」的第 1 小节**完全一致**。

### 变更

- **设置对话框布局重做**（`adj418`）：宽度固定为「桌面 700px 上限 / 窄屏铺满」（此前没给宽度，弹窗宽度由内容撑开，**切页签时整个弹窗会跳**且页签与面板对不齐）；页签**等分宽度**并居中省略；`Modal` 新增 `fill`（head 与底栏固定、仅中段滚动），页面设置的「页签 + 面板」放进唯一滚动区 → **「恢复默认 / 固化全部到谱面 / 保存设置」恒定可见**；音色库面板改为铺满页签宽度。
- **「页面设置」统一改名「设置」**（`adj422`）：文件菜单项、对话框标题、操作手册同步（里面早就不只是页面设置）。
- **左右边距默认 40 → 50px**（`adj418`）；「谱面」页签内「音符布局」组移到「**间距**」组**下面**（`adj419`）。
- **音色库音色列表一屏 7 行**（`adj422`，原 10 行），整块面板不再顶高。
- **顶栏与菜单精简**（`adj422`/`adj423`）：取消「编辑」子菜单及其撤销/重做两项（**功能保留**：`Ctrl+Z` / `Ctrl+Y` 照旧）；取消「格式化脚本」菜单项（格式化本来就是自动的——光标离开 `Q:` 行时自动整理）。
- **关于对话框精简**（`adj419`/`adj422`）：脚本兼容说明、致谢、谱师、命令行工作流、AGPL 致敬句共五段移入**操作手册 §十二**，关于对话框只留品牌介绍、作者署名、版本与支持入口。
- **输入条「括倚」组改正**（`adj420`）：前/后倚音键现在只插**骨架** `[]` / `[h]` 并把**光标停在 `]` 之前**（菜单左侧显示的就是实际插入的文本，用法示例改到右侧说明里），不再把示例数字 `1[65]` 整串写进谱子；移除 `(1)` 虚音符键（低频写法，需要时手写）。
- **帮助文档渲染器支持 Markdown 表格与引用块**（`adj422`）：表格渲染成真正的 `<table>`（含表头），`>` 引用块渲染成 `<blockquote>`——此前表格被降级成一串竖线、`>` 直接透出，语法文档没法当参考书查。
- **操作手册重排**（`adj422`）：新增顶部导读表（"我想…看这里"）、§二 五分钟上手（可照抄的首谱）、§六 设置（五标签一览表）、§八 文件与保存、§十一 常见问题（手机端看不到 `.jps`、导出被拦、试听没声音…）。

### 修复

- **帮助文档表格里 `\|` 转义被错误切分**（`adj423`，`E-2026-153`）：「2.8 小节线与反复」表里 `` `\|` ``、`` `\|\|` ``、`` `\|/` `` 等被按裸竖线切开 → 列错位。现在只在**未转义**的竖线处切格、切完还原 `\|`；并新增 smoke 断言「文档表格列数一致性」（两份文档 19 张表逐行核对）。
- **快捷键速查与实现不一致**（`adj419`，`E-2026-150`）：行首命令按**小写**书写（编辑器判定 `key.toUpperCase()`，大小写都认，插入的永远是大写命令头），并加说明；补上 `Y:`（默认乐器）与 `S:`（说明文字）——此前行首按 `y`/`s` **没有任何反应**（命令集合里没有）；去掉解析器并不认识的 `H`（按 `h` 会插出一行随即报错）。
- **设置弹窗宽度跳动、底部按钮被滚出可视区**（`adj418`，`E-2026-148`）。
- **布局断言硬编码绝对坐标**（`adj418`，`E-2026-149`）：改默认边距后有 13 条几何断言失败；改为「旧值 + `ML_SHIFT`」或相对比较（阈值型断言改两条布局产出的相对比较），失败项回到基线。
- **帮助文档的 Markdown 渲染缺口**（`adj422`，`E-2026-152`）。

### 文档

- `docs/SYNTAX.md`（《脚本语法说明》）、`docs/USER-GUIDE.md`（操作手册）重写；`docs/JPS-SPEC.md` 改为占位；`docs/SPACE-LAYOUT.md` 补「单行曲部小节槽」一节；`AGENTS.md`、`.dsh/skills/语法规范同步`、`.dsh/skills/版本发布`、`REQUIREMENTS/ROADMAP/VERSIONING/SOUNDBANKS-SPEC` 里的语法文档指向统一改为 `docs/SYNTAX.md`。

### 验证

- `npm run smoke` 新增 **60+ 条断言**：`[104]` 文档示例与表格 34 条（14 段 ```jps 逐段解析，**零错误零告警**；19 张文档表格列数一致；HTML 页已删、JPS-SPEC 已占位）、`[105]` 输入条括倚骨架 12 条、`[106]` 小节槽规则 **两种布局各 8 条**、行首命令集合 2 条；失败项 **17 == 改动前基线**。
- `tsc -b` + `npm run build` + `npm run lint`（0 error）通过。
- **无头 Chrome 实测**（141 项，覆盖三批改动）：设置对话框（页签等分、不横向溢出、弹窗本体不滚动、底部按钮可见、音色库 7 行、谱面分组顺序）、帮助（菜单项、关于已移出五段、手册已收入、「脚本语法说明」四部分结构 + 15 表格 + 7 引用块 + 16 代码块、§2.8 表 8 行全部 2 列）、示例（列表两份、名称/说明取值、点击载入出谱）、菜单（无「编辑」组、无「格式化脚本」、`Ctrl+Z` 仍生效）、短曲排版（1/2/3 小节的槽位与槽内摊开、本体超槽 → 自然宽、多行曲部不适用）并逐项截图目视。
- **桌面打包**：`npx tauri build` + `npm run check:installer` 全绿（清单含 `generaluser_gs.sf2` 与 `WebView2Loader.dll`）。

## [0.17.2] — 2026-09-15（桌面音源真正随包 + 顶栏按钮组只留外框 + 模板与 px 取整，PATCH 级）

> 主题：**装完就能听，不用再等下载**；另加三处界面与编辑体验的收拾。
> ① 桌面安装包此前**并没有真正带上** `generaluser_gs.sf2`——它只被复制到安装包**旁边**当"独立附件"，而程序查找的是 `<安装目录>\soundfonts\` 子目录，两处对不上；于是试听每次都退回**国内不可达**的 GitHub raw 直链，还先弹一句「正在后台下载音色库（约30MB，仅首次）」。现在音源**随安装包装进安装目录**，程序发现 `<安装目录>\generaluser_gs.sf2` 就**直接读该文件、不提示下载**。
> ② 顶栏「操作」「设置」两组按钮**只保留外框**（去掉整组底色，鼠标移到某个按钮上才有高亮），组内顺序微调（导出与设置对调）。
> ③ 新建文件的模板更清爽（三条 30 字符分隔注释 + 正文后留白 + 尾部页面设置区块），并且**页面设置里的 px 值一律整数**（旧的浮点值读出来即取整）。

### 新增

- **PC 发布程序内置音源：安装目录有 `generaluser_gs.sf2` 就直接用，不提示下载**（`adj416`，`E-2026-146`）：
  - **随包分发**：`bundle.resources` 增 `{ "../resources/soundfonts/generaluser_gs.sf2": "generaluser_gs.sf2" }`——NSIS 安装后 `<安装目录>\generaluser_gs.sf2` 存在；`scripts/prepare-tauri-soundfont.mjs` 改为只服务**不经过安装包**的目录（`target/release` 便携版、`target/debug` 调试），并删掉已无意义的「安装包旁的独立附件」。
  - **查找路径统一**：Rust 侧按「**安装目录根 `<库id>.sf2` → `soundfonts/<库id>.sf2`**（兼容旧便携布局）」查找；新增 `sf_soundfont_builtin_path` 只做**存在性探测**，前端在下载前就能判定"已随包内置"。
  - **不再走 JSON IPC**：读音源的命令改返回 `tauri::ipc::Response`（raw body → 前端直接拿 `ArrayBuffer`），30MB 音源不再按 JSON 数组序列化传输。
  - **来源收敛为一处** `resolveHqBank`：IndexedDB 缓存 → 安装目录内置 → 远端下载；**只有下载结果才写缓存**（内置文件已在安装目录，不再往 IndexedDB 复制 30MB）。试听、音色库面板、导出音频三处统一使用；「导出音色文件」也不再因为没有缓存而报「未缓存」。
  - 探测到内置音源时，试听对话框与「设置 → 音色库」显示「✓ 使用随应用内置音源（安装目录 generaluser_gs.sf2），无需下载、离线可用」，**不再显示下载提示**。
  - 自检：`npm run check:installer` 增 `generaluser_gs.sf2` 必需项与打包源体积校验；smoke 新增 `[101]`。

### 变更

- **图标资源集中到 `public/icons/`，并只保留用得到的**（`adj417`）：此前 60 多个 png 平铺在 `public/` 根目录，`dist/` 根目录一堆图片，分不清哪些是构建产物、哪些是资源。现在统一放 `public/icons/`（产物即 `dist/icons/`），根目录只剩 `index.html` / `manifest.webmanifest` / `sw.js` 与几个目录；同时**删掉 47 个没被引用的图标**，只保留实际用到的 16 个按钮图标（`src/ui/toolIcons.ts` 单一清单）+ Logo、PWA 图标、赞赏码（需要时再加回来——它们仍留在 git 历史里，`git checkout v0.17.1 -- public/` 可取回）。顺带修好 `sw.js` 预热清单的漂移（此前漏了「暂停」「下载」），并让该清单与 `ui/toolIcons.ts` 对齐、由 smoke 断言兜底。
- **顶栏按钮组只留外框、悬停才高亮**（`adj414`）：「操作」「设置」两组去掉整组底色，保留 1px 外框与内边距；鼠标移到组内某个按钮上时，该按钮显示高亮底色 + 强调色文字/图标。
- **顶栏「设置」与「导出」位置对调**（`adj415`）：操作组顺序为 排版 → 试听 → 导出 → 设置 → 缩放（「设置」靠右，与右侧「设置」组语义更连贯）。
- **新建文件模板重排**（`adj413`）：分隔注释统一为**恰好 30 字符**的 `#=========== 描述头定义 ===========`、`#========== 以下为简谱主体 ==========`，正文之后留 5 个空行，再接 `#====== 以下为页面设置，请勿手动修改 =======` 与真实设置行 `# jps-config:{}`（写入设置时**原地更新**该行，不再另起一行）。

### 修复

- **页面设置里的 px 值会出现小数**（`adj413`）：虚线拖拽的位移是"鼠标位移 ÷ 预览缩放"的浮点数，过去会把 `12.4` 这类值写进 `# jps-config`（描述头位置 `metaPos` 更是刻意保留 0.1px 精度）。现在**读取与写入两端都取整**（`roundPxIntegers`：顶层数值、按页行距 `heights`、`metaPos.x/y`），拖拽落点与「页面设置」输入框步长也改为 1——**旧文件里的小数值读出来即为整数**，不需要手动清理。

### 验证

- `npm run smoke` 新增 **56 条断言全绿**：`adj413` 新建模板与 px 取整 **22 条**（`[99]`/`[100]`）、`adj416` **25 条**（`[101]` 打包不变量 11 条：`bundle.resources` 映射 / 音源是 `RIFF…sfbk` 真文件 / Rust 候选顺序与 raw body / 自检脚本一致性；`[102]` 来源解析 14 条：内置命中 → `builtin` 且**不写 IndexedDB**、缓存优先于内置、未内置 → `remote` 且**只有它写缓存**、纯 Web 不报错、全不可用 → 明确抛错）、`adj417` **9 条**（图标清单文件存在 / `public` 根目录无 png·ico / `sw.js` 清单与 `toolIcons.ts` 一致 / manifest 与 index.html 引用可解析 / 源码无遗留根目录图片路径）。失败项 **17 == 改动前基线**。
- `tsc -b` + `npm run build` + `npm run lint`（0 error）通过。
- **打包自检**：`npx tauri build` 成功，`npm run check:installer` 全绿——安装清单（`installer.nsi`）里含 `generaluser_gs.sf2`（装到 `$INSTDIR` 根、卸载亦会删除）与 `WebView2Loader.dll`；安装包体积由 **4.4 MB → 30.4 MB**，多出的部分就是随包音源。
- **无头 Chrome（真实 `dist/` 产物）A/B 对照 12 条全绿**：注入假 `window.__TAURI__`（探测命令返回安装目录路径）时，试听对话框与「设置 → 音色库」都显示「✓ 使用随应用内置音源…」、**不出现**「正在后台下载」、只发**一次**存在性探测、预取阶段**不读** 30MB；去掉假 Tauri（等同 Web）时仍照旧显示下载提示——两端的判定确实按"文件在不在"分流。
- **图标集中后实测**：`dist/` 根目录只剩 `index.html`/`manifest.webmanifest`/`sw.js` + `assets/`·`icons/`·`doc/`·`spessasynth/` 四个目录（无任何 png/ico）；无头 Chrome 里把页面渲染出的**全部 16 个图标 URL** 与 Logo/PWA 图标/赞赏码逐个 `fetch`，**全部 200**，顶栏截图目视图标与文字同色、位置正常（中文文件名的 `encodeURI` 与 mask 均生效）。

## [0.17.1] — 2026-09-15（PDF 直接下载 + 附点减时线，PATCH 级）

> 主题：**导出 PDF 不再被弹窗拦住，减时线不再在附点前断掉**。
> ① 桌面端导出 PDF 会提示「浏览器拦截了新窗口，请允许弹窗后重试」——旧实现靠"开新窗口 + `window.print()` 另存为 PDF"，
> 天然受弹窗拦截影响；现在**零依赖自建 PDF 字节流、直接下载 .pdf**，并把清晰度交给导出对话框的「图片清晰度」档位。
> ② `1//2/.` 这类**附点在一拍后半**的写法，`2` 的减时线原本止于数字右缘、在附点前就断了——现在延伸到**附点之下**。

### 修复

- **导出 PDF 需要弹窗权限 / 必须手动另存**（`adj411`，`E-2026-145`）：改为**直接生成 .pdf 并下载**——每页 SVG 栅格化为 JPEG，按 PDF 规范**以 `/DCTDecode` 原样内嵌**为图像 XObject（不重新编码），再拼 Catalog/Pages/Page/Contents/xref/trailer 输出 Blob。**不再 `window.open`**，"浏览器拦截了新窗口"的提示随之消失；导出对话框中该项文案由「PDF 文档（A4 打印）」改为「PDF 文档（A4）」。
- **内嵌 JPEG 被截断 1 字节**（`adj411`，`E-2026-145`）：写流对象的辅助函数习惯性在正文后补了换行，而 `stream` 关键字之后必须**紧接**字节流，于是流数据以多余 `\n` 开头、`/Length` 比实际数据少 1（JPEG 的 EOI 被截掉）。结构自检当时全绿——因为它只查"文件里含 `FFD8`"。现拆出 `beginStreamObj()`/`endStreamObj()`，断言升级为**精确位置 + 逐字节比对**。
- **附点音符的减时线在附点前断开**（`adj411`）：`1//2/.` 里 `2` 带附点，而附点画在数字右侧（一拍的后半），减时线原止于数字右缘。现在组尾音符带附点时线尾取 `max(数字右缘, 末附点右缘)`；附点圆心/右缘的几何同时抽成 `dotCenterXOf`/`dotRightEdgeOf`，**与附点绘制共用同一份**（避免两处各算一次漂移）。

### 变更

- **PDF 清晰度跟随「图片清晰度」**（`adj412`）：导出对话框的倍率选择（2x 标准 / 4x 高清 / 6x 超清）现在**同时作用于 PNG / JPG / PDF**——PDF 每页按该倍率栅格化：2x ≈ 144 DPI、4x ≈ 288 DPI、6x ≈ 432 DPI（A4）。提示文案由「适用于 PNG / JPG」改为「适用于 PNG / JPG / PDF」。
- **矢量 PDF 暂不做**（评估结论）：`jspdf` + `svg2pdf.js` 实测合计量级为 **≈398 KB 原始 / ≈125 KB gzip**（用动态 import 则首屏零增加）；但 svg2pdf 官方明确"非 ASCII 字符必须自行注册字体"，而本谱的标题/歌词/描述头全是中文，需额外解决**中文字体嵌入**（整份 CJK 字体数 MB，运行时子集化又不现实）——体积大头在字体而非库，故维持位图方案（位图 0 KB 成本，清晰度靠档位调节）。

### 验证

- `npm run smoke` 新增 **21 条 `adj411` 断言全绿**（PDF 结构 13 条 + 流字节精确位置 3 条 + 减时线延伸 5 条，两种布局各验一遍）；失败项 **17 == 改动前基线**。
- `tsc -b` + `npm run build` + `npm run lint`（0 error）通过。
- **PDF 真实端到端**：无头 Chrome 打开应用 → 点「导出 → PDF」，用 CDP 接住下载——2x 档得到 `未命名.pdf`（53 KB，内嵌 1785×2526）；**切到 4x 档再导**得到 82.8 KB、内嵌 **2380×3368**（≈288 DPI），两者内嵌 JPEG 均 `SOI=0xFFD8 / EOI=0xFFD9` 且逐字节与源 JPEG 一致，把 JPEG 抓出来目视即为渲染正确的 A4 谱面。
- **减时线目视核对**：`1//2/. 3 4`（空间优先/时值优先）线延伸到附点之下；对照 `1//2/ 3 4` 仍止于数字右缘（不误伸）；`2/. 1// 3 4` 附点在拍首时无多余变化。

## [0.17.0] — 2026-09-15（图标全套替换 + 试听暂停/继续）

> 主题：**界面图标统一换新 + 试听终于能暂停**。① 顶栏/试听对话框的按钮图标全部改用 `public/*.png`
> 图标集（菜单/编码/拆分/预览/排版/试听/设置/导出/折行/输入条/字体/支持/更多/下拉箭头/播放/暂停/停止），
> 并用 **CSS mask 只取图片的透明通道**当形状、颜色完全交由 CSS —— 于是这批**原始颜色/灰度不一**
> （近乎纯黑、偏灰、实心填充）的图标在界面里只剩**一个颜色**，且与**同一按钮的文字标签同色**；
> 顶栏按钮文字色同时提到对比度更高的正文主色，图标与文字一起更显眼（不再"图标亮、文字灰"）。
> ② 试听以前**只能停止、不能暂停**：现在播放键是**开关**——播放中显示「暂停」、按一下暂停并显示「继续」，
> 再按从暂停处接着播；点击后**焦点留在按钮上**，因此**按一下空格**就能暂停/继续。

### 新增

- **试听支持暂停 / 继续**（`adj409`）：播放键改为开关语义——未播放→播放、播放中→暂停（图标 `暂停.png`、文案「暂停」）、暂停中→继续（图标 `播放.png`、文案「继续」）；暂停保留当前高亮与色块位置（定格在暂停点），「停止」始终可用（会话未结束）。为准备期（音源加载 + 序列构建）新增「准备中…」态并拦掉连点。
- **空格即可暂停/继续**（`adj409`）：点击播放/暂停后**焦点保持在播放按钮**上（不再用 `disabled`——被禁用的按钮会立刻丢焦点，而焦点正是本需求的落点；改用 `aria-busy` + 降透明度提示忙碌），因此按一下空格（或回车）就等于再点一次按钮。

### 变更

- **按钮图标全套改用 `public/*.png`**（`adj408`）：新增 `src/ui/ToolIcon.tsx`，用 **CSS mask**（`mask: var(--tool-icon)`）**只取 PNG 的 alpha 通道**当形状、`background-color: currentColor` 上色。这样：① **统一颜色/灰度**——原始颜色不一致的图标在界面里只剩一个颜色，且与同一按钮的**文字标签同色**；② 原始黑色线稿不会在深色主题上"隐形"；③ 悬停/激活/禁用等状态**天然同步**，无需为图标单独写状态规则。映射：菜单→`菜单`、编码→`文件`、左右拆分→`收起`、上下拆分→`收起`（旋转 90°）、预览→`查看`、排版→`排版`、试听→`播放`、设置→`设置`、导出→`导出`、折行→`折行`、字体→`字体`、支持→`爱心`，外加速度补的下拉箭头→`下`、更多→`更多`、输入条→`键盘`。
- **顶栏按钮文字色提到正文主色**（`adj408`）：`.topbar-btn` / `.topbar-view-btn` / `.topbar-overflow-btn` / `.topbar-donate` 由次级灰 `--jp-text-secondary`(#93a0c8) 改为 `--jp-text-primary`（深色 #e8ecf8 / 浅色 #1c2540）——图标与其文字标签同色且对比度更高（用户要求"统一 + 更显眼"）；缩放组的 `100%`/`14px` 读数同步，避免夹在 − / + 之间断层。
- **PWA 离线**：`public/sw.js` 把用到的 16 个按钮图标**逐个**预热缓存——**不并进 `PRECACHE` 用 `addAll`**：`addAll` 任一失败即整体失败，会让 SW 安装失败、更新提示再也弹不出来（`E-2026-140`），故用非致命写法（单个失败忽略）。

### 修复

- **播放键在播放中失效**（`adj409`）：此前 `disabled={playing}`——播放中按钮被禁用，既不能暂停也没有任何反馈；现在播放中它是最主要的操作入口。

### 验证

- `npm run smoke` 新增 **9 条 `adj409` 断言全绿**（暂停/续播的时间轴平移：已播完丢弃、未开始保持时长、正在发声取剩余部分、边界恰好落在事件终点、播到结尾/越界返回空、负数 from 归零、纯函数不改入参、起点恒 ≥ 0）；**失败项 17 == 改动前基线**。
- `tsc -b` + `npm run build` + `npm run lint`（0 error）通过。
- **无头 Chrome 实测**：① 字体按钮 1400/1100px 显示、1000/700px 不显示（且从按钮集中消失，不占折叠宽度预算）；② 17 个顶栏按钮的**图标色 == 按钮色 == 标签色**（普通 `rgb(232,236,248)`、激活态 `rgb(0,240,255)`）逐项为真；③ 真实鼠标点击「播放」后**焦点仍在播放按钮上**（`activeElement.tagName = BUTTON`）；④ 派发**真实空格键**确实触发该按钮的 click（计数器 +1）。
- **说明**：音色库 CDN 在本沙箱不可达（`raw.githubusercontent.com` 超时），音频链路无法端到端跑通，故暂停/续播的**音频侧**以纯函数断言覆盖，**界面侧**（状态机、焦点、空格）用上述 CDP 实测覆盖。

## [0.16.3] — 2026-09-15（两条界面调整，均为 PATCH 级）

> 主题：**顶栏与输入条各让出一点位置**。① 编辑器字体选择框属**本机偏好**（不是每份谱都要改的东西），
> 窄屏下与「折行 / 字号 / 输入条」挤在一行里，反而把功能按钮提前推进「更多」——现在**窄屏模式（≤1024px）直接不显示它**，
> 设置项本身仍在「页面设置 → 全局 → 编辑器字体」；② 输入条的主键按钮改成**开关**：同一组菜单已展开时再点即收起
> （此前只能点浮层外或按 Esc 关），并且展开的按钮会**高亮**，一眼看得出当前是哪一组。

### 变更

- **编辑器字体选择框在窄屏模式下不显示**（`adj407`）：顶栏字体项加 `show: !isNarrow`（`isNarrow` = 视口 ≤1024px，与「左右拆分」隐藏同一口径）。隐藏项**从 `toolBtns` 里整体过滤掉**，不是只加 CSS——否则它仍会进入隐藏测量容器的宽度预算，把本可显示的按钮挤进「更多」（见 `E-2026-143`）；顺带把过滤逻辑统一为 `!('show' in t) || t.show`（此前只对视图缩放按钮生效，新加的 `show` 会静默失效）。切到窄屏时把**已展开的字体下拉一并收起**，避免"按钮没了、下拉还浮在顶栏下"的孤儿浮层。设置入口不变：**页面设置 → 全局 → 编辑器字体**。
- **输入条主键按钮改为开关语义**（`adj407`）：点同一主键组两次 = 开 → 关（此前只能点浮层外或按 Esc）；点别的组仍是**直接换菜单**，不会同时叠两个浮层。新增 `activeGroupId` 把「当前展开的组」传给工具条，按钮随之加 `.active` 高亮（复用软键盘 ⌨ 的激活样式）、`aria-expanded`，title 变「XX（再点收起）」。

### 验证

- **无头 Chrome 实测**（不是推断）：① 视口 1400 / 1100px 时字体按钮存在，1000 / 700px 时 `data-tool-key="font"` 出现 **0 次**，且已从按钮集中消失（= 不占宽度预算）；② CDP 真点击时序 13 项：初始 0 个浮层 → 点「时值」1 个（5 项、按钮高亮）→ **再点同钮 0 个**（高亮清除）→ 点「小节」1 个（7 项）→ 点「装饰」仍 1 个（36 项，高亮跟随）→「装饰」再点 0 个 → 点浮层外 0 个。
- `tsc -b` + `npm run build` + `npm run lint`（0 error）通过；`npm run smoke` 失败项 **17 == 基线**（本次不涉及引擎，无新增断言）。

## [0.16.2] — 2026-09-14（真机验证后定版；应用侧均为 PATCH 级修复与一个兜底入口）

> 主题：**键盘不再吃掉编辑区 + PWA 里「打开」能用了**。0.16.1 的 `interactive-widget=resizes-content`（`adj403`）在用户真机上无效——
> 已安装的 PWA / 国产浏览器外壳在键盘弹出时只缩"视觉视口"、**不缩布局视口**，于是 `100dvh` 不变、键盘直接盖住编辑区；
> 还有的宿主会**再扣一次**键盘高度（Obsidian 移动端即此，插件侧同批修掉）。
> 现在不猜宿主策略：**直接量 `visualViewport`**（它在所有情况下都等于"真正看得见的区域"），把应用高度钉到可视高。
> 另外已安装的 PWA 里菜单「打开」**点了没反应**（`showOpenFilePicker` 静默挂起），改为移动端一律走 `<input type="file">`。

### 修复

- **键盘弹出时应用不收缩、编辑区被盖住**（`adj404`，`E-2026-141` 后续）：新增 `src/pwa/appHeight.ts`——`visualViewport` 实测可视高写入 CSS 变量 `--app-h`（缩放≠1 或 API 不可用时回退窗口内高），`.app { height: var(--app-h, 100dvh) }`；`main.tsx` 启动即安装，监听 `visualViewport` 的 `resize`/`scroll` 与窗口 `resize`/`orientationchange`。**真机复测后改为取 `min(visualViewport.height, innerHeight)`**：布局视口跟键盘缩（浏览器/adjustResize 外壳）与只缩视觉视口（Chrome WebAPK）两种机制都覆盖——用户机上属于后者，只取 `visualViewport` 时量不到键盘。`interactive-widget=resizes-content`（`adj403`）保留。
- **已安装的 PWA 里菜单「打开」点了没反应**（`adj405`，`E-2026-142`）：移动端**一律走 `<input type="file">` 路径**，不再尝试 `showOpenFilePicker`（真机上 PWA 里该 API 会静默失败，浏览器里却正常；Android 也拿不到可写回句柄）。降级路径另加"选择器没弹出来"兜底提示（4 秒内无任何动静且页面始终有焦点 → 给可操作提示，不再让用户干等）。判定收敛为纯函数 `shouldUseFileInputPicker(coarsePointer, hasFsApi)`。

### 新增

- **「粘贴源码导入」入口**（`adj406`）：菜单「文件 → 粘贴源码导入」——把谱面源码粘进对话框（支持微信/网盘里复制的文本、笔记里的 ```jps 代码块）即可替换当前文档，**完全不经过系统文件选择器**；带「从剪贴板粘贴」按钮与空内容保护；清洗规则（去 BOM／CRLF 归一／剥代码围栏／去首尾空行）收敛为纯函数 `normalizePastedSource`。这是手机端 `.jps` 打不开的终极兜底（选择器只列本机文件、未知扩展还可能被按类型隐藏）。「打开」的两个提示里也都加上了这条出路。

### 验证

- `npm run smoke` 新增 5 条断言（`adj404` 3 条：`appHeightPx` 两种情形 + CSS/安装点；`adj405` 2 条：移动端走 input、桌面端仍用系统选择器）全绿；**失败项 17 == 基线**。
- `tsc -b` + `npm run build` + `npm run lint`（0 error）通过。

---

## [0.16.1] — 2026-09-14

> 主题：**让更新真正到达手机端**。0.16.0 部署后用户反馈「手机上的 PWA 还是旧界面，打开对话框里依旧看不到 .jps」——
> 排查发现两件事：① 线上代码其实已经是新版（逐字节核对过），是手机的 PWA **一直跑着旧 bundle**：
> 更新提示只在 `sw.js` **内容变化**时才触发，而 `sw.js` 是纯静态文件、跨版本字节不变，所以永远等不到提示；
> ② `accept` 修好之后仍看不到 .jps，是**文件还没落到本机**（网盘/微信里的文件不参与系统选择器的本机列表），
> 或所选提供方按类型隐藏了未知扩展——这属于 App 绕不过去的他人文件列表，App 能做的只有把出路讲清楚。

### 修复

- **手机端 PWA 静默停在旧版本**（`adj400`，`E-2026-140`）：新增 `scripts/stamp-sw.mjs`，在 `vite build` 之后给 `dist/sw.js` 追加一行构建指纹（版本 + 时间 + commit），使**每个构建的 sw.js 字节都变** → 浏览器判定「有新版本」→ 弹「发现新版本，点击刷新」（`adj379` 的提示机制这才真正生效）。缓存名 `jps-shell-v3` 保持不变，已缓存的 30MB+ 字体不会被清掉重下；SW 注册再加 `updateViaCache: 'none'`，绕开 HTTP 缓存，保证 `reg.update()` 每次拿到的都是线上最新 sw.js。
- **手机端找不到 .jps 时不再让人干瞪眼**（`adj401`，`E-2026-139` 后续）：移动端**放弃选择**（关掉文件对话框没选文件）时弹一条可操作指引——① 先把文件「保存到手机／下载到本地」（网盘、微信里的文件不在本机列表里）；② 再从「下载」目录选；③ 把扩展名改成 `.md`/`.txt` 也能打开（按文本读入）。同时把 warn 类提示的展示时长由 4s 调到 6s（含操作指引，4s 读不完）。

### 改进

- **已安装的 PWA 里软键盘不再盖住编辑区**（`adj403`，`E-2026-141`）：`index.html` 的 viewport 加 `interactive-widget=resizes-content`，让 PWA（standalone）在键盘弹出时和浏览器一样**收缩内容区**——默认 PWA 只缩"视觉视口"、布局视口不变，于是键盘盖住编辑区底部，用户只能改用浏览器（用户反馈原话："用 PWA 方式的话，窗口无法随输入法打开而缩小"）。

### 文档

- `docs/DEPLOY-PWA.md` §5 新增「5.5 手机端「打开」里找不到 .jps 文件」：把三条出路与「为什么能看到 .md 却看不到 .jps」写清楚；§5.6 补「部署了新版手机还是旧界面」。
- `docs/ERRORS-LOG.md`：新增 `E-2026-140`（更新提示机制失效）、`E-2026-141`（PWA 键盘不收缩），并在 `E-2026-139` 追加「用户实测后续」小节。

### 验证

- `npm run smoke` 新增 11 条断言（`adj403` 1 + `adj404` 3 + `adj405` 2 + `adj406` 6）全绿；**失败项 17 == 基线**。
- 构建后 `dist/sw.js` 末尾出现 `// ijipu-build: v0.16.1 …` 指纹，重复执行只保留一行（不会越打越长）。
- 线上 `sw.js` 的缓存头实测为 `public, max-age=0, must-revalidate`（Cloudflare Pages 默认），浏览器每次都会校验 → 指纹一改就能被检出。
- `tsc -b` 通过；`npm run lint` 0 error。

---

## [0.16.0] — 2026-09-14

> 主题：**减时线按拍相连 + 临时拍号不再撑破右边距 + 手机端能看见自己的 .jps**。
> 三件事都出自真实使用反馈：
> ① 减时线此前按"连音组号优先"分桶，导致 `5/ (y5// 6// 5//)` 里**同一拍内**的 `5/` 与连音组被强行分开、
> 横线在谱面上断开；
> ② 4/4 一行里写 `|"p:2/4"` 时，临时拍号**分数的占位没算进行宽预算**，
> 整行内容越出右边距（实测 19.2px，末小节线的分数还会单独越界 12px）；
> ③ 手机端「打开」对话框里**看不到自己的 .jps 文件**——移动端文件管理器按 MIME 过滤，
> 自定义扩展没有 MIME 身份，放宽 accept 也没用。

### 修复

- **减时线不再被连音组边界切断**（`adj397`，`E-2026-137`）：`computeBeams` 的分组由「单键分桶」改为**相邻逐对判定** `linked(a,b)`——① 同属一个等时值连音组 `(y…)` → 相连（跨拍也不断开，`adj395` 规则保留）；② **否则只要在同一拍内 → 相连**。用户谱 4/4 的 `2/. 3// 5/ (y5// 6// 5//) 3[2/] 0// 2// 3// 5// |` 里 `5/`（拍 2 起点）与组内三音（拍 2 内）现在共用第 1 条减时线，第 2 条仍只覆盖带 `//` 的组内三音；跨拍连音组仍整组一条、且不并入相邻拍的音符。
- **临时拍号分数不再撑破右边距**（`adj398`，`E-2026-138`）：分数画在小节线**右缘之后**，而空间优先布局的行宽预算只按 `barlinePad×2` 计小节线、放置处却按分数整宽撑开 → 每个分数约 10.7px 无人买单。新增纯函数 `meterGapRight()` 让**预算与放置同源**（无分数时与原式完全等价），并让行末小节线的右钳制也让出分数占位。用户谱（边距 40 / 字号 13）从越界 19.2px 变为右缘正好贴边距。
- **手机端「打开」看得到 .jps 文件**（`adj399`，`E-2026-139`）：降级路径 `<input type="file">` 的 `accept` 在移动端按 MIME 过滤，`.jps` 无 MIME 记录 → 隐藏/置灰。现抽出 `fileInputAccept(coarsePointer)`：**移动端完全不设 accept**（全部文件可见），桌面降级路径保留原过滤；`isCoarsePointer()` 用 `(pointer: coarse)` + `Android|iPhone|iPad|iPod|Mobile` UA 双信号兜底。

### 文档

- 规范同步：`docs/JPS-SPEC.md` §6 连音组规则 3、`docs/SYNTAX.md` 速查、官网 `public/doc/jps-spec.html`——「组内减时线连成一条」后面补「**并与同一拍内的组外音符相连**」及用户谱示例。
- `docs/SPACE-LAYOUT.md` 追加 `adj397` / `adj398` 两行；`docs/ERRORS-LOG.md` 追加 `E-2026-137` / `138` / `139`。

### 验证

- `npm run smoke` 新增 **16 条断言**（`adj397` 9 条 + `adj398` 5 条 + `adj399` 2 条）全绿；**失败项 17 == 改动前基线**（既有乐器/变音角标/J 速度用例）。
- 减时线与右溢断言都在**空间优先（默认）与时值优先两种布局**下各跑一遍；右溢用「可见内容右缘（音符 `rightX`）≤ 右边距」的端到端形式断言。
- `tsc -b` + `npm run build` 通过；`npm run lint` 0 error。
- 另一个独立发现（**尚未修**）：**时值优先**路径自身仍有右溢（与临时拍号无关），如 13px 下 `1 2 3 4 | 5 6 | 1 2 3 | 5 6 |` 越 7.8px、双声部 + 时值优先越 10.3px；默认布局不受影响，留待单独排查。

---

## [0.15.0] — 2026-09-14

> 主题：**连音组与倚音的"时值规矩"**。两件都是"看起来能显示、其实时值算错"的隐蔽问题：
> ① **等时值连音组 `(y …)`** 此前在**默认（空间优先）布局**下按各自写的减时线时值占宽，
> `3./ 6,// (y3/ 2/ 1/)` 里三音被当成 1.5 拍 → 越出小节、拍位漂到下一拍、**减时线被拍线切断**；
> ② **倚音**此前**不占主音符时值**（时值写死 1/8 拍，前倚音借前一个音符的时间、后倚音借后一个音符的时间），
> 且后倚音一律画在数字右侧——压在增时线/附点上。
> 现在两者的规则都写进规范、由一个纯函数统一定义，四条布局/演奏路径共用。

### 新增

- **等时值连音组 `(y …)` 规则定案**（`adj395`）：组总时值 = **小节名义拍数 − 组外音符实际时值**（"这一小节里剩下的那一截"）。例：2/4 的 `3./ 6,// (y3/ 2/ 1/) |`——组外已占 1 拍 → 组占**剩下的 1 拍** → 组内三音**各 1/3 拍**（演奏时值也是 1/3 拍）。**占宽同样按剩余时值分摊**（每音 = 组总占宽 ÷ 音符数，不按各自写的 `/` 时值），**减时线连成一条**（跨拍不断开，也不与同拍内组外音符共线），弧线上方标数字。规范：`docs/JPS-SPEC.md` §6（四条规则）、`docs/SYNTAX.md`、官网 `jps-spec.html`；输入条「括倚」组新增 `(y` 键。
- **`(y` 的编辑器高亮**：`(` 连同其后的 `+`/`-`/`y` 前缀一起高亮（此前 `y` 是普通字符色，看不出是连音组标记）。

### 修复

- **`(y …)` 在默认布局下占宽错、减时线被切断**（`adj395`，`E-2026-135`）：空间优先专用的 `splitNoteDur` **不认 `tupletDur`**（只按 `diminishCount` 算 `1/2^dc`，`3/` 被当成 0.5 拍），而拍级路径用 `tokenDuration` 本来就对——所以只有**默认布局**错。现 `splitNoteDur` 认 `tupletDur`，按原始构型等比缩放各分量（书写形态不变、只换算实际时值）。同时 `computeBeams` 的分组键只有"拍"，跨拍连音组（如 `(y3/ 2/ 1/) 1 2 |` 组总 2 拍、每音 2/3 拍）第 3 个音会被拍线甩出 → token 增 `tupletGroup`（**解析期给出的稳定组号**），分组键改为「有组号按组号、无组号按拍」。
- **倚音不占主音符时值**（`adj396`，`E-2026-136`）：旧实现把倚音事件放在主音符时值区间**之外**（前倚音 `atMs − n×1/8 拍`、后倚音 `atMs + 主音符时值 + …`），会向相邻音符借时间、撑长整曲。现改为从主音符**内部**切时段——见下表。
- **后倚音压在增时线/附点上**（`adj396`）：后倚音锚点由常量"数字右缘"改为**末个时值元素右缘**（附点右缘 / 增时线末段右缘 / 无则数字右缘），弧线终点同步；布局占位相应拆成 `graceInlineW`（贴数字）+ `graceTailW`（接在增时线/附点之后），**合计不变**（行宽/断行不受影响），三条布局路径与 `beatBodyW` 全部同步。
- **连音合并把长音并到倚音上**（`adj396`）：合并原本取 `events` 末元素，而后倚音事件排在主音符之后 → 现改为记录**主音符事件下标**，并在任一方带倚音时不做连音合并。

### 变更

- **倚音时值规则（新规范）**：单个倚音实际时值 = **`1/2^(括号内减时线条数 + 1)` 拍**（写 `2[3/]` → **1/4 拍**＝实音符的 `2//`，"再减一半"；与既有渲染规则「倚音减时线条数 = 书写条数 + 1」自洽）。主音符发声时值 = 总时值 − Σ倚音时值，**总时值不变**。

  | 写法 | 演奏 | 谱面 |
  |---|---|---|
  | `3[2/]` 前倚音 | 先 1/4 拍倚音 2，再 3/4 拍主音符 3，合计 1 拍 | 倚音在数字**左上角** |
  | `3[h2/]` 后倚音 | 先 3/4 拍主音符 3，最后 1/4 拍奏倚音 | 倚音**紧贴数字右上角** |
  | `3[3/2/]` 多倚音 | 1/4 + 1/4 倚音，主音符余 1/2 拍 | 同前倚音依次左排 |
  | `3 -[h5/]`（= `3-[h5/]`） | 主音符先奏满 **1.75 拍**，最后 1/4 拍奏倚音 5，总 2 拍 | 倚音画在**增时线之后**、紧靠 `-` |
  | `3.[h5/]`（= `3 .[h5/]`） | 主音符先奏 1.25 拍，末 1/4 拍奏倚音，总 1.5 拍 | 倚音画在**附点之后**、紧靠附点 |

- **独立附点 `.` 归前音符**（`adj396`）：与既有"独立增时线"同理（原站自动格式化可能拆开书写），`3 .[h5/]` 等价 `3.[h5/]`，使"增时线/附点后写后倚音"可整齐书写。
- **新增告警：倚音总时值超过主音符时值**（`adj396`）：附正确写法 hint（减少倚音个数或给主音符增时），此时主音符会被钳制为 0 拍、不发声。
- **规范同步**：`docs/JPS-SPEC.md` §4 增「倚音时值」「增时线/附点后的后倚音」两行 + 要点速览、§6 增等时值连音组四条规则；`docs/SYNTAX.md` 速查与官网 `public/doc/jps-spec.html` 同步；「待确认项」删掉「三连音精确语法」；`docs/SPACE-LAYOUT.md` 追加 `adj395`。

### 验证

- `npm run smoke`：新增 **35 条断言**（`adj395` 14 条 + `adj396` 21 条），**全绿且失败项 17 == 改动前基线**；两处新规则都**按空间优先（默认）与时值优先两种布局各跑一遍**（此前只测非默认的 `DUR_CFG` 等于没测）。
- `npm run build`（tsc -b strict）+ `npm run lint`（0 error）通过。
- **无头 Chrome 截图目视核对**：`3./ 6,// (y3/ 2/ 1/) |`（三音一条减时线 + 上方数字 3）、跨拍组 `32112 |`、`(y1 2 3) 4 |`、`3[2/]`、`3[h2/]`、`3[3/2/]`、`3 -[h5/]`（两种布局）、`3.[h5/]`（两种布局）、`3[h5/]` 基线全部正确。

## [0.14.0] — 2026-09-13

> 主题：**渐强/渐弱补齐 + 语法提示体系**。三件事：① 渐强/渐弱此前**只在"拍级"布局下渲染**，
> 而默认设置是"空间优先"→ 默认下记号**静默不显示**（多声部块同样不处理）——现已三条布局路径共用
> 一套语义，并补齐 `!` 可收在 `-`/`.` 之后；② **音符注释新增 `+`/`-` 抬升/降低**（新语法）；
> ③ 脚本不符合语法时，编辑区**给出可读告警 + 正确语法规则**（引擎每条报错带 `hint`），
> 并在「语法速查」里写明 `-` 与增时线的边界。

### 新增

- **音符注释抬升/降低**（`adj392`）：紧接注释引号后的 `+`/`-` 逐级抬升/降低注释文本（每级 2px，可多个）——`1"注释"+`、`1"注释"--`，与跳房子 `[+`、连音线 `(+` 同一套记法。`-` 只在其**紧接引号**时归注释；增时线请写在注释之前（`1-"注释"`）。
- **编辑区「问题提示条」**（`adj394`）：脚本不符合语法时在编辑区底部显示 `✕/! N 个问题（X 个错误 / Y 个告警）`，每条给出 `错误 · 第3行 第5列 · 消息` 并**点击跳转**到该位置；标题行提供「**语法速查**」入口。无问题时整条不渲染。状态栏同时新增语法状态圆点（绿/橙/红）。纯逻辑在 `src/ui/problems.ts`（有断言）。
- **每条解析问题都带「正确写法」**（`adj394`）：引擎 `ParseError` 新增 `hint` 字段（**正确语法规则 + 最小示例**），全部 17 处报错点（多空格、孤立 `&`、无法识别的符号、引号未闭合、渐强三态、跳房子位置、倚音、乐器旧写法、C 行缺曲行、未识别行、连音线紧贴…）均已补齐，端侧在告警信息下方以「正确写法：…」呈现。

### 修复

- **安装包漏带 `WebView2Loader.dll`，装完启动即报错**（打包修复）：本项目用 **GNU 工具链**（`x86_64-pc-windows-gnu`），而 `webview2-com-sys` 只在 `target_env = "msvc"` 时静态链接 `WebView2LoaderStatic.lib`；GNU 下改走**动态** `WebView2Loader.dll`（必须与 `ijipu.exe` 同目录）。生成的 `installer.nsi` 此前只 `File` 了 exe（`bundle.resources` 为空）→ **0.12.16 起所有安装包都缺这个 DLL**（直接从 `target/release/` 跑则正常，因为 DLL 就在旁边，所以一直没暴露）。现把 `target/release/WebView2Loader.dll` 加入 `bundle.resources`（映射到安装根目录），安装包体积约 +70KB（压缩后的 DLL）；并新增 `npm run check:installer`（读 `installer.nsi` 断言必需文件都在清单里）作为发布前自检。
- **渐强/渐弱在默认布局下完全不显示**（`adj393`）：`<`/`>`/`!` 是装饰 token，而处理它的代码此前**只存在于拍级（duration）布局路径**——默认配置 `noteSpaceLayout: 'space'`（空间优先）与多声部块都不处理，记号被静默丢弃。现新增引擎纯模块 `layout/hairpins.ts`（事件流 + 起止解析），**三条布局路径（拍级 / 空间优先 / 多声部）共用**；`smoke` 断言改为**两种布局逐一对照**（此前只用非默认的 `DUR_CFG` 测过，等于没测）。
- **`!` 可结束于任意「有时值的元素」之后**（`adj394`）：起点 `<`/`>` 仍取所跟音符的数字槽中心，而 `!` 除写在音符后外，还可写在该音符的**增时线 `-`** 或**附点 `.`** 之后 → 终点取该元素右缘（如 `1 2 3 < 4- ! 5`；`4--` 则更靠右）。渐强/渐弱**不跨行**（未写 `!` 时收尾于本行行末）。
- **退化写法不再画成一根竖线；告警说明原因**（`adj393/394`）：起止落在同一处时两条线重合（用户实测"只显示一根竖线"）→ 加最小开口宽度保护（`MIN_HAIRPIN_W`，不画竖线），并给出「起止之间没有音符」告警 + 正确写法；未闭合者的行尾收尾改为 `max(行尾, 末音符右缘)`，避免反向。
- **误报修正**：`3<---!`（合法：音符 3 增时 3 拍 + 渐强收在其末增时线右缘）此前被判「起止之间没有音符」——根因是校验按「`<` **之后**的音符数」判定，而起点音符写在 `<` **之前**；改为比较**起止锚点**（`E-2026-133`）。
- **连音线 `(` 紧贴音符且带 `+`/`-` 时给出提示**（`adj394`）：`1(- 2 3)` 里的 `-` 是**连音线的降低级数**，不是音符 1 的增时线（规范要求 `(` 与音符间留空格）；告警会说明"要给音符增时请写 `1- (- 2 3)`"。跳房子 `|[-"1."` 的 `-` 位于小节线后的记号区，与增时线无冲突（已写进规范）。

### 变更

- **语法明确：渐强/渐弱只有 `+` 抬升，没有 `-` 降低**（`adj394`）：`-` 在本语法中**始终是增时线**（`3<- 4` 的 `-` 计入音符 3）。由于 `3<- 4`（想降低）与 `3<---!`（合法增时）在源码上完全同形，解析器**不告警**，改为在 `docs/JPS-SPEC.md`（含"要点速览"）、`docs/SYNTAX.md`（应用内「语法速查」）、官网规范页 `public/doc/jps-spec.html` 与编辑器输入条「强弱」组的按键提示里写明。
- **`&编码+`（加长版）与 `-` 的边界写进规范**：`&sby+`/`&xby+` 为加长波音（三齿半）、`&cy+` 为长颤音；`&编码` **没有 `-`**（`&sby- 2` 的 `-` 是增时线，编码仍是 `sby`）。
- **输入条提示补全**：`<`/`+`/`>`/`!` 的悬停提示写明"不支持 `-` 降低（`-` 是增时线）"与 `!` 可写在 `-`/`.` 之后。

### 验证

- `npm run smoke`：**17 项失败 == 改动前基线（无新增）**；新增断言覆盖 `adj392`（注释升降解析 + 两种布局的 y 位移）、`adj393`（两种布局 + 多声部渲染、起止锚定、退化写法不画竖线并告警、跨行/替换告警）、`adj394`（`!` 三种停靠点的解析与定位、`3<---!` 合法、连音线紧贴告警、`&sby+`/`&sby-` 语义、问题汇总/排序/行列/文案/跳转偏移、**十类语法问题全部带正确写法**）。
- `npm run build` + `npm run lint`（0 error）通过。
- **应用内实测**（无头 Chrome + CDP 真键输入）：合法写法出 3 条 hairpin、状态栏「语法检查通过」；`3<---! |` 无告警且出 1 条 hairpin；`3<!` / `1"未闭合` 分别给出告警/错误并在下方显示「正确写法」；`!` 跟音符/增时线/两根增时线/附点的终点 x 依次为 68.2 / 80.3 / 88.4 / 75.1（数字 4 中心 68.2）。
- `obsidian-ijipu` 同步 `vendor/engine`（逐字节一致）后其 smoke **108 项全绿**。

## [0.13.1] — 2026-09-13

> 主题：**小节线线宽按用户规则调整（细 1 / 粗 2）+ 高八度点与音符水平居中**，并借此根治一处
> 长期隐患——小节线的「线组几何」此前在渲染与布局各写一份（渲染写死偏移、布局写总宽表），
> `adj104` 缩小线宽时占位表未同步，导致线组整体偏左、预留宽度比实际虚胖 0.2~3px、`||` 的线间距
> 从注释里的 1px 变成 1.2px。现收敛为 `engine/layout/spacing.ts` 的 `barlineGeometry()` **单一来源**，
> 渲染与占位共用同一份定义，改线宽只需改一处。`obsidian-ijipu` 的 `vendor/engine` 已同步。

### 变更

- **小节线细线 0.9 → 1、粗线 1.4 → 2**（`adj391`）：线宽常量集中在 `spacing.ts` 的 `BARLINE_W_THIN`/`BARLINE_W_THICK`（仍**不随字号缩放**，只有线高与反复点半径随字号）。线组改为**以小节线中心 x 对称**，线与线间距恢复 `adj55` 原意 **1px**（新增常量 `BARLINE_LINE_GAP`；`adj104` 因「线左缘固定、右缘内收」实际变成了 1.2px），线与反复点仍 1.2px。各类型线组总宽随之校正：`|` 1、`||` 4、`||/` 3、`||:` 6.6、`|:`/`:|` 7.6、`:|:` 13.2、`|*` 1（占位）、`|/` 0（不占位）；`MIN_BARLINE_SPACE` 9.1 → 9（= 单线宽 1 + 两侧各 4px）。临时节拍分数（`|"p:2/4"`）与小节线修饰符（`&fine/&dc/&ds`）的横向基准也改由几何的「右缘 = 总宽/2」给出。

- **高八度点与音符水平居中**（`adj391`）：此前高八度点比数字槽中心额外左移 1px（`adj19`），现高/低八度点统一取**数字槽中心** `x + digitW/2`——与增时线、音符上方修饰符、音符注释同一中心（实测示例 `yufa-quangai`：点 `cx=51.93`，数字槽中心 `47.9 + 13×0.31 = 51.93`）。

### 修复

- **小节线「渲染偏移」与「布局占位」两处各写、`adj104` 缩线宽时未同步**（`adj391`）：`renderBarline` 里写死一整套偏移（`|` 画在 `-0.55`、`||` 画在 `-1.95`/`0.15`…），`layout/index.ts` 另有一份 `barlineTotalW()` 总宽表（按旧线宽 1.1/1.8 与旧点径 3.0 计算）——预留比实际画出的宽 0.2~3.0px（`:|:` 15.0 vs 实际约 12.0），且「左缘固定」使线组不再对称，与布局「x = 线组中心、半宽 = totalW/2」的假设不一致。现新增 `barlineGeometry(type)`（元素序列 + 间距 → 总宽 + 各元素相对中心的偏移），`renderBarline` 改为遍历几何绘制，`layout/index.ts` 删除自带的 `barlineTotalW` 改从 `spacing.ts` 导入。排错记录见 `docs/ERRORS-LOG.md` E-2026-129。

### 验证

- `npm run smoke`：**失败项与改动前基线完全一致（17 项，均为此前既存）**，无新增；新增断言覆盖线宽常量 1/2、`||`/`||/` 线间距 1px、`|`/`||`/`||/`/`|:`/`:|`/`:|:` 六种类型的**渲染几何逐项 == `barlineGeometry`**（线偏移/宽 + 点圆心）、占位总宽表、几何对称性（首元素左缘 = −总宽/2、末元素右缘 = +总宽/2）、高音点 x == 数字槽中心；`smoke.mts` 里原先手抄的右缘魔数表（`0.55/1.95/4.2/8.1`）已全部改用 `barlineTotalW` 派生。
- `tsc -b` 与 `npm run build` 通过；无头 Chrome 截图核对线宽与高八度点位置；`obsidian-ijipu` 同步 `vendor/engine` 后其 smoke 99 项全绿。
- **副作用**：复合小节线（`|:`/`:|`/`:|:`）占位变准后，其后的音符水平位移 0.4~0.8px；贴右边距行的终止线右缘因布局 `r1`（0.1px）取整，理论上有 ≤0.05px 取整外溢（断言按此放容差）。

## [0.13.0] — 2026-09-12

> 主题：**设置分层落地 + 设置体系重构**。本版把设置按「L0 代码默认 / L1 用户个性 / L1.5 笔记级 /
> L2 谱面级 / L3 会话级」分层固化（见 `docs/SETTINGS-AUDIT.md` 与 `AGENTS.md` 七）：编辑器偏好移出
> 谱面、`# jps-config` 改为差量写入、字体策略（跨机可用 / 适合简谱 / 必有 fallback）集中治理；
> 设置界面把主题与音色库收进「设置」标签；另修若干窄屏与顶栏交互问题。注意 `PageConfig` 移除
> `editorFont/editorFontSize` 属行为变更，`obsidian-ijipu` 的 `vendor/engine` 已同步。

### 修复

- **字体下拉改为以"所点按钮"为锚点定位 + 视口双向钳制**（`adj388`）：上一版用 `fontRef` 反查按钮来定位（顶栏重排后 ref 可能指向与用户点击的不是同一个实例 → 弹出位置跑偏），且横向用 `window.innerWidth` 计算（有滚动条时会把下拉往左推约 15px）。现改为**在点击事件里取 `e.currentTarget` 作锚点**、用 `documentElement.clientWidth/Height`（不含滚动条）计算，横向夹在 `[8, clientWidth − 宽 − 8]`、纵向不越过视口底，并在 `resize`/`orientationchange`/`scroll`（含捕获阶段的容器滚动）与顶栏重排（visCount/窄屏/缩放变化）时**实时重算**。实测 1050/1280/1600 宽下下拉右缘与按钮右缘对齐、间隙 6px、完全落在视口内；打开状态下把窗口从 1600 改到 1200 后位置跟随重算（截图核对）。

- **音色库标签的列表宽度收窄为原来的 2/3**（`adj387`）：设置对话框里各标签用的是 `Row` 表单（标签列 88px + 控件），音色库面板此前铺满整宽、与其它标签不齐；现给面板加 `.soundbank-panel { width: calc(100% * 2 / 3); min-width: 300px }`（窄对话框兜底不被挤坏）。实测面板宽 / 对话框内容宽 = 441/698 ≈ 0.63（差值来自对话框内边距），库行（名称/体积/全选/全消）与 128 音色勾选列表在收窄后仍完整可读。

- **顶栏「字体」下拉打不开**（`adj386`）：字体按钮位于 `.topbar-toolbar` 内，而该容器 `overflow: hidden`（用于裁掉横向溢出的按钮）→ 向下弹出的下拉被**裁掉**：DOM 与几何都正常、`aria-expanded=true`，但对下拉位置做命中测试命中的是下方编辑器 textarea —— 也就是"触发了但根本没画出来"，用户看到的就是打不开。
  修复：① 字体下拉改 `position: fixed` + 按按钮实测 rect 现算 `top/right`（仍贴按钮右缘向下弹出），彻底脱离 `overflow: hidden` 祖先的裁切；② 顺带修掉一个更隐蔽的问题——隐藏测量容器（`.topbar-measure`，渲染全部按钮量宽）里也渲染了这个分体按钮，React 把 `fontRef` 指到了**后渲染的测量实例**上，导致定位读到"测量容器里那个按钮"的坐标（x 恒为 447 而非贴按钮），现改为 `renderBtn(t, measuring)`：测量态不挂 ref、不渲染下拉。1050~1600 六档宽度实测下拉可见、命中测试落在选项上、右缘与按钮右缘对齐，1400×760 打开态截图确认 4 个字体选项可见。排错记录见 `docs/ERRORS-LOG.md` E-2026-128。

- **窄屏不再显示「左右拆分」；矮视口（PAD/手机横屏）下菜单不再超出视口**（`adj385`）：
  - **视图组下拉**：窄屏（视口宽 ≤1024px）下过滤掉「左右拆分」条目——窄屏拆分固定为上下，列出该选项没有意义（实测 844×390 与 1024×768 下原为「编码/拆分(上下)/左右拆分/预览」，现为「编码/拆分(上下)/预览」）。
  - **菜单溢出**：顶栏各下拉改为**按实测位置动态限高**（`clampDropdowns()`：`视口高 − 实测 top − 12`，并在 resize/orientationchange 重算；多列布局跳过限高），替代此前 CSS 里硬编码「视口高 − 56px」的估算——该估算在矮视口下直接变成"底部被裁"：实测菜单内容高 742px，1366×768 只给 712px（差 30px）、手机横屏 844×390 只给 334px（差 408px），而触屏上菜单内滚动条不可见，用户看到的就是"下面的菜单项选不了"。
  - 配套矮视口适配：`max-height ≤ 820px` 收紧菜单行高与间距（覆盖 PAD 横屏 1366×768 与所有手机横屏）；`max-height ≤ 560px 且宽 ≥ 620px` 时汉堡菜单改**双列排布**（靠列数容纳内容，从根上不再超视口）；视图下拉补 `overflow-y`（此前只有 max-height、没有滚动）。
  - 验证：无头 Chrome 在 1400×900 / 1366×768 / 1024×768 / 844×390 / 900×414 五档实测 `scrollHeight == clientHeight`（无裁切）、`menuOverVh: false`，并截图核对手机横屏下的双列菜单。排错记录见 `docs/ERRORS-LOG.md` E-2026-127。

### 变更

- **音色库移入「设置」——新增「音色库」标签，紧跟「主题」之后；顶栏不再保留按钮**（`adj384`）：音色库管理（音源库/128 音色勾选/全选全消/导入导出收藏与 SF2 音色文件/后台自动下载提示）由独立对话框改为设置里的面板（`SoundBankPanel`，原 `SoundBankDialog` 移除），标签顺序为 全局 → 主题 → **音色库** → 页面 → …。顶栏功能组与「播放」菜单里的入口一并移除（含 `Alt+B`），试听对话框的空音色提示改为指向「设置 → 音色库」。属本机偏好（L1），不随谱保存。已用无头 Chrome 核对：顶栏按钮无「音色库」、菜单无该入口、设置标签含「音色库」且 128 项勾选列表正常。

- **主题组从顶栏菜单移入「页面设置」——新增「主题」标签，紧跟「全局」之后**（`adj383`）：浅深模式（跟随系统/浅色/深色）与中国色主题色块（7 款，带色块预览与当前选中勾）现在都在设置里；点击即时生效且**不随谱保存**（本机界面偏好，L1）。顶栏菜单分组变为 文件/编辑/视图/播放/帮助（原「主题」分组与 `Alt+T` 分组热键随之取消；菜单作用域的 `Alt+A/L/D` 不再需要）。新增 `.theme-list` 等对话框内样式（原 `.menu-dropdown .theme-entry` 作用域仅限菜单），列表支持滚动。已用无头 Chrome 打开构建产物核对：菜单分组无「主题」、设置标签为 全局/**主题**/页面/…。

- **设置分层落地：编辑器偏好不再随谱保存 + `# jps-config` 改为差量写入**（`adj-font`，见 `docs/SETTINGS-AUDIT.md` 与 `AGENTS.md` 七）：
  - **`PageConfig` 移除 `editorFont`/`editorFontSize`**（它们属「用户个性」L1）：顶栏 A−/A+ 与字体下拉此前会 `setPageConfig(cfg, true)` 把编辑器字体**写进 `# jps-config`**，并与 `uiStore` 里的同名偏好并存（读取是 `pageConfig.editorFontSize ?? editorFontSize`，两处存储、两个入口）→ **把 .jps 发给别人会让对方的编辑器字体被改**。现 L1 偏好收敛到 `src/store/editorPrefs.ts` 唯一入口，顶栏/编辑器只读写 L1；旧谱里已写入的值会被一次性迁移到本机偏好（`extractLegacyEditorPrefs`），此后任何保存自动清除。
  - **`writeJpsConfig` 默认差量写入**（新增 `mode:'diff'|'full'`）：只写与 `defaultPageConfig` 不同的字段，**全部为默认时删除该行**（并收敛 adj200 补充的空行）。这样默认值将来改得更合理时，未显式设置过的谱会跟着变好，而不是被旧默认永久钉住；需要"到哪都一样"时用页面设置里的新按钮「**固化全部到谱面**」（全量写入）。读取侧白名单同时过滤掉编辑器偏好键。
  - **字体策略（跨机尽量有 / 适合简谱 / 保证有可用字体）** 集中到新模块 `engine/fonts.ts`：`SYS_FONT`（默认栈补上 Hiragino/思源/文泉驿）、`SCORE_FONT_OPTIONS`（6 项，**每项都是含通用族的完整栈**）、`EDITOR_FONT_OPTIONS`（4 项等宽、排除编程连字字体）、`normalizeFontStack`（**旧谱里的裸字体名读取时自动补 `sans-serif`/`serif`/`monospace`**）。此前应用字体下拉存的是裸名（`Microsoft YaHei`/`SimHei`/`KaiTi`…），macOS/Linux/手机缺字体时会静默掉到浏览器默认字体、简谱数字对位崩坏。
  - 新增 L1「**用我的字体覆盖谱面字体**」开关（`FontOverride`，默认关）：勾选后标题/副标题/描述头/说明/歌词/数字六项字体族统一为所选栈（不动字号与其它排版），谱面文件不改写——跨机缺字体时的兜底手段。
  - 文档：`docs/SETTINGS-AUDIT.md`（新增：四层模型/逐项归属/决策定稿/字体策略/已实施清单）、`AGENTS.md` 新增「七、设置分层原则」（**新增或调整设置项必须先定层**）、`docs/SYNTAX.md`、`docs/USER-GUIDE.md` 同步。
  - smoke 新增 `[90]`（25 项：差量/删除行/全量/白名单过滤/旧键迁移/字体归一/候选兜底/覆盖开关/字号钳制）；既有 6 项"编辑器偏好随谱保存"的旧断言按新语义重写。失败数仍为既有基线 17、无回归。

### 修复（引擎：`# jps-config` 往返丢字段）

- **谱面级设置 `# jps-config` 往返丢字段：`showInstrument` 写进去读不回来**（`adj382`）：`extractJpsConfig` 的字段白名单 = `Object.keys(defaultPageConfig)` + 手工补的几项，而 `showInstrument`（「显示乐器名」开关）既是**可选字段**（不在 `defaultPageConfig` 对象上）又没有显式补进白名单 → 实测 `writeJpsConfig` 写入 **30** 个字段、`extractJpsConfig` 只读回 **29** 个：**在 App 里勾选「显示乐器名」→ 保存设置（写进谱面）→ 重新打开就丢**。现把可选字段抽成 `OPTIONAL_CONFIG_FIELDS` 常量并**补上 `showInstrument`**，同时加**编译期完整性断言**（`PageConfig` 新增可选字段而常量未同步时 `tsc` 直接报错），从机制上杜绝"白名单靠人工补"的漏项。smoke 新增 `[89]`（14 项：强不变量「写入的每个字段都必须能读回」+ 6 个可选字段逐个往返 + 优先级/回退/单行更新）。**这是 obsidian-ijipu 直接复用 iJipu 谱面设置（把 .jps 复制进 Obsidian 即渲染一致）的前置修复。**

## [0.12.18] — 2026-09-12

### 新增

- **PWA 部署新版后的「发现新版本，点击刷新」提示**（`adj379`）：部署新构建后，新 Service Worker 会立刻接管（`sw.js` 里 `skipWaiting`/`clients.claim`），但**当前页面仍在跑旧 bundle** —— 用户会误以为"我明明部署了新版/修了 bug，怎么还是旧界面"（本次排查"增时线不变红"时正是这个原因）。现在 `main.tsx` 在 `controllerchange` 时判断"页面此前是否已有 SW 控制者"：**是**说明被新版接管 → 右下角弹出可点击的「发现新版本，点击刷新」按钮（点击即 `location.reload()`）；**否**（首次注册）不提示。另外 SPA/PWA 长期不重载时会**每 30 分钟 + 每次窗口重新获焦**主动 `reg.update()` 检查新版。新增 `src/pwa/swUpdate.ts`（纯逻辑 `shouldPromptUpdate`）、`src/ui/UpdatePrompt.tsx`、`uiCopy.updateReady`、`.update-prompt` 样式，smoke 新增 `[86]`（3 项）。

### 修复

- **试听时「最后一小节最后一个音符」后面的增时线没有色块**（`adj381`）：用户指明要看末尾音符后的增时线，对照谱 `| 6,--- &ykh ||`（最初报告 `| 6,) 1-- ||`）。用**无头 Chrome + CDP 直接跑部署产物**逐帧实测后定位：色块（`playheadTrack`）本身没问题，**字形高亮也没问题**（点击/试听时数字 + 各条 `-` 全部变红），问题在**调度层返回的总时长**——`schedulePlay` 的 `totalMs` 只取**末事件起声时刻** + 100ms（`events[last].atMs + 100`），**没算它的 `durationMs`**；而 `PlaybackDialog` 用 `job.totalMs + 100` 做收尾定时器清空色块轨道与高亮。于是**末音符时值跨多拍**时（如末尾 `6,---` 共 4 拍 = 4.8s），收尾定时器在该音符**刚起声**就触发 → 它后面的每条增时线永远没有色块，末音符高亮也只闪一瞬；同时"对话框显示的总时长（9.6s）"与"实际播放结束（5.1s）"不一致。中间音符因后续事件起声撑住时间轴而不受影响，所以只在**末音符时值 > 1 拍**时显形。现 `totalMs = max(atMs + durationMs) + 100 + 准备延迟`（取所有事件**尾端**最大值，保持既有 100ms 余量语义）。真浏览器复测：末尾三条增时线色块覆盖 `#0❌#1❌#2❌` → **`#0✅#1✅#2✅`**（色块最右沿 108.5 → 161.6，视觉上色块已压在末尾增时线上），最初报告的 `1--` 同样转正。smoke 新增 `[88]`（9 项：**每个色块时间窗的结束时刻 ≤ 总时长**、总时长 = 事件尾端 + 100ms + 准备延迟、末音符各增时线各有独立色块）；`obsidian-ijipu/vendor/engine` 同步。

- **播放高亮同时直接写 `fill` 属性（与 CSS 层叠解耦）**（`adj380`）：排查期间为排除"部署版样式未生效"的可能，`.note-active` 之外**再直接写 `fill` 属性**（原值存 `data-hl-fill`，取消高亮时精确还原），使高亮不再依赖 CSS 变量/样式表是否就绪；已用真浏览器确认字形高亮行为不变（数字与各条增时线同步变红）。

- **行内只要有独立标记（`&zkh`/`&ykh`/`&hx`）就会过早断行**（`adj377`）：用户核对「A4 + 左右边距 40 + 音符 13 号」下 5 小节的一行 Q 是否该放不下。实测**不拉伸只需 350.9pt，而可用宽 515.3pt**，却被断成 2 行 → 定位为 `breakRowsSpace` 的**嵌套循环 bug**：独立标记占宽的累加被写在音符循环**内部**，于是「每个音符都把标记宽重复计一次」（N 个音符 × 标记宽），行宽被高估约 1.6 倍（该行 3 个 `&hx` 使估算从 ~462 涨到 532.6，越过 503.3 的断行阈值）。现把标记循环移出音符循环（与音符累加平级），该行恢复为**一行且两端对齐撑满**；smoke 新增 `[85]`（3 项：用户谱行一行放得下、内容撑满右边界、独立标记占宽不随音符数放大——加 3 个标记不改行数）。

- **`&hx` 占宽改为与括号相同的基本占宽**（`adj376`）：`adj375` 里给 `&hx` 预留了 V 形的额外宽度（`hxBodyW` = 9.8×缩放），但 `&hx` 的"占时值"是**演奏概念**（占前一个音符的时值作换气静音），和排版宽度无关。现三种独立标记（`&zkh`/`&ykh`/`&hx`）统一走 `markBodyW()` → **基本占宽**（= 括号的 `BRACKET_PAD`）；smoke 新增 1 项断言（`&hx` 占宽 == `&zkh`/`&ykh` 占宽）。

---

## [0.12.17] — 2026-09-11

### 新增

- **呼吸记号 `&hx` 独立化 + 演奏呼吸换气**（`adj375`）：此前 `&hx` 是**依附音符的修饰符**——只有紧贴音符（`6&hx 5`）才显示，写成 `&hx 6 5` / `6 &hx 5` 就完全不显示（用户规范要求独立化）。现在：
  - **`&hx` 成独立标记块**（与 `&zkh`/`&ykh` 同一通道）：放在源码哪个位置就在那插位占宽，不依附音符；可写在音符前或后（`&hx 6 5` / `6 &hx 5`），**格式化**后两侧各留一个空格（`6&hx 5` → `6 &hx 5`，且幂等）；渲染为音符右上方的 V 形记号（画法/线宽/尺寸与旧版一致，位置改由插位决定）。
  - **演奏语义**：占用**前一个音符**的总时值（= 音符时值 + **同音连音** + **增时线** + **附点**）的 **1/4**、且**最多 1/2 拍**，这部分**静音**（换气）——该音符发声 = 总时值 − 换气量，**槽位长度不变**（少掉的是静音，乐曲总时长与后续音符位置不受影响）；连音合并的事件按**合并后总时值**计算基数。记号写在本行最前（左侧无音符）时作用于其**右侧最近的音符**。
  - 语法文档同步 `docs/JPS-SPEC.md`、`docs/SYNTAX.md`、`docs/USER-GUIDE.md`（试听一节）、`public/doc/jps-spec.html`；输入工具条/自动补全的 `&hx` 标签由「滑音箭头」改为「呼吸记号（独立块，换气静音）」；`docs/SPACE-LAYOUT.md` 布局备忘同步。
  - smoke 新增 `[84]`（17 项：解析独立 token、三种写法格式化 + 幂等、排版占宽与后续音符右移、渲染 V 记号（有/无对照）、演奏 375/1250/1750ms 三档 + 行首写法 + 连音合并 + 槽位不变）；`adj109`（不再把 hx 当音符 symbols）与 `adj180`（改用独立写法取样）同步更新。

### 修复

- **应用内作者署名与联系方式**（`adj373`）：此前应用里没有任何作者信息。现在「帮助 → 关于」显示 **作者：蜗牛🐌　联系：snail.zh@foxmail.com**（取自品牌 tokens 的 `brand.author` / `brand.authorEmail`；邮箱留空则自动不显示「联系」行）。同时补齐包与产物元数据：`package.json` 的 `author`、`index.html` 的 `<meta name="author">`、桌面安装包的 `bundle.publisher` / `copyright`（NSIS 安装器会显示发布者与版权）、`README.md` 的作者行。smoke 新增 `[82]`（4 项）守住署名/邮箱格式不被误删或写坏。

### 修复

- **试听高亮/色块覆盖增时线**（`adj374`）：用户反馈「最后一个音符后面是增时线时，演奏声音有，但增时线没有色块显示，如 `| 6,) 1-- ||` 色块只显示到 `1`」。根因两层：① **渲染层**只有数字主体带 `data-notepos`，增时线是独立的 `<text>` 元素、没有 id → 播放高亮（`.note-active`）只能命中数字，`--` 不变色；② **引擎色块右边界**：一个音符的色块右缘取「下一时值元素/小节线左缘」，而在**末元素**（后面既无音符也无小节线，如末小节不写收尾 `||`）时退回 `rightX = x + width`——而 `width` 是按更窄的槽宽累加的，**末条增时线会越过它** → 末段色块宽度被算成 0 或极小。现：增时线与数字**共用同一 `data-notepos`**（属性置于元素末尾，不影响既有消费方/断言），预览层改用 `querySelectorAll` 对同一 id 的全部元素加高亮；色块右边界改为 `max(下一时值元素/小节线左缘, 本音符实际笔画右缘)`，保证「一个时值元素一块」且每块盖住自己画出来的笔画。smoke 新增 `[83]`（10 项：渲染契约 2 项 + 8 种写法（含行末/无收尾线/跳房子收尾/`&fine`/增时线拆开写/多行末行）的「色块盖住末格增时线」不变量）。


---

## [0.12.16] — 2026-09-11

### 新增

- **最后一个跳房子可用「结束句」等文字做标签**（`adj368`）：跳房子标签原先只认数字（`["1."` = 第 1 遍才奏），写 `["结束句"` 会被当成"无番号 = 第 1 遍"——于是**末遍房子整段不演奏（丢音）**。现在标签分两类：
  - **数字标签** = 番号（`pass === 番号` 才奏，行为不变）；
  - **文字标签**（`["结束句"`，亦可写 `["结束"` 等任意文字）= **末遍房子**：本段还有后续遍次时跳过，**该段最后一遍奏响**（段 = 最近 `|:` 起、到下一个 `|:` 前；段内最后一个 `:|` 的遍数即最终遍数；`&ds`/`&dc` 造成的额外遍次 `pass` 更大同样奏响）；**无 `:|`（只奏 1 遍）时照常奏响，不丢音**。
  - 随之打通：解析/格式化原样保留文字标签、渲染把文字画在跳房子线下方（已有能力，本轮补断言）；输入工具条「跳房子」组新增 `"结束句"` 键（标签组紧随 `"1."`/`"2."`）。
  - 播放顺序断言：两房子（`"1."`+`"结束句"`）→ 第 1 遍奏房子 1、第 2 遍奏结束句；三房子+花S+D.S. 的结束句版与数字番号版**逐音一致**。

### 修复

- **「打开」不再静默：成功/失败都给出明确反馈 + 保存提示带实际文件名**（`adj370`）：用户反馈「打开一个文件，当前文件名还是之前的文件名；另存为也一样」。用桩化 localStorage/IndexedDB/window 在 Node 里跑真实 store 流程（含「启动恢复慢返回」竞态）后确认**逻辑本身正确**——打开/保存/另存为都会同步更新 `fileName` + 句柄 + 草稿名，慢恢复也不覆盖用户操作；真正的缺口是**打开文件全程无反馈**：`openFile` 的 `catch` 直接 `return false`，用户无法区分"取消了 / 失败了 / 成功了"。现在：打开成功提示「已打开：xxx.jps」并 `console.info`（含文件名与句柄名）；失败提示「打开失败：<错误名：信息>」并 `console.warn`（用户主动取消仍静默）；「已保存」提示带上**实际写入的文件名**（如「已保存：B.jps」），"写错文件"的疑虑一眼可确认。
- **新增 store 级文件身份回归断言**（`adj370`，smoke `[81]`，12 项）：桩化环境跑「启动（草稿名 A）→ 打开 B.jps（IndexedDB 恢复句柄 200ms 后才返回）→ 保存 → 另存为 C.jps」全流程，断言 `fileName`/句柄名/草稿名三者一致、写入落到正确句柄、慢恢复不覆盖已打开文件、打开失败可见、用户取消静默。
- **试听播放的「音色」默认选择「自动」**（`adj366`）：持久化值解析用 `Number(...)` 读取，而 `Number(null)`（首次使用，键不存在）与 `Number('')`（选过「自动」后写入的值）都等于 **0（大钢琴）**——于是「音色」默认不是「自动」而显示大钢琴，且选了「自动」也存不住（回读又变 0，试听被强制成钢琴、忽略谱面 `@乐器`）。现新增纯函数模块 `src/store/playbackVoice.ts`（`parseStoredVoice` / `formatStoredVoice`）：未设置 / 空串 / 空白 / 非法值一律解析为 `null` = **自动**（跟随谱面 `@乐器` / 声部名路由），合法 GM program 0-127 原样保留（含 `0` 大钢琴）。下拉默认项文案改为「自动（跟随谱面声部/乐器）」，底部说明同步。

- **「保存」有时毫无反应、文件没变（必须用「另存为」才有效）**（`adj363`）：三条静默失败叠加——① 从 IndexedDB 恢复的文件句柄在应用重启后**写入权限失效**，`createWritable()` 抛 `NotAllowedError`，旧代码 `catch {}` 静默转「另存为」；② `showSaveFilePicker()` **必须在用户手势内**调用，前一步的 `await` 已消耗手势 → 选择器再抛 `NotAllowedError`、**对话框根本不弹**；③ 旧代码把 `NotAllowedError` 与 `AbortError` 一起当"用户取消"静默忽略 → 按保存彻底无反应。现改为：
  - 写入前先 `queryPermission`，未授权则在**手势内** `requestPermission`；写入后**回读比对**确认磁盘内容真的更新（`close()` 成功不代表已落盘），中途失败 `abort()` 丢弃临时文件避免原文件被截断；
  - **只有 `AbortError` 才算用户取消**；其余失败按类型给出可操作提示（权限已失效 / 文件被移动删除 / 被占用只读 / 校验不一致）；
  - 权限失效或文件已不在时**断开失效句柄**并立即转「另存为」（下次按保存直接弹对话框 = 全新手势），不会再卡在静默失败的路径上；
  - 连按两次 Ctrl+S 的并发保存合并（此前会对同一句柄并发 `createWritable()`）；写入期间内容又变则保留未保存标记；
  - 启动恢复句柄时**核对草稿名与句柄名一致**才恢复（防止"旧句柄 + 新草稿"把新谱写进旧文件）。
- 新增 `src/store/saveSupport.ts`（纯逻辑，无 DOM/store 依赖）：`classifySaveError` / `isUserCancel` / `ensureWritePermission` / `saveTextToHandle` / `writeTextToHandle` / `fileBaseName`，保存流程的判定与写入收敛在此，可用假句柄直接断言。

### 性能

- **保存恢复最快路径**（`adj364`）：上一版把「主动查权限 + 写入后回读校验」放进了每次保存的必经路径，每次多出 2~3 次文件系统往返（权限为 `prompt` 时 `requestPermission` 还要等权限提示），导致 Ctrl+S / 菜单保存明显变慢。现改为**失败才申请权限**：先直接写（一次往返，与旧版一致），只有因权限失败（句柄重启后权限失效）才 `requestPermission` 并重试一次；回读校验默认关闭（`writeTextToHandle(handle, text, { verify: true })` 可按需开启，仅诊断用）；保存热路径不再重复写 IndexedDB 句柄。
- **保存耗时拆分到阶段，便于定位"一次保存好几秒"**（`adj367`）：用户实测一次保存 **7.2s**（几 KB 的 `.jps` 显然不正常）。现在 `writeTextToHandle` 按 **打开写入流 / 写入数据 / 提交文件** 三段计时（`trace` 回调），慢保存的提示直接给出明细与"收尾"耗时，例如「已保存 · 7.2s（打开写入流 12ms · 写入数据 3ms · 提交文件 7180ms · 收尾 5ms）」，并 `console.info` 一行——据此可判断延迟出在文件系统的哪一步（临时文件创建 / 数据写入 / 原子替换）还是主线程（收尾）。正常（<400ms）时提示仍只显示「已保存」。
- **保存的即时反馈与耗时可见**（`adj365`）：保存超过 150ms 仍未完成时先提示「保存中…」（快保存不闪烁），完成后显示「已保存」；若整次保存超过 400ms，提示带上实际耗时（如「已保存 · 1.3s」）并 `console.info('[iJipu] 保存耗时 …ms')`，便于区分"写盘本身慢"与"界面反馈慢"（选中文件前的等待不计入，另存为从选定文件后开始计时）。
- **保存慢的定位结论与提示改进**（`adj369`）：实测明细为「打开写入流 2ms · 写入数据 1ms · **提交文件 7140ms** · 写入草稿名 0ms · 更新界面状态 0ms · 收尾 0.6ms」——耗时 100% 在 `close()`：浏览器把临时文件**原子替换**成目标文件的这一步（Chromium + 操作系统行为，应用代码不参与；常见成因是目标文件被云同步客户端 / 杀毒软件 / 其它程序占用，导致替换反复重试）。据此把提示改为**只点出瓶颈**（如「已保存 · 7.1s（提交文件 7140ms）」），瓶颈是「提交文件」且 ≥2s 时附一句可操作建议（另存到本地文件夹试试），完整阶段明细仍进控制台；阶段收集抽成纯函数 `saveSupport.createSavePhaseLog()`（阶段名文案集中 `brand/copy.ts` 的 `savePhaseCopy`），smoke 新增 `[80]` 断言。
- **状态栏文件名不再等写盘：保存时「乐观切名」**（`adj371`）：用户反馈「保存较慢，因此状态栏显示为新保存的名称也响应较慢」。文件名在按下保存（或另存为选完文件）时就已经确定，不必等 `close()` 的原子替换（实测可达 7s）。现改为**立即切换文件名**（同时写草稿名，保证下次启动「句柄名 ↔ 草稿名」仍对得上），**未保存标记仍保留到写盘成功**；写盘失败则回滚文件名与草稿名并给出失败提示。smoke `[81]` 增加 6 项断言（写盘未完成时名字已切换、标记仍为未保存、完成后清除标记、失败回滚、草稿名不被改坏）。
- **慢保存提示补充"换浏览器"方向**（`adj372`）：环境对比实测——**Edge 保存正常且很快**；**Chrome 较慢但未到 7 秒**；**7 秒那次是在 Chrome 里以 PWA（已安装应用窗口）操作**；另存到本地文件夹同样慢（排除目录因素）。结论：慢的是**该浏览器/PWA 窗口写文件（落盘 + 原子替换）的环境**，不是应用逻辑（FSA 无"不经临时文件替换"的写入 API，应用侧无优化空间）。据此把 `uiCopy.saveSlowCommitHint` 改为「保存慢在文件替换（浏览器/系统行为）：可试试换用其它浏览器或非 PWA 窗口，或把文件移出云同步/杀软监控目录」，并归档 E-2026-118。

### 文档 / 版本

- `docs/ERRORS-LOG.md` 登记 E-2026-109（adj363）～ E-2026-121（adj375）；smoke 新增 `[77]`～`[84]`（保存可靠性 32 项、音色解析 14 项、跳房子标签 8 项、阶段计时 4 项、store 文件身份 18 项、作者署名 4 项、试听高亮/色块覆盖增时线 13 项、`&hx` 独立化 17 项），维持预存基线 17 项。版本号四处（`src/brand/version.ts` / `package.json` / `src-tauri/tauri.conf.json` / `package-lock.json`）同步 0.12.15 → 0.12.16 → **0.12.17**（0.12.16 发布后又修了 adj373 作者署名、adj374 试听色块/高亮覆盖增时线、adj375 `&hx` 独立化，故再发一版）。

---

## [0.12.15] — 2026-09-09

### 修复

- **跳跃演奏无缝衔接（消除十几~几十秒延迟）**（`adj361`）：此前跳跃后的时间用「遍偏移 + 该组布局起点 + **整组时长**」推算（`passMs = passEndMs`），回跳后会整体多等「本组布局起点 + 整组时长」；而**前跳**（`&ds`/`&ty`/跳房子跳过）干脆不改遍偏移、只让布局时钟向前跳，于是**被跳过的段落被当成空档**。两者都导致「遇到跳跃后延迟十几到几十秒才从目标小节开始演奏」。现改为**按当前播放时刻对齐**——跳跃时记下待跳时刻（`lastEndMs` = 已生成事件的最大结束时刻），下一个事件生成时把遍偏移对齐，使该事件 `atMs` 正好落在待跳时刻；**所有跳跃（回跳与跳越）皆无缝**。`totalMs` 同步改为实际播放到的时刻（原先按布局时钟估算，会与实际事件不符）。

### 文档 / 版本

- 版本号三处 + `package-lock` 同步 0.12.14 → 0.12.15；`docs/ERRORS-LOG.md` 登记 E-2026-107（adj361）；smoke 新增 `adj361` 无缝断言（单行/多行反复回跳 + 跳房子跳过：第二遍首音紧接第一遍末音、总时长无空档），并按实际播放时刻**修订**两条 `totalMs` 断言，维持预存基线 17 项。

---

## [0.12.14] — 2026-09-09

### 修复

- **小节跳跃（试听）按规范重写**（`adj359`）：此前反复/跳房子展开不完整——无 `|:` 时不从头反复、房子只在第 2 遍跳过（多于 2 遍失效）、`&dc` 无限死循环、`&ds` 往前找不到花 S、`&ty` 第一遍就跳。现按规范实现：
  - **跳房子**：`:|` 段内第几个 `:|` 决定总遍数（1 个 → 2 遍、2 个 → 3 遍）；volta 番号 = 遍次，本遍不演奏的房子跳过其内容；`:|]["2."` 同一根线（上一房子结束 + 下一房子开始）正确处理。
  - **段落反复**：`|: … :|` 一遍后回跳；**无 `|:` 时默认从头反复**。
  - **大反复**：`&dc` 从头、`&ds` 跳到花 S（`&hs`）之后；各**只跳一次**（之后再遇不跳，避免死循环），跳后遍次重置。
  - **跳越 `&ty`**：第一次遇到忽略，大反复之后再次遇到才跳到下一个 `&ty`（两 `&ty` 之间不演奏）。
  - **`&fine`**：乐曲含 `&dc`/`&ds` 时仅在大反复之后生效（第一遍穿过 Fine 走到大反复）。
- **未封闭房子 `|]/` 延续**（`adj360`）：`|]/`（右侧未封闭）的房子延续到其后**第一个跳跃小节线 `:|`** 或**结束小节线 `||`** 处——房子内后段（`|]/` 之后到 `:|` 之间）也属该房子，其它遍一并跳过。

### 文档 / 版本

- 版本号三处 + `package-lock` 同步 0.12.13 → 0.12.14；`docs/ERRORS-LOG.md` 登记 E-2026-106（adj359/adj360）；smoke 新增 `[76]`（6 例跳跃顺序：无 `|:`从头反复、`|:` 反复+房子、两房子 3 遍、D.S.+花 S、`&ty`+`&dc`、未封闭房子）+ 修订既有 `&ty`/跳房子播放断言，维持预存基线 17 项。

---

## [0.12.13] — 2026-09-09

### 修复

- **导出 MIDI / WAV / MP3 按音色设置导出**（`adj358`）：此前导出只使用**每声部第一个音符**的音色、且每轨只在开头发一次 Program Change，导致曲内 `@乐器名` 切换、`@@` 回默认（含 `Y:` 默认）**全部丢失**（单声部、多声部、单/多声部混合一致；试听本就逐事件 `programChange`，不受影响）。现 `eventsToMidi` 按**每个音符记录其 program**，在乐器变化处插入 Program Change；同 tick 顺序为 Program Change → Note Off → Note On。

### 文档 / 版本

- 版本号三处 + `package-lock` 同步 0.12.12 → 0.12.13；`docs/ERRORS-LOG.md` 登记 E-2026-105（adj358）；smoke 新增单声部（长笛→大钢琴→长笛）与多声部（Q1 0→73、Q2 48→73）Program Change 断言通过，维持预存基线 17 项。

---

## [0.12.12] — 2026-09-09

### 新增 / 调整

- **临时节拍 `"p:2/4"` 预览显示优化**（`adj357`）：① 字体改为**音符字体**（`shuzi_font`）、字号与音符一致、**加粗**；② 分数整体高度**缩减为正常字号的 2/3**（围绕小节线中点纵向压缩），更紧凑不压小节线；③ 临时节拍为无时值有占宽元素——**空间优先路径原未预留其宽度**（分数会压到下一小节音符），现右侧占位补足「分数半宽×2 + 起始间距 + 末距」。
- **未命名文件保存/另存默认文件名**（`adj357`）：保存/另存为对话框在未命名时默认用**描述头第一个 `B:` 标题**作为文件名，省得输入。
- **空间优先自然宽行小节宽对齐上一行**（`adj355`）：自然宽行（行小节数 < 两端对齐最小小节数）各小节若窄于上一行对应小节则扩到上一行宽度，小节内音符按空间布局摊开；**跨组共享**使多行谱后一行对齐前一行对应小节。
- **跳房子 `[` 后 `-` 修饰降低线**（`adj356`）：与 `+` 抬升方向相反（每级 2px）；连音线 `(-` 早已支持。

### 文档 / 版本

- 版本号三处 + `package-lock` 同步 0.12.11 → 0.12.12；`docs/ERRORS-LOG.md` 登记 E-2026-104（临时节拍，adj357）；smoke 新增 `[68d]`/`[68e]`（自然宽对齐）、`adj357`（临时节拍字号/加粗/分数/空间宽）断言通过，维持预存基线 17 项。

---

## [0.12.11] — 2026-09-09

### 修复

- **自然宽行小节宽对齐上一行**（`adj355`）：空间优先布局下，自然宽行（行小节数 <「两端对齐最小小节数」）各小节若自然宽小于上一行对应小节宽，则扩到上一行宽度，小节内音符按空间布局（按时值）摊开——避免最后一行的窄小节被过于压缩、与上一行小节线纵向错位。`placeMusicRowSpace` 新增 `refRelMeasureW`（上一行小节内容宽）并返回本行小节内容宽供下一行对齐。
- **跨组对齐**（`adj355`）：小节宽引用改为**跨组共享**（`layoutScore` 级 `prevRowMeasW`），使多行谱的后一行（自然宽）对齐前一行的对应小节——如两行谱第 2 行的窄小节不再比第 1 行窄约一半，而是扩到第 1 行对应小节宽度，小节内音符按空间优先摊开。

### 文档 / 版本

- 版本号三处 + `package-lock` 同步 0.12.10 → 0.12.11；`docs/ERRORS-LOG.md` 更新 E-2026-102；smoke 新增 `[68d]`（自然行小节宽 >= 上一行对应小节）、`[68e]`（两行谱跨组对齐）断言通过，维持预存基线 17 项。

---

## [0.12.10] — 2026-09-09

### 修复

- **`@@` 显示音色名与播放端一致**（`adj354`）：开启「显示乐器名」时，`@@`（切回默认）后的音符标注此前固定显示"钢琴"（`resolveInstrument` 只映射固定 6 种合成音色，无 `Y:` 时落到 `INSTRUMENT_LIB_NAMES.piano`）。现改为一处逻辑——有 `Y:` 用该声部 `Y:` 乐器名；无 `Y:` 用试听/导出音色列表第一启用音色（`layoutScore` 新增可选 `defaultInstrumentRef`）；再空回退第一音色库第一音色。读取/预览/导出三处均传入。

### 文档 / 版本

- 版本号三处 + `package-lock` 同步 0.12.9 → 0.12.10；`docs/ERRORS-LOG.md` 更新 E-2026-102（补充显示标注）；tsc -b + npm run build + npm run smoke 通过（smoke 维持既有预存基线 17 项，新增 `adj354 @@ 无 Y 显示第一启用音色` 断言通过）。

---

## [0.12.9] — 2026-09-09

### 修复

- **`@@` 恢复默认音色改为"第一音色"链路**（`adj354`）：此前 `@@` 在无描述头 `Y:` 时落回空串（播放端→钢琴），即便用户在音色库管理启用了别的收藏音色也不用。现按定义取第一音色——① 有 `Y:` → 第一个 `Y:` 定义的音色；② 无 `Y:` → 试听/导出对话框音色列表第一个启用音色（`playbackHqEnabled` 最小 program 的 GM 名）；③ 音色列表为空 → 第一音色库第一音色（钢琴）。`buildPlaySequence` 新增可选 `defaultInstrumentRef` 参数；试听与导出均传入第一启用音色，保证 `@@` 一定有有效音色可用。
- **单声部空间优先忽略 `align_min_bars`**（`adj354`）：空间优先布局下单声部行无论小节数多少都撑满两端对齐；现与多声部（adj318 已修）一致——行小节数 < 「两端对齐最小小节数」时按自然宽排布、行尾留白，≥ 才撑满。
- **多附点音符占宽偏窄**（`adj354` 顺带）：空间优先下双附点按一个附点占宽（`dotBodyW` 未乘 `t.dots`），自然宽路径下色块/占宽偏窄；单声部与多声部两处均已改为按附点数占宽。

### 文档 / 版本

- 版本号三处 + `package-lock` 同步 0.12.8 → 0.12.9；`docs/ERRORS-LOG.md` 登记 E-2026-102；tsc -b + npm run build 通过（smoke 维持既有预存基线 17 项，新增 `[68b]`/`[68c]` 断言通过）。

---

## [0.12.8] — 2026-09-06

### 修复

- **帮助文档显示修复**（`adj353`）——三处文档回归正常：
  - **操作手册 / 脚本语法对话框**（`DocDialog`）：简易 Markdown 渲染此前只处理块级结构，行内反引号 `` ` ``、**粗体**、*斜体*、链接以及缩进的子列表项都按原文透出（如 `` `编码` ``、`**菜单栏**`、`  - 子项`），观感如同"仍是 MD 源文件显示"。现补全行内解析（`code`/`strong`/`em`/`a`）并按缩进深度正确嵌套列表，`index.css` 补对应样式。
  - **脚本规则说明**（`public/doc/jps-spec.html`）：第 5 节「小节线与反复」表格此前被转换器把内联代码里的 `\|` 转义当普通字符输出，列错乱、单元格残留字面 `\`/反引号；已手工重写为合法 HTML（`\|` 还原为管道、符号包 `<code>`、两列对齐），"快速上手示例"里裸 ```jps 也一并包成 `<code>`。
  - `docs/USER-GUIDE.md` 与 `docs/SYNTAX.md`（应用内）显示恢复正常。

### 文档 / 版本

- 版本号三处 + `package-lock` 同步 0.12.7 → 0.12.8；tsc -b + npm run build 通过。

---

## [0.12.7] — 2026-09-05

### 修复

- **手机端导出文件名不再带 `.md`**（`adj352`）：手机系统（iOS/Android）不识别 `.jps`（`accept` 已放宽到 text/plain/.txt），文件名会被系统当成 `.md`/`.txt`，导致导出变成 `xxx.md.jpg`/`xxx.md.mp3`/`xxx.md.jps`。现于 `docStore` 各 `fileName` 清洗处剥掉 `.jps/.md/.txt` 后缀，并在导出基名再兜底去除一次。

### 文档 / 版本

- 版本号三处 + `package-lock` 同步 0.12.6 → 0.12.7；tsc -b + npm run build 通过。

---

## [0.12.6] — 2026-09-05

### 修复

- **多声部声部乐器延续**（`adj351`）：此前 `@乐器名` 切换用单一全局状态，多声部（如 Q1/Q2/Q3 各自 `@大钢琴@ @打击风琴@ @大提琴@`）时第二组会回归为最后一个声部音色。现改为**各声部独立追踪**乐器：下一组多声部的 Q1 延续上一组 Q1 的乐器、Q2 延续 Q2、Q3 延续 Q3，其余声部类推。smoke 新增 adj351 两条断言（第一组各声部正确 + 第二组同声部延续）。

### 文档 / 版本

- 版本号三处 + `package-lock` 同步 0.12.5 → 0.12.6；tsc -b + npm run build 通过（smoke 维持既有预存基线，新增 adj351 断言通过）。

---

## [0.12.5] — 2026-09-05

### 性能

- **首屏更快（对话框懒加载）**（`adj350`）：全部对话框（试听/音色库/导出/页面设置/关于等）改为 `React.lazy` 按需加载，首屏主包由 564KB(gzip188KB) 降至 **245KB(gzip77KB)**；对话框、ExportDialog、spessasynth 等拆为独立 chunk，仅在打开对应功能时才加载，首次打开页面明显更快。

### 文档 / 版本

- 版本号三处 + `package-lock` 同步 0.12.4 → 0.12.5；tsc -b + npm run build 通过。

---

## [0.12.4] — 2026-09-05

### 性能 / 体验

- **首屏秒显示**（`adj349`）：把体积较大的 spessasynth_lib / spessasynth_core 改为**动态加载**（试听/导出时才按需引入），主包由 823KB(gzip 285KB) 降至 564KB(gzip 188KB)，应用启动更快。
- **音色库缓存极快 + 下载完全后台**（`adj349`）：缓存检查改用 IndexedDB `getKey`（只查键、不读 32MB 全量）；下载用 `arrayBuffer()`（浏览器内部线程，主线程不逐块处理）；打开试听/音色库管理时**延迟到界面渲染后再后台下载**，仅显示「正在后台下载音色库…」，不影响显示/选择/输入等操作。

### 清理

- **输入条「@ 乐器」菜单删除旧合成乐器项**（`adj348`）：移除钢琴/风琴/弦乐/长笛/铜管/八音盒 6 项；乐器组动态附加用户收藏的 GM 音色（初次默认常用音色）。

### 文档 / 版本

- 版本号三处 + `package-lock` 同步 0.12.3 → 0.12.4；tsc -b + npm run build 通过。

---

## [0.12.3] — 2026-09-05

### 修复

- **音色库下载不再影响页面其它操作**（`adj348`）：下载改为**浏览器后台下载**（`await res.arrayBuffer()`，主线程不逐块处理），打开试听/音色库管理时仅显示「正在后台下载音色库（约30MB，仅首次）…」文字提示，**不因下载频繁刷新界面，不阻塞显示/输入/选择等操作**；点播放时才等待音源就绪（首次若未下完会稍候，之后直接用缓存）。

### 文档 / 版本

- 版本号三处 + `package-lock` 同步 0.12.2 → 0.12.3；tsc -b + npm run build 通过。

---

## [0.12.2] — 2026-09-05

### 功能

- **初次使用体验**（`adj347`）：① 打开「试听播放」或「音色库管理」即**自动下载音源库**（未缓存时），显示「正在下载音色库 xx%（约30MB，仅首次）…」进度提示，完成后写缓存、之后直接用；点播放时复用同一次下载（不再要求用户先手动点下载）。② 试听「音色」下拉**默认启用一组常用音色**（大钢琴/八音盒/小提琴/弦乐/小号/单簧管/长笛），首次打开即可选，不再为空。
- 桌面端：本地找到音色库（应用目录独立 SF2）则直接读取；未找到则与 Web 相同走自动下载 + 缓存（IndexedDB）。

### 文档 / 版本

- 版本号三处 + `package-lock` 同步 0.12.1 → 0.12.2；tsc -b + npm run build 通过。

---

## [0.12.1] — 2026-09-05

### 修复

- **音色库改为独立附件 / Web 远端加载**（`adj346`）：32MB 的 generaluser_gs.sf2 不再打进 Web 产物（规避 Cloudflare Pages 单文件 25MB 上限），也不再嵌进 Tauri 单文件 exe/NSIS 安装包——Web 运行时从远端（GitHub raw）下载一次并缓存 IndexedDB，之后直接用；桌面端作为独立附件（`resources/soundfonts/`），打包后由 `scripts/prepare-tauri-soundfont.mjs` 复制到应用发布目录（exe 旁），运行时经 Rust `sf_soundfont_resource_read` 读取，未放置时回退远端。
- `dist` 由 32.4MB 降至 1.6MB；tsc -b + npm run build + cargo check 通过。

### 文档 / 版本

- 发布流程：`npx tauri build` 后运行 `node scripts/prepare-tauri-soundfont.mjs` 把音色库作为独立附件复制到发布目录；版本号三处 + `package-lock` 同步 0.12.0 → 0.12.1。

---

## [0.12.0] — 2026-09-05

### 功能

- **试听固定 SpessaSynth 高保真**（`adj344`）：PlaybackDialog 去掉「模式/音色库」下拉，固定 SpessaSynth 高保真音源；「音色」下拉只列用户启用的收藏音色（GM program，在「音色库管理」勾选）；play() 收敛为高保真。音源仅首次使用时下载并缓存到 IndexedDB，后续直接读缓存，不再重复下载。
- **移除合成/midi-js 试听**（`adj344`）：PlaybackDialog 移除 SynthBackend/sampler 分支与无关 import；engine 合成/采样后端保留为兼容代码（标注废弃，避免大动引擎）。
- **音频导出改 SpessaSynth 高保真**（`adj345`）：export/audio.ts 用 OfflineAudioContext + SpessaSynth 离线渲染（eventsToMidi → BasicMIDI → WorkletSynthesizer.startOfflineRender → startRendering），WAV/MP3 导出与试听同为高保真。

### 文档 / 版本

- `docs/JPS-SPEC.md`、`docs/SOUNDBANKS-SPEC.md` 同步（试听固定高保真、可用乐器列表与播放路由更新）；版本号三处 + `package-lock` 同步 0.11.1 → 0.12.0；tsc -b + npm run build 验证通过（smoke 维持既有预存失败基线 17 项，与本次改动无关）。

---

## [0.10.5] — 2026-09-02

### 功能

- **音符上方单字修饰符**（`adj334/336`）：新增 `&` 修饰符，符号在音符正上方居中显示——吐音 `&tu` → 粗体 **T**、吐音 `&ku` → 粗体 **K**、打音 `&da` → 粗体 **扌**、叠音 `&die` → 粗体 **又**（叠音又横向缩 3/4，`adj335`）；由 `MODIFIER_SYMBOLS` 一处添加，自动补全（`NOTE_MODIFIER_HINTS`）与输入条「装饰」组（`DECOR_KEYS`）两处同源同步；渲染用 `FONT_CN` 粗体 + 居中（`render/index.ts` 的 `ABOVE_GLYPH`）。**adj338 上方修饰层专属层间留白更小**——新增 `SYM_LAYER_GAP` 仅用于音符上方符号循环（共享 `LAYER_GAP=2` 仍用于减时线/连音线），多修饰符堆叠更紧凑且不破坏其它层几何。
- **文档 / 验证**：JPS-SPEC/SYNTAX/jps-spec.html 同步；smoke 新增断言（吐音/打音/叠音粗体居中 + 修饰符池含 tu/ku/da/die）；tsc -b + npm run build 通过（smoke 10 项预存基线，无新增）。

---

## [0.10.4] — 2026-09-02

### 功能

- **输入工具条一级化 + 主键组浮层**（`adj323`）：去掉二级态（← 返回），一级主键改为在按钮位置弹出该组二级键浮层（每项显示「插入内容 + 中文说明」，复用自动补全浮层风格/定位）；keepOpen 组（时值/括倚/跳房子/变音）浮层常驻（连续插多个、点浮层外关闭），其余组点一项后自动关闭；键盘导航复用自动补全同一套。
- **`&` 修饰符两处同源收敛**（`adj322b`）：新建 `completions.ts` 的 `MODIFIER_SYMBOLS` 统一 `&` 修饰符字典，自动补全与输入条「装饰」组（`DECOR_KEYS`）**同源派生**，杜绝两处各自维护符号/文案漂移；`DECOR_KEYS` 补齐 `cy+/bc/zy/sby+/xby+`。
- **移除「音符」主键组**（`adj324`）：数字音符 1-7/休止 0 用物理键盘输入更快，工具条只保留键盘难以产出的符号；删除 `padLayout.ts` 的 `NOTE_KEYS` 与 `PAD_GROUPS` 中 note 项。
- **乐器组直插乐器名**（`adj326`）：乐器组直接列出 `INSTRUMENT_LIB_NAMES` 全部乐器名，点击一步插入 `@乐器名`，不再先插 `@` 再靠自动补全选；保留 `@@` 切回默认。
- **当前行全宽高亮**（`adj322`）：`.hl-current-line` 负外边距延伸到编辑器边缘 + `.gutter-current` 行号高亮 + 单击行号语义。

### 修复

- **浮层底边真实对齐**（`adj323b/c`）：改用 CSS `bottom` 定位（`bottom = viewH - (area.y - 6)`），所有菜单底边精确落在工具条顶边上方 6px、同一水平线；水平以按钮中心居中跟随并钳制视口。
- **菜单最大高度**（`adj325/327/328`）：统一 `max-height` 并收紧为 6 个菜单项（176px），超出滚动。
- **移动端页面固定不滚**（`adj329`）：`html{overflow:hidden}` 锁死 document，`.app` 用 `100dvh` 动态视口高 + `max-width:100vw` 防超宽。
- **行号与内容对齐加固**（`adj330/331/332/333`）：折行测量镜像复用 textarea 计算字体；实测行盒（克隆 textarea）；折行判定阈值改按行高缩放；手机字体撑高影响已加固。
- **连音线连接点规则**（`adj321/adj321b`）：`(X)` 单音符 + 更早未闭合开括号 = 连接点，终止前一连音并以 X 起新连音；深嵌套不受 `depth<2` 阻断。

### 文档 / 版本

- `docs/ERRORS-LOG.md` 登记 adj321~adj333 并更新 CHANGELOG 表；版本号三处 + `package-lock` 同步 0.10.3 → 0.10.4。
- **遗留**：手机端行号与内容行仍有微偏移（PC 正常），adj331/332/333 已加固、待 0.10.5 真机复核。

---

## [0.10.3] — 2026-09-02

### 功能

- **宽屏自动左右分屏 / 窄屏自动上下分屏**（`adj322`）：阈值 `≤1024px = 窄屏`（与现有 `detectTouch()` 一致）。① **视口跨阈值实时校正**：拆分模式下拖窗口跨阈值时自动 `split ↔ splitH` 切换；② **首加载兼容**：持久化 `viewType` 与当前视口冲突时按视口纠正一次（避免窄屏设备上次选 `splitH` 残留）；③ **顶栏菜单「拆分(&S)」快捷键**（Alt+S / 数字键 2）按当前视口选 `split`(上下) 或 `splitH`/`splitHE`(左右)。规则：「编码」/「预览」单窗格视图不动（尊重用户单窗格意图）；`splitH ↔ splitHE` 之间不自动切换（保留用户设置的左右方位）；用户主动切 viewType 不被自动 effect 拉回（依赖仅 `[isNarrow]`，通过 `store.getState()` 取最新 viewType/splitHDir）。

---

## [0.10.2] — 2026-09-02

### 修复

- **连音线连接点规则**（`adj321`）：连音线至少连接 2 个音符。`(X)`（一个音符被 `(`开 + `)`关紧贴）且栈内还有更早未闭合连音时，X 是**连接点**——终止前一连音于 X、并以 X 为起点重新开启新连音。用例：`(1 (2) 3)` → 1→2 + 2→3（两条）；`(1(2 3))` / `(1 (2 3) 4)` 为真嵌套（内层 ≥ 2 音符）→ 外层 + 内层。修复跨行连音线配对错误：上一行 `(7,/ 6,// 5,//) (6,- |` 与下一行 `(6,)--- | 6)- ...` 的 `(6,)` 此前被 LIFO 栈式配对跳过，现正确作为连接点（上一行 6, → 连接点 + 连接点 → 下一行第二个 6,）。受影响的 smoke 断言 `[51]` / `[53]` / `adj140` 平顶断言已同步更新（"`(4)` 退化不渲染" → "`(4)` 连接点"语义）；新增 `[71]` 连接点规则四例 / `[72]` 用户谱跨行连接点。详见 `docs/ERRORS-LOG.md` E-2026-099。
- **深嵌套连接点**（`adj321b`）：连接点检测**不受 `depth<2`（adj91 渲染层数限制）约束**。大段谱 `...(6,- | 1 2 (6,)- | 6,)- ...` 的 `(6,)` 嵌套在 `depth≥2` 括号内时，原被外层 `s.depth < 2` 阻断连接点判定为普通退化对、跳到第二个 6,。已把连接点分支移出 `depth<2`：连接点总是触发，`depth` 取被终止连音层级，保持可渲染。新增 `[73]` 深嵌套连接点断言。

### 文档

- `docs/SPACE-LAYOUT.md` 追加 `adj321` / `adj321b` 条目（连音线连接点规则与深嵌套豁免）。

---

## [0.10.0] — 2026-08-31

### 功能

- **多声部空间优先布局**（`adj314`）：多声部块（Q1/Q2 纵向堆叠）现支持空间优先后（`noteSpaceLayout: 'space'`）。以**小节**为对齐单元：每声部每小节本体宽之和 → 小节基准本体宽 = max(各声部) → **每小节分得空白 = W × 该小节拍数/总拍数**（非按基准本体宽占比）、小节占宽 = 基准本体宽 + 分得空白；小节线严格对齐。小节内**每拍不等宽**：每拍宽 = 小节占宽 × 该拍最大本体占宽(含非时值) / Σ(该小节各拍最大本体占宽)——本体占宽大的拍更宽（密集减时线拍不挤）。音符数字**锚定段起点**，同拍各声部严格上下对齐。时值优先路径（`noteSpaceLayout: 'duration'`）保持不变。
- **小节线间距固定化**（`adj314` `BARLINE_PAD`）：小节线两侧净间距改为固定小值（`spacing.ts` 的 `BARLINE_PAD`，先设 0），不再随音符占宽放大——宽松时避免"空上加空"、压缩时仍区分小节；预算与放置一致。单声部/多声部空间优先共用。

### 清理

- **合规清理**：删除仓库根 `_site_probe/` 目录（含抓取的第三方网站文档/JS 抓取产物），从未进入 git 索引，仅作为开发参考材料，本地清理后不再保留。删除 `samples/paipaizuo.jps`（注释明确标注复刻自原「番茄简谱」极简示例格式）。`docs/JPS-SPEC.md` / `public/doc/jps-spec.html` / `docs/ERRORS-LOG.md` 中关于"原始文档快照/抓取脚本"的描述已删除（不再在对外文档中暴露第三方原始资料的存在）；`packages/ijipu-engine/src/engine/format/format.ts` 注释中「规则翻译自原 ... formatJP 逻辑」改为「规则实现自 JPS 脚本规范」；`packages/ijipu-engine/src/engine/index.ts` 入口加 clean-room 总体声明。引擎代码本身已是独立实现（README 既有声明），本清理为消除代码注释与文档中"原站"字样的模糊表述。

---

## [0.9.0] — 2026-08-30

### 新增

- **嵌入式简谱输入工具条**（`adj314`）：编辑器底部常驻一条**单行可横向滑动**的输入工具条（主键/二级键共用），解决手机端「在字母键盘与符号键盘间切换」的输入痛点。主键组含音符/时值/小节线/括号/装饰(`&`)/跳房子/强弱变音/描述头/乐器，点主键展开二级键（最左 `←` 返回，点选后自动回到主键）；顶部工具条「输入条」开关控制显示，**移动端/PAD（触屏或 ≤1024px）默认开启、PC 默认关**。普通符号键通过 `mousedown.preventDdefault` 保持编辑器焦点不失焦；最右「⌨」可显示/隐藏系统软键盘。数据表收敛为纯 TS 的 `src/editor/padLayout.ts`，可单测。
- **顶栏视图切换改为下拉按钮**（`adj314`）：原「编码 / 拆分 / 预览」三个并排按钮改为一个下拉按钮（当前视图图标+名称+箭头，点击展开三选项，当前项高亮✓），减少顶栏水平占用；点外部区自动收起，与汉堡/更多下拉互斥。
- **顶栏图标放大与工具栏对齐**：顶栏功能按钮图标由 `14px → 16px`（匹配下部输入工具条）；下方输入工具条按钮高度由 `40px → 30px`、圆角 `8px → 7px`，整条工具条与顶栏等高（40px）呼应。

### 调整

- **主键分组与排序**：描述头排首位（按操作习惯），其后音符/时值/小节线/括号/装饰/跳房子/强弱变音/乐器；部分组（音符/时值/括倚/跳房子/变音）设为 `keepOpen`——点二级键后不返回主键，便于连按 `+` 及组合输入；其余组点选后自动回主键。
- **`+` 抬升符号**：括倚、变音、跳房子组的抬升用独立 `+` 键（可连按多个），去除 `(+`/`(-`/`<+`/`>+` 组合键；括倚主键改名为「括倚」（`([`）、变音「变音」（`<#`）、跳房子「跳房子」（`[`）、小节线「小节」（`|`）、描述头「描述」（`Q`）。
- **跳房子组精简**：移除 `|]` 结束线键，`+` 移到 `[` 后；括号组二级键用骨架符号 `()`/`[]`/`[h]`（仍插入完整语法 `(1)`/`1[65]`/`1[h65]`）。
- **自动补全收敛**：描述头（行首）、跳房子（`[` 后）的弹出列表取消——已由输入工具条「描述头」「跳房子」组整段覆盖，避免冗余；`&` 修饰符、`@` 乐器两类补全保留（提供中文说明与上下文筛选，工具条替代不了）。行首命令快捷键（Q/C/B/...）行为不变。
- **脚本规则说明文件**：删除"更完整的规则见上文各节；在线查看 https://ijipu.pages.dev/doc/jps-spec.md"一段（`docs/JPS-SPEC.md` 与 `public/doc/jps-spec.html` 同步）。

---

## [0.8.0] — 2026-08-30

- **版本号升至 0.8.0**：`package.json` / `src-tauri/tauri.conf.json` / `src/brand/version.ts` 三处同步。
- **中英文名统一**：中文名「码上简谱」→「爱记谱」、中文简称「码谱」→「i记谱」，英文名统一为 iJipu（含示例谱尾署名、文档、PWA 图标名、`.jps` 全称）。
- **项目重命名 JianpuScript → iJipu / ijipu**：统一工程标识符（`package.json` / Cargo.toml name+lib / tauri identifier / Cargo.lock）、品牌展示名、文档与示例谱；localStorage 前缀与 IndexedDB 库名改为 `ijipu.*`/`ijipu`，并新增 `src/store/localStorageMigration.ts` 做旧→新一次性迁移（零数据丢失）；`.jps` 后缀与 `.git` 历史保持不变。
- **品牌 Slogan 更新**：首页大标题 slogan 由「敲码即谱，所见即所得」统一为「码即成，谱自现」（`tokens.ts` taglineMain、`index.html`/`manifest.webmanifest`/`package.json`/`README`/`BRAND`/`REQUIREMENTS`/`copy.ts` 与微信文章同步；历史日志保留旧口号）。

版本机制见 `docs/VERSIONING.md`：`MAJOR.MINOR.PATCH`（SemVer），三处版本号
（`src/brand/version.ts` / `package.json` / `src-tauri/tauri.conf.json`）保持一致。

---

## [0.7.0] — 2026-08-29

### 新增

- **`&zkh`/`&ykh` 括号独立化**（`adj294-295`）：括号从「依附音符的修饰符符号」独立为**无时值标记 token**——写在源码哪个位置就在那里插一个括号并占宽，不施加任何时值/位置影响（不再受括号前后空格、是否紧贴增时线 `-` 等写法限制）。时值优先 / 空间优先两种布局均支持。
- **微信赞赏码捐赠入口**：`帮助 → 关于` 对话框与顶栏工具条最右侧新增「支持作者」入口，点击展示微信赞赏码（`public/good.png`）供扫码；顶栏入口不参与功能组 / 设置组折叠，窄屏始终可见。

### 调整

- **开源协议改为 AGPL-3.0**（`LICENSE` + `package.json` version/license + `README`）：新增 AGPL-3.0 全文；将此前不准确的「MIT 协议开源」声明修正为 AGPL-3.0。AGPL 网络条款要求任何部署为在线服务 / 网站的衍生品公开其修改后的完整源码，契合本项目「Web 部署 + PWA + 防白嫖」场景。

### 修复

- 独立写法 `6 - - -&ykh` 中紧跟增时线的 `&ykh` 此前被吞进音符 `symbols`，现正确解析为独立右括号标记。
- 括号不再依赖音符 `symbols`，旧渲染层依附绘制（`dotRight`/`augRight`/`blockRight` 等）已清理。

---

## [0.6.0] — 2026-08-29

### 新增

- **音符「空间优先」布局模式**（`adj281-289`，设为默认）：页面设置新增「音符空间布局」下拉（时值优先 / 空间优先），空间优先置顶并设为默认。空间优先按「元素级时值宽度」分配——音符块 / 每条增时线按「本体宽 + (该元素时值/总时值)×可分配宽」分配，附点依附音符块在 1.5 倍时值段内三段留空分散对齐；音符块 / 增时线在各自时值宽度内居中（附点除外）。
- **元素本体宽度体系**（`adj283/285/286`）：变音角标（升降符）、前后倚音、`&zkh/&ykh` 括号、小节线都计入本体宽（时值优先路径也补上升降符角标），避免与相邻元素重叠；小节线间距自适应 `min(0.5×音符宽, 1/4×该侧每拍时值宽)`，行首 / 行末小节线贴边（不设间距）。

### 调整

- **光标联动重构**（`adj291`）：由布局产物生成「全局音符 index → 物理页映射」，自动分页下多页双向联动恢复正常；空间优先 / 时值优先两种模式均适配。
- **播放色块**（`adj290`）：改按音符子元素（音符块 / 附点 / 增时线）**独立时值逐个滑动**，宽度 = 实际占位宽；并记录音符占位右端 `rightX`，色块不再延伸到后面的休止符。
- **编辑器折行定位**（`adj292`）：点击预览并跳转后精确滚到光标所在**视觉行**居中；折行时 `scrollLeft=0` 消除横向偏移（避免左侧被裁）；编辑区当前音符块 / 小节线块高亮增强（背景 32% + 底部强调线）。

### 修复

- 空间优先此前复用时长优先的拍级断行，导致本体宽本可一行的旋律被过早换行（新增 `breakRowsSpace` 按本体宽判据断行）。
- 附点三段留空不均（音符数字居中偏移）、变音角标压到前一音符、行末小节线右侧残距。

---

## [0.5.1] — 2026-08-27

### 新增

- **打开示例谱菜单隐藏 + 示例谱清空**（`5d6e621`）：老板娘对现有内置示例（排排坐/小星星/两只老虎/二声部/反复跳房子/连音装饰/语法全覆盖/倚音虚音符）不满意，暂不提供示例谱入口——删除「文件」菜单的「打开示例谱(&E)」项；`src/samples/index.ts` 的 `SAMPLES` 清空为 `[]`（remove 全部 `?raw` 导入），`defaultSample()` 改为返回内置「新建」模板（含 adj254 S 行），作为编辑器初始默认谱。
  - 草稿自动保存保留——**有草稿恢复上次编辑**，**无草稿（首次打开）→ 新建模板**（不再排排坐）
  - 保留 `SampleScore` 接口 + 空 `SAMPLES`（为将来高质量示例预留）；`samples/*.jps` 原文保留（`npm run smoke` 仍可用）
  - `src/store/docStore.ts` 移除本地 `NEW_FILE_TEMPLATE`，`newDoc()` 用 `defaultSample().code`（单一来源）

### 调整

- **关于对话框文案以中文为主**(续上次更名 iJipu/爱记谱/i记谱 之后):

### 变更

- **应用更名为 iJipu / 爱记谱 / i记谱**：仅改"用户可见"的名字（5 个文件、零内部包名改动，零数据迁移风险）：
  - 中文名：码上简谱 → **爱记谱**；英文名：JianpuScript → **iJipu**；中文简称：码谱 → **i记谱**
  - `src/brand/tokens.ts` 改 `brand.name/nameZh/shortName/extensionFull`（`userTitle/extension/.jps` 保留：用户身份"谱师"/文件后缀 `.jps` 不变以保持谱面兼容）
  - `public/manifest.webmanifest` 改 `name`/`short_name`/`description`（PWA 安装名/手机主屏图标名生效）
  - `index.html` 改 `<title>`/`<meta description>`/`<meta apple-mobile-web-app-title>`（浏览器标签页/iOS Safari 添加到主屏名）
  - `src/ui/TopBar.tsx` 改 Logo 区 `<span className="brand-zh">` 与 `brand-en`（顶栏 Logo 文字 + img alt 同步更新）
  - `src/brand/copy.ts` + `src/dialogs/AboutDialog.tsx`「关于」对话框加**致谢「番茄简谱」原作者与社区** + **本脚本规则高度兼容「番茄简谱」脚本**（致敬块高亮卡片样式）
  - **未改**（保持兼容/低风险）：`package.json` name/Cargo.toml name/`tauri.conf.json` identifier/localStorage 键 `jianpuscript.*`/`.jps` 后缀/文件夹名（改这些需数据迁移或破坏兼容性，本次仅做"用户可见改名"）
  - **更新方法**：`npm run build` → 重新上传 `dist/` 到 Cloudflare（手动拖或 Git 集成），PWA / Tauri 桌面同步看到新名
- **关于对话框以中文为主 + slogan "敲码即简谱"**（`d040129`）：
  - 「关于 iJipu」→「关于 爱记谱」；标题「爱记谱(iJipu)」；副标题 slogan「敲码即简谱,所见即所得」（`tokens.ts` taglineMain + `index.html` title/description 同步）
  - 介绍首段「爱记谱(英文名:iJipu)—— 优秀高效的代码式简谱制谱引擎。」；用户身份「用爱记谱写简谱的人」；Logo 圆形「谱」→「记」
- **关于对话框 Logo 用网站 Logo**（`2b439a8`）：占位渐变圆形+「记」字 → `<img src="/Jianpu.png">`（即顶栏也在用的品牌 Logo）

### 修复

- **编辑器选中仅文字高亮（参考排版按钮选中风格）**（`7b3e0be`）：去掉 `.hl-current-block` 的 `outline: 2px solid` 外边框（只剩 `background: accent 18%` 文字级高亮）；删除 `.editor-current-line-bg` 整行铺满层（折行时跨多视觉行过重）及其 JSX/`cursorVisualTop/H` 计算。选中视觉与顶栏"排版"按钮激活风格统一
- **对话框标题浅色主题下颜色偏浅**（`95a40c6`）：`.modal` 未设 `color` 继承 body → 浅色主题白底配浅字看不清（关于/页面设置/试听/导出等所有对话框一致）。`.modal` 显式 `color: var(--jp-text-primary)`，浅色主题 text-primary 为深色，白底深字对比足够

### 文档

- **PWA 部署与手机端安装指南**（`docs/DEPLOY-PWA.md`）：JianpuScript 已具备完整 PWA 能力（adj155 — `public/sw.js` + `public/manifest.webmanifest` + `src/main.tsx` SW 注册 + `index.html` viewport/manifest/apple-touch-icon），仅需将 `dist/` 部署到任意 HTTPS 静态托管（推荐 Cloudflare Pages / Netlify），手机 Chrome 即可"添加到主屏幕"作为独立 App 运行。文档覆盖：构建产物说明、HTTPS 平台推荐（Cloudflare Pages / Netlify / Vercel / GH Pages / 自建 nginx / 国内 CDN）、部署后验证清单、Android 与 iOS 安装步骤、调试常见问题（HTTP 无 install、SW 未注册、manifest 解析、iOS 7 天缓存失效等）、PWABuilder/Bubblewrap/Capacitor 打包上架路径、回归测试清单

## [0.5.0] — 2026-08-27

### 新增

- **窄屏适配**（adj281）：≤640px（手机等）下 6 个文字菜单收起为右侧「≡」汉堡按钮（点击展开聚合下拉，含全部分组）；顶部 Toolbar「试听/页面设置/导出」等按钮加 SVG 图标、窄屏下隐藏文字变纯图标；编辑器顶栏自动折行 checkbox 在窄屏样式化为 toggle 滑块、字体 `<select>` 变为 split-button（按钮 + 下拉）；状态栏精简次要文本。所有改动在宽屏下与原行为完全一致
- **主界面合并 + 对话框底部弹出**（adj281）：
  - **顶栏**：合并原菜单栏与工具栏，从左到右依次为 Logo / ☰ 汉堡 / 视图切换 / 功能按钮组（排版 / 试听 / 设置 / 导出 / 缩放）；除缩放比率组外均为图标+标题，缩放组中间 `%` 数值窄屏也隐藏
  - **底部栏**：合并原脚本编辑器顶栏与状态栏，从左到右依次为 文件名 / 当前行列（行, 列/总行数，附严重度小圆点） / 设置按钮组（折行 toggle / 字体 split-button / 字号 A- / px / A+，**右对齐**）；除缩放字号组外均为图标+标题，窄屏全部仅图标
  - **顶栏功能按钮溢出 + 更多下拉右对齐**（adj281）：顶栏动态测量可用宽度，尽量显示能放下的功能按钮（排版 / 试听 / 设置 / 导出 / 缩放），放不下的收纳进右侧「⋮ 更多」下拉（下拉右缘与更多按钮右缘对齐、向右不超出屏幕右缘，不造成页面横向扩展）；全部放得下时不显示更多按钮
  - **对话框窄屏**：试听 / 设置 / 导出对话框在窄屏改为底部弹出（bottom-sheet），顶部圆角、`max-height:90vh`、body 内部独立滚动；禁用拖动（移动设备无鼠标）
  - 文件结构变更：删除 `src/ui/MenuBar.tsx`、`Toolbar.tsx`、`StatusBar.tsx`，新增 `TopBar.tsx` 与 `EditorFootBar.tsx`；`App.tsx` 引用替换
- **顶栏工具条公共化**（adj282）：状态栏的设置组（折行 / 字体 / 字号）移到顶栏工具条内，与功能组（排版 / 试听 / 设置 / 导出 / 缩放）并列为两个组框；「⋮ 更多」按钮**从功能组框内移出**作为公共更多按钮，独立于工具条最右，按需出现。工具条上的按钮按"工具条可容纳数量"贪心动态布局（功能组+设置组统一溢出测量），放不下的收进「更多」下拉
- **顶栏三按钮组风格统一**（adj282）：功能组 `.topbar-buttons` 与视图组 `.topbar-views` 同款组框（`background: var(--jp-bg-app)` + `border` + `border-radius:7px` + `padding:2px`），组内按钮去独立 border、统一圆角 5px / padding 4px 9px / font-size 12px
- **顶栏选中态统一**（adj282，仿视图组）：排版按钮（功能组）选中时背景 `--jp-bg-panel-active` + 文字/边框 `--jp-accent`；状态栏折行 toggle 选中态同样
- **字号下拉箭头 ▲**（adj282）：状态栏/顶栏字体 split-button 的箭头从 ▼ 改为 ▲（因顶栏字体下拉从顶栏向下展开，箭头指下拉方向；状态栏下拉向上但用户要求宽屏 ▲ 统一）
- **状态栏精简 + 行列显示**（adj282）：「行x,列x/共x行」格式显示当前行列；设置组已移到顶栏，状态栏只保留「文件名 + 当前行列」
- **试听对话框优化**（adj282）：速度/音色上下排列（不并排），进一步收窄对话框宽度；播放/停止按钮移至**框外**右侧、上下排（不占设置框宽）；窄屏模式下播放时**不** dock 到 bottom-right（窄屏本就在底部 bottom-sheet 弹出，移动会变来变去）
- **顶栏 / 状态栏不折行**（adj282）：Logo 标题（`.topbar-brand-text`）、视图按钮、顶栏功能按钮加 `white-space: nowrap`，窗口宽度变化时标题文字保持单行
- **更多下拉视口内保护**（adj282）：点击「⋮ 更多」时 `useLayoutEffect` 测量下拉位置，若左缘 < 0 → `setOverflowShiftX(-r.left + 6)` 自动向右 translateX 拉回视口内（高窗口足够时 shiftX=0，不影响视觉）

### 修复

- **发布为 `http://` 网站后「文件/打开」无反应**（adj281）：`openFile` 在无 Web File System Access API（非安全上下文 `http://`/`file://` 或非 Chromium 内核）时降级用标准 `<input type="file">` 读取 `.jps` 文本，任何环境都能打开文件；该环境无法写回磁盘，提示改用「导出」保存
- **编辑器长行折行后 textarea 与高亮层文字错位**（adj282）：粘贴含 `#===...===以下为描述头定义/以下开始简谱主体...===` 装饰行的模板，调整窗口宽度到约 340~350px 时出现"一层折一层没折"的行错位。
  - **根因**：`wrapPoints` useMemo 中 `charW = fontSize * 0.6 = 8.4` 做短行跳过（`if (line.length*charW <= cw) return []`），但 `=` 实际 advance ≈ 8.40625（sub-pixel），临界 taClientW=347（内容 319）时 `charW=8.4` 估算 319.2 ≤ 319 误判"装得下不折"→ `pts=[]`，而 textarea 实际 319.44 > 319 装不下折了 → 一层折一层没折
  - **解决**：
    1. **去掉「短行跳过」优化**——所有行都用 Range API `getBoundingClientRect` 测真实字符 X 坐标，精确无估算误差
    2. `wrapPoints` 测量时**直接读 `taRef.current.clientWidth`**（实时，与 textarea reflow 同帧），不读 `taClientW` state（避免一帧滞后，对齐 adj225 思路）
    3. `.editor-main textarea` 显式 `box-sizing: border-box`（与 mirror div 一致，确保两者内容宽完全相同，对齐 adj232 思路）
  - 配合历史修复链：adj232（border:none）→ adj234（overflow-wrap:normal）→ adj247（tab-size:4 / 各计算样式一致）→ adj282（去估算 + box-sizing 同步 + 实时宽）

## [0.4.0] — 2026-08-23

### 新增

- **自然宽布局**（adj198）：≤3 小节的行（含最后一行）不两端分散对齐，
  按自然宽排布、行尾留白；`>3` 小节一律撑满两端对齐（adj205，含最后一行）
- **小节线纵向对齐**（adj199/211）：未撑满行前面有曲部时，每拍宽取参考行
  平均每拍宽，小节线与前面行纵向对齐；曲部最后一行以 `||`（终止线）结束
  且 ≤3 小节时按自然宽排布（音乐已结束，不参与对齐）
- **编辑器软折行视觉行定位**（adj201）：当前行背景、自动提示浮层按视觉行
  （折行数）计算，折行后光标不再错位；行号栏按视觉行高渲染并用 ↳ 标记折行
  （adj195）、折行错位修复（adj194）
- **描述头自动提示过滤**（adj202）：行首输入描述头前缀（如 q）实时过滤列表
  （Q:/Q1:/Q2: 等，不区分大小写），补全替换已输入前缀
- **& 修饰符提示按位置区分**（adj203）：小节线后提示小节线修饰符
  （&fine/&dc/&ds/&ty/&hs），音符后提示音符修饰符（&tr/&cy 等）
- **小节线修饰符叠加**（adj206）：同一小节线可叠加多个修饰符
  （如 `|&ty&ds` 同时渲染 ⊕ 与 D.S.），同侧多个横向排开
- **预览容错渲染**（adj208）：有语法错误时仍渲染可解析部分（错误行已在
  解析阶段跳过），预览窗格不再提示错误信息，避免正常预览与错误提示闪动
- **块后紧邻高亮**（adj204）：光标在音符块/小节线块后紧邻空白或行尾时
  也高亮该块（继续输入的修饰符针对该块）

### 修复

- **休止符/节奏符注释不显示**（adj209）：`0"转1=bE调"`、`9"…"` 的引号注释
  此前在 tokenizer 创建 token 时漏传 comment，现正确解析并渲染在数字上方

### 调整

- `&ds`/`&dc`/`&fine` 字号为主音符 0.5（adj210），不再粗体显示
  （adj207：`&ds`/`&dc` 去粗体）

## [0.3.0] — 2026-08-22

### 新增

- **描述头 `Y:` 乐器**（adj83）：支持多行，一行一种乐器；显示在副标题下方，
  为多声部试听演奏预留；可拖拽调整位置（`metaPos["instrument_i"]`）
- **描述头 `S:` 说明**（adj83）：支持多行；文字渲染在**简谱主体最末尾**
  （最后一页下边距线上方），字体字号与描述头一致；可拖拽调整位置
  （`metaPos["notes"]`）
- **谱面级设置持久化**（adj83）：页面设置与拖拽调整自动保存为源码
  `# jps-config:{...}` 单行 JSON 注释；每首简谱使用自己的设置，
  源码无该注释时回退公共设置（localStorage）→ 默认值
- **休止符/节奏符括号**（adj84）：`0/&zkh`、`&zkh 0/`、`0-&ykh` 均支持
  左/右括号，与音符括号一致（加粗、垂直居中、字号同音符）

### 修复

- **曲部两端对齐**（adj85）：附点段 perBeat 改用所在拍（原用音符起始拍，
  附点跨密集拍时段宽与拍宽不一致 → 行尾留白、第一行不贴右边界）；
  两行曲部末段右均贴右边界
- **增时线按拍定位**（adj75）：单音符 `6 - - -` 内部拍间距逐段累计，
  最后一根增时线不再被小节线甩开（`6---` 与 `1 2 3 4` 末尾间隙一致）
- **`&zkh`/`&ykh` 括号**（adj80-82）：独立写法（`&zkh 6`、`6 - - -&ykh`）
  正确归入音符；右括号在最后一个增时线后面；括号与数字间距 ≥1px
- **分页判定**（adj73）：改为放置前用完整行高判定，行不越界、不产生空页
- **歌词行高**（adj73）：歌词行内间距 8→4px
- **曲上间距**（adj78）：默认 40→20，与 quci/cici 更协调
- **行距拆分**（adj79）：`height_ciqu` 拆为「曲部与曲部间距」与
  「曲部与上一行词部间距」两个独立设置（`height_ciqu_lyric`）

### 调整

- 设置对话框「间距」组调整为 6 项：描述头高 / 首行至描述头间距 /
  曲部与曲部间距 / 曲部与词部间距 / 词与词部间距 / 曲部与上一行词部间距
- 增时线 `-` 加粗（adj76）；跳房子折线下沿下延 2px、番号注释上移左移 2px（adj76-77）

## [0.2.0] — 2026-08-16

`04532bc` feat(adj1) 引入版本机制 + 排版重构。`04532bc` → `6b10344` 共约 adj1 → adj82（80 余 commit，2026-08-16 ~ 08-22）。按主题归并主要功能：

### 新增

#### 排版引擎（adj1-30 主体）
- **时值等宽**：附点 / 减时线 / 连音线 / 高低八度点按音符时值宽度统一
- **小节均分 + 两端对齐 + 溢出再均分**（adj1-7）
- **小节线高度 / 两侧间距**：1.5px 粗、±4px 高度、首尾小节线闭合（adj11/14/15）
- **附点位置**：始终居中于占位宽度（adj39/40）
- **歌词对齐**：字对中音符槽（adj40），中文标点不占音符位、紧跟前面字渲染（adj52/53）
- **拍间距**：均匀 / 最小 1px / 密集拍挤占其它拍（adj35/41）
- **小节线高 ±4px、增时线 `+`/减时线 `-` 按所在拍定位**（adj38/75）
- **断行按行内统一 perBeat=maxPbm 估算**（adj24），保证行在页面区域内
- **减时线 `-`**：归入前面最近音符、可跳过连音括号等中间符号、不跨小节（adj37）
- **连音线**：FIFO 配对、跨行半段、自动样式 ≤4 弧/>4 平顶（adj27/141/144/147-148）
- **跳房子 `[N]`**：起点 `|[` + 修饰 + `|]` 结束；连续 `[` 共享小节线；行首须 `|[`（adj26）
- **虚音符 `(1)`、倚音 `[65]/[h65]`、变音后置 `#/$/=`、块间单空格校验**（adj23）
- **高 / 低八度点 / 附点小圆点**：尺寸 2px、距 4px、避让减时线（adj13/20/21/36）
- **`<` `>` 滑音**：终点=上滑音起点、上滑音再下移 1s（adj125）
- **波音 / 颤音 / 顿音**：宽度 90% / 加长 75%、数字槽中心水平居中（adj123/132/135）
- **小节线修饰符**：`&fine/&dc/&ds/&ty/&hs` 解析 + 渲染 + 播放跳转（adj126/128/131）
- **跳房子起止 ±2px、起止内缩 1px + 番号移到线下**（adj27-29）
- **跨行跳房子起点线移到下一行行首**（adj75），番号不溢出、不反向跨行

#### 试听播放（adj56-82 区间）
- 采样器音色（adj81/82）：通用 MIDI 采样器
- 试听力学排布：事件→时间轴构建、播放序列展开
- 音频输出后端：合成器 / 采样器抽象（adj56-58）

#### 编辑器（adj40-82 区间）
- 软折行 + 镜像测量（adj227/232 等前期铺垫）
- 行高取整（adj165），textarea 与高亮层逐字对位
- 字体 / 字号可配置（adj63）：标题/副标题/歌词/音符布局按 note_size 缩放
- 连字符 / 注释 / Tab 缩进（adj45/46/48）
- `@` 占位 + 中文标点紧跟（adj40/53）
- 行首命令快捷键（adj29/30）：Q/C/B/Z 等行首输入自动插入命令头
- 自动完成：描述头 / 修饰符 / 跳房子 / 乐器补全（adj41/30 等）

#### UI 主题
- **中国色主题系统**（adj14）：7 套配色（黛蓝/胭脂/秋香/青冥/玄青/紫袍/素白等）+ 主题子菜单
- **浅深色模式**（adj76）：跟随系统 prefers-color-scheme + 各主题浅色变体
- 菜单配色预览 + 主题色块内打勾（adj14.1-14.3）

#### 桌面打包（T1，`78b0eb7` v0.1.0 同期完成环境）
- **Tauri 桌面打包环境建好**（adj v0.1.0）：Rust GNU 工具链 + MinGW + Tauri CLI + 壳 + NSIS 安装器
- tauri-env.ps1 环境脚本 + 构建 cdylib 调整（adj54/55）

### 修复

- adj1 排版重构：splitBars 尾部空段 / 行首线省略 / 超长行断行
- adj2 小节线 / 增时线 / 歌词对齐 / 快捷键误触四修复
- adj3 音符密度重叠 → 密度感知每拍最小宽
- adj5 超拍小节 / 密度溢出 → 挤在左侧
- adj6 增时线浮点未舍入
- adj12/16 描述头位置语义：绝对 → 相对描述区左上角
- adj25 小节线居中 + 编辑区小节线高亮
- adj26 跳房子语法规范（行首须 `|[` 等）
- adj32 标题文字不可拖过顶部虚线
- adj33 无歌词的曲行歌词部空间高度为 0
- adj34 反复记号按几何变换——上弧水平翻转、下弧逆时针转 90 度（连音/跳房子）
- adj35 歌词对齐：`@` 占位 / 中文标点紧跟
- adj37 独立增时线归入前面最近音符
- adj38 拍间距 + 小节线右移同步
- adj39 附点位置（拍级附点段，跨拍/超拍不再错位）
- adj40 歌词标点独立渲染
- adj41 重调：拍间距 8→4px、小节线两侧 8→4px

## [0.1.0] — 2026-08-16

`e245d5e` 基础框架首版 → `7506fc7` M1a 单行音符渲染 → `78b0eb7` T1 桌面打包环境建好。开发期首个版本，三大里程碑同日落地。

### 新增

- **JianpuScript 基础框架首版**（`e245d5e` chore）：
  - React 19 + TypeScript 6（strict）+ Vite 8 + Tauri 2 桌面壳
  - 简谱编辑 / 预览 / 试听骨架，状态管理 Zustand
  - 引擎 / 编辑器 / 预览 / 试听 / 设置 / 主题分层架构
- **M1a 单行音符渲染**（`7506fc7` feat(M1a)）：layout 排布 + SVG 渲染 + 预览接入
- **T1 Tauri 桌面打包环境建好**（`78b0eb7` feat(T1)）：Rust GNU 工具链 + MinGW + Tauri CLI + 壳 + NSIS 安装器

### 修复

- 调试方法沉淀：像素扫描测几何、截图需 danger 权限、源码改动用 edit/write 不用 shell 正则
- ERRORS-LOG 混合编码修复（前半 UTF-8、后半 GB18030）统一为 UTF-8
- M0 阶段全部错误（E-2026-001 ~ 016）已收录到 ERRORS-LOG
