# 墨迹约束布局 + 重排 + 拍宽上下对齐（方案）

> 用户 2026-12-29 拍板：
> ① “不占位”按“间距按真实墨迹算”理解；
> ② 相邻墨迹留一个很小、随字号缩放的间隙（建议 0.2～0.5px）；
> ③ 放不下时先按建议处理，并**结合现有“重排”功能**重新调整谱面；
> ④ 新增硬原则：**多声部的拍宽上下对齐**，包括多声部、临时多声部（`{dsb}`）、临时伴奏（`{bz}`）、替谱（`{tp}`）。
>
> 试听色块（用户 2026-12-29 追加）：色块也必须并入同一套布局几何，避免改了布局把色块弄坏。
>
> 本文是方案，还没有改代码。相关代码：`packages/ijipu-engine/src/engine/layout/{index.ts,spaceLayout.ts,spacing.ts}`、`engine/playback/sequence.ts`（`buildPlayheadSegs` / `emitSegmentEvents` 的 `edgeOf` / `alignSameBeatSegs`）、`engine/reflow/index.ts`、`src/dialogs/ReflowDialog.tsx`。

## 一、目标（三条硬原则）

1. **同一排布层内，任意相邻元素的墨迹矩形水平方向不相交**。这里的“排布层”指同一视觉行、同一水平基线上的内容：单声部曲行、多声部里的每个声部、`{bz}`/`{dsb}`/`{tp}` 各自那一层。上下不同层的元素本来就按纵向分开，允许 x 相同（那是对齐，不算重叠）。
2. **间距按真实墨迹算**：两元素之间只保留约定的最小墨迹间隙；不许用 0.62em 数字槽宽这种比墨迹大的占位块把元素硬撑开。
3. **拍宽上下对齐**：同一视觉行里，同一拍在所有层（多声部各声部、临时多声部、临时伴奏、替谱）共用同一个拍起点和同一个拍宽；拍宽以各层需要的最小宽度取最大，富余宽度按同一条规则同时分给所有层。

空间优先（空间优化）与时值优先（时间优化）都满足这三条；两模式只差在“富余宽度怎么分、每行排多少小节”，不差在“会不会重叠”。

## 二、现状核对（问题清单）

### A. 会直接造成墨迹重叠的

1. **多声部空间优先：压缩宽度与落位游标不是同一套数**（最严重）。
   `layout/index.ts:3687` 在行宽不足时算 `shrink = target/base`，`3759` 把每拍宽乘 `shrink`；但落位时 `beatCursor` 推进用的 `slotW` 取的是未缩放的 `beatBodyOfNote`（`3931-3936`、`3951`、`3965`）。拍按缩小后的宽度走、音符按原宽走，后音压前音；`shrink` 还把“本体宽”本身压到墨迹以下。
2. **多声部附点位置漏了左伸量**。
   数字已右移 `leadInk`（`1200`），附点段仍用 `first.x + space.noteBodyW + ...`（`1229`），没加 `leadInk`。带升降号/前倚音/滑音 + 附点时会压字。
3. **拍内溢出只在末拍补**。
   `lastBeatSpills` 只在 `startBeat === bb-1` 时记录（`3593`），补偿只加小节尾（`3612`）。中间拍的溢出靠 `NOTE_GAP` 兜，密集时兜不住。
4. **时值优先的宽度下限会压到最小需求以下**。
   `allocatePerBeats` 在 `total > avail` 时把全部拍（含已顶到 `need` 的拍）乘 `scale`（`355-357`）；`floorPB = minNoteW/minDur`（`1944`）是“0.62em+2”的槽宽口径，不是真实墨迹，且不含滑音。`H_GAP` 实际为 `2`（`spacing.ts:441`），`layout/index.ts:180` 的“→ -2”注释是陈旧注释。
5. **实测字体墨迹不回流排版**。
   `refineNoteInkByFont`（`901`）只写 `inkLeftX/inkRightX` 给播放色块与 `keepBarlinesOutOfInk`（`6878`），间距仍按固定槽宽。换字体变宽时会压字。

### B. 会低估宽度、导致超宽/断行不准的

6. `measureSpaceWidth`（`layout/index.ts:804`）没算滑音 `slideWOf`、`&hx`；`noteExtraW`（`216`）也没算滑音，但落位（`2473`、`3013`、`1239`）算了。
7. **重排用的宽度也是这两套旧口径**：`reflow/index.ts:190-203` 的 `fixedWidthsOf` 只在各声部小节上调 `measureSpaceWidth`/`measureFixedWidth`，既不含滑动/hx，也没把 `{bz}`/`{dsb}`/`{tp}` 层并进来。重排选出来的行数与实际排版可能对不上。

### C. 拍宽上下对齐现在的缺口

