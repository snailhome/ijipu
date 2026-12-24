# iJipu CLI Manual

> - Applies to: **the current iJipu application version** (the manual ships with the app and does not pin a version)
> - License: **AGPL-3.0** | Source and issue tracker: <https://github.com/snailhome/ijipu>
> - 15 commands in total. All examples below are **real run output**: a line starting with `>` is the command typed, and the line right after it is that command's actual output
>   (every example was **actually run** on Windows and the output is copied verbatim; **the version numbers in the examples are those of the environment used at the time**,
>   and do not mean that this manual only applies to that version).
> - This manual is for users and covers only what exists and how to use it; for the implementation and maintenance of the CLI, see `docs/CLI.md`.

---

## 1. Quick start

### 1.1 Registration: making `ijipu cli` work directly in the terminal

Registration is a one-time step; either of two ways works:

- **Register inside the app** (no command needed): in the bottom bar, `Global → Command line`, then click `Register`.
- **Register in the terminal**: `ijipu` is not on PATH yet at this point, so use the full path (the example below is cmd.exe; in PowerShell prefix the command with `&`):

```text
> "%LOCALAPPDATA%\iJipu\bin\ijipu.cmd" cli register
已注册 ✓ 命令行入口目录已加入当前用户 PATH：C:\Users\<你>\AppData\Local\iJipu\bin
  · 请新开一个终端，之后就能直接敲：ijipu cli lint 我的谱.jps
  · 只对当前用户生效，不需要管理员权限
```

After registration, **open a new terminal** and you can use `ijipu cli <命令>` directly. Registration is idempotent; running it again does not write a duplicate entry:

```text
> ijipu cli register
已是注册状态 ✓（PATH 里本来就有这一条，未重复写入）：C:\Users\<你>\AppData\Local\iJipu\bin
```

### 1.2 Available everywhere after registration

What registration saves is the **path**; `cli` cannot be omitted; the command form is always `ijipu cli <命令>`.

| Stage | Command form |
| --- | --- |
| Before registration | `"%LOCALAPPDATA%\iJipu\bin\ijipu.cmd" cli lint 我的谱.jps` |
| After registration | `ijipu cli lint 我的谱.jps` |

| Item | Description |
| --- | --- |
| A new terminal is required | An already-open terminal cannot read the newly added PATH entry, so a new terminal must be opened after registration. |
| Current user only | Only the current user's PATH is modified; no administrator rights are needed, system-level settings are unaffected, and other users are unaffected. |
| Can be undone at any time | `ijipu cli unregister` (or the same button in the app settings) removes only the entry this program wrote and leaves the rest as they are; uninstalling the app also unregisters automatically. |

Upgrading from an older version (which wrote the install directory itself to PATH): `status` marks that form as `legacy` and reports it as not registered;
running `Register` once replaces it, and `unregister` removes both forms.

### 1.3 Confirming that registration succeeded

Open a new terminal and run, in order:

```text
> ijipu cli --version
iJipu 0.88.1
```

```text
> ijipu cli status
iJipu CLI 注册状态：已注册 ✓（终端里可以直接敲 ijipu）
  安装目录：C:\Users\<你>\AppData\Local\iJipu
  命令行入口目录（写进 PATH 的就是它）：C:\Users\<你>\AppData\Local\iJipu\bin
  当前用户 PATH：558 / 2047 字符
  App Paths：C:\Users\<你>\AppData\Local\iJipu\ijipu.exe
```

- If the first one prints a version, PATH is in effect (the simplest check).
- The second one, `status`, reads the actual system state: manual edits made in `Environment Variables` are reported as they are.
- For use in scripts, add `--json`; reading the `registered` field is more reliable than parsing the text:

```text
> ijipu cli status --json
{
  "schema": 1,
  "registered": true,
  …
}
```

(Excerpt. Full fields: `installDir` / `binDir` / `legacy` / `pathLength` / `pathLimit` / `pathValue` / `appPaths`.
When not registered, the first line is `iJipu CLI 注册状态：未注册 ✗（终端里还敲不了 ijipu）`, plus one more line starting with `注册：`.)

**Do not run `ijipu.exe` from the install directory directly in a terminal**: it is a GUI program, so its output ordering and exit codes are unreliable.
Use `ijipu cli …` (after registration) or the full-path form in the §1.2 table.

### 1.4 Common pitfalls

The CLI and the GUI are the **same program**, distinguished by whether the first argument is `cli`. The following forms do not run a command; they open the GUI:

| What you type (✗ opens the GUI) | What actually happens | Correct form (✓) |
| --- | --- | --- |
| `ijipu lint 我的谱.jps` ✗ | Opens the GUI (`lint` is not a `.jps` path ⇒ ignored) ⇒ **no syntax check is performed at all**, and nothing at all is printed on the CLI side | `ijipu cli lint 我的谱.jps` |
| `ijipu.exe --help` ✗ | Opens the GUI and **does not print the CLI help** (checking usage requires writing `cli` explicitly) | `ijipu cli --help` |
| `ijipu --version` ✗ | Same as above; opens the GUI | `ijipu cli --version` |
| `ijipu 我的谱.jps` (✓ intentional) | Opens the GUI and loads this score — this is the path taken by double-clicking a `.jps` and by file association | To use the CLI, write `ijipu cli …` |

> Summary: registration saves the **path**, not the `cli`; the command form is always `ijipu cli <命令>`.

### 1.5 Viewing usage

