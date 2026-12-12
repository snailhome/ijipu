# Plugin Guide (iJipu for Obsidian)

Bring `.jps` jianpu notation into Obsidian notes: **a code block is the score**, it can be auditioned, its layout can be dragged, and it can be exported as an image.

> **This page covers the plugin only.** For the app itself (web / desktop), see the **User Guide**; for how to write `.jps`, see the **Script Syntax Reference**.
> The plugin's internal implementation conventions (toolbar slots, mobile branching strategy, etc.) follow `obsidian-ijipu/docs/TOOLBAR-AND-MENU.md` in the plugin repository;
> this page only describes **what users can see**.

| I want to… | Look here |
|---|---|
| **First understand how a "code block" differs from a "`.jps` file"** | **3** |
| Jot down a passage of score in a note | 4 (code blocks) |
| Make a complete score, edit it repeatedly, reference it in several places | 5 (`.jps` files) |
| What the buttons on the toolbar / menu are | 6, 7 |
| Audition, drag the layout | 8, 9 |
| Export as image / SVG / MIDI | 10 |
| What is different on mobile | 12 |
| Something went wrong | 13 |

## 1. What It Can Do

- **A code block is the score**: write a \`\`\`jps code block in a note and it renders as jianpu notation (SVG, automatically paginated when there are multiple pages).
  When the syntax is wrong it **only shows a hint and never interrupts** the note body.
- **`.jps` files are managed as documents**: the plugin registers `.jps` as a jianpu notation file, so double-clicking renders it; you can link to it or inline-embed it in notes.
- **Desktop comes with a full editor**: click the iJipu icon in the left sidebar to open the **embedded iJipu** (the same UI as the web version),
  where you can edit a `.jps` file directly.
- **Audition**: synthesized live with Web Audio, **no audio files needed**; importing a soundfont makes it sound even better.
- **The layout can be dragged**: show the layout guide dashed lines and drag them directly; on release the changes are written back to **this score's own source**.
- **Cropped to ink by default**: only the part with content is shown, so the white margins of a full page do not take up space; you can also switch to "full width / whole page".
- **Export**: copy as image (desktop), export PNG / SVG / MIDI, copy SVG text or score source.
- **All platforms**: Windows / macOS / Linux / Android / iOS.

## 2. Install and Enable

**Install (recommended)**: Obsidian → "Settings → Community plugins → Browse" → search for **iJipu** → Install → Enable.

**Manual install**: put the three files `main.js`, `manifest.json`, `styles.css` into
`<your vault>/.obsidian/plugins/ijipu/`, then enable it under "Settings → Community plugins".
⚠ The repository **does not** contain `main.js` (it is a build artifact and is not committed) ⇒ please download these three files from Releases;
do not use the "download source zip" route.

**Update**: click update in the community market; for a manual install, replace all three files together.

## 3. Two Ways to Compose: First Tell "Code Blocks" and "`.jps` Files" Apart

**These are two different ways of using the plugin, not "two spellings of the same thing"** — the score source (the `.jps` text) is the same,
but **where it lives, where its parameters come from, and where it is edited** are completely different. Read this table before continuing:

| | **Option A: \`\`\`jps code block** | **Option B: `.jps` file** |
|---|---|---|
| Where the score lives | **In the note body** (inside the fence) | A **separate file** in the vault |
| How to start | Type \`\`\`jps in a note | Right-click a folder → "New JPS file"; or click a `[[score-name.jps]]` that points to a nonexistent file (it is created automatically) |
| **View / zoom parameters** | **Adjustable**: write `v=` `z=` after the language name (see §4) | **Not applicable**: files and inline blocks do not read info-line parameters ⇒ default is "score" + fit to width (see §5) |
| Is the score source the same | Yes (the text inside the fence is the `.jps` source) | Yes (it is the content of this file) |
| Where to edit | "✎ Edit" = toggle between the **note source** and this block's preview | Desktop "✎ Edit" = open this `.jps` in the **embedded iJipu** to edit |
| Where layout guide changes are written back | Back into **this code block in the note body** | Back into **this `.jps` file** |
| One edit, several places follow | Affects only this one place | Links / embeds / the embedded editor all see **the same copy** |
| Suited for | Jotting a short passage in a note, embedding a passage in handouts, demos | A complete score; repeated editing, multiple references, managed as a file |

> In one sentence: **short, in place, needs parameters** ⇒ use a **code block**; **long, edited repeatedly, referenced from several places** ⇒ use a **`.jps` file**.

## 4. Option A: Writing a "Code Block" in a Note

**It must be wrapped in a fence**, with the language name written as `jps` (not `jsp`):

```jps
V: 1.0
B: 小星星（片段）
D: C
P: 4/4
Q: 1 1 5 5 | 6 6 5 - ||
```

A few key points:

- **The fence is the syntax boundary**: it opens with \`\`\`jps and closes with \`\`\`, and only what lies between them is the score source;
  text outside the fence is independent of it. When the cursor leaves the code block (or in reading view) the score appears.
- **`V: 1.0` is the syntax version**, just copy it as is; `B:` title, `D:` key, `P:` time signature, `Q:` is the score body.
- **It points out which line is wrong**: the hint appears inside the code block, stating "what is wrong + the correct way to write it"; click it to jump to the offending position.
- **Multi-page scores paginate automatically**; right-click on the score (desktop) or click **⋯ More** for all exits.
- **"✎ Edit"**: on this block it means **switch back to the note source** (the same on desktop and mobile) — you are still editing the note body.

### Code Block Parameters (`v=` view / `z=` zoom)

**Only code blocks have parameters** (written after the language name, separated by spaces):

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

**The block above is directly adjustable** — it has an extra row of controls at the top: choose a view (score / full width / whole page), drag the zoom,
tick "fit to width", click "reset". Change something and the score below **re-flows immediately** —
the difference between the three views (cropped to ink / full width / whole page) and between zoom levels is clear at a glance.
The example uses the whole of "Jasmine Flower" (14 measures, 5 lines) — **the score is long enough** for the differences between the three views and zoom levels to be visible
(a two-measure excerpt looks almost the same in all three views, so the difference cannot be seen).

| Parameter | Values | Meaning |
|---|---|---|
| `v=` | `s` / `w` / `p` | **View**: `s` score (cropped to ink, **default**) / `w` full width / `p` whole page |
| `z=` | number 1–1000 / `*` | **Zoom**: percentage; `z=*` = fit the container width; omitted = 100 (natural size) |

Conventions: separators are mainly spaces (`,` `;` `|` are also accepted), **order is arbitrary**, **case-insensitive**;
**unrecognized values are always ignored** (`v=x` is treated as not written); `v=full` is ambiguous ("full width" or "whole page") and is therefore **rejected with an explicit hint**,
so write `v=w` or `v=p`. For the full value table, see "Appendix: Code Block Parameters" in the "Script Syntax Reference".

**Where does that row of controls come from?** Just add one more keyword `playground` after the language name —
a block written as \`\`\`jps v=s z=150 playground renders as "controls + live preview",
and **the controls' initial values are the `v=` / `z=` written on that line** (clicking "reset" returns to them as well).

> `playground` is **specific to this documentation site (and the app's "Script Syntax Reference")**: the Obsidian plugin **ignores**
> unrecognized parameters ⇒ in the same note it is still an ordinary code block, and **whether you write it or not does not affect viewing the score**.

## 5. Option B: `.jps` Files (Standalone Files, Edited with the Embedded iJipu)

### How to Create and Open Them

- **New**: **right-click a folder** in the file list → "New JPS file" — creates a `.jps` with the default template in that directory and opens it.
- **Create on the fly**: write `[[my-score.jps]]` in a note pointing to a file that **does not exist yet**; clicking it **creates and opens it automatically**.
- **Create it yourself**: create a new file in the file list and name it `my-score.jps` — that works too.
- **Opens and renders immediately**: the plugin registers `.jps` as a jianpu notation file ⇒ double-click it (or click the link) to see the score directly, with no code block needed.

### Referencing It in a Note

| Syntax | Effect |
|---|---|
| `[[my-score.jps]]` | A **link**; click it to open this score |
| `![[my-score.jps]]` | **Inlines the score into the current note** (shown directly in reading view) |

### Editing Separately with the Embedded iJipu (the Biggest Difference from Code Blocks)

On desktop, a `.jps` file **can be opened in the embedded iJipu for standalone editing** — that is a full editor:

- **How to get in**: click the **iJipu icon** in the left sidebar; or click **✎ Edit** in the score preview (desktop prefers the embedded version).
- **Where it opens**: "Settings → iJipu → **How to open `.jps`**" — right sidebar (default) / new tab / current tab /
  default app (desktop only; hands off to the program associated with `.jps` in the system).
- **Changes are written back to the file**: edit and save in the embedded version ⇒ written back to **this `.jps`** (the same content the file view and inline blocks see).
- **Create a new score in the embedded version** (`adj963`): menu "**File → New**" (or `Ctrl+N` / `Alt+N`) ⇒ the editor switches to
  an unnamed template that is **disconnected from the file you just had** (the original file is unaffected; this new score is a "draft" for now, not yet on disk).
  Afterwards `Ctrl+S` (or the menu "Save") opens the **"Save to vault" dialog**: fill in the file name at the top, click into the target subdirectory at the bottom;
  the file name defaults to the title of the **first `B:` in the description header**. If a file with the same name already exists at the destination, it **refuses and warns** (it will not silently overwrite someone else's score).
  > Why the plugin needs its own dialog: the embedded version is a cross-origin page, and browsers **do not allow** it to invoke the system "Save As" window;
  > saving must land in your **vault**, so it directly gives you the vault's directory tree to pick a location.
- **No embedded version on mobile**: clicking **✎ Edit** opens the `.jps` source in **Obsidian's own editor** (with syntax highlighting and error hints);
  to get back to the score, switch that tab back to **reading view** (Obsidian's own view switch).
  > ⚠ This is **not** the plugin's "📖 View score" button — that one only appears in the file bar while the plugin is in its own source-editing state (the desktop inline edit box);
  > on mobile you are "borrowing the host editor", and the plugin's file bar is not in the foreground then.

### View and Zoom: Files Do Not Read `v=` / `z=`

`v=` / `z=` are **info-line parameters of code blocks**, while files and inline blocks **have no info line** ⇒ they do not read these two parameters:

- **Default view = score** (cropped to ink);
- **Default zoom = fit to width** (equivalent to `z=*`), not 100.

To get the whole page / a fixed zoom, go into the **embedded iJipu** (or the app's page settings) and change **this score's own** configuration
(it is written back to `# jps-config` in the source and travels with the file). This is also why "the same source looks different in the two usages".