8. 常规多声部本来就让各声部共用 `beatStarts`，拍宽取各声部最大；但问题 1 的 `shrink` 会把“拍宽”和“实际音符步进”拆开。
9. `{bz}`/`{dsb}`/`{tp}` 虽然从 adj629m/adj702 起把每拍宽度需求并进了主行（`layout/index.ts:1322-1350`，`segBeatNeedsOf`），但**落位**不是用同一张拍格：
   - 替谱用 `beatToXTp`（`5486-5510`）在主旋律音块里按相位插值，不是共享拍格；
   - `{bz}`/`{dsb}` 走 `beatToX` 映射 + `segScale`（`6147-6153`），跨小节线时还可能把整段压缩，拍宽就漂了；
   - 所以“宽度需求已经并进来”不等于“拍宽真的上下同宽同起点”。

### D. 并不是问题的

- 槽宽 0.62em 大于真实数字墨迹（0.35～0.60em）：单声部不少地方是**多留白**，不重叠；这属于要收窄的“多占位”。
- `minNoteW = 0.62em + 2`：不会低于纯数字墨迹（`H_GAP` 实测为 2），但它是槽宽口径，不是墨迹口径，且不含滑音/hx。

## 三、方案核心

### 3.1 唯一墨迹几何来源 `inkBox`

在 `layout/` 下新建纯函数模块（如 `ink.ts`，或并在 `spaceLayout.ts`）：

- 输入：元素（数字/休止/增时线、升降号、附点、倚音、滑音、波音、`&hx`、`&zkh/&ykh`、大括号、小节线、小节号等）、字号、配置、`InkMetrics`。
- 输出：相对锚点的 `inkL`、`inkR`（以及纵向 `inkTop/inkBottom`，留给纵向检查）。
- 数字优先用宿主实测字形墨迹（`measureFontMeta`/`refineNoteInkByFont` 那套数据），无 DOM 时回落 `DIGIT_INK_W_RATIO` 兜底表；其余复用现有几何函数（`accidentalGeometry`、`graceSlotLayout`、`slideGlyphInk`、`mordentInkW`、`hxBodyW`、`barlineTotalW`、`dotBodyW`、`augBodyW`）。
- **布局、断行、重排估算、渲染、播放色块、断言，全部只读这一份**。`measureSpaceWidth`、`noteExtraW`、`noteInkRight` 等旧口径逐步改成调它或删掉。
- 最小间隙：`INK_GAP` 默认 1 px（用户 2026-12-30 口径：范围 0~5 px、默认 1 px、步进 0.2 px、最大 5 px；**2027-01-01 曾改为默认 0.2 px，当日按用户要求改回默认 1 px**），**唯一来源在 `spacing.ts`**（用户 2026-12-31 要求：墨迹间隙用一个常量，觉得过密/过疏只改它来调疏密）。谱面设置 `minInkGap`（0~5，默认 1，步进 0.2，`# jps-config` 可写、设置→谱面可调），`layoutScore`/`reflowJps` 入口调用 `setInkGap(config.minInkGap)` 写入当前生效值；`inkGapPx()` 是唯一读口。布局最小需求宽 = 墨迹 + 当前间隙，富余宽再按拍分配；`inkGapOf(noteSize)` 返回同一个值。小节线两侧间隙 `barlinePad` 也跟随：`noteSize/4 + (inkGapPx() - INK_GAP_DEFAULT)`，调大 `minInkGap` 时与墨迹间隙同步变疏。

### 3.2 每行一张拍格 `BeatGrid`

一视觉行内按拍定义数组：第 k 拍 `{ x: X_k, w: W_k }`，`X_{k+1} = X_k + W_k + BEAT_GAP`（或把间隙并入 W，二选一，全局统一）。

- 所有层——多声部的每个声部、`{bz}`、`{dsb}`、`{tp}`——都只从这张表取拍起点和拍宽。
- 层内音符的横向位置只由“拍格起点 + 拍内相位 t × 拍宽”得出（t = 音在拍内的位置/拍长；整拍音 t=0）。**禁止**替谱再用 `beatToXTp` 插值、段层再用 `segScale` 整体缩放、或任何按自己声部宽度比例再算一套的映射。
- 段层包络的起止拍直接对应拍格边界；跨小节的层自然在每小节锚到同一张拍格。

### 3.3 拍宽下限：全层合并求解

对每一拍（或每一小节），把该处**所有层**的音符都放进约束：

- 对同层内按时间排序的音符 i、i+1：`x_{i+1} + inkL_{i+1} − (x_i + inkR_i) ≥ INK_GAP`；
- 首音、末音不越出拍/小节左右边界；
- `x_i = X_{k_i} + t_i × W_{k_i}`，所以每条约束都是对拍宽 W 的线性不等式（长音增时线、附点、倚音、滑音的墨迹都算进 `inkL/inkR`，跨拍的墨迹也进约束）。

解出这一小节的最小拍宽向量 `W_k^min`（从左到右按约束顶出来的贪心即可；约束都是非负系数）。**这一小节的最小宽度 = Σ W_k^min**，即 `measureInkWidth(measure)`。