```text
用法：ijipu cli [全局选项] <命令> [命令选项]
```

Full help is available at any time: `ijipu cli --help`. Options and examples for each command are in the next section.

---

## 2. Command set

All examples in this section were captured by actually running them on Windows, with the output copied verbatim. The example scores are the 7 sample scores in the repository `samples` directory
(such as `samples\ershenbu.jps`); for the two "error / non-conforming" examples, the full text of the score is also pasted in the corresponding subsection, so you can reproduce them by copying it.
When using your own scores, just replace the path.

### 2.1 Command overview

| Command | Purpose | Key options |
| --- | --- | --- |
| `format` | Normalize the source according to the app conventions (identical to the formatter result in the app editor) | `-i` `-o` `--check` `--in-place` `--diff` |
| `reflow` | Re-break measures into lines according to the page (audio content, lyrics and other content unchanged) | `-i` `-o` `--max-bars` `--target-lines` `--ink-ratio` `--check` `--in-place` `--diff` |
| `lint` | Syntax check (errors ⇒ exit code 3); the input may be a directory | `-i` `-r` `--filter` `--format text\|json\|gh` `--watch` |
| `info` | Score overview (key / line count / groups / problem count) | `-i` `-t text\|json` `--json` |
| `render` | Render and export: `-t svg` ｜ `-t midi` ｜ `-t musicxml` ｜ `-t png` `-t jpg` `-t pdf` ｜ `-t mp4` | `-i` `-t` `-o` `--crop` `--pad` `--ink` `--mark` `--sound` |
| `play` | Export an audio file: `-t midi` ｜ `-t wav` | `-i` `-t` `-o` |
| `batch` | Directory batch operations; tasks can be combined with commas | `--in` `-o` `-t lint,svg,midi,fmt` `-r` `--filter` |
| `settings` | Show the value and source of one setting (read-only) | `-i <谱>` `<键名>` `-s k=v` |
| `set` | Write settings into the score (`# jps-config` in the source) | `-i <文件\|目录>` `k=v …` `--in-place` ｜ `-o <目录>` `-r` `--filter` |
| `config` | Print the full table of effective settings and the source of each item | `-i <谱>` `-t effective` `--quiet` `--json` |
| `doctor` | Environment self-check (reports honestly which capabilities exist) | `--json` |
| `completions` | Print a shell completion script | `bash` ｜ `zsh` ｜ `powershell` |
| `register` | Register the CLI entry directory in the current user PATH | `--json` |
| `unregister` | Remove the registration from the current user PATH | `--json` |
| `status` | Show whether registration is currently in effect (reads the real system state) | `--json` |

### 2.2 Common options

| Option | Description |
| --- | --- |
| `-i, --input <文件\|目录\|->` | Input. `-` = stdin; when omitted it also reads stdin; `--in` is an alias |
| `-o, --output <文件\|->` | Output file (`-` or omitted = stdout); in `batch` this is the **output directory** |
| `-t, --type <类型>` | Output type. When omitted, inferred from the `-o` extension; in `batch` it can be a comma combination |
| `--json` | Machine-readable output (with a schema version) |
| `--quiet` | Do not print non-essential information |
| `-s <k=v>` | Temporary settings (repeatable; **highest precedence**, not persisted). Accepted only by `settings` / `config` / `render` / `play` / `batch` |
| `-r, --recursive` | When the input is a directory, **include subdirectories as well** (by default only the current level) |
| `--filter <通配符>` | Process only files whose **file name** matches (`*` and `?` supported, e.g. `--filter "春*"`) |

Three rules for `-s`: the key must be a real setting (a wrong one ⇒ exit code 5, it is not ignored); `k=v` without `=` likewise reports exit code 5;
a value that parses as a number is treated as a number (`margin_right=33` means the number 33).

### 2.3 `lint`: syntax check

**① Check a single score** (no problems ⇒ prints one line, exit code 0):

```text
> ijipu cli lint -i samples\ershenbu.jps
没有发现问题 ✓
```

**② Check a whole directory** (the most common form; no need to write your own batch loop):

```text
> ijipu cli lint -i samples
samples/liangzhilaohu.jps 第 12 行：第 5 小节共 6 拍，与拍号 4/4（每小节 4 拍）不符
samples/liangzhilaohu.jps 第 12 行：第 6 小节共 6 拍，与拍号 4/4（每小节 4 拍）不符
samples/lianyinxian-zhuangshi.jps 第 10 行：第 2 小节共 6 拍，与拍号 4/4（每小节 4 拍）不符
samples/yinyun-zhuangshi.jps 第 11 行：第 2 小节共 6 拍，与拍号 4/4（每小节 4 拍）不符
samples/yufa-quangai.jps 第 12 行：第 2 小节共 4 拍，与拍号 6/8（每小节 6 拍）不符
samples/yufa-quangai.jps 第 12 行：第 3 小节共 3 拍，与拍号 6/8（每小节 6 拍）不符
samples/yufa-quangai.jps 第 12 行：第 4 小节共 7 拍，与拍号 6/8（每小节 6 拍）不符
检查 7 个文件：7 个通过、0 个有错（错误 0 个、告警 7 个）
```

> Every problem line starts with the file name; only the last line "checked N files…" is shared information, so it carries no file name.
> Single-file input also carries the file name (`错谱.jps 第 5 行：…`), the same convention for both, so sources remain distinguishable in a mixed log.

