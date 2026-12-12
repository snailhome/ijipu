/**
 * i18n/problems.ts — 引擎告警（解析问题）的显示翻译（adj1334）
 *
 * 为什么不在引擎里翻译：`engine/` 是纯 TS、零 React/DOM、两端共用，**不能引 i18n**
 * （`engine` 里也没有语言目录，见 `src/i18n/index.ts` 的分层说明）。而告警的
 * message / hint 是引擎在解析时拼出来的中文句子（含行号、符号名、段号等变量），
 * 所以翻译放在**显示层**：按中文原句做精确匹配，匹配不到再用几条带捕获组的规则还原变量。
 *
 * 口径：
 * - 只翻**给人看的** message / hint / 位置前缀；不动 `ParseError` 本体（它还被 CLI 用）。
 * - 匹配不到就**原样返回中文**（宁可显示中文，也不要显示半句英文）。
 * - 新增引擎告警时：在 `EXACT` 里补一条，或在 `RULES` 里补一条带变量的规则；
 *   `scripts/i18n-check.mjs` 会列出「引擎里有、目录里没有」的告警，漏翻会报告。
 */
import { getLocale, t } from './index'

/** 目录里查一遍就刚好是英文的（静态告警，完整整句） */
const EXACT: Record<string, string> = {
  '一个断点只需要一个 `[`。': 'A break needs only one `[`.',
  '请合并成一条小节线，保留正确的类型。': 'Merge them into one barline and keep the right type.',
  '请把 `[` 写到下一行行首（行首不需要 `|/`）：如 `Q2: ["1." …`。':
    'Put `[` at the start of the next line (no `|/` needed there): e.g. `Q2: ["1." …`.',
  '断行只能在小节线后。把 `|` 写上一行末（如 `… 1 2 |`），或把换行挪到小节线后。':
    'Line breaks must follow a barline. Put `|` at the end of the previous line (e.g. `… 1 2 |`), or move the break after a barline.',
  歌词引号注释未闭合: 'Unterminated lyric quote comment',
  '歌词注释也要成对闭合，如 `C: 一 二"副歌_部分" 三`（注释内空格用 `_`）':
    'Lyric comments must be closed in pairs, e.g. `C: one two"chorus_part" three` (use `_` for spaces inside).',
  '替谱段 "{tp … }" 未找到结束 "}"': 'Substitute-score segment "{tp … }" has no closing "}"',
  '替谱段要成对闭合，如 `C2: … 借 {tp 4/ 3// 1/ .1 -} 一 丝 …`（段内写这一遍的音符）':
    'Substitute-score segments must be closed in pairs, e.g. `C2: … bor {tp 4/ 3// 1/ .1 -} row …` (write the notes for that pass inside).',
  '连字符号 "~" 后缺少文字': 'Nothing follows the tie "~"',
  '`~` 用于把两个字连到同一个音符上，后面必须跟字，如 `C: 啊~呀 唱`':
    '`~` ties two syllables to one note, so a character must follow, e.g. `C: ah~yaa sing`.',
  '设置行必须写在第 1 列（行首不能有空格/制表符）——当前缩进导致整行设置被忽略':
    'Config lines must start at column 1 (no leading spaces or tabs) — this indented line was ignored.',
  '把 `# jps-config:{...}` 移到行首（也可以在「设置 → 谱面」里改完点「保存设置」，应用会自动写回顶格的设置行）':
    'Move `# jps-config:{...}` to column 1 (or change it in Settings → Score and click Save; the app writes it back flush left).',
  '歌词行缺少对应的曲行（C 行必须跟在 Q 行之后）':
    'Lyric line has no matching melody line (a C line must follow a Q line)',
  '`C:` 歌词行要紧跟在对应的 `Q:` 曲行之后；多声部写同号，如 `Q1: 1 2 3 |` 配 `C1: 一 二 三`':
    'A `C:` line must directly follow its `Q:` line; for multiple voices use the same number, e.g. `Q1: 1 2 3 |` with `C1: one two three`.',
  '行首必须是：描述头（`V:` 版本 / `B:` 标题 / `Z:` 作者 / `D:` 调式 / `P:` 拍号 / `J:` 节拍 / `Y:` 乐器 / `S:` 说明）、曲行 `Q:`、词行 `C:`、`#` 注释行、`[fenye]` 分页标记或 `# jps-config:{...}` 设置行（详见「语法速查」）':
    'A line must start with a header (`V:` version / `B:` title / `Z:` author / `D:` key / `P:` time signature / `J:` tempo / `Y:` instrument / `S:` notes), a melody line `Q:`, a lyric line `C:`, a `#` comment, a `[fenye]` page break, or a `# jps-config:{...}` line (see Syntax Reference).',
  '`{tp … }` 按"第 k 段歌词 = 第 k 遍"生效，所以要先有反复结构（`|: … :|`、`:|:`、`&dc`/`&ds`）；否则那一段替谱永远轮不到':
    '`{tp … }` applies "k-th lyric pass = k-th repeat", so the score needs repeats first (`|: … :|`, `:|:`, `&dc`/`&ds`); otherwise that substitute score never plays.',
  '这条连音线嵌套超过两层（最多两层），没有绘制':
    'This slur nests more than two levels (two at most); it was not drawn',
  '多了一个 `)`（前面没有未闭合的 `(`）': 'Extra `)` (no unclosed `(` before it)',
  '连音线的 `(` 没有对应的 `)`，这条线没有绘制':
    'A slur `(` has no matching `)`; that slur was not drawn',
  '音符块与小节线块之间应只有一个空格': 'Use exactly one space between a note group and a barline',
  引号注释未闭合: 'Unterminated quote comment',
  '拍号/转调备注不能写在 `[` 后（会被当成跳房子番号）':
    'Time-signature / key-change notes cannot follow `[` (they would be read as a volta number)',
  '间奏标记 "{jz N}" 不能写在临时段（{bz}/{dsb}/{tp}）里':
    'Interlude marks "{jz N}" cannot appear inside temporary segments ({bz}/{dsb}/{tp})',
  '间奏标记 "{jz N}" 要紧跟在休止符后面，如 `0{jz 16}`、`8{jz 16}`':
    'An interlude mark "{jz N}" must directly follow a rest, e.g. `0{jz 16}`, `8{jz 16}`',
  '同一个休止符写了多个 "{jz N}"（以最后写的为准）':
    'Multiple "{jz N}" on one rest (the last one wins)',
  '间奏标记要写成 "{jz 16}"（拍数 + "}"）': 'Write interlude marks as "{jz 16}" (beat count + "}")',
  '替谱段 "{tp … }" 只能写在歌词行（`C:` / `C2:` / `C3:` …）里':
    'Substitute-score segments "{tp … }" belong on lyric lines (`C:` / `C2:` / `C3:` …)',
  '多余的 "}"（没有对应的 "{bz" 或 "{dsb"）': 'Extra "}" (no matching "{bz" or "{dsb")',
  '连音线 "(" 紧贴在音符后且带 "＋/－" 时，符号属于连音线（不是前一个音符的增时线）':
    'When a slur "(" directly follows a note with "＋/－", the sign belongs to the slur (not a previous-note lengthener)',
  '渐强/渐弱尚未用 "!" 结束就遇到新的记号（前一个将被替换）':
    'A new dynamic mark started before the previous one was closed with "!" (the previous one is replaced)',
  '"!" 缺少同一行内的起始记号 "<" 或 ">"（渐强/渐弱不能跨行）':
    '"!" has no matching "<" or ">" on the same line (dynamics cannot span lines)',
  '渐强/渐弱起止之间没有音符（起止落在同一音符），不会渲染':
    'No note between the dynamic start and end (both on the same note); nothing is rendered',
  '孤立的 "&" 符号（输入中未完成？）': 'Stray "&" symbol (unfinished input?)',
  '倚音内的 `&` 后要跟修饰符编码': 'In grace notes, `&` must be followed by a modifier code',
  '倚音内不支持的符号': 'Unsupported symbol inside grace notes',
  '倚音括号 "]" 未闭合': 'Grace-note bracket "]" is not closed',
  '跳房子 "[" 应写在小节线后（行首可直接写 `[`，不必加 `|/`）':
    'A volta "[" should follow a barline (at line start write `[` directly, `|/` is not needed)',
}