- 多声部：把各声部的约束放进同一组 W 里一起解，得到一组共享的 W；不是各声部各算各的再取 max。
- 临时层只在其包络覆盖的拍/小节里参与约束；没覆盖的拍不受影响。
- 没有 DOM 实测时用兜底表；有字体实测时换表重算，保证“同一份数据”来源。

### 3.4 两种布局模式只分富余

- 行可用宽 `avail` ≥ 各行最小宽之和：富余 `avail − Σ measureInkWidth` 按模式分：
  - 空间优先：按拍时值/自然宽比例分（保持现有“空间优化”观感）；
  - 时值优先：按现有“时间优化”规则分（小拍/均分等），但 **任何拍不得超过其 `W_k^min` 以下**。
- `stretch=false`（不足一行/不两头撑满的短行）：直接按最小宽排，行尾留白。
- 分配只加在 W 上，且所有层用同一组 W ⇒ 拍宽上下对齐、层内墨迹仍不重叠，因为约束只放宽不收紧。

### 3.5 放不下时：结合重排，绝不压墨迹

1. **优先重排**（用户拍板方向）：一行 `Σ measureInkWidth > avail`，说明再压也放不下；布局层**不压墨迹、不静默改写源码**，只标记“本行超宽，建议重排”，并在预览给出提示。用户点“重排”（顶栏/菜单/`Ctrl+R`/`reflowJps`）时，重排用同一份 `measureInkWidth` 选新的小节断点，把这一行拆成能放下的几行；应用后布局自动重跑，约束自然满足。
2. 重排只允许在小节线后断行（沿用用户 2026-11-23 口径），多声部同一小节断，跨小节段（`{bz}`/`{dsb}`/`{tp}`）不可切断，`[fenye]` 保留——这些规则不变，只换“宽度估算”的来源。
3. **单个小节本身就超过一行**（重排也拆不开）：默认**允许向右溢出页边，但不重叠**，并给提示（可调小字号/页边距/减拍/拆小节）。只有显式开启“整行等比缩放”时才整行统一缩放（连同墨迹和拍格一起缩，所有层同步，对齐不破），**绝不**逐元素压到墨迹以下。
4. 多声部块“不自动断行、超就超”的既有口径保留；重排作为用户显式动作可以把多声部块按小节拆成多行。

### 3.6 试听色块：同源几何

**现状的问题**

- **主声部色块**：`sequence.ts` 的 `buildPlayheadSegs`（936-989）从 `plc.segments[].x`（每拍段的格 x）、`plc.inkLeftX`、传入的 `endX` 算色块左右和宽度。`endX` 由 `buildPlaySequence` 的主声部循环（1118-1290）按“下一个同声部时值元素的墨迹左缘 / 小节线左界 / 独立括号左界”取最小值。这一套已经是墨迹口径（adj1326/adj732/adj905c）。
- **段层（`{bz}`/`{dsb}`/`{tp}`）色块**：`emitSegmentEvents` 里的 `edgeOf`（2259-2295）另算一套：`next = segNotes[i+1].x`（不是墨迹左缘，下一音带倚音/角标/滑音时会被上一块盖住）；`own = n.rightX ?? n.x + n.width`（占宽右端）；`barX = b.x`（小节线中心，不是小节线左界）。然后仍交给 `buildPlayheadSegs` 用 `segments[].x` 分块。
- `alignSameBeatSegs`（adj905b，3349 调用）在色块层再按“同拍位、同时值、短于 1 拍”取交集改 x/width。它只该改色块显示几何，可一改就得和布局/网格再对一次。
- 换成新的拍格和墨迹模型后，凡是还读 `segments[].x`、`x+width`、`rightX`、小节线中心、或旧压缩比例的地方，都会和新的音符位置脱节——这就是“改了布局又影响色块”的来源。
- 纵向：`computeColorBounds`（adj429/722）从布局的 `voiceBlocks` / `segmentBrackets` / `dsb` 行基线取色块上下界（这块目前已经同源）；布局改行距、上下对齐、段层高度时，这些字段必须一起重算，色块才不会压层。

**做法**

1. **色块只消费布局的几何，不另算一套**。在 `layout/` 下新增纯函数模块（如 `colorSpan.ts`）：
   `playheadSpanOf(note, layer, grid, ink, bounds) → { x, width, beat, beats }[]`
   （或按每拍段返回 `{ x, width }`）。输入全部是布局这一遍已经算好的：`PlacedToken`（含由 `BeatGrid` 生成的 `segments`/墨迹框）、该层网格、`inkBox`、以及同层“下一个时值元素墨迹左缘 / 小节线墨迹左界 / 独立括号墨迹左界 / 本音所属段 `blockRight`”。