By default only the current level is checked; add `-r` to include subdirectories:

```text
> ijipu cli lint -i 乐谱 -r
```

To check only the files whose file name matches, use `--filter` (`*` and `?` supported):

```text
> ijipu cli lint -i 乐谱 --filter "春*"
```

If the directory contains no `.jps`, it reports the error honestly (exit code 2) and suggests adding `-r`.

**③ When there are errors**: printed line by line, exit code 3. The full text of the score below is (copy it to `错谱.jps` to reproduce):

```text
V: 1.0
B: 错谱演示
D: C
P: 4/4
Q: 1"注释没闭合 2 3 4 |
```

```text
> ijipu cli lint -i 错谱.jps
错谱.jps 第 5 行：引号注释未闭合
```

**④ For CI**: `--format gh` makes every line a GitHub Actions annotation (problems are marked directly on the diff):

```text
> ijipu cli lint -i 错谱.jps --format gh
::error file=错谱.jps,line=5::引号注释未闭合
```

**⑤ For scripts** (`--json`; with a directory input, `files` has one entry per file):

```text
> ijipu cli lint -i 错谱.jps --json
{
  "schema": 1,
  "generator": "ijipu 0.88.1",
  "input": "错谱.jps",
  "ok": false,
  …
  "errors": [
    {
      "line": 5,
      …
```

```text
> ijipu cli lint -i samples -r --json
{
  "schema": 1,
  "generator": "ijipu 0.88.1",
  "files": [
```

**⑥ Warnings do not affect the exit code**: the score below has only warnings and the exit code is still 0 (save it as `告警谱.jps`):

```text
V: 1.0
B: w
D: C
P: 4/4
Q: 1 2 x 4 |
```

```text
> ijipu cli lint -i 告警谱.jps
告警谱.jps 第 5 行：无法识别的符号 "x"
```

**⑦ Check while editing** (`--watch`: re-check on every change, end with `Ctrl+C`). This capability is available only in the standalone Node package:

```text
> ijipu cli lint -i samples\ershenbu.jps --watch
--watch 需要宿主的文件监视能力（node 入口提供；独立环境不可用）
```

### 2.4 `format`: normalizing the source

**① Only check conformance** (does not modify the file). If conforming, it prints one line `已符合规范 ✓` and exits 0:

```text
> ijipu cli format -i samples\ershenbu.jps --check
已符合规范 ✓
```

Not conforming ⇒ exit code 3 (usable as a pre-commit hook). The score below has only one line:

```text
Q:1 2 3 4|
```

```text
> ijipu cli format -i 我的谱.jps --check
需要格式化 ✗
```

**② Show the diff** (`-` old / `+` new, line by line):

```text
> ijipu cli format -i 我的谱.jps --diff
- Q:1 2 3 4|
+ Q: 1 2 3 4 |
```

**③ Print the normalized result to the screen** (`-o -` or omitting `-o`):

```text
> ijipu cli format -i 我的谱.jps -o -
Q: 1 2 3 4 |
```

**④ Write to another file**:

```text
> ijipu cli format -i 我的谱.jps -o 我的谱.规范化.jps
已写入 我的谱.规范化.jps
```

**⑤ Modify in place** (files only, not stdin):

```text
> ijipu cli format -i 我的谱.jps --in-place
已原地格式化：我的谱.jps
```

Two rules:

- **`--check` only checks and never modifies**: even if `--in-place` is also given, not a single byte is written (guarded by an assertion).
- **`-o` and `--in-place` cannot be given together** (one is save-as to that file, the other is an in-place overwrite):

```text
> ijipu cli format -i 我的谱.jps --in-place -o 我的谱.规范化.jps
-o 与 --in-place 不能同时给：-o 是"另存到那个文件"，--in-place 是"原地覆盖源文件"
```

(Exit code 1. `batch` / `set` / `reflow` use the same convention for this combination and make no guesses.)

### 2.5 `reflow`: reflowing measures to the page

Reflow re-breaks consecutive score/lyric lines according to the page settings in the score (pitches, lyrics, voice numbers, page breaks and other content do not change; voice markers are written in canonical form, for example `Q1"高声部"` becomes `Q"高声部"`). Options:

- `--max-bars N` (alias `--max-measures N`): at most N measures per line; omit it to lay out automatically from page width and font size;
- `--target-lines N`: target number of lines;
- `--ink-ratio 0.05-1`: maximum share of the available width taken by fixed parts;
- `--check`: only check whether reflow is needed (exit code 3 when changed; writes nothing);
- `--diff`: print line-by-line `-` old / `+` new; `-o <file>` save elsewhere; `--in-place` overwrite the file; `--json` machine-readable output.

The following `重排谱.jps` has two measures:

```text
V: 1.0
B: 重排演示
D: C
P: 4/4
Q: 1 2 3 4 | 5 6 7 1 |
```

**① At most 1 measure per line**:

```text
> ijipu cli reflow -i 重排谱.jps --max-bars 1
V: 1.0
B: 重排演示
D: C
P: 4/4
Q: 1 2 3 4 |
Q: 5 6 7 1 |
```

**② Check whether reflow is needed** (read-only):

```text
> ijipu cli reflow -i 重排谱.jps --max-bars 1 --check
需要重排 ✗
```

When no line limit is set, this score already fits on one line:

```text
> ijipu cli reflow -i 重排谱.jps --check
无需重排 ✓
```