## 6. The Score Toolbar: Fixed 5 Slots

Beside the score there is a toolbar (desktop: auto-hides after 3 seconds of inactivity, and **clicking the score** brings it back; mobile: always visible):

| Button | Function |
|---|---|
| **▶ Audition** | Play / stop; while playing, colored blocks follow along on the score |
| **☰ Layout** | Toggles the layout guide dashed lines (the dashed lines can be dragged to change margins / line spacing; on release the changes are written back to that score's source) |
| **Score · Page** | Display mode: score (crop to ink) / full width / whole page |
| **✎ Edit** | Dispatched by context: **code block** ⇒ switch to the note source; **`.jps` file / inline block** ⇒ desktop edits in the embedded iJipu, mobile in Obsidian's editor |
| **⋯ More** | All low-frequency entries live here (see below) |

## 7. What Is in the Menu

On desktop, click **⋯ More**, or **right-click on the score**; on mobile, click **⋯ More** (Obsidian shows it as a bottom sheet):

| Group | Items |
|---|---|
| Settings | Settings / page settings, format source |
| Copy | **Copy as image** (desktop only, 2× by default), copy SVG text, copy score source |
| Export | **Export PNG** (desktop only), export SVG, export MIDI |
| Range | Export range: follow view / page / score (single choice; the checked one is currently in effect) |
| Open | **Open in app** (desktop only), open score file |

> **Why mobile has no "Copy as image / Export PNG"**: producing an image must call the **embedded iJipu app**,
> and the embedded version is registered only on desktop ⇒ tapping it on mobile would inevitably fail. So these two items **do not appear at all** on mobile
> (rather than letting you tap and find out it does not work). If you need an image on mobile, use **Export SVG** (vector, stays sharp when enlarged),
> or take the source to a desktop and export there.

## 8. Audition

Click **▶ Audition** to play: the sound is **synthesized live** with Web Audio, with no audio files downloaded; while playing, the colored blocks on the score follow along.
For better sound, import a soundfont under "Settings → iJipu → Soundfonts" (sample-based instruments; large, downloaded on demand).

## 9. Layout Guide Dashed Lines: Drag Once and It Is Fixed

Click **☰ Layout** to show the dashed lines (page margins, line spacing, temporary stanza spacing, etc.). **Drag** a dashed line to change it, and on release it is written back to **this score's source**:

- **code block** ⇒ back into **that code block in the note body**;
- **`.jps` file / inline block** ⇒ back into **that `.jps` file**.

In other words, what you change is **the score's own settings** (`# jps-config`): send the source to someone else or open it on another machine and the result is the same.

## 10. Export and Copy

**Choose the range first, then the exit.** "Export range" has three options (the menu and the settings page change the same value):

| Range | Meaning |
|---|---|
| **Follow view** (default) | The same as **what you currently see** (score view ⇒ cropped to ink) |
| Page | Whole page + white space (an A4-style page) |
| Score | Ink + 2px on each side |

| Exit | Output | Platform |
|---|---|---|
| Copy as image | PNG in the clipboard (1× / 2× / 4×, default 2×) | Desktop |
| Export PNG | PNG written into the vault; the file header carries DPI (2× ⇒ 144 DPI), so pasting it into Word / WeChat will not blow it up into a giant image | Desktop |
| Export SVG | Vector image written into the vault (stays sharp when enlarged, can be edited further) | All platforms |
| Copy SVG text | SVG source in the clipboard | All platforms |
| Export MIDI | MIDI file written into the vault (take it to other software to keep arranging) | Desktop |
| Copy score source | `.jps` text in the clipboard | All platforms |

> For multi-page scores, "Copy as image" copies **page 1 only**, and says so honestly (the clipboard can hold only one image).

## 11. Settings (Settings → iJipu)

| Setting | Function |
|---|---|
| Embedded channel (needed for image / MIDI export) | Allows the plugin to call the embedded app's image-capture capability; off by default, and **remembered** once turned on |
| Use embedded iJipu (full app) | The full editor that opens from the sidebar icon on desktop |
| Vault subdirectory | Only scan scores in this subdirectory (faster for large vaults) |
| How to open `.jps` | Where to open a `.jps` when double-clicking it / clicking "Edit" (right sidebar / new tab / current tab / default app) |
| Follow Obsidian theme | The embedded iJipu's light/dark follows Obsidian (on by default) |
| Export range (canvas scope when exporting / copying) | See "10. Export and Copy" |
| Soundfonts (sound sources for high-fidelity audition) | Import soundfonts to improve the audition timbre |
| Setting priority (in-source wins) | `# jps-config` in the score source takes precedence over plugin settings |
| Attach build info when reporting | Include build info when reporting an issue (it is in the diagnostic report) |

At the bottom of the settings page there are also "Generate full diagnostic report" and "Copy all diagnostics"; "Project homepage and repository" has links to the source and Issues.

## 12. What Is Different on Mobile

| Aspect | Desktop | Mobile |
|---|---|---|
| Toolbar | Auto-hides after 3 seconds, click to show again | **Always visible**, touch targets ≥ 44px |
| Context menu | Yes | No (long-press is taken by Obsidian) ⇒ use **⋯ More** |
| **Full editor for `.jps` files (embedded)** | Yes ⇒ standalone editing, saving writes back to the file | No ⇒ use Obsidian's editor (source mode), switch back to **reading view** to see the score |
| "Open in app" | Yes | Not in the menu |
| Image exits (copy as image / export PNG) | Yes | **Do not appear** (reason in "7. What Is in the Menu") |
| Code blocks | The same (fences + parameters both available) | The same (fences + parameters both available); "✎ Edit" switches to the note source |

## 13. FAQ

**Q: Code block or `.jps` file — which should I use?**
A: For **jotting a short passage** in a note, adjusting the view/zoom in place (`v=` `z=`) ⇒ use a **code block**;
for **a complete score**, edited repeatedly, referenced from several places, managed as a file ⇒ use a **`.jps` file** (see the comparison table in "3").

**Q: The code block shows only source, not the score?**
A: First confirm the plugin is enabled; then check that the fence language name is `jps` (not `jsp`) and that **both the opening and closing fences are written**.
When there is a syntax problem the plugin shows a hint line; fix it as prompted.

**Q: Why does the same `.jps` look different in a code block and in a file?**
A: **Code blocks can take parameters, files cannot**: files and inline blocks default to the "score" view + fit to width; code blocks follow the
`v=` / `z=` you write (if omitted, view = score, zoom = 100). To give a file a different view, go into the embedded version and change this score's own configuration.

**Q: Why can't I find "Copy as image" on mobile?**
A: Producing an image requires the embedded app, and the embedded version is registered only on desktop (see "7"). On mobile, use "Export SVG" or copy the source.

**Q: Can I "edit a `.jps` independently" on mobile like on desktop?**
A: No (the embedded version is desktop only). On mobile, clicking **✎ Edit** opens the `.jps` source in Obsidian's own editor;
**switching back to "reading view"** returns you to the score (syntax highlighting and error hints are available there at that point).

**Q: Why doesn't `v=full` take effect?**
A: `full` is ambiguous ("full width" or "whole page"), so the plugin **rejects** it with an explicit hint ⇒ write `v=w` for full width and `v=p` for whole page.

**Q: Importing soundfonts is slow and large?**
A: Soundfonts are sample-based instruments and are inherently large; they only affect the **audition timbre**, and audition works fine without importing (built-in synthesis).

**Q: How do I report a problem?**
A: "Settings → iJipu → Generate full diagnostic report" + "Copy all diagnostics", and send them with screenshots to an Issue in the plugin repository.