2. **sequence.ts 的两个调用点统一改调它**：主声部（`buildPlayheadSegs` 的 936-989 与 1118-1290 的 `rightEdgeByNoteIdx` 计算）和段层（`emitSegmentEvents` 的 `edgeOf` + `buildPlayheadSegs`）都走 `playheadSpanOf`；`buildPlayheadSegs` 只保留“填 pageIndex/y/voice/group/音色等字段”的壳。`alignSameBeatSegs` 保留原规则（adj905b），输入已是网格坐标，结果不再和网格打架。
3. **色块规则照旧，不缩水**（写进 `playheadSpanOf` 的注释和断言）：
   - 左：本音首块的左缘 = 本音（含前倚音/角标/滑音）的墨迹左缘（adj1326，即 `inkLeftX ?? x`，`inkLeftX` 只在 `ownLead > 0` 时写）。拍格左缘 `X_k` 是拍起点（该拍各层里最靠左的起音墨迹位置，由本拍最大左伸量决定）；各音符的色块左缘仍按自己的墨迹左缘取，不强行对齐 `X_k`；拍内后续音的色块左缘同样取它们自己的墨迹左缘。
   - 右：`min(本音墨迹右缘或末格右端, 下一个同声部时值元素的墨迹左缘, 右侧最近小节线的墨迹左界, 右侧最近独立括号的左界, 本音所属段的 blockRight)`；段层末音与 `&ykh` 末尾延伸到段界（adj440）的规则保留。
   - 主声部末音不再用 `x+width` 占宽右端；段层 `edgeOf` 的 `segNotes[i+1].x` 改为墨迹左缘，`barX` 改为小节线墨迹左界，`own` 改为墨迹右缘（末段用段界）——也就是把主声部已经做对的口径推广到段层，保持一致。
   - 每一层（每个声部、每个段层）各自生成自己的色块：颜色、音色、声部由 `sequence.ts` 照旧填。色块左缘 = 各自音符的墨迹左缘（`inkLeftX ?? x`），带前倚音/变音角标/滑音等左伸墨迹时自然落在数字左侧；同拍起点的**数字锚点（`plc.x`）、拍起点、拍宽**因共用 3.2 的 `BeatGrid` 而相同（`leadInk` 取本拍各声部左伸量最大值，数字位置本就不该各挪各的）。注意 `inkLeftX` 只在 `ownLead > 0` 时才写（`layout/index.ts:1202`），所以同拍里一个声部带左伸墨迹、另一个没有时，两者色块左缘**可以不同**（前者在数字左侧、后者等于数字 x）——这是各取自身墨迹的预期结果，不是错位；色块仍须满足自身的左/右界规则，不越相邻元素墨迹。
4. **纵向也同源**：`computeColorBounds` 继续只读布局的 `voiceBlocks`/`segmentBrackets`/`dsb` 行基线，不另写公式；布局改行高、上下对齐、段层块高度时，这些字段一起重算。`playhead/playheadLook.ts` 只保留视觉常量（圆角/透明度）。
5. **只改显示、不动音频**：布局/色块几何只影响 `playheadSegs[].x/width` 和 y 上下界；`atMs`、`durationMs`、`pitch`、`instrument`、总时长、遍次标记都不许变。加回归断言（同源码 `space` / `duration` 两模式下，`buildPlaySequence` 的音频字段完全一致；只有色块几何随布局变）。
6. **真字体跟随**：`refineNoteInkByFont`（adj1358）写回 `inkLeftX/inkRightX` 后，`playheadSpanOf` 读的是同一份墨迹框，换字体时色块自动跟着墨迹走，不会再出现“布局按实测、色块按旧兜底”。

## 四、重排怎么结合

现状：`reflowJps`（`engine/reflow/index.ts`）先合并同声部集合的 Q 行，再贪心/DP 断行；`fixedWidthsOf` 估算每小节固定宽（`190-203`），`targetPlan` DP 的 `fill = sum/avail`、`ratio` 硬上限（`505-525`），对话框 `ReflowDialog.tsx` 只收参数、调 `reflowJps`。

改造：

1. **换宽度来源**：`measureSpaceWidth`/`measureFixedWidth` → `measureInkWidth(measure, layers, config, metrics)`（与布局同函数、同参数）。
2. **层要收全**：一个小节里把该声部以及它上面/覆盖它的 `{bz}`/`{dsb}`/`{tp}` 层的约束合并进来；多声部按小节逐拍取所有声部。`computeSegments` 拿段层，拍级与主行同坐标系（`dsb` 已按绝对拍位，见 `layout/index.ts:1335-1350` 的 adj702 口径，推广到所有段层）。
3. **DP/贪心逻辑不动**：`fixedInkRatio`、`maxMeasuresPerLine`、`targetLineCount` 参数保留；只是 `fixed[b]` 换成墨迹最小宽，于是 `fill > 1` 就真表示“这行按墨迹放不下”，DP 的 `overflow` 惩罚与 `ratio` 判断自然生效。
4. **布局与重排同源校验**：加断言——对给定源码，重排后每一行的 `Σ measureInkWidth ≤ avail`（可断点存在时）且实际排版高度/行数与重排预览一致。
5. **UI**：`ReflowDialog` 的预览继续只读 `reflowJps` 结果；可把“重排后约 N 行”保留，另外把“按墨迹宽度重排”的口径写进对话框说明。是否在超宽提示处直接放一个“重排”按钮/是否自动重排，见“待确认”。