**③ Diff, save elsewhere, and in-place write-back**:

```text
> ijipu cli reflow -i 重排谱.jps --max-bars 1 --diff
- Q: 1 2 3 4 | 5 6 7 1 |
+ Q: 1 2 3 4 |
+ Q: 5 6 7 1 |
```

```text
> ijipu cli reflow -i 重排谱.jps --max-bars 1 -o 重排谱.结果.jps
已写入 重排谱.结果.jps
```

```text
> ijipu cli reflow -i 重排谱.jps --max-bars 1 --in-place
已原地重排：重排谱.jps
```

**④ Invalid syntax: reflow does not run and writes nothing** (exit code 3):

```text
> ijipu cli reflow -i 错谱.jps
错谱.jps 第 5 行：引号注释未闭合
```

Invalid values for `--max-bars`, `--target-lines`, and `--ink-ratio` are usage errors (exit code 1); some units (temporary multiple voices, page boundaries, etc.) are kept as-is, and stderr explains when a line cannot be broken further.

### 2.6 `info`: score overview

```text
> ijipu cli info -i samples\ershenbu.jps
文件：samples\ershenbu.jps
调号：C
源码行：17｜曲词分组：3｜字符：259
问题：错误 0 个、告警 0 个
```

```text
> ijipu cli info -i samples\ershenbu.jps --json
{
  "schema": 1,
  "generator": "ijipu 0.88.1",
  …
  "groups": 3,
```

### 2.7 `render`: rendering and export

Output types: `-t svg|midi|musicxml|png|jpg|pdf|mp4`.

**① Vector graphics** (multi-page scores get `-1` `-2`… added automatically):

```text
> ijipu cli render -i samples\ershenbu.jps -t svg -o 我的谱.svg
已写入 我的谱.svg
```

**② MIDI** (binary; **must** use `-o` to name a file):

```text
> ijipu cli render -i samples\ershenbu.jps -t midi -o 我的谱.mid
已写入 我的谱.mid（MIDI，225 字节）
```

```text
> ijipu cli render -i samples\ershenbu.jps -t midi
MIDI 是二进制，必须用 -o 指定文件（不能用 stdout）
```

**②b MusicXML** (for staff-notation software such as MuseScore / Finale; plain text, usable in any environment):

```text
> ijipu cli render -i samples\ershenbu.jps -t musicxml -o 我的谱.musicxml
已写入 我的谱.musicxml（MusicXML，4998 字节）
```

- Omitting `-o` writes to stdout (convenient for pipelines); if `-o` names a file, it writes that file.
- Key / time signature / tempo / lyrics / slurs / repeats / voltas are all written; **notations that do not fit are not silently dropped**,
  the summary reports "N not written", and the export still completes (the same convention as `Export MusicXML` in the UI).

**③ Crop to the score** (the default is the whole page; `--pad` is the whitespace in pixels on each side, clamped to 0–64):

```text
> ijipu cli render -i samples\ershenbu.jps -t svg --crop score --pad 4 -o 我的谱.svg
已写入 我的谱.svg
```

**④ Raster / PDF**: requires the hidden-window rendering channel and is available only in the desktop build:

```text
> ijipu cli render -i samples\ershenbu.jps -t png -o 我的谱.png
-t png 需要"隐藏窗口渲染"通道（桌面端 exe 内置）；当前环境没有该能力。
  可用：-t svg（矢量，任意环境）｜或改用桌面端：ijipu cli render -i <谱> -t png -o <输出>
```

**⑤ Dynamic score video (MP4)**: available only in the desktop build (the final video must be encoded with WebCodecs).
Beat positions are written uniformly as `<小节>:<拍>`, with bars and beats both starting at **1**; beats may have decimals:

```text
> ijipu cli render -i 赤伶.jps -t mp4 -o 赤伶-第2遍.mp4 --from 27:3 --to 50:1 --pass 2 --card ink
正在导出视频：第 27 小节第 3 拍 → 第 50 小节第 1 拍之前，第 2 遍（9:16，全片长，片头片尾：水墨）
已写入 赤伶-第2遍.mp4（MP4，86.4 MB，含音轨）
```

- Without `--from` / `--to` it is the whole piece; give both or neither, giving only one is a usage error.
- The end point **does not include** the note on that beat (`--to 50:1` = stop just before bar 50 beat 1).
- `--pass 2` is the 2nd pass within a repeated section (starting at 1); if omitted, the parser's first pass is used.
- `--aspect 9:16|1:1|16:9` selects the canvas ratio (portrait / square / landscape), the same forms as the `Canvas` button in the camera panel;
  only these three are accepted (`9x16` / `16x9` are not accepted; one behavior keeps one spelling only); if omitted it is **9:16**, the same as the UI default canvas.
- `--card` selects the intro/outro template: `brand` (deep space blue), `paper` (paper), `ink` (ink wash), `minimal` (minimal).
  **Omitting `--card` = no intro/outro** (dynamic score only, the picture starts at the first beat);
  **writing only `--card` with no template after it = use minimal**. Custom cards are a local preference; the CLI does not accept `custom`.
  (The UI `My Templates` works the same way: the CLI process cannot read that template library, so batch rendering uses these 4 built-in templates.)
- `--nosound` explicitly exports a video **without sound**; if omitted it has sound (the same as the `With sound` checkbox in the camera panel).
- The default is **9:16, full-piece duration** (it does not quietly shorten a long piece like the `3 minutes` option in the UI).
- `-o` must name a file: MP4 is binary and cannot go to stdout.

