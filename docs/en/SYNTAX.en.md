# Script Syntax Guide (.jps jianpu scripts)

> **How should you read this guide?**
> · **First contact** (it's fine if you know nothing about scripts): read "Part 1 Five-Minute Quick Start" in order; every step gives code you can **paste as a whole block**, and you'll have a score by following along.
> · **You can already write it and want to look things up**: jump straight to "Part 2 Syntax Reference" and look symbols/fields up in the tables; when you need complete examples, see "Part 3 Collected Examples".
> · **Something is wrong**: see "Part 4 Errors and Troubleshooting", or click the problem hint bar in the editor (every error message carries the "correct way to write it").
>
> Companion document: "Help → User Manual" explains **how to use the interface** (new/open/preview/audition/export/settings); this guide explains **how to write scripts**.
> The script syntax is highly compatible with the original "Fanqie Jianpu" — `.jps` files exported from the original site can be pasted in directly (see "Appendix A").

---

# Part 1 Five-Minute Quick Start

## 1.1 What is .jps

`.jps` is a **plain-text** jianpu notation: a few "description header" lines carry the title/key/time signature, then `Q:` lines carry the notes and `C:` lines carry the lyrics.
One file is one score: no binary, no hidden format, and it can be edited in Notepad.

It has only two parts:

```
Description header (one field per line, letter + colon)   ← required
Body (Q: melody line / C: lyrics line, may be many lines) ← the content of the score
```

## 1.2 The smallest usable score

The 6 lines below are a complete score that renders and can be auditioned. **Select and copy them as a whole block first**:

```jps
V: 1.0
B: 最小示例
D: C
P: 4/4
Q: 1 2 3 4 ||
```

- `V:` version (always write `1.0`, required), `B:` title, `D:` key, `P:` time signature (required)
- `Q:` melody line: `1 2 3 4` are four notes (jianpu digits), `||` is the final barline

## 1.3 Running it in iJipu

1. Open iJipu (web version / desktop version / mobile app are all the same) → **by default the preview area is on the left and the code area is on the right**
   (to swap them: "Global Settings → Layout → Left/Right Arrangement").
2. Select all the content in the code area (`Ctrl+A`) and paste the block above into it (`Ctrl+V`).
3. The score reflows immediately. Click "**Audition**" → "Play" at the top and you can hear it.
4. Want to change something? Edit the digits directly: try changing `1` to `5`.

> If you can't see the code area on a phone, tap the "Code / Split / Preview" switch in the top bar, or turn the phone sideways.

## 1.4 Using it in an Obsidian note

Write a `jps` code block in a note; once the iJipu plugin is installed it renders as a score:

    ```jps
    V: 1.0
    B: 小星星（片段）
    D: C
    P: 4/4
    Q: 1 1 5 5 | 6 6 5 - ||
    C: 一 闪 一 闪 亮 晶 晶
    ```

(For plugin installation and usage see the notes in the plugin repository; the syntax is exactly the same as here.)

## 1.5 Adding things step by step

### Step 1: Add lyrics (`C:` line)

**One Chinese character per note** in the lyrics, aligned automatically; Chinese punctuation doesn't take a note slot and follows the character:

```jps
V: 1.0
B: 两只老虎（片段）
Z: 法国童谣 词曲
D: C
P: 4/4
J: 120
Q: 1 2 3 1 | 1 2 3 1 | 3 4 5 - | 3 4 5 - ||
C: 两 只 老 虎 两 只 老 虎 跑 得 快 跑 得 快
```

- `Z:` author and `J:` tempo (beats per minute) are both **optional**.
- One melody line can carry several lyric lines (write another `C:`). If you don't want a character under a note, write `@` as a placeholder.

### Step 2: Write durations (duration lines, dots, augmentation dashes, rests)

```jps
V: 1.0
B: 时值练习
D: C
P: 4/4
J: 88
Q: 1 2 3 4 | 5/ 6/ 7 1' - | 1. 2/ 3/ 4. | 0 5, 6, - ||
```

| Writing | Meaning | Beats (with 4/4 and 1 beat as the basis) |
|---|---|---|
| `1` | basic note | 1 beat |
| `1/` | one duration line (eighth note) | 1/2 beat |
| `1//` | two duration lines (sixteenth note) | 1/4 beat |
| `1.` | dot | ×1.5 (`1.` = 1.5 beats) |
| `1/` plus a `.` | `1/.` | 1.5 × 1/2 = 0.75 beat |
| `1 -` | augmentation dash (each one +1 beat) | 2 beats; `1 - - -` = 4 beats |
| `1'` / `1,` | high-octave dot / low-octave dot | does not affect duration |
| `0` | rest (visible) | 1 beat |

### Step 3: Add slurs, grace notes, ornaments

```jps
V: 1.0
B: 连音与倚音
D: C
P: 4/4
J: 88
Q: 1[65] ( 3 4 ) 5"渐强" | 6&tr 7 1' (y3/ 2/ 1/) ||
```

- `1[65]`: **leading grace notes** (play the two small notes 6 and 5 first, then land on 1); `1[h65]` is **trailing grace notes**.
- `( 3 4 )`: **slur** (spaces are required between the parentheses and the notes).
- `5"渐强"`: **annotation text** above the note; `6&tr`: **trill** (an ornament code starting with `&`).
- `(y3/ 2/ 1/)`: **equal-duration tuplet group** (the three notes split "the rest of this measure's duration" evenly; the number is marked on the arc).

### Step 4: Add repeats and volta brackets

```jps
V: 1.0
B: 反复与跳房子
D: C
P: 4/4
J: 100
Q: |: 1 2 3 4 | 5 6 7 1' |["1." 1 2 3 4 :|["2." 5 4 3 2 |] ||&fine
```

- `|:` `:|` repeat start / end; `["1." ...` is the first-pass volta bracket, `["2." ...` the second-pass volta bracket, and `|]` closes.
- `&fine` is drawn on the final barline (end-of-piece mark); the same family includes `&dc` (repeat from the beginning) / `&ds` (major repeat) / `&hs` (fancy S).

### Step 5: Multiple voices and instruments

```jps
V: 1.0
B: 多声部
D: C
P: 4/4
J: 96
Y: 钢琴
Y: 弦乐
Q1"主旋律": 1 2 3 4 | 5 6 7 1' | @弦乐@ 1' 7 6 5 | 4 - - - ||
C1: 一 二 三 四 五 六 七 八 九 十 百 千 万 里 江 山
Q2"伴奏": 8 8 8 8 |* 8 8 8 8 |* 8 8 8 8 |* 8 - - - |*
```

- `Q1:`/`Q2:` are voice numbers, and `Q1"主旋律":` names the voice; `C1:` holds the lyrics for that voice.
- `Y:` gives one instrument per line, **mapped to the voices in line order** (the first `Y` goes to Q1).
  The instrument name may be any patch name listed under "Global Settings → Sound Library" (`钢琴`, `长笛`, `弦乐合奏1`, `电钢琴`…),
  or you can write that patch's **number** directly (`Y: 21` is the accordion; the number is the one in front of the name in the sound-library list).
  Ethnic instrument names (`二胡`, `琵琶`, `古筝`…) are **imitations**: they map to the closest GM patch (e.g. `二胡` → 110 Fiddle),
  and they only take effect after you **first tick them under "Assign Patch → Ethnic Instruments (Imitated)"** — a name that isn't ticked won't be played as an imitation.
- `8` is a **hidden rest** and `|*` is a **hidden barline** — used to pad short voices so they line up (the accompaniment voice above uses them as placeholders).
- `@弦乐@` switches the instrument in the middle of a melody line, and `@@` switches back to the default instrument.

## 1.6 What to do when something is wrong

- The editor's **line-number gutter** turns red/yellow, and a "problem hint bar" appears below the cursor's line: it states **what is wrong** and **the correct way to write it**, and clicking it jumps to the error location.
- The three most common errors (see Part 4 for details): **a missing space between blocks**, **an unclosed quote**, **an unknown symbol**.
- **A measure whose beat count doesn't match the time signature** produces a **warning** (yellow, not an error): e.g. under `P: 4/4`, if a measure has only 3.5 beats, it reports "measure N has 3.5 beats in total, which doesn't match the time signature 4/4 (4 beats per measure)" and suggests how to fill it up. Warnings **don't affect preview or export**.
- No manual refresh after editing: the preview area reflows in real time.

---

# Part 2 Syntax Reference

> This part is **for looking things up**: symbol tables + field tables + edge-case notes. Every snippet can be pasted directly into a `Q:` line to try it out.

## 2.1 File structure

```
Description header (V/B/Z/D/P/J/Y/S, one per line, at least V/B/D/P)   ← start of the file, required
# comment line (starts with #, whole line ignored, may appear anywhere)
Q: melody line (note sequence, may be multiple lines / multiple voices)
C: lyrics line (lyrics, auto-aligned to the Q line above)
[fenye]                                              ← manual page break
# jps-config:{...}                                   ← page-settings line written by the program (do not edit by hand, see 2.14)
S: end-of-score notes (may be multiple lines, supports \n line breaks)
```

## 2.2 Description header (one field per line)

| Letter | Meaning | Example | Required |
|---|---|---|:--:|
| `V` | version number | `V: 1.0` | ✅ |
| `B` | title (may appear several times: the first is the main title, the rest are subtitles) | `B: 排排坐` | ✅ |
| `Z` | author (may appear several times; shown on the right side of the description header) | `Z: 佚名 词曲` | |
| `D` | key (uppercase letter, may carry `#`/`$` for sharp/flat; the accidental may also be written before the letter) | `D: C` / `D: F#` / `D: $B` | ✅ |
| `P` | time signature (`/`-separated; several allowed: auxiliary time signatures go in parentheses) | `P: 4/4` / `P: 6/8 (2/4)` | ✅ |
| `J` | tempo (a number = beats per minute; text is also allowed and is displayed under the time signature) | `J: 96` / `J: 欢快地` | |
| `Y` | default instrument (**one per Y line**; with multiple voices they map to the voices in line order) | `Y: 钢琴` | |
| `S` | end-of-score notes (may appear several times; rendered below the body on the **last page**; supports `\n` for manual line breaks; each line may start with an alignment marker `<` left / `^` center / `>` right; no marker means right-aligned) | `S: 第一段\n^第二段` | |

- In the editor, **pressing a letter at the start of a line** inserts the matching command header: `v` `b` `z` `d` `p` `j` `y` `s`, plus `q` (melody line) / `c` (lyrics line).
  Either case works; what is inserted is always the uppercase header (pressing `q` gives `Q: `).
- The **default position** of each line (layout with empty settings): `B:` title/subtitle sit centered against the top edge of the description header; `Z:` author sits in the **bottom-right corner**;
  `D:`+`P:` (key and time signature, on the same line) and `J:` (tempo, on the next line) sit in the **bottom-left corner**; `Y:` instruments follow below the title, centered.
  See §2.14 "Default layout of the description header" for details.
- The **default position of `S:` end-of-score notes = the bottom-right corner, tight inside the margins** (adj630/adj630b): the whole block is **right-aligned** to the right margin (with several paragraphs,
  and with every auto-wrapped sub-line of an over-wide paragraph, the right edge sits on the same line), and vertically it goes **bottom-up** — **the last line hugs the bottom margin line** (text bottom 2px from the line),
  and each line above follows (line spacing = notes font size × 1.4). **Change either margin line and the whole block moves with it** (`margin_right` / `margin_bottom`).
  For scores where you dragged it in the preview (leaving `notes_i` in `metaPos`), the block is offset to where you dragged it; "Restore defaults" puts it back in the bottom-right corner.
- **Per-line alignment (adj1357)**: each line of `S:` (including lines split by `\n`) may begin with a direction marker —
  `<` left-aligned, `^` centered, `>` right-aligned. **A line without a marker stays right-aligned** (the old behavior).
  The marker applies only to that line and is not rendered; spaces between the marker and the text are optional (they are ignored).
  Example: `S: <左对齐\n^居中对齐\n>右对齐\n默认（也是右对齐）`. When a line wraps, every sub-line follows that line's alignment;
  a centered line is centered between the left and right margins, and a left-aligned line starts at the left margin.
  Note: there is **currently no escape** for body text that genuinely starts with `<`, `^` or `>` (the first such character is taken as the marker).
  The marker must be the first character right after `\n`: write `S: 第一段\n<第二段` (no extra space after `\n`, otherwise that space becomes part of the text).

## 2.3 Melody lines and lyrics

| Writing | Meaning |
|---|---|
| `Q: 1 2 3 4 \|` | single-voice melody line |
| `C: 一 二 三 四` | lyrics line (attaches to the previous `Q:` of the same voice; one melody line can carry several `C:` lines) |
| `Q1:` / `Q2:` | voice number (lines with the same number form a multiple-voice block) |
| `Q1"女声":` | with a voice name |
| `C1:` / `C2:` | lyrics for the corresponding voice |

Lyrics rules:

| Writing | Meaning |
|---|---|
| Chinese character / letter | one character per note; `~` squeezes two characters onto one note (e.g. `五~六`) |
| `@` | **skip** one note (no character written there) |
| punctuation such as `，。、！？` | recognized automatically, **takes no note slot**, rendered right after the preceding character |
| `-` (at an augmentation dash) | no need to write `@`; augmentation dashes never take characters anyway |

Spaces inside a lyrics line are only for readability: **lyric slots** (one character, one syllable, or one `@`) may be separated by spaces or not. Formatting normalizes them to "one space between slots", while `~` stays inside the same slot (so `五~六` is never split apart).

## 2.4 Notes and symbols

**Note block**: a digit together with every modifier after it (octave dots, accidentals, duration lines, dots, grace-note brackets) counts as **one block**, and **no spaces are written inside a block**.

| Symbol | Meaning |
|---|---|
| `1`–`7` | note (do re mi fa sol la si) |
| `0` | rest (visible) |
| `8` | hidden rest (occupies a slot but isn't drawn; used to pad multiple voices) |
| `9` | rhythm symbol (X) |
| `'` | high-octave dot (may be several: `1''`) |
| `,` | low-octave dot (may be several: `1,,`) |
| `#` `$` `=` | sharp / flat / natural, **always written after the digit** (`1#` `2$` `3=`) |
| `-` | augmentation dash, each one +1 beat (`1 - - -` = 4 beats) |
| `/` | duration line, n of them = 1/2ⁿ beat (`1/` eighth, `1//` sixteenth) |
| `.` | dot, ×1.5; two dots = ×1.75 (`1..`) |
| `(1)` | **junction point of slurs**: a single note wrapped **tightly** by `(` and `)` ⇒ it **ends the previous slur and starts the next one at the same time** (see 2.7). The difference from a slur `( 1 2 3 )` is exactly whether the parentheses are **tight against** the note |

## 2.5 Grace notes

| Writing | Meaning |
|---|---|
| `3[2/]` | **leading grace notes**: play the grace notes first, then land on the main note |
| `3[h2/]` | **trailing grace notes**: the main note sounds first, the grace notes come last |
| `3 -[h5/]` / `3.[h5/]` | trailing grace notes written **after the augmentation dash / dot** (on the score they are drawn after those elements) |
| `3[3/2/]` | multiple grace notes: the group duration is **split evenly** inside the group |

**Duration rules (adj489; revised per the user's specification in adj505/adj507/adj623/adj624)**:

1. **Short grace notes** (the brackets contain duration lines): **group duration = main-note factor × grace-note factor** (adj507), then capped at `body ÷ 2` (adj624)
   — the grace notes' length follows the main note (write `[2/]` the same way, and a 1-beat vs. a 1/2-beat main note sound completely different).
   - **Main-note factor**: **body = 1 beat → `1`**; **body < 1 beat → `1/2`**.
     The "body" here **excludes augmentation dashes and dots** (the user's convention in adj624): `3 -` (2 beats) and `3.` (1.5 beats) both count as a body of 1 beat.
   - **Grace-note factor**: 1 duration line → `1/4`; 2 → `1/8`; **≥3 → `1/16` (capped)**.
   - **Cap (adj624)**: **when the main note's body < 1/2 beat, the grace-note duration = half of the body** ⇒ grace notes always fit inside this note.
   - All grace notes in the group **split** the group duration evenly (when the duration-line counts differ, the largest is used, conservatively).
   - `3[2/]` (body 1 beat) = **1/4 beat** → the main note keeps 3/4 beat.
   - `3/[2/]` (body 1/2 beat) = **1/8 beat** → the main note keeps 3/8 beat (**half of the previous case**).
   - `3//[2/]` (body 1/4 beat) = **1/8 beat** (= half the body; the cap starts to apply); `3///[2/]` = **1/16 beat**;
     `3////[2/]` = **1/32 beat**.
   - `3[2//]` = **1/8 beat**; `3/[2//]` = **1/16 beat**; `3[2///]` = **1/16 beat** (capped) — the grace-note factor still multiplies as before.
   - The cap and the grace-note factor coexist: with a body of 1/8 beat, 1 and 2 duration lines give the same value as the cap (1/16 beat) ⇒ **both are 1/16 beat**,
     and only 3 lines get shorter (**1/32 beat**).
   - `3 -[2/]` / `3.[2/]` (augmentation dashes and dots **are not counted in the body**) = still a body of 1 beat → **1/4 beat**.
   - `3[3/2/]` = group duration 1/4 beat, 1/8 each; `3[2/1/2/]` = group duration 1/4 beat, 1/12 each.
2. **Long grace notes** (no duration lines in the brackets): they take from the **main note's body** (the digit + dot, **excluding augmentation dashes**) —
   **with a dot → 2/3, without a dot → 1/2**; split evenly inside the group (several long grace notes **share** this single portion).
   - `3[2]` (1 beat) body 1 beat → grace 1/2, main 1/2.
   - `3.[2]` (1.5 beats) body 1.5 beats → grace **2/3 × 1.5 = 1 beat**, main 1/2 beat.
   - `3 -[2]` (2 beats) body **1 beat** (dashes not counted) → grace 1/2 beat, main 3/2 beats.
   - `3[32]` two grace notes share 1/2 beat (1/4 each).
   > Only with `.` does 2/3 apply; **augmentation dashes are not counted in the body**. The engine's duration convention is "the dot acts on the whole,
   > including augmentation dashes" (`3. -` = 3 beats, not 2.5),"body" = the engine duration with augmentation dashes zeroed out.
3. **Where the duration comes from (adj623, the user's specification)**: a grace-note group's duration is **carved only out of this note's own duration** — the total duration is conserved,
   the measure's total length and the start of later notes don't move (nothing is borrowed from neighbouring notes).
   - **Leading grace notes** (short/long **under the same convention**): they take the **beginning** of this note; the main note's sounding duration = this note's total duration − the group duration.
   - **Trailing grace notes**: they take the **end** of this note (when written after `-`/`.`, the **position** is after that segment, but the **duration is still computed from the body**).
   - Short and long grace notes and **leading and trailing grace notes all use the same ruler** (adj624): the duration is computed from this note's body only, regardless of "leading/trailing".
   - By the duration rules above, the group duration is **naturally ≤ this note's duration** (short grace notes ≤ half the body, long grace notes ≤ the body)
     ⇒ **it always fits**: nothing is borrowed from the previous or next note, the measure is never stretched, and the main note is never squeezed down to 0 beats.
   - The old convention (adj489/adj508), "a short leading grace note borrows from the previous note and steals ahead of the beat", is **obsolete**.
4. **Placement (adj623)**:
   - **Leading grace notes → start on this note's beat**, and the main note **shifts back** after the grace note (long and short grace notes **under the same convention**).
     Example: `1 3[2/] 1` ⇒ the previous 1 sounds for a full 1000 ms, the grace note 1000–1250, **the main note 3 shifts to 1250–2000** (still 1 beat in total);
     `1 3[2] 1` ⇒ the previous 1 sounds for a full 1000 ms, the grace note 1000–1500, the main note 1500–2000.
   - **Trailing grace notes → played in turn at the end of this note** (including augmentation dashes/dots); `3 -[h5/]`: the main note sounds for a full 1.75 beats, and the last 1/4 beat plays the grace note.
5. **Velocity (adj505; the convention is unchanged after adj623)**: **short grace notes** take **90%** velocity and a slightly weaker attack (the old reason was "they don't fall on a strong beat";
   short leading grace notes now start on the beat too, but this velocity rule **stays**); **long grace notes** keep their velocity. Leading and trailing grace notes use the same ruler.

(The old rule for `3[3/2/]` was "1/4 + 1/4 grace notes, the main note keeps 1/2 beat" — adj489 changed it to "**1/4 group duration split evenly**" → 1/8 + 1/8, the main note keeps 3/4; the playback duration of existing .jps files changes, but the score layout is unaffected. The old rule's "alarm when Σ > main note" has also been removed, replaced by carving out of this note's own duration.
adj505 then changed **long grace notes** from "main note's total duration / 2" to "body × (2/3 with a dot / 1/2 otherwise)" — so `3.[2]` went from "3/4 beat each" to "grace 1 beat, main 1/2 beat", and `3 -[2]` with an augmentation dash went from "1 beat each" to "grace 1/2 beat, main 3/2 beats".
adj507 changed **short grace notes** to "main-note factor × grace-note factor" — so `3[2/]` is back to "grace 1/4, main 3/4" (same as adj489), and when the main note **has a duration line** it halves: `3/[2/]` = "grace 1/8, main 3/8".
adj623 changed **leading grace notes** from "borrow from the previous note and steal ahead of the beat" back to "**take from this note's own duration**" — so `1 3[2/] 1` went from "previous note 750 ms, grace 750–1000, main 1000–2000" to "**the previous note sounds a full 1000 ms**, grace 1000–1250, main 1250–2000"; **long leading grace notes and trailing grace notes behave unchanged**, they now just follow the same convention as short leading ones.
adj624 then added a cap to **short grace notes**, "**when the body < 1/2 beat, the grace note = half the body**" — so `3///[2/]` went from "grace 1/8 + main 0 (the whole note eaten up)" to "grace 1/16 + main 1/16"; `3//[2/]`, `3[2/]`, `3 -[2/]` etc. **behave unchanged**, and "the body excludes augmentation dashes and dots" was nailed down (`3 -[2/]` still counts as a 1-beat body = 1/4 beat).)

**Relationship with slurs (adj504)**: when the note carrying grace notes is the same pitch as the following note and they are slurred —
- **Leading grace notes** (`(3/[3/5/] 3)`): the second 3 is **extended** (no re-attack). The merge only lengthens the main-note event; the grace notes at the beginning are unaffected.
- **Trailing grace notes** (`(3[h5/] 3)`): **no merge**; the second 3 is attacked as usual. Trailing grace notes occupy the **tail** of the main note, so lengthening the main note would cover them and make them sound like "a quick interruption inside a long note".

### 2.5.1 Modifiers on the grace notes themselves (adj632 / adj633)

Inside the grace-note brackets, **after a particular grace-note digit**, you can attach one more modifier — the syntax comes from the same family as the main note's `&` codes:

| Writing | Meaning | Where it is drawn |
|---|---|---|
| `6/[5/&tu]` | adds a **tongue** to that grace note (bold **T**) | **directly above** that grace note |
| `6/[5/&die]` | adds a **stacked note** to that grace note (bold **又**; playing = upper neighbour → main, see 2.6) | **directly above** that grace note |
| `6/[5/&da]` | adds a **tap** to that grace note (bold **扌**; playing = main → lower neighbour → main, see 2.6) | **directly above** that grace note |
| `2[3/&sby]` | adds an **upper mordent** to that grace note (2.5 teeth) | **directly above** that grace note |
| `2[3/&xby]` | adds a **lower mordent** to that grace note (with a vertical stroke) | **directly above** that grace note |
| `2[3/&sby+]` | adds a **long upper mordent** to that grace note (double upper mordent, 3.5 teeth) | **directly above** that grace note |
| `2[3/&xby+]` | adds a **long lower mordent** to that grace note (double lower mordent, 3.5 teeth) | **directly above** that grace note |
| `6/[5/&shy]` | adds an **upward glissando** to that grace note (arc + arrow) | on the **left side** of that grace note (consistent with the main note) |
| `6/[5/&xhy]` | adds a **downward glissando** to that grace note (arc + arrow) | on the **left side** of that grace note (consistent with the main note) |

1. **The shapes are the same as the main note's codes of the same name**; every size **scales down proportionally with the grace note** (adj632/adj632b/adj633, three different conventions):
   - **The three text marks above** (`&tu`/`&die`/`&da`): font size = **that grace note's font size × 10/18** — the **same ruler** as the main note's marks
     (a main-note mark's font size is already `10/18 × main-note font size`), so the mark shrinks with the grace note and never ends up "bigger than the grace note".
   - **The four mordents above** (`&sby`/`&xby`/`&sby+`/`&xby+`, adj633): they use the **same vector graphic** as the main note,
     with the ink width computed by the **same ratio** of "**mordent : owning note**" — for a main note `9 × (font size/18)` for the plain mordent and `13.5 × (font size/18)` for the long one;
     for a grace note you just substitute the **grace-note font size** ⇒ a mordent on a grace note is exactly half the size of the one on the main note (the same proportion as the font size).
   - **The two on the left** (`&shy`/`&xhy`): the graphic is **the same height as the grace-note digit**, vertically **flush** with the digit (same top, same bottom), and its right edge **hugs** the left side of the digit
     (adj636c: the user asked "same as the main note, move the glissando to the left" — only to the left of the note does the mark read as "sliding into this note").
2. **With several grace notes the modifier hangs on the one immediately next to it**: in `6/[5/&shy2/]` only 5 gets the glissando.
   **Above** marks push the **next grace note** aside, and **left-side** glissandi push the **group's left edge** (plus this note's slot) aside, so they never press on a neighbouring digit or the main note.
3. **Only the 9 above are supported**. Velocity, trill, and standalone marks such as `&zkh`/`&ykh`/`&hx` are **not supported on grace notes**
   (a grace note is only half the size of a main note and they are packed in groups; piling these marks on would inevitably squeeze against the main note's own marks) —
   writing them produces a **warning**, they are never dropped silently.
4. The code must directly follow **that grace-note digit** (writing it before the digit, like `1[&tu2/]`, produces a warning).
5. Only `&tu`/`&shy`/`&xhy` — these 3 — **affect the score alone**: they don't change the playing duration;
   the 4 **mordents** (`&sby`/`&xby`/`&sby+`/`&xby+`) and the **tap `&da` / stacked note `&die`** **do change playback**,
   see the two rules below (a performance-type ornament on a grace note always "uses the same plan as the main note, with durations scaled down proportionally").

**Playing performance-type ornaments on grace notes (adj633 / adj635)** — the user's convention: "**a grace note's performance follows the main note's; only the durations shrink proportionally**":

1. The ornament's **plan itself is computed for the main note**: `P` is the main note (its sounding duration after the grace notes are subtracted), and the auxiliary-note durations and the budget rule
   "the ornament takes at most P/2" are **exactly the same** as for the mark of the same name on a main note ⇒ the shape of the playing matches the main note
   (mordent main→neighbour→main, tap main→neighbour→main, stacked note neighbour→main).
2. Then **every step duration in that plan is multiplied by one ratio** `k = that grace note's sounding duration ÷ P` — it simply gets faster proportionally;
   the steps add up to exactly that grace note's duration ⇒ the grace note **takes no extra beats** (the duration still comes out of the main note, see 2.5 rules 1–4).
3. The neighbour note is the diatonic second of **that grace note's scale degree** (no inherited accidentals; `7` wraps up an octave, `1` wraps down an octave);
   the velocity follows the short grace note's 90% (long grace notes unchanged), the same convention as the main note "use the main note's own velocity".

```jps
V: 1.0
B: 倚音自身的修饰符（adj632 / adj633）
Z: 示例
D: C
P: 4/4
Q: 6/[5/&tu] 1/ 6/[5/&die] 2/ 6/[5/&shy] 3/ 6/[5/&xhy] 4/ |
Q: 2[3/&sby] 2[3/&xby] 2[3/&sby+] 2[3/&xby+] |
Q: 6/[5/&shy2/] 1/ 3[h5/&xhy] 2/ 3[2/&da] 1/ | 6/[5/&tu] 1/ 3[h5/&xhy] 2/ 3[2/&da] 1/ |
```

## 2.6 Ornaments and Markings

**`&` codes** (written after a note, as a standalone block) — they share the same source as autocomplete and the input bar:

| Code | Meaning |
|---|---|
| `&tr` / `&cy` / `&cy+` | trill: `&tr` with a wavy line, `&cy` with only the tr text, `&cy+` with an added fine dense wavy line |
| `&bc` | **tenuto**: a short horizontal line above the note (adj496 correction: previously mis-described as "mordent (line)"; it is not a mordent) |
| `&zy` / `&dy` / `&yc` | trill mark (triangle + line) / detached note (solid triangle) / staccato (dot + arc) |
| `&sby` / `&sby+` | upper mordent (2.5 teeth / lengthened 3.5 teeth) |
| `&xby` / `&xby+` | lower mordent (with a vertical stroke / lengthened 3.5 teeth) |
| `&shy` / `&xhy` | upward slide / downward slide (an arc, **drawn on the left side of the note** — a mark that slides into this note is written to the left of the note) |
| `&tu` / `&ku` | tonguing (bold **T** / **K** above the note) |
| `&da` / `&die` | da-yin (**扌**) / die-yin (**又**) — traditional ornaments of the bamboo flute and hulusi, **they change the performance**; see 2.6 "Performance of da-yin / die-yin" |
| `&pp` `&p` `&mp` `&mf` `&f` `&ff` `&fff` | dynamics (very soft → strongest), shown in italics above the note |
| `&sf` / `&fp` / `&sfp` | sforzando / forte-piano / sforzando-piano |
| `&rit` | ritardando |
| `&zkh` / `&ykh` | left / right bracket marks (**standalone marks**, they take width and do not attach to a note, e.g. `&zkh 6 6-&ykh`) |
| `&hx` | **breath (breathing) mark**: a standalone mark that takes width; during performance it silences 1/4 of the **previous note**'s total duration (at most 1/2 beat) |

> Barline modifiers also include `&fine` (end of piece) / `&dc` (repeat from the beginning) / `&ds` (jump to the segno) / `&ty` (big jump) / `&hs` (the segno) — see 2.8.
> An `&code` has **no** `-`: the `-` in `&sby- 2` is the **note's augmentation dash** (the code is still `&sby`); to lengthen it, write `+`.
> An `&code` may be written **after** the note block (digit + modifiers + grace-note brackets): `3&sby` is equivalent to `3[2/]&sby`.
> Among them, `&tu`/`&die`/`&da`/`&shy`/`&xhy` and the 4 mordents `&sby`/`&xby`/`&sby+`/`&xby+`
> can also be written **inside grace-note brackets** (acting only on that one grace note, e.g. `6/[5/&tu]`, `2[3/&sby]`) —
> see 2.5.1 for the position and size rules.

### Performance duration of mordents (adj502, user specification)

**A mordent's duration comes from the same source as grace notes: it is "apportioned" out of the main note, and the total duration is conserved**. The difference is the direction of attack —
**a mordent starts on the main note** (play the main note first, then alternate), whereas a grace note **plays the ornamental note first and then enters the main note**.

| Symbol | Play order | Occupation | Each short note |
|---|---|---|---|
| `&sby` single upper mordent | main → upper neighbor → main | ≈ P/4 | P/8 |
| `&xby` single lower mordent | main → lower neighbor → main | ≈ P/4 | P/8 |
| `&sby+` double upper mordent | main → upper neighbor → main → upper neighbor → main | ≈ P/2 | P/8 |
| `&xby+` double lower mordent | main → lower neighbor → main → lower neighbor → main | ≈ P/2 | P/8 |

1. `P` = **the main note's duration as written in the score** (including augmentation dashes/dots); each short note = `P/8`, clamped between **45–110ms**.
   Thus a single mordent takes P/4 and a double mordent takes P/2, while the two have the **same alternation speed** (the double merely alternates one extra time).
2. **The faster the tempo, the tighter** (`P/8` is computed per beat); **on long/dotted notes the short notes no longer grow** (cap 110ms) ⇒ the proportion naturally becomes smaller (about 5% on a whole note).
3. **It does not steal too much**: the ornamental part takes at most `P/2` ⇒ the main note keeps at least half, and **the accent stays on the main note** (the opposite of "a long appoggiatura on a strong beat").
   On extremely short notes a **double mordent is automatically downgraded to a single mordent**.
4. **The neighbor is the diatonic second within the key** (following the key signature), and it **does not inherit the main note's accidental**: the upper neighbor of `#4&sby` is `5`, not `#5`;
   the upper neighbor of `7` is raised an octave (`1'`), and the lower neighbor of `1` is lowered an octave (`7,`). For a chromatic neighbor, write the actual note.
5. When coexisting with **grace notes**: play the grace notes first, then alternate at the start of the main note (the mordent's budget is apportioned within "the remaining duration after subtracting the grace notes").
   A mordent can also be written directly on a **grace note** (`2[3/&sby]`) — then it follows the same plan as the main note, only its duration is shortened proportionally;
   see 2.5.1 "Performance of performance-type ornaments on grace notes".
6. Relation to **slurs** (adj503, two cases):
   - **A note carrying a mordent cannot itself merge into the previous one** — it must re-attack and alternate (the second 5 in `(5 5/&sby)` must sound);
   - **A following same-pitch note may merge into the note carrying the mordent** — what merges is the "held main note" stretch, and the alternation short notes at the beginning are unaffected.
     Example: in `(5/&sby 5)` the second 5 is **lengthened** (it does not re-attack); the audible result is "alternate once, then hold".
7. If modern notation writes the mordent out as actual notes (e.g. thirty-second notes), they are played exactly as written — without `&sby` nothing is triggered.

### Performance of da-yin / die-yin (adj635, user explanation)

Traditional ornaments of the bamboo flute and hulusi; **the core idea is to ornament the main note with an extremely short auxiliary note** — `&da` is da-yin (downward) and `&die` is die-yin (upward):

| Symbol | Play order | Occupation | Each auxiliary note | Purpose of the mark |
|---|---|---|---|---|
| `&die` die-yin | upper neighbor → **main** | ≈ P/16 | `P/16` | "presses down from above" before the main note, a soft elasticity |
| `&da` da-yin | **main** → lower neighbor → main | ≈ P/8 (two short notes) | `P/16` | **separates** two identical notes, "the sound breaks but the sense continues" |

1. In both techniques the **auxiliary note is "tiny"**: `P/16`, clamped between **30–70ms** — **half the order of magnitude** of a mordent's short note (`P/8`, 45–110ms)
   (the user's words: "the auxiliary note takes an extremely small duration; otherwise it sounds dragged out and becomes an ordinary grace note").
   `P` = the main note's **sounding duration** (the remainder after subtracting grace notes).
2. **Total duration is conserved and at most `P/2` is taken** (the same invariant as mordents): auxiliary note + shortened main note = the original duration ⇒ no beat is consumed and subsequent notes do not move;
   on extremely short notes it is compressed proportionally, with "fitting it in" taking priority.
3. **Die-yin's upper neighbor occupies the start of this note**, and the main note is pushed later (the same rule as a pre-grace note; it **does not borrow from the previous note**);
   **da-yin starts with a short attack on the main note** (first "strike" this note, then fall to the auxiliary note), so its first short note is the main note itself.
4. **The neighbor is the diatonic second within the key** (same as mordent rule 4): it does not inherit the main note's accidental; `7` is raised an octave and `1` is lowered an octave.
   Example (key of C): `1&die` ≈ a very fast `2 → 1`; `1&da` ≈ `1 → 7 → 1` (the middle 7 is extremely short).
5. **Relation to slurs**: a note carrying da-yin/die-yin **cannot itself merge into the preceding** same-pitch note — the very purpose of da-yin is "to separate two identical notes"
   (both 1s in `(1&da 1)` must sound); when a following same-pitch note merges into a decorated note, what merges is the "held main note" stretch.
6. **Only one is honored**: when a mordent and da-yin/die-yin are both written on the same note, one is chosen in the order **mordent → da-yin → die-yin** (they do not stack).
7. It can also be written on a **grace note** (`6/[5/&die]`, `3[2/&da]`): it follows the same plan as the main note, only its duration is shortened proportionally,
   the same rule as a mordent on a grace note (see 2.5.1).

```jps
V: 1.0
B: 打音与叠音（adj635）
Z: 示例
D: C
P: 4/4
Q: 1&die 2 3&da 3 | 5&die 5&da 6 7 |
```

### Performance of slides (adj636, user explanation)

The biggest difference between slides (`&shy` upward slide / `&xhy` downward slide) and the previous two types is that **they are "linear"** — the user explained:
"die-yin and da-yin are 'point-like' fast ornaments, whereas a slide is 'linear', relying on the finger gradually rolling or smearing over the tone hole,
letting the pitch transition smoothly with no break in between".

**Where the mark is written and where it slides to (user's rule)**: both marks are treated as "**sliding into this note from the note above/below**" —
`&shy` always slides into the marked note **from below**, and `&xhy` always slides into it **from above**;
**the mark is drawn on the left side of the note** (a mark that slides into this note only reads correctly when written to the left of the note).
The starting point is this note's **diatonic second** neighbor in the direction of the slide (the same neighbor rules as mordents/da-yin/die-yin, including octave wrapping):

| Symbol | Performance (C major example) | Audible effect |
|---|---|---|
| `&shy` upward slide | `6&shy` = **5 → 5# → 6** | "climbs" up from below |
| `&xhy` downward slide | `5&xhy` = **6 → 5# → 5** | "drops" down from above |

1. **A continuous half-step-by-half-step glide**, not a direct jump to this note — the user's example is exactly "a continuous gradual process such as `5 → 5# → 6`".
2. **Each step's duration = `clamp(P/8, 30, 60)ms`**, and the whole glide **takes at most `P/2`** (the same budget invariant as ornaments)
   ⇒ "gradual and slow" but not dragging; the note's own pitch is held for at least half.
3. **It changes no note's duration**: the glide occupies only the **beginning** of this note, and after reaching this note's pitch it is held until the note ends
   ⇒ the start of subsequent notes and the beat positions of the whole piece do not move.
4. **The neighbor is the diatonic second within the key** (same as 2.6 mordent rule 4: no inherited accidental; `7` is raised an octave, `1` is lowered an octave);
   it also holds for the very first note of the score (the starting point is determined only by "direction + diatonic second" and does not depend on the previous note).
5. **Relation to slurs**: a note carrying a slide **cannot itself merge into the preceding** same-pitch note (merging would erase the glide).
6. **When written together with point-like ornaments**: **the point-like ornament wins** (`3&da&shy` plays da-yin and does not stack the slide).
7. **It can also be written on a grace note** (`6/[5/&shy]`): it follows the same plan as the main note, only its duration is shortened proportionally,
   the same rule as mordents/da-yin/die-yin on grace notes (see 2.5.1).

```jps
V: 1.0
B: 滑音（adj636）
Z: 示例
D: C
P: 4/4
Q: 5&shy 6 5&xhy 3 | 2&shy 3&xhy 1 2 |
```

**Other marks**:

| Syntax | Meaning |
|---|---|
| `1"文字"` | note annotation: shown **directly above** the note (small gray text; spaces are written as `_`) |
| `1"文字"+` / `1"文字"-` | annotation **raised / lowered**, 2px per level (may be repeated) |
| `<` / `>` | crescendo / decrescendo start (written after the note; it begins at the middle of that note) |
| `!` | crescendo/decrescendo **end** (written after a note, or after `-` / `.` → it ends at that element's right edge) |
| `<+` / `>++` | raises the crescendo/decrescendo mark, 2px per level (**only `+`, no `-`**) |

> **Formatting rule (2026-11-26)**: `<`/`>` are **start points** and must be written after the element where the crescendo begins; `!` is an **end point**
> and must be written after the last sounding element (note / augmentation dash / dot). Formatting moves a start point mistakenly written after an augmentation dash back behind the note
> (`6---<!` → `6<---!`) and makes `!` hug the last element (`6<--- !` → `6<---!`).
> The raise amount `+` belongs to the mark itself and **moves together with the mark**: `6--- <+++` → `6<+++ ---` (one space is inserted between `+` and `-`,
> consistent with the main loop's "break the line at a sign change"); a grace-note block also counts as part of the note block, so the mark lands after the grace notes: `7[6/]--- <+++` → `7[6/]<+++ ---`.
> The reason is that `!`'s end point is decided by **the character immediately before it**: when it lands after `<` it is treated as "after a note", start and end on the same note ⇒ zero-duration warning.
> The slur `)` behaves the same way: move the last note's augmentation dash/dot outside the parenthesis and add a space (`7-- )` → `7) --`).
> **Reflow (`reflowJps`) uses the same set of rules** — it reassembles the source from tokens and also calls the same normalization function at the end,
> so "reflow" and "format on blur" produce identical output (the user pointed out in 2026-11-26 that reflow turned back into the old form).

> **Who does `-` belong to?** (the most easily missed pitfall)
> At a **note, `-` is always an augmentation dash**; only when written **inside a mark's own territory** does it mean "lower":
> the `-` in the slur `(- 2 3)`, in the volta bracket `\|[-"1."`, and in the note annotation `1"注"-` belongs to each of those marks;
> crescendo/decrescendo and `&` codes **have no `-`** — in `3<- 4` it is note 3's augmentation dash.

## 2.7 Slurs and slur groups

| Syntax | Meaning |
|---|---|
| `( 1 2 3 )` | slur (can nest, cross measures, cross lines; **there is a space** between the parentheses and the notes) |
| `( (+ 2 3 ) 4 )` | `(+` raises the line's height, 2px per level (multiple `+` allowed) |
| `( (- 2 3 ) 4 )` | `(-` lowers the line's height, 2px per level (**here the `-` belongs to the slur** and does not lengthen the previous note) |
| `(y3/ 2/ 1/)` | **equal-duration slur group**: the notes in the group **share equally the duration occupied by the group**; the number of notes is marked on the arc |

**Connection point `(X)`** (`adj321`; the user repeatedly stressed this, **it is not a "virtual note" — that wording is obsolete**):
when `(` and `)` **hug** the same note (e.g. `(2)`), that note is the **connection point of two slurs**:
it **ends the previous slur** and at the same time **starts the next slur**.

```text
Q: (1 - (2) - | 3) --- |      ← (2) 是连接点：1→2 一条、2→3 一条，共两条线
```

- The **criterion** is "is there still an unclosed `(` outside": if yes ⇒ it is a connection point; if no (a lone `(2)`) ⇒ **nothing is drawn**;
- **Real nesting** requires **≥ 2 notes** in the inner layer: `(1(2 3))` ⇒ outer `1→3` + inner `2→3` (the inner layer has 2 notes and does not trigger a connection point);
- A connection point is **not** subject to the "slur rendering nesting-depth limit" (`adj321b`) — it is **semantics**, not decoration, so it still holds in deep nesting;
- **Performance** follows the same rule as ordinary slurs: only when the **pitches are the same** on both sides of the connection point do they merge into one long note (attacked once, durations added).

**⚠ Parentheses must be paired, and nesting is at most two levels** (`adj973`, a rule established after the user reported it on 2026-10-18):

Slurs **nest at most two levels** (the first and second levels are drawn); deeper ones are **not drawn**. This used to be **silent**
(the score looked like "two lines were missing" with no hint at all) — now **a warning is given in the problems bar**, pointing out **which `(`** it is:

| Syntax | What happens |
|---|---|
| `(1 (2 3) 4)` | ✅ two levels, normal (both outer and inner are drawn) |
| `(1 (2 (3 4) 5) 6)` | ⚠️ the third level is not drawn ⇒ warning "this slur is nested more than two levels (two at most) and was not drawn" |
| an extra `(` in the previous line (e.g. `Q: (7/ 7/ \|` with no balance later) | ⚠️ the inner layers get pushed entirely to the third level ⇒ two warnings + "`(` has no matching `)`" |
| an extra `)` (with no unclosed `(` before it) | ⚠️ warning "an extra `)`"; if you really want a "cross-volta continuation", see the item above (the start point must first cross the bracket's starting line) |

**Troubleshooting order**: first look at the **line and column** the warning points to (the warning points at that parenthesis), then count the `(` and `)` on that line —
**"it looks like one or two slurs were not drawn" is almost always one parenthesis written twice or missed**, not a rendering problem.

**Continuation across volta brackets (`adj651`)**: when a slur's **start point is before the volta bracket's starting barline and its end point is that bracket's first note**,
then for the first note of the following brackets you only need to write an **isolated `)`** (with no unclosed `(` before it), and it will **connect back to the same slur's start point**
(several brackets share the same starting note; in notation this is "this note is carried over from the previous bracket"):

```text
Q: 1 2 (5 |["1." 5) 6 |]["2." 5) 7 |]["结束句" 5) 1 ||      ← 三条线同一个起音（那个 5）
```

- When the start point crosses lines (the previous bracket's slur is on the previous line), the continuation line is drawn at **that bracket's starting barline** (the little half-arc over `|` / `:|` / `||/`),
  and is not stretched from the page's left margin; the upper half is expressed by bracket 1's explicit slur, and **no extra segment is drawn**.
- **It continues across any number of lines**: even with whole lines of notes (or several lines) between the start point and the bracket's first note, it is still drawn — the continuation line's meaning is "carried over from before",
  and the two lines need not be adjacent (`adj651b`).
- **Performance follows the same rule as an ordinary same-pitch tie**: when the two notes have the **same pitch** they **merge into one long note** (attacked once, durations added) —
  the starting note of `(5/ |["1." 5/)` + bracket 1's first note = one `5` of 1 beat; although bracket 2 / the ending section's first note is separated from the starting note
  by a whole stretch of melody (**across measures and lines**), in performance order it comes right after the starting note (after skipping bracket 1 on the 2nd pass),
  so it **still merges** (`adj651c`). The notation is unchanged and no extra mark is needed.
- When there is no "cross-volta slur" to continue, an isolated `)` produces no line at all (old scores are unaffected).

**Continuation line for a repeat jump-back (`wrap`)**: when `:|` jumps back to an earlier `|:`, if the end point is the repeat's first note,
the slur is drawn as "the first half on the last line + the second half on the start line". The rules are the same as for volta brackets:
**one second half may correspond to several first halves, but the second half is drawn only once**.

```text
Q: |: 6/) 6. 6. 2/ |
Q: … (6/[5/] :|
```

- The **first half is kept** on line 2's `(6/[5/] :|`;
- line 1's `|: 6/)` second half is drawn only once;
- if the start line itself already has a same-line slur `(6/[5/] |: 6/)`, it already expresses this arc,
  and no extra long horizontal line is added from the line start (only the first half is kept).

**Performance (same-pitch tie = lengthening)**: within a slur, two adjacent notes with the **same pitch** **merge into one long note** (attacked once,
durations added, **may cross measures**) — e.g. `(6- | 6)-` plays one `6` for 4 beats in total; different pitches are played separately as usual.
**Formatting tail**: the last note's augmentation dash/dot must be written **outside** the `)` to match preview/playback;
`(7---|7---)` is normalized to `(7--- | 7) ---` (both forms have the same effect; the spaced form `7) --` is also canonical,
and formatting will not merge it back).
Relation to **grace notes** (`adj629r`):

- if the second note has an **after-grace note** (`6[h1'/]`) → **still merges**: the after-grace note falls exactly at the **end** of this long note, and the long note gives up a last short stretch
  (e.g. `(6- | 6[h1'/])-` = one `6` played for 4 beats with a `1'` at the end);
- if the second note has a **pre-grace note** (`6[1'/]`) → **does not merge**: the pre-grace note must take a share of this note's duration at its **start**, and merging would leave no independent attack point;
- a note carrying a **mordent** is not merged into (it must re-attack and alternate).

Four rules for equal-duration slur groups (if you can't remember them, just copy the example):

1. **Group total duration = the measure's nominal beat count − the actual duration of notes outside the group**. Example: `3./ 6,// (y3/ 2/ 1/) |` in 2/4 — notes outside the group already take 1 beat, the group takes the remaining 1 beat, and each of the three notes gets 1/3 beat (the performed duration is also 1/3 beat).
2. **Width is likewise apportioned by "remaining duration"**: each note's width in the group = the group's total width ÷ the number of notes (not according to each note's written `/`).
3. **The beam is drawn as one continuous line** (not broken across beats), while still connecting to **notes outside the group within the same beat**.
4. With fewer than 2 notes in the group it has no effect (it degrades to an ordinary slur).

## 2.8 Barlines and repeats

| Syntax | Meaning |
|---|---|
| `\|` | single barline |
| `\|\|` | double barline (final) |
| `\|\|/` | **double thin line (visible)**, often used at the end of a section; treated as "end" when merging |
| `\|\|:` | double line + repeat start (the repeat sign keeps the double line) |
| `\|:` `:\|` `:\|:` | repeat start / end / enclosing (`:\|\|:` is another way to write `:\|:`) |
| `\|/` | hidden barline 1 (not displayed and **takes no space**; used for in-line padding/volta brackets; the line start is already implicitly hidden and does not need to be written) |
| `\|*` | hidden barline 2 (not displayed **but takes space**; used for padding when a single voice becomes multiple voices) |
| `"文字"` | barline remark (e.g. `\|"p:2/4"` for a temporary time signature) |
| `&fine` `&dc` `&ds` `&hs` `&ty` | barline modifiers: end of piece / repeat from the beginning / big repeat / segno / big jump |

**Line starts and line breaks (adj1323, finalized by the user on 2026-11-23)**

- **The line start is by default an implicit hidden barline**: each `Q:` line does not need `|`, `|/`, `|*` at its start; a line-start `[` is also written directly, with no need to add `|/`.
- A barline written at the line start (`|` / `|/` / `|*` / `:|` / `|:` / `:|:` / `||` / `||/` / `||:`) is always **merged into the end of the previous line**:
  - if the previous line ends with a barline → it is replaced with the correct type according to the merge table;
  - if not → it is appended at the end of the previous line;
  - for the first line (no previous line), plain `|` / `|/` / `|*` are discarded; semantic lines such as `|:` / `||` / `:|` are kept at the line start.
- **No vertical line is drawn and no space is taken at the line start** (except for semantic lines on the first line). Therefore breaking/merging lines only requires adding or removing `Q:`, without changing barlines.
- **Writing a barline at the line end is recommended**; reflow adds `|` automatically.
- **Do not leave barline modifiers bare at the line start**: `&hs` / `&dc` / `&ty` / `&fine` / `&ds` must be written after a barline, preferably at the end of the previous line, e.g. `… |&hs`. A form like `| &dc |` ("standalone mark + two lines") is understood as `|&dc` (only one line is kept).
- **`| {jz N} |` is not valid**: `{jz N}` must follow a rest; the canonical form is `| 0{jz N} |` (or `0---{jz N}` to keep a 4-beat width).
- **`||` and `:|`**: when merging, `||` is treated as "end" (`||` + `|:` → `:|:`); a standalone `||` is still a final barline and does not jump back. `:||:` is another way to write `:|:` (it parses as `:|` + `|:` and is then merged).
- **`|/` / `|*`**: `|/` is neither drawn nor takes space; `|*` is not drawn but takes space. Both are mainly used for **in-line** padding/volta brackets. Writing them at the line start is no longer needed (they are merged into the end of the previous line, or discarded on the first line).

**Merge table (line-start merging / adjacent in-line barlines / `| |`)**

| Condition | Result |
|---|---|
| has repeat start RS and repeat end RE | `:\|:` |
| only RS | if either side is `\|\|:` then `\|\|:`, otherwise `\|:` |
| only RE | if either side is `:\|` then `:\|`; otherwise if either side is `\|\|` then `\|\|`; otherwise if either side is `\|\|/` then `\|\|/`; otherwise `\|` |
| both sides hidden | if either side is `\|*` then `\|*`, otherwise `\|/` |
| otherwise | `\|` |

> Examples: `:|` + `|:` → `:|:`; `||` + `|:` → `:|:`; `:||:` → `:|:`; `|` + `|` / `|` + `|/` / `|` + `|*` → `|`; `|/` + `|*` → `|*`.

**Volta brackets** (`[` start + `|]` end; `[` may be written directly at the line start, but in the middle of a line it must be written after a barline):

| Syntax | Meaning |
|---|---|
| `\|["1." 1 2 3 4 :\|` | the number in the label = **the pass this bracket belongs to** (played only when the 1st pass reaches it) |
| `\|["2.3." 1 2 3 4 :\|` | **multiple numbers** = this bracket belongs to **the 2nd and 3rd passes** (count 2; played once in each pass) |
| `\|["1." … \|]["1." … :\|]` | **the same annotation = the same bracket**: they share one counter, and in the pass it belongs to, **whichever one is reached is played** |
| `\|["结束句" 3 - - - \|]` | the label has **no number** = no pass is specified; one not-yet-taken pass is taken in **order of appearance** (used for a "last-pass bracket") |
| `[+` / `[-` | raise / lower the bracket's horizontal line (2px per level, may be repeated) |
| `\|]/` | the bracket end is **not closed** (the line is drawn to here, but **the end extends to the following repeat/jump line**, see below) — **only this form** looks for an end line afterwards |
| `\|]` | the bracket end is **explicitly closed** — its range ends at this line |
| `:\|]` | **repeat line + bracket end** (closed) — the end is this line itself; when playing to it, first jump back according to `:\|` |
| `:\|]/` | **repeat line + unclosed bracket** — it is itself `:\|`, and the **end is still this line itself** (it does not look for the next `:\|` afterwards) |
| `\|]["2."` | on the same line, `]` before `[`: **the previous bracket ends + the next bracket begins** (they share one vertical line in the drawing) |

> **How volta brackets are judged (`adj723aa`, decided by the user in 2026-10)** — all three rules together are needed:
>
> 1. **The numbers separated by `.` in the annotation are the passes this bracket belongs to**: `["1."` ⇒ the 1st pass; `["2.3."` ⇒ the 2nd and 3rd passes;
>    `["4."` ⇒ the 4th pass. **The numbers in the annotation are used only to "decide whether it is the same bracket" and to "derive the count"**;
>    actual execution is based on **count + the score's natural order + repeats/jumps**.
> 2. **Count = the number of `.`-separated segments in the annotation** (`["2.3."` ⇒ 2; `["1."`/no annotation ⇒ 1).
>    When reaching a bracket's entrance: **if the count remains ⇒ enter and play**; **if the count is 0 ⇒ skip that bracket's range and keep playing onward**.
>    3. **When entering the next pass, the count of each bracket entered during this pass is decremented by 1** — regardless of whether that bracket was fully traversed
>    (so "the task belonging to this pass" is finished and won't be entered again on the next pass).
>
> Brackets with the same annotation **are "each played" within the same pass** (provided the performance order can reach them);
> **different annotations belong to different passes**. Brackets **do not nest**: the boundary is at the barline, and the notes inside a measure are what is actually played.
> Example (confirmed word-for-word by the user):
> ```
> Q: |: 1 2 |["1." 3 4 |]["2." 5 6 |] 7 1 :|      ⇒ 12 34 71 · 12 56 71
> Q: 1 1 |["1." 1 2 |]["2." 1 3 |]["1." 1 4 :|] 1 5 ||  ⇒ 11 12 14 · 11 13 15
> ```

> After a barline, the **remark quotes**, **`&` modifiers**, and **volta bracket marks** are **order-independent** (`\|"p:2/4"&hs`, `\|&ds]/&hs` both work).
> The **annotation quotes** after a note work the same way with `&` codes (`1&tr"注释"` / `1"注释"&tr`), but the `+`/`-` **immediately following the annotation** count as the annotation's raise/lower levels.
>
> **When the same line has both `:|` and `&ds`/`&dc` (e.g. `:|&ds]`): the repeat wins** (`adj653`) —
> if that section still has passes left, it first jumps back according to `:|`; only when **the passes are exhausted** and it reaches this line again are `&ds`/`&dc` executed.
> Example: `Q: 1- |:&hs 2- 3- :|&ds 4- ||]` ⇒ plays `1 2 3 2 3 2 3 4` (2 repeat passes + the pass after the segno).
>
> ### Pairing of global jumps and known gaps (`adj723w`, 2026-10)
>
> By common convention, global jumps have four pairs: **`&dc` with `&fine`**, **`&ds` with the segno (`&hs`)**,
> and **"jump to the coda" (To Coda) with the coda section (Coda ⊕)**. The engine's current support surface:
>
> | Mark | This engine | Notes |
> |---|---|---|
> | `&hs` | ✅ | the segno, the jump target of `&ds` (jump to after it) |
> | `&ds` | ✅ | jump to the segno; jumps only once per piece |
> | `&dc` | ✅ | repeat from the beginning; jumps only once per piece |
> | `&fine` | ✅ | end of piece; **only takes effect when there is a big repeat and it has already occurred** (does not stop on the first pass) |
> | `&ty` | ⚠ partial | rendered as a **coda sign `⊕`**; the walked-through semantics are "jump to **after the next `&ty`**" (nothing between the two `&ty` marks is played) |
> | **`To Coda` (jump to the coda)** | ❌ **no corresponding modifier** | currently **cannot be written** — the user stated in 2026-10: "`To Coda` currently has no corresponding modifier; leave it unspecified for now" |
>
> **Therefore the following rule cannot yet be fully implemented** (missing the `To Coda` mark): the standard notation
> `𝄆A𝄇 𝄋B ToCoda C D.S. ⊕D` should be `A A B C → B → D`,
> but this engine can only approximate it with `&ty` (the two `&ty` marks act as the command point and the coda section start respectively),
> which results in one extra measure being played between `To Coda` and the jump line (measured `1 1 2 3 2 5`, expected `1 1 2 3 4 2 5`).
> **To be converged once the To Coda notation is settled.**
>
> The parts already implemented and consistent with the rules (measured and passing): the `&dc`+`&fine` example (`𝄆A𝄇 B Fine C D.C.` ⇒ `A A B C → A A B`)
> and the `&ds`+`&fine` example (`A 𝄋 𝄆B𝄇 C Fine D.S.` ⇒ `A B B C → B B C`).
> Also note: **each `&ty` "skip" is scanned at most once** (`adj723w`) — even if `&dc`/`&ds` jumps back and reaches the same `&ty` again,
> the **skip is not repeated** (**a jump is executed only once**: `&dc`/`&ds` each once per piece, and a `&ty` skip also happens only once).

**Range when the bracket end is written `|]/` (unclosed)**: `]/` means "**the bracket line is drawn to here, but the bracket's end extends to the following repeat or jump spot**".
That is, the bracket's end line is **the nearest** following barline satisfying any one of the conditions (`adj723aa` decision):

- a repeat line `:|` / `:|:` (**first choice**)
- a barline modified with `&ds` (jump to the segno), `&dc` (repeat from the beginning), or `&fine` (end of piece)

> **Note**: unlike early versions, **`||` / `||/` are no longer end lines for an unclosed bracket** —
> `||]`, i.e. "double line + `]`", is **explicitly closed**, and the bracket ends there.
> Only if none of the above lines can be found after `]/` does it fall back to its own line.

When it lands on that line, **that line's own "jump / end" takes effect as usual** (e.g. landing on `|&fine` ends the piece, landing on `|&ds` jumps to the segno).
The music **after** that line is played as usual. A closed bracket `|]` is unaffected (its range is just up to its own line).

**An unclosed bracket running to the end of the piece** (a common closing form for line-start brackets): the last section's bracket end is written `||]` —
double barline + `]`, which is **explicitly closed**, with the range from its `[` to the end of the piece.

**Conditions for global jumps to take effect (`adj723aa`)**:

- **`&ds` (jump to the segno) takes effect only if a corresponding `&hs` exists** — the user's rule: "`&ds` has no corresponding `&hs` before it,
  so `&ds` should not take effect". Without a segno it **does not jump** (**it does not fall back to "jump to the start of the piece"**, which is `&dc`'s semantics).
- **`&fine` (end of piece) only terminates after "an effective big repeat has actually occurred"** — the first pass through `&fine` does not stop;
  only the **second** pass, after `&dc`/`&ds` has jumped back, stops. Without a big repeat, a standalone `&fine` usually does not act as an ending.
- **A key change is not restored when encountering repeats, jumps, etc.**, unless there is an explicit re-modulation `"d:X"` or a key restoration `"d:"`.

### Measure duration validation and temporary time signatures (adj594)

The sum of the durations of **duration-bearing elements** in each measure should match the current time signature (`P: 4/4` → 4 beats per measure; `P: 6/8` → 6 beats per measure). When they do not match, a **warning** is given (it does not block preview/export); **the 1st measure of each track is only checked for "whole beats"** (an anacrusis may be shorter than the time signature):

```
P: 4/4
Q: 1 2 3 4 | 1 2 3 |
                ↑ 告警：第 2 小节共 3 拍，与拍号 4/4（每小节 4 拍）不符
```

- **Temporary time signature**: write `|"p:2/4"` after a barline; **the measure after this barline** (i.e. the next measure) is counted as 2 beats, continuing until the next temporary time signature in the same track; different tracks (`Q1:`/`Q2:`) **count independently**.
  **During reflow line breaking**, it follows **the next measure**: it is placed at the start of the next line (e.g. `Q: "p:2/4" 1 2 |`) and is displayed at the line start, never left at the end of the previous line; the line start is already an implicit hidden barline, so **do not write `|/`**.
  When it appears together with a volta bracket, the time signature is written **before** the `[`: `|"p:2/4"[`; writing `|["p:2/4"` makes it be taken as a volta number (wrong).
  **The same holds without reflow** (adj1325, user 2026-11-24): when the source writes it at the **end** of a line as `|"p:4/4"`,
  after parsing it is likewise handled as "the next measure" and displayed at the **start of the next line** (it does not hang at the end of the previous line).
  ```
  Q: 1 2 3 4 | 5 6 7 1' |"p:2/4" 1 2 | 3 - |      ← 后两小节按 2/4 校验，全部对齐
  ```
- **Measure numbers accumulate per track**: when the same melody is folded into multiple `Q:` lines, the second line's measures continue the count (they do not restart from "measure 1").
- **First measure (anacrusis) exception**: each track's **1st measure only requires "whole beats"** — an anacrusis may be shorter than the time signature (`1 |` = 1 beat and `1 2 |` = 2 beats are both valid), but a "half beat" like 2.5 beats still warns. From the 2nd measure on it must equal the time signature.

  For a 4/4 piece with only a 2-beat anacrusis at the start, writing it like this is correct (there will be no warning):

  ```jps
  V: 1.0
  B: 弱起示例
  D: C
  P: 4/4
  Q: 5 5 | 1 2 3 4 | 5 6 5 3 | 2 - - - ||
  ```

  Conversely: **if you do not want an anacrusis**, fill the first measure to 4 beats (add augmentation dashes `-` or beams `/`), e.g. `5 5 - -`.
  Multiple voices' `Q:` tracks each judge their own first measure independently.

- **What does not count toward the total**: marks/brackets/crescendo-decrescendo (`&hx`, `&zkh…&ykh`, `1<`), instrument switches, temporary sections `{bz … }` — grace notes occupy the main note's duration and are not counted extra either.
- **Empty measures are skipped**: a measure with no duration-bearing element at all (used for multiple-voice padding) does not report.
- A trailing stretch with **no closing `|`** also counts as one measure (consistent with the layout rule); without `P:`, the check falls back to `4/4`.

## 2.8c Performance sequence overview (repeats / volta brackets / jumps) — authoritative specification

> This section **condenses the rules of §2.8 above into a table you can check against**, and adds the "pass" thread as the main line.
> The "**pass N / of M**" readout in the audition dialog is computed exactly from the passes defined here.
> Implementation: `packages/ijipu-engine/src/engine/playback/sequence.ts` (the walk-through loop of `buildPlaySequence`).

### 1. Pass — the main thread of every repeat-related decision

- **The pass starts at 1** and means "which pass of this piece is being played now" (**continuous over the whole piece**, not reset per section — see below).
- **Five situations change it**:
  | Moment | Change |
  |---|---|
  | Reaching `\|:` / `\|\|:` | **Unchanged** (only the "jump-back point" moves, no recount) |
  | Reaching `:\|` and the current section has not yet run its full count | **+1** (jump back to the jump-back point, see below) |
  | Reaching `:\|:` and the current section has already run its full count | **Unchanged** (it opens the next section itself and resets the **within-section counter**) |
  | Reaching `&ds` (D.S.), jumping back to the Segno | **+1** |
  | Reaching `&dc` (D.C.), repeating from the beginning | **+1** (also **not** reset to 1 — decided by the user on 2026-10-19) |

- **How "the current section has not yet run its full count" is judged**: record `passBase` = the pass at which this section was entered, **passes already run = `pass − passBase + 1`**, and compare it with this section's "number of `:|` / `:|:` + 1".
  Once the pass is continuous over the whole piece, `pass < count` **can no longer** be used to decide directly (in the second section `pass` is already ≥ 2).
- **In a volta-bracket structure, an intermediate `|:` only moves the jump-back point**: when several volta brackets sit inside one repeat structure,
  each volta bracket carries its own `:|` at its end (e.g. `:][`), and they belong to **the same structure**;
  a `|:` in the middle of the structure only pushes the jump-back point later and **does not recount**.
  Example (user's score, `Q1 |: A |["1." … :|] ["2." … ]` + `Q2 … |: B … &hs …` + `Q3 … :|["3." … ||/&ds] ["结束句." … ||]`):
  ⇒ **4 passes over the whole piece**: 1 (bracket 1) → 2 (bracket 2 + Q2 + Q3 bracket 2) → 3 (from Q2's `|:` + bracket 3) → 4 (after `&ds` returns to `&hs` + the closing section).
- **Whether a volta bracket is played is decided by the pass**; whether **`&ty` / `&fine`** take effect depends on "whether the major repeat has already happened", and has nothing to do with the pass.
- **`pass` is walk state, not a score position**: the same measure may land on different keys in different passes (see §2.8b).

### 2. Repeats (`|:` / `:|` / `:|:`)

- **Section = from `|:` (or the start of the piece) to `:|`**; `:|:` **is both the end of the current section and the start of the next one**.
- **One pass may contain several `:|`** (the same section repeated more than twice): **pass count = the number of `:|` / `:|:` in that section + 1**.
  Example: `|: A :| B :|` ⇒ two `:|` in the section ⇒ **3** passes in total (see the flow below for how each pass plays `A A B A B`).
- **Jump-back condition**: on reaching `:|`, if `pass < count` ⇒ **return to the section start** (after `|:` / `||:`; to the start of the piece when there is no `|:`), `pass + 1`;
  if `pass == count` ⇒ **no jump back**, continue downwards.
  - Section start = the **first measure after** `|:` / `||:` / `:|:`; an immediately following **pure `|/`** (hidden barline, does not occupy a measure) is stepped over directly,
    so that it does not push the jump-back point one measure further (`adj1005`).
- **The last jump of `:|:`** must also push the "next section start" to after `:|:` itself (otherwise the `:|` immediately following it would jump back with the old start and play one extra pass).
- **The same line carries both `:|` and `&ds` / `&dc`** ⇒ **repeat takes priority**: jump back while the passes are not finished; only after they are finished does reaching that line execute the jump.

### 3. Volta brackets (the `|["1." … :|` family)

- **The numbers in the annotation separated by `.` = the passes that bracket belongs to** (`["1."` = pass 1, `["2.3."` = passes 2 and 3).
- **The same annotation = the same bracket**: they share one counter; **if it is not the group for this pass, skip it** and leave it for its own passes.
- **Annotation with no number** (`["结束句"`) ⇒ no pass is specified; take, **in order of appearance**, a pass that has not been taken yet.
- **Count = the number of `.`-separated segments in the annotation** (`["1."` / no annotation ⇒ 1, `["2.3."` ⇒ 2).
- **Entering**: on reaching the bracket's start line, if "it belongs to this pass" and **that group's count > 0** ⇒ enter and play it;
  otherwise ⇒ **jump to after the bracket's end line** (do not play, and do not take up time).
- **Decrement**: **only when "entering the next pass"** do you subtract 1 from each annotation group entered during this pass (regardless of whether that bracket was played to its end);
  this way "the task belonging to this pass" is finished, and the next pass will not play it again.
- **End line** (`adj1005`, finalised 2026-10-20):
  1. **The volta bracket's own `|]` / `:|]` takes priority** (`:|]/` also ends at itself; `||]` likewise counts as explicitly closed);
  2. only when it is written as an **unclosed** `|]/` do you search forward: ① the nearest `:|` / `:|:` after it;
     ② a barline carrying `&dc` / `&ds` / `&fine` (whether `&fine` counts depends on **whether the major repeat has already happened**);
     ③ if neither exists ⇒ fall back to its own line.
  When ending up on an end line, **that line's own jump / ending still takes effect as usual**.
- **Skip landing point**: the **first measure after** the end line (`|/` does not occupy a measure and is stepped over directly); **it must not land before the end line**
  (otherwise that line would be treated as a normal repeat line and would jump back one extra pass). That line **no longer triggers the `:|` jump back** (this pass over the repeat was already taken while skipping),
  but its `&dc` / `&ds` / `&fine` still take effect.

### 4. Jumps (barline modifiers)

| Mark | Trigger condition | Jumps to | How many times |
|---|---|---|---|
| `&hs` (Segno) | only a **landing marker** | —— | the **first** `&hs` in the whole piece |
| `&ds` (D.S.) | **requires `&hs`** (without a Segno ⇒ this mark **does not take effect**; it neither jumps nor counts as "major repeat happened") | to **after** `&hs` | **once** per piece |
| `&dc` (D.C.) | no precondition | to the **start of the piece** (measure 1) | **once** per piece |
| `&fine` (end of piece) | takes effect **only after "there is a major repeat and the major repeat has happened"** (the first time through it does not stop) | ends playback | —— |
| `&ty` (big jump, rendered as `⊕`) | takes effect **only after the major repeat has happened** | to **after the next `&ty`** (nothing between the two is played) | at most **once** per mark |

- **Criterion for "there is a major repeat"**: the score contains `&dc`, or contains a **valid** `&ds` (i.e. `&hs` is written as well).
- **A jump is executed only once**: `&dc` / `&ds` once each; after the jump back, **repeats still run as usual** (measure repeats belong to "structure" and are not limited by this).
- **Why `&ds` is `pass + 1` and not a return to 1**: after jumping back to the Segno you are in "the next pass", so the bracket numbers skip those already played
  and move on to the next bracket; at the same time `pass` already exceeds that section's pass count ⇒ it will not be misjudged as "the section is not finished yet" and jump back again.
- **`&ty` is exactly `To Coda` in standard notation** (reviewed and finalised by the user on 2026-10-19) — **whether to jump is decided by "which pass we are in",
  not by mechanically skipping a stretch of the score based on how many times it was traversed**:
  1. **On the first pass** you play up to here and **do not jump**, continuing as usual;
  2. on reaching **`&dc` (D.C. al Coda) / `&ds` (D.S. al Coda)** you jump back as instructed (to the start of the piece / to the Segno);
  3. **on the second pass**, when you play to this `&ty` again, you **jump immediately to the Coda section** (= after the next `&ty`) and play through to the end.
  - The criterion is therefore "**the major repeat has happened**" (`&dc` or a valid `&ds` has been traversed once), **not** "how many times it was traversed";
    in a score without `&dc` / `&ds`, `&ty` **never jumps** (that block is played on both passes).
  - After jumping into the Coda this jump **is not triggered again**; even if some score is written to loop around a second time, **each `&ty` jumps at most once** (`adj723w`),
    so no jump loop can form.
- **Known gap with `&ty`**: standard `To Coda` (jump to the sign) **has no dedicated modifier** and can only be approximated with two `&ty`,
  which plays one extra measure — the measure "between the point the instruction reaches and the jump line" (see "known gaps" in §2.8 above).

### 5. Walk-through flow (one-line version)

```
pass = 1; passBase = 1; section start = start of the piece (the pass is continuous over the whole piece; the section start only determines the jump-back point)
measure by measure, forward:
  ├ volta bracket start line → belongs to this pass and count>0 ? enter and play : jump to after the end line
  ├ volta bracket end line → this bracket is "used up" (leave the bracket's range)
  ├ has &fine and the major repeat has happened → end
  ├ has &dc and the major repeat has not been jumped → jump to the start of the piece, pass=1, section start=start of the piece, major repeat=happened
  ├ has &ds and valid and not yet jumped → jump to after &hs, pass+1, section start unchanged, major repeat=happened
  ├ has &ty and the major repeat has happened → jump to after the next &ty (once per mark)
  └ repeat line: (pass − passBase + 1) < count → decrement the volta bracket counters, go back to the jump-back point, pass+1
             otherwise                      → continue (:|: also pushes the section start to after itself and zeroes the within-section counter)
```

- **Infinite-loop protection**: the walk is capped at `number of measures × 6` steps and stops there (to prevent a score whose jumps point at each other from hanging).
- **Key signature (`d:`)**: it is **walk state**; repeats / jumps never restore the description-header key; it changes only when a barline carrying `d:` is actually reached
  (a `d:` inside a skipped stretch **does not take effect**) — see §2.8b for details.

### 6. Correspondence with the "which pass" readout

During audition the engine produces a **pass timeline** in `PlaySequence.passMarks` (one `{atMs, pass}` entry at the start of each pass,
`maxPass` = the maximum number of passes in the whole piece). The "**pass N / of M**" readout on the right of the dialog is simply "the pass of the last entry with `atMs ≤` the current time";
**it is not displayed when there is only one pass** (to avoid an extra number in the UI that is always 1).

- **Starting from a note / practice section / marked section** also keeps this timeline: when slicing, it is reflowed against the new zero point, and an entry for
  "the pass the start point falls in" is added at 0 ms; `maxPass` is always the **number of passes in the whole piece** (not "how many are left") — `adj1006`.

## 2.8b Temporary key change `d:`

There are two ways to change the key signature, both on the **same slot** (both written inside the quotes after a barline):

| Form | Position | Meaning |
|---|---|---|
| `D: C` (description header) | description header | the **whole piece's** default key (`1 = C`) |
| `\|"d:1=D"` | after a barline | change to key D **starting from the first sounding element after the line** (`1 = D`) |
| `\|"d:"` | after a barline | restore the description-header `D:` key **starting from the first sounding element after the line** |

- **Key-name spelling uses exactly the same rule set as the description header `D:`**: `d:C` / `d:D` / `d:Eb` / `d:F#` / `d:$B` / `d:#F` all work
  (the accidental may come before or after the letter, both `$` and `b` mean flat; **note names must be uppercase** — same as `D:`); the jianpu-style degree notation `d:1=D` is also accepted (`1=` is only a writing habit).
- **Scope (adj665 final specification)**: it continues from after that barline and **changes only when another `d:<key>` (key change) or `d:` (restore)
  is written** — **repeats (`:|`) and jump marks (`&dc` / `&ds` / `&ty` / `&fine`) never return to the original key**.
  - In other words: after a key change, even with repeats or jumps, you **keep using the changed key**; to get back to the original key, write `d:` explicitly.
  - When a repeated section **crosses** the key-change line, the same measure on the second pass lands on the **changed key** (this is the expected behaviour of this specification);
    the `转1=D` marking on the score is placed **above the first sounding element after the line** (rests are skipped; when it wraps to the next line it is placed above that note),
    which is separate from the key-signature semantics of "continuing forward from the written position".
  - A `d:` inside a stretch **skipped by a volta bracket / jump** does not take effect (no key change if it is never reached).
- **Preview**: a small mark `转1=D` is shown **above the first sounding element after the line** (when `d:` restores, the restored key name is shown, e.g. `转1=C`).
  - The key name is **displayed exactly as you wrote it**: write `d:Ab` and it shows `转1=Ab` (it will not be shown as the enharmonic `转1=#G`); when `d:` restores, the original text of the description-header key is shown.
  - The accidentals of the key name **use the same stroke style as the description header `D:`**: drawn as a ♯ / ♭ superscript at the upper left of the letter (looking the same as `1 = A♭` at the upper left),
    so the flats of `d:Ab`, `d:$B`, `d:bE` all show as ♭, and `d:#F`, `d:F#` show as ♯.
  - A `+` / `-` immediately after the mark **raises / lowers the mark by one level** (same notation and same position as the note annotation `1"注"+` — written **after the quotes**):
    `|"d:1=Ab"+`, `|"d:D"++`, `|"d:Eb"-`; writing it inside the quotes (`|"d:D+"`) is also accepted, and the two forms have the same effect.
- **Playback**: notes after the mark are pitched according to the new key (the pitch of `1` is shifted as a whole); MIDI / WAV / MP3 export works the same way.
- Ordinary remark text may follow `d:` (`"d:1=D强音"` → change to key D and display `"强音"`).
- It is **independent of the order** of the other barline extras: `|"d:1=D"&hs` and `|&hs"d:1=D"` are equivalent (same as `"p:2/4"`).
- **When reflowing lines**: the key change moves with the **next measure** and is placed at the start of the next line (e.g. `Q: "d:1=D" 1 2 3 4 |`),
  and it is displayed at the start of the line as well; it does not stay at the end of the previous line. The start-of-line implicit barline is hidden, **do not write `|/`**.

```
Q: 1 2 3 4 |"d:1=D" 1 2 3 4 |"d:" 1 2 3 4 |      ← the middle section changes to D, the last section explicitly writes d: to return to the description-header key
Q: 1 2 3 4 |"d:1=D" 1 2 3 4 :| 1 2 3 4 |        ← after the repeat line it is **still key D** (no return to the original key)
Q: 1 2 |"d:Ab"+ 1 2 |&fine 1 2 |                ← shows `转1=Ab` and raises it one level; after `&fine` it is **still key Ab**
Q: 1 2 |"d:1=D" 2 3 |&ds 4 5 |                  ← after `&ds` jumps back it still plays in key D (unless d: is written again)
```

> With multiple voices (`Q1:` / `Q2:`), a key-change mark written on the barline of **any voice** takes effect for the **whole block** —
> the canonical way is to write it on the **same line** in every voice (with identical spelling), aligned with the `"p:2/4"` specification.

## 2.9 Instruments

| Form | Meaning |
|---|---|
| `Y: 钢琴` (description header) | default instrument; with multiple voices they map by line order (Q1→the 1st Y, Q2→the 2nd Y) |
| `@弦乐@` | switch instrument from that point on inside the score line (current and following lines) |
| `@generaluser_gs:小提琴"领奏"@` | with a timbre-library prefix and a display name |
| `@@` | switch back to the default instrument |

- Instrument names must match the audition timbre names: `钢琴` / `风琴` / `弦乐` / `长笛` / `铜管` / `八音盒` (GM timbre names also work). A mismatch falls back to the default instrument.
- The old bare form `@弦乐` (no trailing `@`) is still parsed, but it hints that you should use `@弦乐@`; with "Score settings → Layout → Show instrument names" checked, the instrument name is marked at the switch point.
- **Timbre priority (since adj455)**: two levels, a single predictable specification —
  - **"Timbre" set to "Auto"** → everything follows the score, routed by **in-score `@instrument name@` > description header `Y:` (by voice) > first entry of the "Timbre library" enabled list > the library's first timbre (Grand Piano)**;
  - **"Timbre" set to a specific timbre** → **use it for the whole piece**: the main voice, the `{bz}` / `{dsb}` accompaniment / second voice, and in-score `@instrument name@` switches are **all overridden** (the audition UI shows "N `@` in the score have been uniformly overridden", to avoid the misjudgement "I wrote `@` but it has no effect").
  - In other words: **choose "Auto" to see the score's own timbre configuration**; choose a specific timbre to "hear the whole piece with one timbre".
  - **This only affects "audition"**: export (MIDI / WAV / MP3) **always follows the score's timbres** (the `Y:` lines and in-score `@instrument name@`),
    and does not follow the timbre selection in the audition dialog (otherwise "audition with another timbre first, then export" would silently change the export result).
- **Grace notes follow the main note's timbre (adj436)**: grace notes (`3[5]` / `3[h5]`) are **sounded independently**; they inherit the timbre and voice role of their
  main note — in `@手风琴@ 3/[3/5/]` both grace notes are accordion as well and do not switch back to the default timbre midway.

## 2.10 Pagination and remarks

| Form | Meaning |
|---|---|
| `[fenye]` | force a page break (written between two lines) |
| `S: 文字` | end-of-score remark; `S: 第一行\n第二行` inserts a line break; each line may start with an alignment marker `<` left / `^` center / `>` right (no marker = right-aligned) |

## 2.11 Multiple voices

- `Q1:` `Q2:` numbering + `C1:` `C2:` lyrics; `Q1"女声":` may add a voice name.
- Short voices are padded with `8` (hidden rest) for notes and `|*` (hidden barline 2) for measures, so that measures line up across voices.
- When there are more voices than `Y:` lines, the extra voices use the default instrument.

### Mixing single-voice lines with multiple-voice groups (playback order, adj595)

Only score lines **written consecutively** count as one group: within the same group **voice numbers do not repeat** ⇒ they play simultaneously; as soon as a voice number repeats, **another group starts**,
and the groups play **one after another**. A single-voice line (`Q:` = voice 1) forms a group of its own and is played alone with the **first timbre** (the 1st `Y:` entry).

```
Q:  1 2 3 4 |      ← single voice: played alone (first timbre)
Q1: 5 5 5 5 |      ┐ first multiple-voice group: the two lines play **simultaneously** (Q1 uses the 1st Y, Q2 the 2nd Y)
Q2: 3 3 3 3 |      ┘
Q1: 6 6 6 6 |      ┐ second multiple-voice group: follows the first group **after** it, does not overlap it
Q2: 2 2 2 2 |      ┘
Q:  7 7 7 7 |      ← back to a single voice: follows the second group, still uses the first timbre
```

That is, the order is "single voice → group 1 → group 2 → single voice …", matching the visual blocking of the layout (the layout likewise "starts a new block when a voice number repeats").

## 2.12 Temporary accompaniment and temporary multiple voices (`{bz … }` / `{dsb … }`)

Inside one melody, if you want to **temporarily add an accompaniment layer** for a few beats, or **temporarily split into two voices**, just write `{bz … }` / `{dsb … }` in the middle of the
score line — there is no need to turn the whole piece into multiple voices (see 2.11).

- **`{bz … }` temporary accompaniment**: the section is an accompaniment voice, drawn **above** the main melody and **vertically aligned to the same beat positions** as the main melody.
- **`{dsb … }` temporary multiple voices**: the section is the **upper voice**; the main melody within the section's range automatically becomes the **lower voice**;
  the two layers are stacked and aligned on the same beats, and are bracketed together by a pair of large braces `{ }`.

**Syntax**: leave one space after `{bz` / `{dsb`, and close with `}` at the end of the section. Inside the section you can write notes, durations and barlines normally:

```jps
V: 1.0
B: 临时伴奏示例
D: C
P: 4/4
Q: 3 4 | {bz 1 2 3 4 | 5 6 7 1'} 5 6 7 1' | 1' 7 6 5 | 5 - - -
```

```jps
V: 1.0
B: 临时多声部示例
D: C
P: 4/4
Q: 3 4 | {dsb 1 2 3 4 | 5 6 7 1'} 5 6 7 1' | 1' 7 6 5 | 5 - - -
```

There are two ways to write the parentheses, **choose either one** (do not use both, otherwise you get two layers of parentheses):

- **Automatic parentheses** (**only for the `{tp … }` substitute-score section**): do not write parentheses inside the section; the program automatically adds a pair of round parentheses `( … )` around the whole section.
  `{bz … }` / `{dsb … }` **no longer get them automatically** (adj629l / adj666i, at the user's request) — they already carry their own "accompaniment layer / two stacked layers with braces" marks.
- **Explicit parentheses**: write `&zkh` / `&ykh` (left/right parenthesis) yourself inside the section, and the program draws them where you wrote them and **reserves width** for them:

```jps
V: 1.0
B: 显式括号的临时伴奏
D: C
P: 4/4
Q: 3 4 | {bz &zkh 1 2 3 4 | 5 6 7 1' &ykh } 5 6 7 1' | 1' 7 6 5 | 5 - - -
```

**Alignment and width rules** (this is the key to "lining up"):

| Item | Rule |
|---|---|
| Does the section occupy beats? | **No.** The section is an overlay layer: the beat positions of the main melody before and after `{ … }` stay continuous and unchanged |
| How wide is the section? | **Envelope** = `[the beat position where the section starts, that beat position + the section's own total beats)`, corresponding to the same beat range of the main melody |
| How are the notes inside the section laid out? | Mapped into the envelope **in proportion to beat position** (`1-` occupies 2 beats, so its width is twice that of `1`) |
| **Width taken by the section layer and the main melody?** | **Overlapping regions are computed by the "multiple voices rule"** (adj629m, all three kinds of section layer treated the same): for the same beat take the requirement of **the denser of the two layers** (the minimum width determined by the smallest duration unit) — the main melody's beat is widened along with it, and 16th notes inside the section still get enough slot width; the widening comes only out of the "in-line surplus" ⇒ **the total line width is unchanged and does not overflow**. So after adding a section layer, the main melody positions of those covered beats may become slightly wider (this is intentional alignment); content outside the line and the total line width are unaffected |
| **Width per beat?** | The **width per beat is the same inside and outside the section** (surplus is distributed proportionally by beat count, so the section does not squeeze neighbouring measures narrower). The gap needed by braces / round parentheses is recorded on the **boundary barline** and counted into the non-duration occupancy budget, making all beats only **proportionally** slightly narrower without breaking evenness |
| Barlines inside the section? | Advanced by the **section's own beat positions**, then mapped onto the positions of the **main melody's barlines** — the upper and lower `\|` line up exactly |
| Right boundary of the section? | Ends at the **main melody's barline** (does not cross it); the right parenthesis falls **before** that barline |
| Left boundary of the section? | The section's first note aligns with the main melody note on the same beat; the left parenthesis falls in the gap reserved **to the left** of the section's first note |
| Width taken by parentheses? | The width of `&zkh` / `&ykh` inside the section **counts into the line width budget** (considered together for both layers), so they are not pressed on by notes |
| Parenthesis position / spacing? | The **same set** as all other parentheses in the score: text parenthesis glyph, **the same height as the digits** (glyph centre = digit centre), with `0.5× font size` spacing on each side |
| **Parentheses on both sides of `{bz}` / `{dsb}`?** | **Not added automatically** (`adj629l` user request for `{bz}`; `adj666i` extends the same specification to `{dsb}`): they are themselves the marks for "these notes belong to the accompaniment layer / the two stacked layers", so wrapping another pair of round parentheses is redundant (the user compared with printed scores: the "effect I want" has no such pair of parentheses); **only when you write** `&zkh` / `&ykh` yourself are they drawn where you wrote them. **`{tp}` substitute-score sections still get them automatically** (drawn in the lyrics area, far from the main melody, where parentheses are needed to delimit "play these on this pass") |
| Are notes inside the section lost? | **No**: the section content is laid out mapped by beat position, and a note squeezed to nearly 0 width is still drawn with a **minimum occupancy** (older versions silently dropped such a note; the user reported "the `5/` at the end of the accompaniment is not displayed") |
| Where is the section layer drawn? | bz: one layer **above** the main melody; dsb: upper (section content) + lower (main melody within the envelope), **the whole block shifted down**, so that the block's centre line is **centre-aligned** with the rest of the main melody |
| **Where are the braces?** | The dsb braces are **width-only elements with no duration** (like `&zkh/&ykh`, they take width but not beats): the left `{` is **to the right** of the start barline and the right `}` **to the left** of the end barline — as if the barlines on both sides of the next line were **extended upward**, with all the section content laid out **inside** these two lines (and with a clear gap from them, not touching). Vertically they **embrace both layers** — the top above the top edge of the notes on the upper line and the bottom below the bottom edge of the notes on the lower line; the shape comes from the graphic `大括号.svg` (the original image for the left `{`, **horizontally flipped** for the right `}`; stretched vertically to the section height and narrowed horizontally to a thin brace of `0.12× section height`, extending only **outward**, independent of any particular font) |
| Lower voice of dsb? | Takes the main melody notes within the envelope, vertically aligned with the upper voice on the same beats |
| Is the **spacing** between the two layers adjustable? | Yes: set `bz 段上下间距` / `dsb 段上下间距` separately under "Score settings → Layout → Temporary segments" (unit px, 10–80, default 22 ≈ 1.7× font size). Changing the bz spacing only moves the section layer up / down, the main melody does not move; changing the dsb spacing **expands both layers symmetrically** and the block's centre line still aligns with the main melody baseline. This is a **score-level** setting and is written into `# jps-config` |

**Notes**:

- Sections must be **closed in pairs** (`{bz … }`); a missing `}` reports "end `}` not found".
- Sections **do not support nesting** — writing `{bz` / `{dsb` inside a section reports "cannot be nested inside an existing section".
- A standalone `}` reports "stray `}`".

**Audition behaviour (voices and timbres)**:

Overlapping regions are played as **two voices**, each with a different timbre and a different-coloured block:

| Section type | Upper layer (section content) | Lower layer (main melody within the envelope) |
|---|---|---|
| **`{bz … }`** | **Accompaniment voice**: uses the **2nd available timbre** (the 2nd `Y:` line of the script; "手风琴" if there is none), velocity **0.75** | **Main voice**: keeps that score line's timbre, velocity unchanged |
| **`{dsb … }`** | **Second voice**: uses the **2nd available timbre** (same as above), velocity **0.75** | **Main voice**: uses that score line's timbre, velocity unchanged |

- The section layer and the main melody **sound at the same instant on the same beat** (the time is determined by the layout coordinates, and stays in sync under repeats / volta brackets as well).
- Overlapping regions are presented as **multiple voices**: **each of the two layers has its own colour block, moving in sync** (upper = section content, lower = main melody within the envelope).
- When the section sits inside `|: … :|`, **it is played on every pass**.
- Colour blocks are **coloured by timbre** — different timbres get different colours; when the timbre is switched with `@instrument name` during playback, the block colours change accordingly.
- The timbre of the accompaniment / second voice is **determined by this score** (the 2nd `Y:` line, "手风琴" by default) — **with "Timbre" set to "Auto"** it is not flattened into the same timbre by anything else;
  but **when a specific timbre is selected, the whole piece is unified**, and both voices in the overlapping region are switched to it as well (adj455, see the timbre priority in 2.9).
- The 1st available timbre is the main voice's timbre (default "大钢琴", i.e. the first entry of the enabled list under "Global settings → Timbre library").

**Colour block dynamic delimiting** (adj429): the colour blocks of multiple voices Q1/Q2 are **divided automatically** along the voice centrelines (without overlapping each other); the upper and lower layers of a temporary overlay section are likewise divided along the centreline, and each block is at least 4 px high (hidden if less). Colour blocks do not intrude into the lyrics area (the default lower edge of `+0.6× font size` is far smaller than the lyrics line `quci=15`). **adj429b (dsb: strictly equal heights)**: the upper and lower colour blocks of dsb are **strictly equal in height** (user suggestion) — the "symmetry centreline" is moved up from row.y by 0.25× font size = 3.25 px, so that the upper uses TOP_EXT(1.1ns) to cover the beam lines and the lower uses BOT_EXT(0.6ns) without pressing on the lyrics; the centreline offset absorbs the natural asymmetry of the upward / downward extensions; the whole group then shifts up slightly, but the bottom of the upper melody part − quci=15 ≫ 3.25, so there is no risk of intrusion.

**Colour block colours (adj432; the roles were swapped after the adj722 specification reversal)**: the voice role inside the section determines the block colour — `{bz … }` upper (accompaniment) = **blue**, `{dsb … }` upper (**second voice**) = **green**, `{dsb … }` lower (**main voice**) = **red**; ordinary main melody is still coloured by timbre (1st timbre red, other timbres take the palette in order).

**Draggable section-layer spacing (adj432)**: under "layout guide dashed lines" in the preview area, the section-layer dashed line is **purple** (distinguished from score lines in green, the description header in orange and the margins in cyan); drag it to adjust:
- `{bz … }` upper dashed line → `segmentRowGap.bz` (spacing between the accompaniment layer and the main melody; drag up = increase)
- `{dsb … }` upper dashed line → `segmentRowGap.dsb` (drag up = increase the spacing, both layers expand symmetrically)
- `{dsb … }` lower dashed line → `segmentRowGap.dsb` (drag down = increase the spacing, same variable)
- `{tp … }` substitute-score line dashed line → `segmentRowGap.tp` (spacing between the substitute-score line and the lyrics line below it; drag up = move the layer up, see 2.12b)

Dragging changes the two values under "Score settings → Layout → Temporary segments" and writes them into the score's `# jps-config` (diff write) — so the same `.jps` lays out identically when opened on another machine or by another person.

## 2.12b Interlude marker `{jz N}` (this passage is silent for a few beats)

Scores often say "interlude omitted" — **those beats have no notes, but they really do exist in the accompaniment**. Use `{jz N}` to tell the program
"**this rest sounds for N beats in total**", and playback / audition / dynamic score video will wait for N beats, while **the layout does not move a single pixel**.

**Syntax**: `{jz N}` immediately follows a **rest** (`0` visible / `8` hidden). The three forms are equivalent:

```jps
V: 1.0
B: 间奏示例
D: C
P: 4/4
Q: 1 2 3 4 | 5 6 7 1 | 0{jz 16} | 1 2 3 4 |
```

The same meaning can also be written as `0 {jz 16}` with a space (**this is what auto-format produces**), or as `0{jz16}` without a space;
all three parse to exactly the same result.

**Three recommended forms**:

| Form | Layout width | Actual playback | When to use |
|---|---|---|---|
| `0{jz 16}` | 1 beat | **16 beats** | Simplest (this measure is exempted from the "beat count mismatch" warning) |
| `0---{jz 16}` | 4 beats | **16 beats** | When you want this measure to still be 4/4 wide — **recommended**: neither warns nor needs padding |
| `8{jz 16}` | 1 beat (**not displayed**) | **16 beats** | Pure silent insertion: nothing is drawn on the score |

**Rules (be sure to remember them)**:

- **N is "how many beats this rest sounds in total" (a replacement), not "how many more beats to add"**.
  `0{jz 16}` = 16 beats; `0---{jz 16}` is also 16 beats (the augmentation dash only changes the layout width).
  To express "rest for 1 beat first, then a 16-beat interlude", write `0 0{jz 16}` = 17 beats.
- **`N` is always the real interlude beat count**; do not use `0{jz 13} 0 0 0` to pad out 4 beats —
  that hides "how long the interlude is" in arithmetic, and later writing one more or one fewer `0` silently changes the interlude length.
- **Layout does not move**: `{jz N}` is a zero-width marker (it does not enter `tokenDuration`); with or without it, every note on the score stays in the same position.
- **Multiple voices**: each voice needs its own copy to be extended together; written in one voice, it only affects that voice.
- **No measure numbers**: the interlude does not create a "virtual measure" — after the interlude, the score's measure numbers are fewer than the real measures in the accompaniment by `N ÷ beats per measure` (16 beats, 4/4 ⇒ 4 fewer measures).
  "Which measure" in section markers / the command line all counts by the **score**.
- **Dynamic score video**: the color block **stops on that `0`**, the bouncing ball bounces in place once per beat for N beats, then continues to the next note;
  an interlude at the end of the piece also lengthens the video (it does not end early).

**Annotations are also recognized (legacy score compatibility)**: writing `间奏N拍` or `N拍间奏` in an annotation (e.g. `0"16拍间奏略"`) is equivalent to
`{jz N}`. When both are written, `{jz N}` wins. ⚠ But the annotation's N is "the length of the whole interlude segment":
`0"16拍间奏略" 0 0 0` becomes 16 + 3 = **19 beats**, and the program gives a warning suggesting you change it to `0---{jz 16}`;
when the annotation only says "interlude omitted" without a beat count, the interlude plays by the score duration (1 beat), and you are also prompted to add `{jz N}`.

**Messages when written incorrectly**: `{jz}` missing a beat count, written on a note, or written inside a `{bz}/{dsb}` segment all produce dedicated warnings (it never takes effect silently).

## 2.12b Substitute segment `{tp … }` (the same measure played differently on two passes)

When a melody repeats, **a certain measure may be played differently on some passes** (in notation this is often written as a short "ossia" in brackets below),
represented by a **substitute segment** `{tp … }` — it is written in a **lyrics line**, and **the k-th lyrics section = the k-th pass**:

```jps
V: 1.0
B: 如愿（片段）
D: C
P: 4/4
Q:  |: 1 2 3 5 | 6 1 2 3 | 4 3 6 6 | 2 3 4 5 :|
C:  有 人 放 烟 花 有 人 追 晚 风 借 一 缕 时 光 捧 一 片 星 空
C2: 有 人 唱 情 歌 有 人 听 晚 钟 {tp 4/ 3/ 6,/ 6,/ 1/ 1/ 1} 借 一 丝 懵 懂 惊 一 片 翻 涌
```

(If the 3rd lyrics section needs yet another way of playing, write another `{tp … }` in its own `C3:` line.)

| Rule | Description |
|---|---|
| Where to write | **Only in a lyrics line** (`C:` / `C2:` / `C3:` …); writing it in a `Q:` music line reports an error with a hint |
| Which pass | **The lyrics line's index**: `C:` (= `C1:`) = pass 1, `C2:` = pass 2, `C3:` = pass 3 … adding a lyrics section adds another substitute set |
| Anchor | The substitute takes effect from the note corresponding to **the lyrics character immediately after `{tp … }`** (so write it before "the first character of the replaced span") |
| Length | **Total beats inside the segment** (the segment itself **does not occupy** beats of the main melody): `4/ 3/ 6,/ 6,/ 1/ 1/ 1` = 4 beats ⇒ exactly covers that measure |
| Syntax inside | The same set as a music line: notes/duration/slurs/grace notes/ornaments are all fine, and it may cross measures; **no bar lines needed**. **Nesting is not supported** inside a segment |
| Preview | Drawn **above the lyrics line it belongs to** (a pair of parentheses is added automatically; each parenthesis keeps `0.75×` the font size = `TP_BRACKET_GAP` from the segment's first/last note, **not tight against them**; when the segment starts at a **bar line**, the left parenthesis may extend slightly to the left of the bar line, so it is not clamped back by "the inside of the bar line" and covers the digits), and **beat-by-beat co-located** with the main melody (`x` exactly matches the main melody note of the same beat, **no horizontal compression**) |
| Layer height | **`{bz … }` (temporary accompaniment) and `{tp … }` (substitute)** keep the font size, and the whole layer height is **squashed to 2/3** — it looks "flatter", so at a glance you can tell "this is another layer / another pass"; **the first voice of `{dsb … }` (temporary multiple voices) keeps normal height** (`adj693`, user request: "the first voice of temporary multiple voices is no longer compressed in height, and is displayed at normal height") — it is "**two voices stacked vertically**", and squashing would make the first voice a head shorter than the layer below and hide the voice separation |
| Spacing | **Each of the three dashed lines controls one gap**: the dashed line of lyrics line 1 → the gap between the lyrics area and the music part above (`height_quci`); the dashed lines of lyrics line 2 and later → the gap between lyrics lines (`height_cici`, A); **the substitute row's dashed line → the gap between the substitute row and the lyrics line below it** (`segmentRowGap.tp`) — dragging it moves **the substitute layer itself** (the lyrics line below does not move) |
| Space taken | The substitute layer pushes that whole lyrics line down by **its own height B** ⇒ **with a substitute, lyrics line spacing = A + B**; without one = A |
| Width taken | The substitute layer and the main melody **share the same set of beat slots**: each beat takes the requirement of "the denser of the two layers" (`adj629m`). The subdivisions **inside** a beat are distributed by **the substitute's own durations** into "**the slot covering the main melody note at that beat position**" (slot right edge = next note's x, last note = `x + width`; when a beat has several notes it **must be split** — using "ink width" or linear interpolation over the whole beat squeezes the substitute's 16th notes into overlap or even backwards, `adj659b`); when the beat start has a main melody note, it is **strictly on the same beat and same position** (`adj629k`). ⚠️ We tried "re-layout the whole line's width by beat demand + break lines earlier + force full justification"; measured results were **clearly worse for the whole line**, and it was reverted (`adj659` → `adj660`) |
| Multiple `{tp}` in one line | **Non-overlapping ones are placed on the same horizontal line** (drawn side by side, the whole line reserves only **one** B extra) — two substitutes in one line (e.g. `… {tp 4/ 3/ 6,/} … {tp 1/ 1/ 1} …`) do not each take a line (`adj655`). Only when **the horizontal ranges really overlap** (e.g. two `{tp}` written back to back with anchors on the same beat) does one stack above the other |
| Marks inside | **Slurs** `( … )`, grace notes, ornaments and so on can be written normally inside a segment (slurs are drawn paired by the segment layer's own notes) |
| Playback inside | **The same rules** as a music line: **grace notes** (before/after, long/short), **performance ornaments** (mordent / tap / stacked tone), and **glissando** all sound as usual inside a segment (completed from adj637; durations are likewise taken only from the note itself, without changing the segment's total length) |
| Slurs inside | **The same rules** as the main melody: adjacent notes **of the same pitch** inside a slur = **one long note** (durations added, attacked once, e.g. `(6// 6/)` sounds for 0.75 beat); **different pitches** are played separately as usual (`(6// 7/)` = two notes). Notes with grace notes/mordents do not take part in the merge |
| Lyrics alignment | **Characters follow "this pass's sounding-note sequence"**: the substitute's notes are **spliced into** that sequence (the substitute segment replaces the covered main melody notes with **its own notes**), and characters are matched by slot to the **k-th sounding note** (`@` skip still occupies a slot = skips one sounding note). How many main melody notes a substitute segment "covers" is computed from **its own beat span** (`adj675`) — the old rule "a substitute with N notes occupies N slots below" **eats extra slots**: when it covers 4 notes but has 5 of its own, the 5th character is grabbed onto the substitute's last note, while the main melody note that should have taken that character **is left with no character** (reported by the user on 2026-10-15, `adj675`). When the substitute has **fewer** notes than the covered count, the extra main melody notes **are still character positions** (no character is lost, `adj658`) |
| Brackets at both ends | The spacing between the substitute layer's `&zkh`/`&ykh` and the notes is computed by **ink**: left parenthesis `0.375 × segment layer font size` (**half a gap** — its reference is "the left edge of the note block", and the digit ink is inset further right, so a full gap looks too loose, `adj664`), right parenthesis `0.75 × segment layer font size`. Both sides may **cross the bar line** (the substitute layer has its own line and does not squeeze other content), but **the right parenthesis must not go beyond the page margin line** (the right boundary of the content area). **When a substitute envelope reaches the end of a line**, that line reserves the width of "brackets + gap" (the whole line is spread over a slightly narrower usable width, ≈1.5%), so the `)` at the line end still has a complete gap (`adj629k`/`adj657`/`adj661`/`adj662`/`adj663`/`adj664`) |
| Playback | On **the k-th pass** the substitute replaces that stretch of the main melody (timbre/velocity match the main melody); other passes still play the main melody. MIDI/WAV export uses the same source |
| Playback boundary | The criterion is **overlapping duration ranges**: main melody notes that intersect the substitute's covered range do not sound on that pass (avoiding a "fight" with the substitute); **the substitute returns to the main music part as soon as it finishes** — a main melody note whose start falls exactly on the substitute's end still sounds as usual (e.g. when the substitute covers the first two beats, the note on beat 3 must be played) |
| Layout | Adding a substitute **does not change the main melody's notes or spacing**; it only **reserves height** for it in that line; scores without `{tp}` are unaffected |
| Click interaction | Notes in the substitute layer **are clickable** just like the main melody: a single click jumps the editor to the corresponding note inside `{tp … }`; during audition a single/double click starts playback from that note |
| Formatting/coloring | A segment is **music-part content**: the editor colors it with **the music part's colors** (notes orange, bar lines gray-blue, `{tp`/`}` in the line-header color), and "Format" also adds spaces inside the segment by music-line rules (lyrics text stays as is) |
| Spacing | **The `tp` segment vertical spacing** in "Score settings → Layout → Temporary segments" (default 14 px) = the gap between the substitute row and the lyrics line below it; the preview dashed line is draggable (dragging it moves the substitute layer itself) |

**Warning (non-blocking)**: when a lyrics line's substitute **can never be played** under the section's repeat count (e.g. `C3:` is written but the section repeats only twice),
the substitute will not take effect — change the repeat sign to a form that can reach pass 3 (`:||:` or `&ds`), or delete that substitute.

> **Difference from `{bz … }` / `{dsb … }`**: those two add a layer **at the same time** (accompaniment/multiple voices, played on every pass);
> `{tp … }` is "**this pass is replaced by another segment**" (it replaces the main melody and only takes effect on its own pass), and it is written on a lyrics line rather than a music line.

## 2.13 Spacing rules between blocks

**Exactly one space between blocks**: note blocks, bar line blocks, slurs `(` `)`, ornaments `&…`, volta brackets `[` `]`, and instruments `@…@` are each independent blocks.
No spaces are written **inside a note block** (`1'#`, `1/.`, `3[2/]` are all written without spaces). Extra or missing spaces are reported by the parser.

## 2.14 Page settings line `# jps-config`

- The program writes "this score's layout settings" into this line: `# jps-config:{"note_size":14,"margin_left":55}`.
- **Diff writing**: only items different from the defaults are recorded; **when everything is default, this line is emptied to `# jps-config:{}`** (adj629t: the line's position is kept,
  and the line is no longer deleted entirely — the new-file template is `{}` anyway).
- **"Restore defaults" = return to the complete state of the code defaults** (adj629s): clicking it restores **all** score-level settings —
  including optional items such as "dragged description-header element positions" (`metaPos` / `heights` / `segmentRowGap` / `lyricShrink` / `showInstrument`);
  then click "Save settings", and if everything really equals the defaults, this line is `# jps-config:{}` (no tail like `{"metaPos":{…}}` is left behind).
  `metaPos` records **the custom positions of the description-header elements** (`title`/`subtitle_i`/`author_i`/`keyline`/`tempo`/`notes_i`,
  px offsets relative to their own anchors) — it only appears when **you drag those texts in the preview area**; if you never dragged, the field does not exist.
- **Watermark layer and background layer (adj965)**: two more groups were added to score settings; the keys are listed in `docs/SETTINGS-AUDIT.md` lines 38–56
  (watermark `wmEnabled/wmType/wmText/wmImage/wmSize/wmScale/wmRotate/wmRepeat/wmRepeatGap/wmOpacity/wmOffsetX/wmOffsetY`,
  background `bgEnabled/bgImage/bgScale/bgRotate/bgOpacity/bgOffsetX/bgOffsetY`).
  **Both master switches `wmEnabled` / `bgEnabled` are off by default** (user decision of 2026-10-15): nothing is drawn unless checked;
  once checked they are written into `# jps-config` (otherwise the layer would not show when opened on another machine).
  The remaining fields default to their default values ⇒ a score that does not use this feature **gains not a single extra key**.
  The default text of a text watermark is 「爱记谱・iJipu」, font size 22 (`adj1189`; still off by default).
  By default the watermark is at the center of the page, rotated -45°; after checking "Tile repeatedly" it tiles the whole page by "Tile interval"
  (interval default **300%** = step is 4× the watermark's own size; 100% = 2×).
  **The tiling grid is anchored at the watermark's own center** (adj965f, user decision) ⇒ when you adjust "Position" or `Alt+drag`, **the whole field moves together**,
  and the cell at the anchor is the watermark itself; when the anchor is dragged off the page, the page **is still fully tiled** (the grid is computed on the fly relative to the anchor).
  Image files take **a path relative to this `.jps`**; in the plugin you can also write an Obsidian **double link** `[[图片.png]]`; `data:` embedding is accepted too.
  > ⚠ **This pokes a hole in "score self-containment"** (the other side of adj480): when you send a `.jps` to someone else, **images with relative paths do not travel with it**.
  > To send it to others, either send the images along, or use "Embed into score" in the panel to turn them into `data:` URIs (self-contained, but the source gets bigger).
  The layer order (from top to bottom): **score → watermark → background**; both layers show **only the part inside the page**.
- **Adjust these two layers directly in the preview (gestures)**: after opening "Layout assistant" (the "Layout" button in the top bar, or `Ctrl+E`),
  on the previewed score:

  | Operation | Effect |
  |---|---|
  | `Alt` + wheel | **Scale** that layer: a text watermark changes its **font size**, an image watermark and the background image change their **width ratio** (5 per step, clamped to 10~1000; font size about 5% per step, clamped to 6~400) |
  | `Alt` + `Shift` + wheel | **Rotate** that layer (5° per step, clamped to -180~180); rotation is **around the element's own center**, not the mouse position |
  | `Alt` + left-button drag | **Translate** that layer (changes the center offset, rounded to 1pt); hold `Shift` while dragging to snap to the page center |

  Three preconditions, **all required**: ① "Layout assistant" is on; ② that layer is enabled ("Enable watermark" / "Enable background" checked);
  ③ that layer has content (the background image path is non-empty; for the watermark look at **the kind actually drawn** — a text watermark needs text, an image watermark needs a path).
  When all three hold, key hints appear in the bottom-right corner of the preview; **when both watermark and background are adjustable**, there is also
  an "Adjust target: watermark / background" switcher there — click to decide which layer the gestures act on (when only one layer is adjustable it acts on that one directly, and no switcher is shown).
  After a gesture ends (drag released, or the wheel stops for about half a second), the change is **written automatically into this line's `# jps-config`** (diff,
  one undo record per gesture). What is written is not only the item the gesture touched: **the adjusted layer is solidified as a whole**
  (enabled + content + all parameters) — otherwise you would get a half-baked config like "only a width value written, but the layer is off",
  and that layer would still not show when opened on another machine. These items can also be changed as before in "Score settings → Watermark / Background".
  > The wheel steps in a **cumulative** way: about 100px accumulated moves one step (one notch of a mouse wheel is exactly one step; a touchpad swipe will not jump several steps).
  > If this layer still **exists only in the settings panel** (not written into the score), the preview corner reminds you in red text — at that point, typing in the editor,
  > or refreshing the page, makes the layer display again by the score's settings (= still off);
  > click "Save settings", or just adjust it once with a gesture, and it is written into the score.
- **Default description-header arrangement (adj629u): the three blocks each "hug a corner", arranged in order** — the left side (`D:` key + time signature on one line, `J:` tempo on one line)
  hugs **the bottom-left corner of the description-header area** (the last line at the bottom, the line above stacked upward; when there is only one of them, it hugs the bottom edge itself);
  the right side (`Z:` author, may be multiple lines) hugs **the bottom-right corner** (first line on top, last line at the bottom edge);
  the centered block (`B:` title / subtitle / `Y:` instrument) hugs **the top edge of the area**, continuing line by line downward.
  Line spacing scales automatically with "description-header font size / title font size" (large fonts do not get squeezed together). **The empty config (`# jps-config:{}`) is exactly this arrangement**;
  only an element you have dragged follows `metaPos`.
- **`=` alignment on the two description-header lines (adj629v)**: when `D: Bb` previews as `1 = ♭B` and `J: 62` previews as `♩= 62`,
  the two `=` signs **align left-right in the same column** (including cases with accidentals; an accidental only pushes the letter and the time signature right, without moving the `=`).
- **Write only "the items you changed" + score self-containment** (adj480): when you click "Save settings" in "Score settings", only the fields **you actually changed this time** are written into the score.
  The program **no longer keeps a local copy of "page settings"** (older versions did, and applied it to scores without their own settings) — therefore
  "what you see" is decided only by "**code defaults + this line in the score**": copy the source to someone else (or open it on another machine / browser)
  and the display is identical (the only uncertainty is fonts: the font **family** travels with the score, but the other machine may not have that font installed, and falls back along the font stack).
- Please **do not hand-edit** this line — to change things, use "Score settings"; changes are written back automatically.
- Precedence: **source (this line) > code defaults**.
  (The host side may have an additional "host default layer": e.g. the Obsidian plugin's plugin settings and the note's frontmatter — they apply only to items **not written in this line**,
  and they do not travel with the score; to bring them into the score, use "persist with score" in the plugin.)
- **Syntax requirements** (violations now produce warnings instead of failing silently): it must start **at column zero** (no spaces/tabs at the start of the line);
  the value must be a **JSON object**; keys must be recognizable setting items (a typo produces a warning); value types must be correct
  (numbers for numeric items, `true`/`false` for boolean items, `page` takes `A4`/`A5`/`A4_horizontal`/`A5_horizontal`,
  layout mode takes `space`/`duration`, slur style takes `0`/`1`/`2`). An invalid item is **ignored with a warning** (a problem entry + an orange dot in the status bar, with the line number);
  if the whole JSON line is broken, the whole line is ignored, defaults are used, and the score still renders as usual.

Related layout rules (adjusted in "Score settings → Layout"):

| Item | Description |
|---|---|
| Paper / margins | A4/A5/landscape; four margins (default 40 top/bottom, 50 left/right px) |
| Min measures for justification | Default 4: **applies only to the last line** — non-last lines are always justified (filling the whole line), and **only the last line** is judged by it: a last line with measure count ≥ this value fills, and < this value is naturally aligned (with whitespace at the line end). To make the last line flush right too, set it to a value "not less than the last line's measure count" |
| **Measure slots for a single-line music part** | When a music part has **only one line** and its measure count is less than the value above (e.g. a new file with just 1 measure), the whole line is **pre-divided into measure slots** by that value: each measure takes one slot, the notes inside a slot spread out automatically, and the line end is left blank; if a measure's content does not fit, it spreads by its own natural width. ⚠ A single-line music part **is itself the last line** (so the "applies only to the last line" rule above still applies to it) |
| Layout mode | Space-first (default, spread by body width + slack) / Duration-first (by duration ratio) |
| **Show measure numbers** (default **on**; adj630c changed it from off to checked at the user's request) | When on, a boxed measure number is drawn **below the bar line on the left side** of the measure; **the box's top edge is 1px from the bar line's lower end** (adj906 final); **both the number and the box are displayed at 3/4 of the grace-note font size**. The number is drawn **in the music line's own space** (inside the gap below the bar line's bottom edge), so **toggling it does not change the layout** (line height, lyrics positions, and pagination all stay put). A bar line **in the middle of a line** draws the number directly below it; **if the measure due for a number happens to be at the start of a line**, it is moved below **the bar line at the end of the previous line** (adj967, user's rule of 2026-10-17: the two places are the same measure boundary, and the line-end side **has a line to attach to**, which is more intuitive) — so the cell at the start of a line usually **shows no** number; only **the very first measure of the piece** (no previous line) is drawn at the start-of-line hidden bar line position (= the margin line). For a **multiple voices** block, the block-start number is drawn **between the brace and the notes**, at the same height as below the bar line (the height is taken from **the main voice**'s line, i.e. the `voice 1` row); when **temporary multiple voices** (`{dsb}` etc.) put the melody and other layers on different horizontal lines, the number likewise hangs below **the main voice**'s bar line (following that layer's height). **No box is drawn when there is no measure after the last bar line** (adj967, reported by the user with a screenshot) — writing an extra bar line at the end of the source (e.g. `… 4 5 6 7 \| \|`) or leaving an empty measure parses into an empty seg, and that "ghost last measure" **gets no number and no box**; if the same empty measure is in the **middle**, it is still one cell in the sequence and is numbered as usual |
| **Number interval** (default 4) | Show a number every N measures: default 4 ⇒ measures 4, 8, 12, 16 … (**continuous numbering across the piece**; inside a multiple-voices block each measure counts only once). Set it to 1 to number every measure; range 1–99 |

## 2.15 "Auto-formatting" of Notes

You do not have to hand-craft spaces while editing: when the cursor leaves a `Q:` line, the editor tidies the spaces between blocks automatically (inserting a space before digits, and so on).
What formatting targets is the **space between blocks**; the notation inside a block (`1'#`, `3[2/]`) is never split apart.

Lyrics lines (`C…:`) use the same convention: one space between lyric slots, while `@` placeholders, `~` joined characters, quoted annotations, and trailing punctuation are never split or altered. The notation inside a `{tp … }` substitution segment is still formatted by the `Q:` line rules. In short: **reflow and manual formatting now produce the same lyric spacing.**

---

# Part 3: Combined Examples (Ready to Paste and Run)

> Each block is a **complete, usable .jps score** — paste the whole block into the editor (or into a \`\`\`jps code block in a note) and it renders directly.
> The examples are split by theme, and each block demonstrates several syntax features at once; `npm run smoke` parses every example in this document block by block, so they always keep running.

**Example 1: Basic Notes and Durations** (header lines, numeric notes, duration line `/`, high octave dot `'`, low octave dot `,`, accidentals `# $ =`, rest `0`, lyrics aligned one character per note)

```jps
V: 1.0
B: 示例一：基础音符与时值
Z: 佚名 词曲
D: C
P: 4/4
J: 88
Q: 1 2 3 4 | 5/ 6/ 7 1' - | 1 2# 3$ 4= | 5, 6, 7, 0 |
C: 一 二 三 四 五 六 七 八 九 十 百 千 低 音 休 止
```

**Example 2: Duration Details** (dot `.`, extension dash `-`, slur `( … )`, connection dot `(1)`, preceding grace note `1[65]`, following grace note `1[h65]`)

```jps
V: 1.0
B: 示例二：附点·增时线·连音线·连接点·倚音
Z: 佚名 词曲
D: C
P: 4/4
J: 88
Q: 1. 2/ 3/ 4. | 5 - - - | (6) 7 1' 2' | 3[2/] 4 5[h6/] 7 |
```

**Example 3: Repeats, Volta Brackets and Barline Modifiers** (`|:` `:|`, volta bracket `["1."` / `|]`, last-time volta `["结束句"`, `&fine`)

```jps
V: 1.0
B: 示例三：反复与跳房子
D: C
P: 4/4
J: 100
Q: |: 1 2 3 4 | 5 6 7 1' |["1." 1 2 3 4 :|["2." 5 4 3 2 |] |: 6 7 1' 2' :|["结束句" 3 - - - |] ||&fine
```

**Example 4: Three Ways to Align Lyrics** (`@` skips one note, `~` puts two characters on one tone, punctuation follows the character automatically, one line of music against several lines of lyrics)

```jps
V: 1.0
B: 示例四：歌词对齐
D: C
P: 4/4
Q: 1 2 3 4 | 5 6 7 1' |
C: 一 @ 三，四 五~六 七 八 九
C: 二 二 三 四 五 六 七 八
```

**Example 5: Multiple Voices and Instrument Switching** (`Q1"声部名":` / `C1:`, hidden rest `8`, hidden barline `|*`, multiple `Y:` lines, `@乐器名@` and `@@`)

```jps
V: 1.0
B: 示例五：多声部与乐器切换
D: C
P: 4/4
J: 96
Y: 钢琴
Y: 弦乐
Q1"主旋律": 1 2 3 4 | 5 6 7 1' | @弦乐@ 1' 7 6 5 | 4 - - - ||
C1: 一 二 三 四 五 六 七 八 九 十 百 千 万 里 江 山
Q2"伴奏": 8 8 8 8 |* 8 8 8 8 |* 8 8 8 8 |* 8 - - - |*
```

**Example 6: Ornaments, Dynamics and Breaths** (note annotation `1"文字"`, `&tr` trill, `&tu` tonguing, `&die` stacked tone, `&mp` / `&f` dynamics, breath `&hx`, standalone brackets `&zkh` / `&ykh`, equal-duration slur group `(y …)`, crescendo `3 <+` and its end `!`)

```jps
V: 1.0
B: 示例六：装饰与力度
D: C
P: 4/4
J: 84
Q: 1"渐强" 2&tr 3&tu 4&die | 6 &hx 5 &mp 4 &f 3 | (y3/ 2/ 1/) 6 7 1' | 2 3 <+ 4 - ! |
Q: &zkh 5 6 7&ykh 1' | 2 - - - | 0 &hx 3 4 - | 5 6 7 1' ||
```

**Example 7: Pagination, Notes and Comments** (`[fenye]` forces a page break, `S:` end-of-score note with `\n` line breaks, `#` comment line, temporary time signature `"p:2/4"`, page settings line)

```jps
V: 1.0
B: 示例七：分页与说明
D: C
P: 4/4
J: 90
# 下面这行是注释，不会渲染
Q: 1 2 3 4 | 5 6 7 1' |"p:2/4" 1 2 | 3 - |
[fenye]
Q: 5 6 | 2' - ||
S: 本谱为语法示例\n可自由修改
# jps-config:{"margin_left":50,"margin_right":50}
```

---

# Part 4: Errors and Troubleshooting

The editor colors the **line number gutter** (red = error, yellow = warning); click a problem strip to jump to the offending position.
Every error message comes with the **correct form**.

| Error / Symptom | Common Cause | Correct Form |
|---|---|---|
| Two spaces between blocks | **Exactly one space** between blocks | `1 2 3` (not `1  2`) |
| Unrecognized symbol | A character this syntax does not have (such as `%` or a full-width space) | Use a legal symbol; when unsure, see the table in 2.4 |
| Unclosed quote | `1"注释` is missing the closing quote | `1"注释"` |
| Extra or missing spaces break parsing of `@` and `&` | A standalone block does not occupy a slot of its own | `1 &tr 2`, `1 @弦乐@ 2` |
| Volta bracket in the wrong place | `[` is not written **after a barline** (at the start of a line you may write `[` directly, no `\|/` needed) | At the start of a line write `["1." …`; inside a line write `\|["1." …` |
| A `C:` line "stands alone" (no music line before it) | A lyrics line must follow the **`Q:` line of the same voice** | Write `Q:` first, then `C:` |
| A warning on `@乐器名` | Old form | Switch to `@乐器名@` |
| Slur not drawn / drawn somewhere else | ① A missing space between `(` and the notes, or a connection dot `(1)` was taken for an ordinary note; ② **one bracket too many or too few** (which pushes the inner level up to the third level, or leaves a bracket hanging); ③ nesting deeper than two levels | ① Write slurs as `( 1 2 )` (**leave a space** between bracket and notes) and write only **connection dots** tight, as `(2)` (see 2.7); ②③ read the warning in the problem strip (it **names the offending `(`**: nested more than two levels / `(` with no matching `)` / one extra `)`), and balance the brackets as it says |
| Crescendo / diminuendo not shown | Missing the closing `!`, or it crosses a line | Write `<` and `!` **after the notes on the same line**; without `!` it ends at the line end |
| Wrong number of extension dashes / notes swallowed | `-` was treated as "dropping one level" and written after a crescendo or an encoding | A crescendo only has `+`; `-` is always an extension dash |
| No sound on playback | The sound library is not ready / no timbre is checked | On desktop the built-in instruments are prepared automatically on first launch; on Web the first run needs one online download; check a timbre under "Global Settings → Sound Library" |

---

# Appendix A: Compatibility with "Tomato Jianpu"

## A.1 In One Sentence

iJipu **follows** the `.jps` extension and script syntax of "Tomato Jianpu" (originally the online editor at `doc.lezhi99.com/zhipu`), with this goal: **a score exported from the original site is basically ready to use once pasted in**.
This engine parses everything the original site's formatting produces (such as splitting `5-` into `5 -`), so copied scores need no manual cleanup.

**Carried over (parsed exactly as the original site writes it)**: header lines `V:` `B:` `Z:` `D:` `P:` `J:` `Y:` `S:`; `Q:` / `C:` lines (including voice number and name);
notes and rests, high and low octave dots, accidentals, durations and dots, barlines and repeat signs, volta brackets, slurs,
`&` ornament codes, lyrics rules, and `[fenye]` pagination.

Below are the **places that differ from the original site** and the **notations this app adds**. Wherever they disagree, **this document is authoritative**.

## A.2 Where This App Differs from the Original Site

| Item | Original Site | iJipu | Basis |
|---|---|---|---|
| **Instrument switching** | `@乐器名` | **`@乐器名@`** is recommended (`@` on both sides) — only this way can instrument names containing special characters be parsed safely.<br>The old `@乐器名` **still parses**, but raises a **warning** telling you to switch to the new form. | `docs/SOUNDBANKS-SPEC.md` §1 |
| **Grace note durations** | A group of grace notes totals the durations of its members | A group of grace notes **splits the duration it occupies evenly**. Example: in `3[3/2/]` the main note goes from 1/2 beat to **3/4 beat**, and each grace note from 1/4 beat to **1/8 beat**. | `adj505` / `adj507` (`docs/ERRORS-LOG.md`) |

> Item 2 is an **observable behavioral difference**: for the same score with grace notes, playback durations differ slightly between the two sides (**the score layout is identical**).
> When notating, simply follow the rule in this document.

## A.3 Notations This App Adds

| Addition | Description | Details |
|---|---|---|
| **Equal-duration slur group** `(y …)` | The notes in the group **split** the group's duration evenly, with a number above the slur. Note: at the **end of a measure** it counts by the "remaining duration", while in the middle it counts by the duration written. | §2.7 |
| **Breath mark** `&hx` | Marks the breathing position. **Not counted as a beat** (it does not affect measure duration validation). | §2.6 |
| **Trill extension** (lengthened trill `+`) | Keeps the trill going longer. | §2.6 |
| **Page settings line** `# jps-config:{…}` | Writes layout / font settings **into the score source**, so that "copy the source to someone else and the result matches". | §2.14 |
| **Temporary sections** `{bz … }` / `{dsb … }` / `{tp … }` | Temporarily add a layer of accompaniment inside a section / temporarily split into two voices / write the same measure twice with different playing styles. | §2.12, §2.12b |

## A.4 To Be Confirmed (No Guessing)

The project has **no record** of whether the original site also has the following, so they are listed **separately** here, not mixed into the two tables above:

- **Temporary sections `{bz}` / `{dsb}` / `{tp}`** and the **page settings line `# jps-config`** —
  they have their own sections in this document and are layout-layer extensions, so they are listed under A.3 for now;
  **if the original site has them too, please say so and I will move them back into the "carried over" column**.
- The original site's **complete list of notations** (its official manual) is not in this repository at present; the table above lists only the entries whose **basis can be traced**.
  With a copy of the original manual at hand, comparing item by item would let A.2 / A.3 be completed.

---

## Appendix: Code Block Parameters (`v=` view / `z=` zoom)

In an Obsidian note, or in this web document, a \`\`\`jps code block accepts **parameters** after the language name (separated by spaces):

```jps v=s z=150 playground
V: 1.0
B: 茉莉花
Z: 中国民歌
D: Eb
P: 4/4
# jps-config:{"align_min_bars":2}
Q: 3 3/ 5/ (6/ 1'/) (1'/ 6/) | 5 (5/ 6/) 5- | 3 3/ 5/ (6/ 1'/) 1'/ 6/ |
C: 好一朵美@丽的茉莉@花，好一朵美@丽的
Q: 5 (5/ 6/) 5- | 5 5 5 (3/ 5/) | 6 6 5- |
C: 茉莉@花，芬芳美丽@满枝丫，
Q: 3 (2/ 3/) 5 (3/ 2/) | 1 (1/ 2/) 1- | (3/ 2/) (1/ 3/) (2. 3/) |
C: 又香@又白@人人@夸。让@我@来将
Q: 5 (6/ 1'/) 5- | 2 (3/ 5/) (2/ 3/) (1/ 6,/) | 5,- 6, 1 |
C: 你摘@下，送给@别@人@家，茉莉
Q: (2. 3/) (1/ 2/) (1/ 6,/) | 5,-- 0 ||
C: 花@茉@莉@花。
```

(The block above is written as `v=s z=150` — it has a row of controls on top, and **changing one immediately reflows the score below**:
what the three view modes (score / full width / whole page) and zoom look like is obvious as soon as you adjust them.
The example is the whole of "Jasmine Flower" (14 measures, 5 lines) — **a score long enough** for the difference to show.)

| Parameter | Values | Description |
|---|---|---|
| `v=` | `s` / `w` / `p` | **View**: `s` score (cropped to the ink, **default**) / `w` full width / `p` whole page |
| `z=` | a number 1–1000 / `*` | **Zoom**: percentage; `z=*` = fit the container width; omitted = 100 (natural size) |

A few conventions (**identical** to the Obsidian plugin):

- Separators are **mainly spaces**, though `,` `;` `|` also work (`v=w,z=150` is fine); **order does not matter**, and **case is insensitive** (`V=W` works).
- **Unrecognized keys and values are ignored**: `v=x` ⇒ treated as absent (the default "score"); `z=abc` ⇒ treated as absent (100%).
- **Run-together text is not a parameter** ✗: `z=150v=p` recognizes neither (otherwise accidental "gluing" would silently turn into another mode).
- The key for the view parameter is **`v=`** (not `m=` — that was a short-lived old name, now retired).
- The **`playground` keyword** (specific to this web document / in-app help): a block written as \`\`\`jps v=s z=150 playground
  renders as **controls + live preview** — pick the view at the top, drag the zoom, check "auto" (`z=*`), click "reset",
  and the score below reflows accordingly; **the controls' initial values are the `v=` / `z=` written on that line**, and "reset" returns to them.
  ⚠ The Obsidian plugin ignores "unrecognized parameters" wholesale ⇒ in a note this is still an ordinary code block, and writing them or not makes no difference to viewing the score.

---

## Appendix: Maintenance Conventions for This Document

- This document is the **user-readable syntax manual** and the **single public source of truth** for `.jps` syntax (the old "Help → Script Rules" page and `docs/JPS-SPEC.md` have been merged into it and are no longer maintained separately): when parser or formatter behavior changes, this document must be updated in the same change (see `.dsh/skills/语法规范同步`).
- The examples in Part 3 are **parsed block by block** by paragraph `[104]` of `npm run smoke`, which demands **zero errors and zero warnings** — the examples must really run, so the document cannot rot.
- Notes that lean toward implementation details (layout geometry, line-breaking rules, etc.) live in project-internal documents such as `docs/SPACE-LAYOUT.md` and `docs/SOUNDBANKS-SPEC.md`, and are not part of the user manual.