## 五、四类层的落位口径（拍宽上下对齐）

| 层 | 现在的落位 | 改后 |
|---|---|---|
| 多声部（`V:` 多行） | `placeVoiceBlock`：共用 `beatStarts`，拍宽取各声部本体最大，但 `shrink` 把拍宽与游标拆开（问题 1） | 共用一张 `BeatGrid`；`W_k` 由 3.3 对全部声部一起解；删 `shrink` 及其游标不一致 |
| 临时多声部 `{dsb}` | `beatToX` 映射 + `segScale` 可能压缩整段（`6147-6153`） | 从 `BeatGrid` 取拍起点/拍宽；`segScale` 恒为 1（删压缩分支）；需求已并入同拍 |
| 临时伴奏 `{bz}` | 同上（`beatToX` + `segScale`） | 同上；包络外不参与 |
| 替谱 `{tp}` | `beatToXTp` 在音块内插值（`5486-5510`），需求虽并入拍宽但落位不是同一张格 | 改用 `BeatGrid`；删 `beatToXTp` 插值；括号等附属物按墨迹规则贴首/末音墨迹放置，不占拍 |

验收断言（每条都用墨迹/坐标，不拿占位块当边界）：

- 同一行内，对每个拍 k、所有层：`|X_k^(层) − X_k| < ε` 且 `|W_k^(层) − W_k| < ε`。
- `{tp}` 与主旋律同拍数字的锚点 `x` 相等（沿用并加强 adj629k 的“同拍同位”；这里说的是数字锚点/拍起点，不是含左伸墨迹的墨迹左缘，带左伸时墨迹左缘本来就不同）。
- `{dsb}`/`{bz}` 的每个拍起点 = 主旋律同拍起点；小节线 x 相同。
- 同一层内相邻元素墨迹区间不相交。

## 六、实施批次（每批都可单独验证、单独提交）

> 最新 adj：1360（`git log` 核对）。本方案落地从 adj1361 起编号。

- **批 1（基础设施，只加不改行为）**：`ink.ts`（`inkBox`、`INK_GAP`、`InkMetrics` 适配）+ `checkHorizontalInk` 检查器；再写 `colorSpan.ts`（`playheadSpanOf` 纯函数与单元测试，输入用构造的网格/墨迹）；先只进 smoke，不接布局。
- **批 2（修四个确定错误 + 色块边界收口）**：多声部 `shrink`/游标；附点 `leadInk`；`measureSpaceWidth`/`noteExtraW` 补滑音/hx；`allocatePerBeats`/`floorPB` 下限换 `W_k^min`；同时把 `sequence.ts` 的主声部 `rightEdgeByNoteIdx`/`buildPlayheadSegs` 与段层 `edgeOf`/`buildPlayheadSegs` 统一改走 `playheadSpanOf`（都读 `inkBox`、墨迹左缘、小节线墨迹左界、段界）。
- **批 3（单声部两模式接墨迹模型）**：`placeMusicRowSpace`、时值优先 `placeMusicRow` 改用 `inkBox` 与拍格下限；`PlacedToken.segments` 改由 `BeatGrid` 生成；空间优先断行/超宽提示；色块 `playheadSpanOf` 读同一张网格。
- **批 4（多声部共用拍格）**：`placeVoiceBlock` 用全声部合并解出的 `BeatGrid`；删 `shrink`；各声部同拍的数字锚点/拍起点/拍宽相同（色块左缘各取自身墨迹左缘，带左伸时可不同）。
- **批 5（临时层接拍格）**：`{dsb}`/`{bz}`/`{tp}` 删除 `segScale` 压缩与 `beatToXTp` 插值，改取 `BeatGrid`；段层色块用 `playheadSpanOf` + 本段 bounds，删 `edgeOf` 的占宽/线心口径；补上下对齐断言。
- **批 6（重排同源）**：`reflow/index.ts` 的 `fixedWidthsOf` 换 `measureInkWidth`（含段层）；`measureSpaceWidth`/`measureFixedWidth` 变薄封装或标记弃用；`ReflowDialog` 文案/提示；重排-布局同源断言。
- **批 7（真字体、色块回归与文档）**：`refineNoteInkByFont` 结果接入 `InkMetrics` 并参与重算；补“布局-色块同源”与“换模式音频字段不变”断言；更新 `docs/SPACE-LAYOUT.md`、`docs/ALIGNMENT-PRINCIPLES.md`；`docs/ERRORS-LOG.md` 记一条（现象/根因/解决/预防）；smoke 全量。

## 七、验收与断言