**Export by marker segment name** (`--mark`, requires an `xxx.jps.sync.json` in the same directory):

```text
ijipu cli render -i 赤伶.jps -t mp4 -o 段1.mp4 --mark 段1
```

- `--mark` uses the **name** of a `marks` entry in the sidecar, and the segment's own pass is used as well; do not also write `--from/--to/--pass`;
- `--sync <文件>` can specify the sidecar (the default is `<输入>.jps.sync.json`);
- if the name is not found, the existing segment names are listed; duplicate names explicitly report "not unique";
- the sidecar is written to disk only when this score already has accompaniment / sync data; if there are only marker segments and no accompaniment, use `--from/--to`.

**Sound selection** (`--sound`):

```text
# 合成音（缺省，和旧命令一致）
ijipu cli render -i 赤伶.jps -t mp4 -o 合成.mp4 --mark 段1

# 只用伴奏（sidecar 里记的音频）
ijipu cli render -i 赤伶.jps -t mp4 -o 伴奏.mp4 --mark 段1 --sound file

# 伴奏 + 合成音，两条音量 0–2
ijipu cli render -i 赤伶.jps -t mp4 -o 混合.mp4 --mark 段1 --sound mix \
  --accomp-gain 0.8 --synth-gain 0.5
```

- `--sound synth|file|mix`: synthesized sound / accompaniment / accompaniment + synth;
- **the two volume levels are independent parameters**:

| Option | Which sound it controls | Default |
| --- | --- | --- |
| `--accomp-gain 0-2` | **accompaniment** volume (effective for `file` / `mix`) | `1` |
| `--synth-gain 0-2` | **synth** volume (effective for `synth` / `mix`) | `1` for pure synth; `0.5` for `mix` |

- `--accomp <音频>` overrides the accompaniment path in the sidecar (relative to the sidecar directory, or absolute);
- `file` / `mix` without a sidecar or accompaniment ⇒ an explicit error; it does not silently fall back to synth;
- `--nosound` is mutually exclusive with `--sound` / `--accomp` / the two volume options.

**Using Chinese file names in a `.bat` (Windows)**

Typing the command in a terminal is fine, but when the same command is written into a `.bat`, `cmd.exe` parses the batch file using the **local command-line encoding** (usually GBK on Chinese Windows). If the `.bat` is saved as UTF-8, the Chinese turns into mojibake first (often `?`), the file name the CLI receives no longer exists, and it reports `ENOENT`.

Three reliable approaches (pick one):

```text
@echo off
chcp 65001 >nul
ijipu cli render -t mp4 --card paper -i 安和桥.jps -o 安和桥.mp4
```

> This `.bat` must be saved as **UTF-8 without BOM**; `chcp 65001` must be on the first line (after `@echo off`).
> Some older Windows versions still parse batch files with the old encoding; in that case use the next two approaches.

**Approach 2: save the `.bat` as ANSI/GBK** (most reliable on Chinese Windows)

In Notepad use `Save As → Encoding: ANSI`, or in VS Code `Save with Encoding → GBK/GB2312`, and write the command as is:

```text
@echo off
ijipu cli render -t mp4 --card paper -i 安和桥.jps -o 安和桥.mp4
```

**Approach 3: write no Chinese at all in the `.bat`** (recommended for fixed directories)

Let `cmd` take the real file name from the directory itself (`%%~ff` is the full path, `%%~nf` is the file name without extension); the Chinese comes from the file system and never passes through batch encoding:

```text
@echo off
for %%f in (*.jps) do (
  ijipu cli render -t mp4 --card paper -i "%%~ff" -o "%%~nf.mp4"
)
```

This form renders every `.jps` in the current directory; when the directory holds only one score, that is the one you want.

You can also use a PowerShell script (save the `.ps1` as UTF-8; Windows PowerShell 5.1 is better with a BOM):

```text
$src = '安和桥.jps'
ijipu cli render -t mp4 --card paper -i $src -o ([IO.Path]::GetFileNameWithoutExtension($src) + '.mp4')
```

If you want only the dynamic score and no intro/outro (also the simplest form — just omit `--card`):

```text
> ijipu cli render -i 我的谱.jps -t mp4 -o 我的谱-动态谱.mp4
正在导出视频：整曲（9:16，全片长，不带片头片尾）
已写入 我的谱-动态谱.mp4（MP4，32.1 MB，含音轨）
```

In a standalone Node environment (no desktop capabilities) this command reports an explicit error instead of pretending to succeed:

```text
> ijipu cli render -i samples\ershenbu.jps -t mp4 -o 我的谱.mp4
MP4 需要"桌面端隐藏窗口"通道（WebCodecs 编码）；当前环境没有该能力。
  请在桌面端运行：ijipu cli render -i <谱> -t mp4 -o <输出> [--from 27:3 --to 50:1 --pass 2]
  或改用 -t svg（任意环境）｜-t midi（任意环境）。
```

### 2.8 `play`: exporting audio files

The command name `play` comes from sharing the same playback logic as in-app audition; in the context of this manual its purpose is
**to export this score as an audio file**. Output types: `-t midi|wav`.

```text
> ijipu cli play -i samples\ershenbu.jps -t midi -o 我的谱.mid
已写入 我的谱.mid（MIDI，225 字节）
```