/** 带变量的告警：中文原句 → 正则捕获 + 英文模板（`$1` 起） */
const RULES: { re: RegExp; en: string }[] = [
  { re: /^旧乐器写法 @(.+)，建议改用 @(.+)@$/, en: 'Legacy instrument syntax @$1; prefer @$2@' },
  { re: /^无法识别的行 "(.*)"$/, en: 'Unrecognized line "$1"' },
  {
    re: /^第 (\d+) 段歌词里的替谱段不会生效：本谱没有任何反复记号$/,
    en: 'The substitute-score segment in lyric pass $1 will never apply: this score has no repeat marks',
  },
  { re: /^临时段 "\{(.+)\}" 不能嵌套在已有段内（已有 \{(.+)\}）$/, en: 'Temporary segment "{$1}" cannot nest inside an existing segment ({$2})' },
  { re: /^临时段 "\{(.+)\}" 未找到结束 "\}"$/, en: 'Temporary segment "{$1}" has no closing "}"' },
  { re: /^无法识别的符号 "(.)"$/, en: 'Unrecognized symbol "$1"' },
  { re: /^倚音不支持修饰符 "&(.+)"$/, en: 'Grace note does not support modifier "&$1"' },
  { re: /^倚音修饰符 "&(.+)" 要写在倚音音符之后$/, en: 'Grace modifier "&$1" must follow a grace note' },
  { re: /^间奏标记 "\{jz (\d+)\}" 不能写在临时段（(.+)）里$/, en: 'Interlude mark "{jz $1}" cannot appear inside a temporary segment ($2)' },
  { re: /^间奏标记 "\{jz (\d+)\}" 要紧跟在休止符后面，如 `0\{jz \1\}`、`8\{jz \1\}`$/, en: 'Interlude mark "{jz $1}" must directly follow a rest, e.g. `0{jz $1}`, `8{jz $1}`' },
  { re: /^同一个休止符写了多个 "\{jz (\d+)\}"（以最后写的为准）$/, en: 'Multiple "{jz $1}" on one rest (the last one wins)' },
]

/**
 * 把一条引擎告警（message 或 hint）翻成当前语言。
 *
 * @param zh 引擎给的中文原文
 * @returns 当前语言文本；没有对应译文时原样返回中文
 */
export function translateProblemText(zh: string | undefined): string | undefined {
  if (!zh) return zh
  // 中文界面下原样返回：引擎拼的就是中文，不必绕一圈（也让源码文本断言保持原样）
  if (getLocale().startsWith('zh')) return zh
  // 1) 本文件的静态整句表（引擎告警，逐句英译）
  const known = EXACT[zh]
  if (known) return known
  // 2) 目录里若也登记了同一句（例如 hint 与界面文案重合），用目录的
  const exact = t(zh)
  if (exact !== zh) return exact
  // 3) 带变量的告警按规则还原
  for (const { re, en } of RULES) {
    if (re.test(zh)) return zh.replace(re, en)
  }
  return zh
}

/** 展示行的位置前缀，如 `[第3行 第5列]`（`solve` 用同一套中英对照） */
export function problemPositionText(line: number, col: number): string {
  return t('[第{line}行 第{col}列]', { line, col })
}