1. `checkHorizontalInk(pages)`：对每层相邻元素按墨迹区间检查 `右缘 + 容差 ≤ 左缘`，返回所有交叠；先做成测试用纯函数，稳定后可作布局自检。
2. 压力语料（两条布局模式 × 单/多声部 × 三类段层）：
   - 密集拍：十六分、三十二分、附点/双附点、连音组合；
   - 升降号、前/后倚音、滑音、`&hx`、波音、括号、`&zkh/&ykh`；
   - 多声部各声部密度不同（一边 `6,/ 1/`、一边 `6,// 1/.`）；
   - `{bz}`、`{dsb}`（含内部多声部）、`{tp}`（含替谱比主旋律密/疏）；
   - 多套字体（默认 + 实测字体）。
3. “不多占位”正向断言：行宽富余不足时，相邻核心元素墨迹间隙 = `INK_GAP`（容差内），不是 0.62em 槽宽留下的空档。
4. 负对照：故意关掉前推闭合/让 `shrink` 恢复，检查器必须报错；单元测试里至少一条故意构造的压字用例必须被抓到。
5. 重排同源：对样例谱 `reflowJps` 后布局，每行墨迹不重叠且不超可用宽（除非单小节不可断，此时允许右溢出并应出现在提示里）。
6. 真浏览器：`getBBox()`/`Range` 抽测实际字形墨迹，校准 `InkMetrics` 兜底表。
7. 色块水平：对每条 `playheadSegs` 的 x/width 断言 `x = 首块本音墨迹左缘`（后续块 = 各自拍段起点）、`x + width ≤ min(下一同声部时值元素墨迹左缘, 小节线墨迹左界, 独立括号左界, 本音段 blockRight)`、`width ≥ 0`；段层与主声部同一条规则。
8. 色块上下对齐：同一拍/同一时值所在的多声部各层、`{bz}`/`{dsb}`/`{tp}` 与主旋律，**数字锚点（`plc.x`）、拍起点、拍宽相等**；色块左缘各取自身 `inkLeftX ?? x`，带前倚音/变音角标/滑音等左伸墨迹时允许各层不同，只要求色块不越相邻元素墨迹且满足各自右界规则；纵向 y 上下界落在布局 `voiceBlocks`/`segmentBrackets` 给出的界限内。
9. 布局-色块联动：同一份源码分别用 `space`/`duration`、两套字号/字体排版，`buildPlaySequence` 的 `atMs`/`durationMs`/`pitch`/`instrument`/`totalMs` 完全一致，色块几何随布局走且不压下一元素墨迹；换字体后色块边界跟随实测墨迹（负对照：把段层色块改回 `segNotes[i+1].x` 或 `x+width` 口径，断言必须报错）。
10. 现有门禁不松：`npm run smoke`、`npm run lint`（0 error）、`npm run build`。**不许用放宽断言来变绿**；改断言必须写明新口径。

## 八、风险与边界

- **性能**：每行重解一次拍宽约束是 O(音符数) 的小计算；字体实测换表时缓存 `InkMetrics`，不重复量。
- **观感变化**：空间优先会由“槽宽留白”收紧到“墨迹间隙 + 富余分配”，行内音符间空白会比现在小一点；这是用户要的“不占位”。行宽不够时改由重排增行。
- **重排是显式动作**：布局不会自动改源码；提示与按钮的口径要统一，避免用户以为“谱面自己变了”。
- **段层不再压缩**：`{bz}`/`{dsb}`/`{tp}` 若自然越过小节线，按统一拍格 + 拍宽下限求解；仍越界说明该拍宽下限已算进去，不会互相压。
- **段层色块的观感会变一点**：批 2 把段层的下一块右界从 `segNotes[i+1].x` 改成墨迹左缘、本音 own 从占宽右端改成墨迹右缘、小节线从中心改成墨迹左界，与主声部一致。带倚音/角标/滑音或密集小节时，段层色块会比现在略窄一点（不再盖下一音的墨迹），这是修正不是放宽；若不改，段层色块会随着新拍格继续错位。
- **不动的东西**：纵向层级/间距规则、行高、光标联动、播放时间轴、语法（`.jps` 不变）。

## 九、待确认（不阻塞开工的默认口径）

1. `INK_GAP` 默认 1 px（2026-12-30 用户改口径为 1 px；2027-01-01 曾试默认 0.2 px，当日按用户要求改回 1 px），**只有谱面设置 `minInkGap` 这一个用户可调项**（取值范围 0~5，步进 0.2，`spacing.ts` 的 `setInkGap` 钳制并写入；`H_GAP` 作为旧名保留当前值）。`minNoteW`/`digitSlotW` 等需求宽公式都读当前生效值：`digitSlotW` 叠加 `Math.max(0, inkGapPx() - 1)`，间隙 ≤1 时槽宽不小于 0.62em（间隙 0.2 时仍为 0.62em）；`minNoteW` 取 `gridCeil10(Math.max(fontDigitBody, digitSlotW) + INK_GAP + 0.1 + extra)`，调大即整体变疏。`ink.ts` 的墨迹右缘仍按基准数字槽 0.62em 算，不把间隙增量算成墨迹。
2. 单个小节超宽：默认允许向右溢出 + 提示，不做自动等比缩放、不自动切开小节 —— 按拍板“先按建议”。
3. 重排保持**用户显式点击**触发（不自动改源码）；是否在“本行超宽”提示处额外放一个“重排”直达按钮，可以后续再定。