`-t wav` requires soundfont sample synthesis. When a **new desktop build's main window is open**,
the CLI hands the MIDI to that window and it renders the WAV with the same soundbank and offline
renderer as in-app export, writing straight to the file given with `-o`:

```text
> ijipu cli play -i samples\ershenbu.jps -t wav -o 我的谱.wav
已写入 我的谱.wav（WAV，1234567 字节）
```

If the desktop app is not running, is too old, or its window has not finished loading, the CLI
honestly reports that it has no such capability (exit code 4):

```text
> ijipu cli play -i samples\ershenbu.jps -t wav -o 我的谱.wav
WAV 需要采样合成（音色库 + AudioContext），当前环境没有该能力。
  可用：-t midi（任意环境）｜或改用桌面端：ijipu cli play -i <谱> -t wav -o <输出.wav>
```

When you see this message: open the new iJipu desktop app, wait for its main UI to appear, then
run the same command again. A synthesis failure (for example a missing soundbank) is reported on a
separate line starting with `WAV 合成失败：`.

### 2.9 `batch`: directory batch operations

`-t` accepts comma combinations (one directory walk, several outputs at once); available tasks: `lint` / `svg` / `midi` / `fmt`.

**Where outputs land, three forms**:

| Form | Where the output lands |
| --- | --- |
| `-o <目录>` | Save to that directory (one or more files per score) |
| **omit `-o`** | **Write next to each source file** (`batch --in samples -t svg` ⇒ `samples/xxx.svg`; with `-r` likewise, each next to its own source) |
| `-t fmt --in-place` | **Overwrite the source files in place** (must be written explicitly) |

Pure `-t lint` produces no files ⇒ no `-o` needed; giving `-o` and `--in-place` together is ambiguous (one is save-as, the other in place) ⇒ usage error (exit code 1).

**① Syntax-check a whole directory** (no `-o` needed; it also does not say "output to where", because it produces no files):

```text
> ijipu cli batch --in samples -t lint
批处理完成：成功 7 个、失败 0 个（任务 lint；输入 7 个文件）
```

**② Batch SVG · save to a specified directory**:

```text
> ijipu cli batch --in samples -o 输出目录 -t svg
批处理完成：成功 7 个、失败 0 个（任务 svg；输入 7 个文件，输出到 输出目录）
```

**③ Batch SVG · in place** (omit `-o` ⇒ the outputs sit in the same directory as the sources):

```text
> ijipu cli batch --in samples -t svg
批处理完成：成功 7 个、失败 0 个（任务 svg；输入 7 个文件，输出与源文件同目录）
```

⇒ `samples\我的谱.svg` appears next to `samples\我的谱.jps`; with `-r`, scores in subdirectories produce outputs in their own subdirectories.

**④ Combined batch** (one walk, obtaining the check results, the normalized source and the SVG at once; if `-o` is given, all are written there):

```text
> ijipu cli batch --in 乐谱 -o 输出 -t lint,fmt,svg
```

**⑤ Normalize the source in place** (`-t fmt` in place **overwrites the source files** ⇒ `--in-place` must be explicit):

```text
> ijipu cli batch --in samples -t fmt --in-place
批处理完成：成功 7 个、失败 0 个（任务 fmt；输入 7 个文件，fmt 任务原地覆盖源文件）
```

Without `--in-place` it refuses (exit code 1) and gives three ways out:

```text
> ijipu cli batch --in samples -t fmt
batch 不写 -o 时产物就地输出；而 `-t fmt` 就地就是原地覆盖源文件 ⇒ 要显式确认：
  · 确实要覆盖源文件：ijipu cli batch --in <目录> -t fmt --in-place
  · 想另存一份：      ijipu cli batch --in <目录> -t fmt -o <输出目录>
  · 只想先看看：      ijipu cli batch --in <目录> -t lint
```

**⑥ Some scores have syntax errors**: recorded as "failed" and listed one by one, overall exit code 3 (the rest still produce output):

```text
> ijipu cli batch --in 待检查 -o 输出目录 -t svg
批处理完成：成功 1 个、失败 1 个（任务 svg；输入 2 个文件，输出到 输出目录）
  ✗ bad.jps（1 个语法错误）
```

A wrong task name (such as `-t lint,png`) reports a usage error directly (exit code 1).

### 2.10 `settings` / `config` / `set`: viewing and writing settings

The first two are read-only; the third, `set`, **writes settings into the score** (the `# jps-config` line in the source, saved with the file).

```text
> ijipu cli settings -i samples\ershenbu.jps margin_right
margin_right = 50   [来自：代码默认]
```

Temporarily use another value to view (**not saved to disk**):

```text
> ijipu cli settings -i samples\ershenbu.jps margin_right -s margin_right=33
margin_right = 33   [来自：命令行 -s]
```

When the key name is missing it prints usage and a hint of the available keys:

```text
> ijipu cli settings -i samples\ershenbu.jps
settings 需要键名（位置参数），例如：settings -i <谱> margin_right
  可用键 55 个：settings -i <谱> -t effective 可全量列出；可选字段：heights、metaPos、lyricShrink、showInstrument、segmentRowGap
```

View all effective settings at once:

```text
> ijipu cli config -i samples\ershenbu.jps -t effective --quiet
生效设置（来源：命令行 > 源内 # jps-config > 代码默认）
```

The `--quiet` above means "show only non-default items" (this score has no non-default items, hence only the title line). Without it, all are listed line by line:

```text
> ijipu cli config -i samples\ershenbu.jps -t effective
生效设置（来源：命令行 > 源内 # jps-config > 代码默认）
  page = "A4"   [代码默认]
  margin_top = 40   [代码默认]
  …
```

Source precedence: **command-line `-s` > `# jps-config` in source > code default**.

**Writing settings into the score** (`set`): `k=v` follows the command directly, and several pairs may be written. Without a destination it prints to the screen and **does not modify the file**:

```text
> ijipu cli set -i 我的谱.jps margin_right=33
Q:1 2 3 4|



# jps-config:{"margin_right":33}
```

⇒ the `# jps-config` line is added at the end of the source. The score obtained this way is **self-contained**: send it to someone else or open it on another machine and the result is the same
(this is exactly the point of "settings written into the score" rather than "effective only on this machine").

To write back to the original file, add `--in-place` **explicitly**:

```text
> ijipu cli set -i 我的谱.jps margin_right=33 --in-place
我的谱.jps 已写回
```

**Whole directory in batch** (destinations follow the same convention as `batch`; without a destination it is a usage error — many sources cannot all be printed to the screen):

```text
> ijipu cli set -i samples -o 输出目录 page=A5
输出目录/ershenbu.jps 已写入（来自 samples/ershenbu.jps）
输出目录/fanfu-tiaofangzi.jps 已写入（来自 samples/fanfu-tiaofangzi.jps）
…
已处理 7 个文件：7 个有改动、0 个未改动
```

To modify a whole directory in place, replace `-o 输出目录` with `--in-place`; use `-r` for subdirectories and `--filter` to select by name.

Four rules for **differential writing** (all guarded by assertions):