## 十、落地状态（2026-12-30 收口）

> 本轮验收对象：`D:\蜗居笔记\悟乐居杂记\2.曲谱集` 下 72 份 `.jps` × 两种布局模式，
> 钩子 `IJIPU_INK_CORPUS_DIR`；冒烟 `node dist-smoke/smoke.cjs`。

- **已落地（批 1–5 的主干）**：
  - `layout/ink.ts` 墨迹几何、`layout/budget.ts` 统一行宽预算（`fixedReserve`、`durationMinWidth`、`compressionFloor`、`fits`、`beatWidths`）。
  - 单声部空间/时值、多声部 `placeVoiceBlock`、`{bz}`/`{dsb}`/`{tp}` 段层接入同一套最小墨迹占宽/拍格：`minNoteW = gridCeil10(noteSize*0.62 + 2*INK_GAP - 1 + 0.1 + extra)`，附点、倚音、变音角标、滑音、`&zkh/&ykh`、`&hx`、小节线都计入占位；行末小节线内缩 `barInset`，右内容界优先于末行对齐（`adj940` 等断言按新口径说明）。
  - 段层：替谱按主旋律拍格（`beatToX`）放置而不是整颗长音均分；拍格不足时 `tpSlotX`/`bzSlotX` 只在 `[xContent0, xContent1]` 内重分配，不再用 `segScale` 硬压；末拍可单独补足；长音以增时线/附点收尾后、下一组无锚点时补一个 `inkGap`。
  - 多声部空间优先：`perBeat` 用原始块宽，拍内链式最低需求 `segChainReq` 接入行宽预算；末行/末小节 `fillWholeBarLongNotes` 按拍权重撑满，不再把附点/增时线挤到格末。
  - 附点：圆心按分段拍宽定位；**密集时居中**——常规仍贴在数字右缘 `DOT_AFTER_DIGIT_GAP` 处；当附点右侧余量小于左侧时，把圆心移到「数字墨迹右缘 + `INK_GAP` + 半附点」与「本格右缘 − 半附点」的中点，且不低于左侧最小间隙，避免附点顶到后一个元素。
  - 增时线：方案 2 已落地（增时线固定在拍槽左缘，不再随数字格内偏移）；`adj905w` 阈值 3→6 的说明保留；多声部/段层增时线墨迹按实际拍槽末端计。
  - 段层变音角标（2026-12-30 追补，用户实报 `追光者` tp `#5`）：段层音带左伸墨迹（变音角标/行内倚音/滑音）时，`placeSegmentOverlays` 用 `ownLead` 把数字位在槽内右移并记录 `inkLeftX`，使角标左缘落在槽左缘；锚点音数字位仍对齐主音，左伸量记 `inkLeftX = bx0 - ownLead`。`tpInkEnd` 与附点 `dotHugX982` 都基于 `digitX`，预算仍来自 `minW`/`tpBeatSum` 的 `noteExtraW`。
- **验收读数**：冒烟全绿；语料 72 份 × 2 模式 0 条失败。完整 `npm run smoke`、`npm run lint` 与最终读数见 `.tmp/final-report.md`。
- **末小节带段层括号的收尾（2026-12-30 追补，用户实报 `没烦恼.jps`）**：行末有「不带收尾括号」的段层（如 `{bz &zkh …}` 后直接接主音）且末小节主音数 > 1 时，`segPadL`、`bracketPadSum` 里的段层子括号与末线右侧 `bp` 都是预算扣了、放置处不消费的预留；此时这三项不再扣，末小节内容才贴到收尾小节线（`没烦恼` 第 38 行末端空洞 22.4→0）。单主音末小节走 `fillWholeBarLongNotes`，不触发；括号闭合的行、普通行不受影响。
- **附点混合拍按用户拍板 B 定宽（2026-12-30 追补）**：`{bz}` 中「附点长音后接同拍短音」的拍（如 `3/. 2//`、`0/. 5//`）按**该拍各音最小占宽之和**定目标（`segBeatNeedsOf` 给这类拍填 `sumMin`；附点占宽 = 数字右缘到附点间隙 + 附点本体，休止符同样计入）。其余纯密拍仍按时长比例，避免破坏 `adj629m` 等既有 2:1:1 口径。空间优先的 `bzSlotX` 对这类拍按拍起点锚定后本地重排（先给每音 `minW`，余量按时值分）；时值优先沿用整段重排。`没烦恼` 第 38 行拍宽从 `[19.4,18.4,15.5,36.8]` 收敛为 `[24.4,22.4,14.0,27.9]`，`3.` 与末 16 分之间不再虚高。
- **替谱括号间距（2026-12-30 追补，用户实报 tp 括号太宽）**：`TP_BRACKET_GAP` 从 `0.75×字号` 改为 `0.5×字号`（左端半个间距、右端一个间距，固定比例）；替谱层括号本就按墨迹定位，不再需要额外放大。`adj629k/adj664` 与新断言按墨迹口径锁定该比例。
- **本轮未做/留给后续**：批 6（`reflow/index.ts` 完全改走 `measureInkWidth` 与重排-布局同源断言）、批 7（`refineNoteInkByFont` 真字体结果回灌 `InkMetrics`、布局-色块同源全量回归、`docs/SPACE-LAYOUT.md`/`docs/ALIGNMENT-PRINCIPLES.md` 同步与 ERRORS-LOG 条目）。这两批不改变本轮的“72×2 全过、冒烟全绿”结论，但仍是方案里的未完成项。
- **已知口径**：`INK_GAP` 默认 1px（2027-01-01 用户要求改回）、`minInkGap` 可调（0~5）；语料钩子以 `minInkGap=2` 验收。小节线、括号、段层括号的横向占位都走同一预算；最终真实字形墨迹仍由 `refineNoteInkByFont` 兜底，真字体回灌属批 7。

## 十一、批 7 进度（2026-12-31，未收口）

> 本节只记事实与遗留；批 7 的验收口径以「十、」上方清单为准。

- **已做（真字体墨迹回灌主链）**：
  - 新增 `layout/fontInk.ts`：`fontDigitBody` / `inkDigitLead` / `makeInkMetrics` / `setInkMetrics` / `getInkMetrics`，把 `refineNoteInkByFont` 的实测数字墨迹（`fontDigitBody`、`digitLead`、`digitTrail`）接入 `ink.ts` 的 `digitSlotW`、`noteInkRightX`、`noteTailInkRightX`，并让 `layout/index.ts` 的 `placeNoteSpace`（单声部与段层）、`placeNoteAt`、`fillWholeBarLongNotes` 消费同一份实测宽度；数字墨迹左伸 `digitLead` 计入数字位与槽宽（`x = blockX + accW + leftExt + digitLead`），附点/增时线尾墨迹按实测回灌；`r1Ceil` 用于推进取整，避免 0.1 网格截断回头压住下一元素。
  - 冒烟：`npx tsc -b` 通过；`npm run smoke` 全绿（CLI 204 项）；默认字体语料钩子 `IJIPU_INK_CORPUS_DIR` 72 份 × 2 模式 `ALL SMOKE TESTS PASSED`。
- **未收口（已知遗留，须继续）**：
  - 宽字体（`fontDigitBody=15.05`、`digitLead=8.5`）下 72 份语料仍有 **6 个文件 13 例**墨迹间隙不足/重叠（修复前 22 文件 29 例）：`{bz}`/`{tp}` 段层拍内步进不足（世界赠予我的、久别草原、乌兰巴托的夜、慢品人间烟火气、敕勒歌等）与 duration 长音增时线/小节线相邻（如是清静、山海不说话、望月、没烦恼）、空间优先行末小节线与行内末音（今生啊多相见）。根因是「拍内两段层音最小占宽之和 > 拍宽」时行预算/段层重排（`bzSlotX`、`segBeatTargetOf`）未把拍宽撑到需求值，以及休止符/长音尾墨迹在部分分支仍用旧估算宽。
  - 宽字体对比断言尚未并入 `scripts/smoke.mts`；`docs/SPACE-LAYOUT.md`、`docs/ALIGNMENT-PRINCIPLES.md` 未同步；`docs/ERRORS-LOG.md` 未记条目；`build:embed`、版本号与发版未做。
- **2027-01-01 修正（用户实报《月亮啊你莫走》折行）**：`fontInk.ts` 的 `DIGIT_GLYPHS` 去掉节奏音 `X`（`X` 右伸 0.70em 比数字 0.61em 宽，单列 `RHYTHM_GLYPH`，超出部分 `rhythmOverhangOf` 只给节奏音占宽）；`digitLead/digitTrail` 不再加 `TEXT_INK_RASTER_SAFETY=2px`（安全余量只归色块边界 `refineNoteInkByFont`，进数字槽会把 0.62em(8.06) 撑到 13.1px）；`fontDigitBody = max(0.62em, (maxLeft+maxRight)×字号)`。默认最小墨迹间隙改回 1px（0~5、步进 0.2 不变）。冒烟新增 `runAdj1361FontInkTests`（默认实测槽宽=0.62em、负对照、数字行与无实测同 x、X 块宽 +≈1.04px）；月亮谱探针 5 组折行恢复 14 行 1 页；`tsc -b` 通过、`smoke` 全绿（CLI 209 项、语料 72×2 全过）；记录见 `docs/ERRORS-LOG.md` E-2026-646。