| Case | Result |
| --- | --- |
| The file already has other settings | **Kept as they are** (`set page=A5` does not drop the existing `margin_right`) |
| The value set equals the **default** | That item is **removed from the settings line** (no pile of keys equal to defaults is written) |
| The value set equals the current state | The file **is not touched**; it reports "not modified" |
| Local preference (changed in the app, not written into the score) | **Is not baked** into the score (local preferences are never written into someone else's score) |

> To make a value apply only to this run without writing it to the file: use `-s` (see the previous item).
> `set` values are **positional arguments** `k=v`; `-s` belongs to the "temporary" path, and the two are not mixed (giving `-s` to `set` reports exit code 5).

### 2.11 `doctor` / `completions`

`doctor` shows the `-t` types currently available on this machine (so you do not find out a type is unavailable only after running):

```text
> ijipu cli doctor
iJipu CLI doctor
  可设置项：55 个（含可选字段 5 个）
  能力：svg ✓｜midi ✓｜位图(png/jpg/pdf) ✗（需桌面端隐藏窗口渲染）｜音频(wav) ✗（需音色库合成）｜视频(mp4) ✗（需桌面端隐藏窗口）
  提示：位图/音频在桌面端 exe 内可用；独立 Node 环境只能用 svg/midi ✓
```

Add `--json` for scripts to read:

> When a new desktop app's main window is open, `音频(wav)` above reads `✓` and `--json` reports `"audio": true`.

```text
> ijipu cli doctor --json
{
  "schema": 1,
  "generator": "ijipu 0.88.1",
  "capabilities": {
    "svg": true,
    "midi": true,
    "raster": false,
    "audio": false
  },
  …
}
```

`completions` prints a completion script (meaningful only after PATH registration):

```text
> ijipu cli completions powershell
# iJipu PowerShell 补全（桌面端）：ijipu cli completions powershell | Out-String | Invoke-Expression
Register-ArgumentCompleter -Native -CommandName ijipu -ScriptBlock {
```

```text
> ijipu cli completions bash
# iJipu bash 补全（桌面端）：source <(ijipu cli completions bash)
_ijipu() {
```

```text
> ijipu cli completions foo
completions 支持 bash | zsh | powershell（收到 “foo”）
```

### 2.12 `register` / `unregister` / `status`

These three commands are **available only in the desktop build** (they need to read and write the current user's PATH and the registry). Their forms are
`ijipu cli register` (register), `ijipu cli unregister` (unregister), `ijipu cli status` (view);
complete examples of viewing, registering and unregistering are in §1.3 / §1.1 / §1.2; two more notes here:

```text
> ijipu cli unregister
已解除 ✓ 已从当前用户 PATH 里摘掉：C:\Users\<你>\AppData\Local\iJipu\bin
  · 其余 PATH 条目逐字未动；新开的终端里就不再能直接敲 ijipu 了
```

```text
> ijipu.exe cli status
iJipu CLI 注册状态：未注册 ✗（终端里还敲不了 ijipu）
  安装目录：C:\Users\<你>\AppData\Local\iJipu
  命令行入口目录（写进 PATH 的就是它）：C:\Users\<你>\AppData\Local\iJipu\bin
  当前用户 PATH：450 / 2047 字符
  App Paths：（未注册）
  注册：ijipu cli register（注册后要新开一个终端才生效；只对当前用户生效、不需要管理员）
```

All three commands are **idempotent**: running them repeatedly does not corrupt PATH. When the current user PATH exceeds **2047 characters** nothing is written,
and an explicit error plus three actionable suggestions is given. Registration also writes `HKCU\...\App Paths\ijipu.exe` (so typing `ijipu` in the Run dialog or the
Explorer address bar also launches it); unregistration **removes only the entry pointing to this program**.

### 2.13 Common usages

**① Single file: check → normalize → render**

```text
> ijipu cli lint -i 我的谱.jps
> ijipu cli format -i 我的谱.jps --check
> ijipu cli render -i 我的谱.jps -t svg -o 我的谱.svg
```

`lint` checks for errors, `format --check` checks conformance, `render` produces the image; all three exit codes can serve as criteria (0 means pass).

**② Check a whole directory**

```text
> ijipu cli lint -i 乐谱 -r
```

Errors are listed one by one, overall exit code 3.

**③ Export SVG / MIDI**

```text
> ijipu cli render -i 我的谱.jps -t svg -o 我的谱.svg
> ijipu cli render -i 我的谱.jps -t midi -o 我的谱.mid
```

**④ Running in CI / pre-commit hooks** (judge by exit code, do not parse the text)

```text
> ijipu cli lint -i 乐谱 --format gh
```

Every line of `--format gh` is a GitHub Actions annotation. In a pre-commit hook you can use
`ijipu cli format -i 我的谱.jps --check` (not conforming ⇒ exit code 3 ⇒ the commit is blocked).

**⑤ After registration you must still write `cli`** — see §1.4: registration saves the **path**, not the `cli`.

---

## 3. Capabilities and Limitations

### 3.1 Capability Table

| Capability | Available now | Notes |
| --- | --- | --- |
| `format` / `lint` / `info` / `batch` / `settings` / `config` / `doctor` | ✓ | Pure computation, any environment |
| `render -t svg` | ✓ | Vector output, any environment |
| `render -t midi` / `play -t midi` | ✓ | Binary MIDI, **`-o` must name a file** |
| `render -t musicxml` | ✓ | Score interchange format, plain text; omit `-o` to write to stdout |
| `render -t png` `-t jpg` `-t pdf` | ✗ exit code 4 | Requires the hidden-window render channel ⇒ use "Export" in the app |
| `play -t wav` | ✓ (new desktop app open) / ✗ exit code 4 | The MIDI is handed to the running iJipu main window, which synthesizes WAV with the soundbank; if the app is closed or too old ⇒ exit code 4 |
| `lint --watch` | ✗ exit code 1 | **The embedded build does not have** this capability; the **standalone Node package** (`@ijipu/cli`) supports it ✓ |
| `register` / `unregister` / `status` | ✓ (desktop only) | Must read and write the current user's registry; standalone Node environment ⇒ exit code 6 |

To confirm the actual capabilities of your machine, run `ijipu cli doctor` once (§2.11) — it reports every item truthfully.

### 3.2 Two Delivery Paths

Both run the **same command logic**; the only difference is "who provides the capabilities":

| Path | Command form | Registry capability | Bitmap / audio |
| --- | --- | --- | --- |
| **Embedded build** (present once the app is installed) | Before registration use the full path; after registration `ijipu cli <命令>` | ✓ Yes | Bitmap: ✗ exit code 4. Audio (`-t wav`): ✓ when a new desktop app is open, otherwise exit code 4 |
| **Standalone Node package** (for CI / machines without the app) | Once the standalone Node package `@ijipu/cli` is installed there is **no `cli` layer**: call `ijipu <命令>` directly | ✗ Exit code 6 | Bitmap: ✗ exit code 4. Audio (`-t wav`): ✓ if the desktop app on that machine is open, otherwise exit code 4 |

### 3.3 Platform Limitations (Windows)

- **Do not run `ijipu.exe` from the install directory directly as a command line** — output order, exit codes, and `>` redirection all misbehave (§1.3);
  use `ijipu` (after registration) or the full-path form in the table in §1.2.
- **You must open a new terminal after registration** before `ijipu` resolves (an already-open terminal cannot see the new PATH).
- **The completion script applies to the command name `ijipu`** ⇒ register the PATH first.

---

## 4. Exit Code Table

Scripts should branch on the **exit code**; do not parse the message text (message text may change, exit codes will not).

| Code | Meaning | Typical trigger |
| --- | --- | --- |
| `0` | Success | Everything is fine (including `lint` producing only warnings) |
| `1` | **Usage error** | Unknown command / option, missing argument, wrong `batch` task name, directory input combined with `--watch` |
| `2` | **Input missing or unreadable** | The file given to `-i` is absent, a wrong path, no `.jps` in the directory |
| `3` | **Syntax error** | `lint` finds errors; `format --check` decides formatting is needed; `render` / `play` encounter bad source |
| `4` | **Render failure** | Bitmap / audio capability is required but unavailable in the current environment (`png` / `jpg` / `pdf` / `wav`) |
| `5` | **Invalid setting** | `--config` (not implemented yet), a wrong or malformed `-s` key name, `-s` used on a command that only inspects the score |
| `6` | **Environment capability missing** | A registration-type command run in a standalone Node environment, the current user PATH is too long to write |
| `70` | **The wiring layer itself failed** (embedded build only) | Internal faults such as the embedded script failing to load — not a "usage error"; scripts should not conflate the two |

---

## 5. License and Source

iJipu (爱记谱) 0.64.0 is released under the **GNU Affero General Public License v3.0 (AGPL-3.0)**;
the full text ships in the install directory as `LICENSE`; licenses for third-party components and soundfonts are in `THIRD-PARTY.md` in the install directory.

- Source: <https://github.com/snailhome/ijipu>
- Website / online version: <https://ijipu.pages.dev>

You are welcome to study, modify, and redistribute it.
