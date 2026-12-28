# User Guide (iJipu)

Welcome to iJipu — a code-style jianpu notation engine that writes jianpu notation in `.jps` text.

> **How should I read this manual?**
> · **First time here**: walk through "One → Two" once, and you will have your first score in five minutes (every step can be copied as is).
> · **Already familiar, looking something up**: jump to a section from the table of contents; for how to write scripts, see the companion "**Script Syntax Guide**" (Help → Script Syntax Guide).
> · **Stuck**: see "11. FAQ".

| I want to… | See here |
|---|---|
| Get to know the interface / write my first score | §1, §2 |
| Change notes, add lyrics, write multiple voices | "Script Syntax Guide" (in the Help menu) |
| Adjust spacing, fonts, page, theme, instruments | §6 Settings |
| Export images / PDF / audio | §7 Export |
| Save, open, upload files from a phone | §8 Files and Saving |
| Remember the shortcuts | §9 Shortcuts |
| Files not visible on my phone, export blocked, etc. | §11 FAQ |

## 1. Interface Overview

- **Top bar**: "Menu" (File / View / Playback / Help), view switch (**Code / Split**), layout guides, playback, export, Global, Score, preview zoom, line wrapping, input bar, editor font and font size.
- **Main area**: shows the editor and the preview according to the view.
  - `Code`: code only; `Split`: code on one side, score on the other; `Preview`: score only.
  - The split direction can be switched in "Global Settings → Layout → Side-by-side arrangement" (preview left, editor right / editor left, preview right).
- **Status bar**: cursor line and column, file name, syntax check result.
- **Problem bar**: appears inside the editor when there is a syntax error, stating "where it is wrong + the correct way to write it"; click it to jump to the error location.

## 2. Get Started in Five Minutes (Copy as Is)

1. **New**: `Ctrl+N` (or the menu "File → New"). A template with explanations appears in the editor.
2. **Write notes**: change the `Q:` line to your melody, for example `Q: 1 2 3 4 | 5 6 7 1' ||`; the score re-lays out immediately
   (by default preview on the left and editor on the right; the direction can be swapped in "Global Settings → Layout → Side-by-side arrangement").
3. **Add a description header**: write the title / key / time signature at the start of the file (the template already has them):
   ```jps
   V: 1.0
   B: My First Score
   Z: Your Name
   D: C
   P: 4/4
   J: 96
   Q: 1 2 3 4 | 5 6 7 1' ||
   C: one two three four five six seven eight
   ```
4. **Add lyrics**: in the `C:` line, one character per note (`@` means this note has no character).
5. **Playback**: click "Playback" in the top bar → open the small player bar below the top bar → "Play". To change the speed / instrument / marked section, click "Settings" on the small player bar to open the Playback tab. On desktop the bundled sound source is prepared automatically the first time; on the web it needs one online download the first time.
6. **Save / Export**: `Ctrl+S` saves the `.jps` source file; click "Export" to produce images, PDF, audio (see §7).

> On phones: the top bar collapses into icons (Menu / View / Playback / Export / Global / Score / More); the "Input bar" is on by default, and common symbols are inserted with one tap;
> if local files cannot be opened, see §11.

## 3. Writing Music

For detailed syntax see "Help → **Script Syntax Guide**"; this section covers only editor-level matters.

- **Line-start commands**: with the cursor at the start of a line, pressing a letter inserts a command header (either case works; the inserted header is always uppercase):

  - `q` / `c` → `Q: ` melody line / `C: ` lyrics line
  - `b` / `z` → `B: ` title / `Z: ` author
  - `d` / `p` / `j` → `D: ` key / `P: ` time signature / `J: ` tempo
  - `y` / `s` → `Y: ` default instrument / `S: ` explanatory text
  - `v` → `V: ` version

- **Autocomplete**: typing `&` for ornament codes, `@` for instruments and so on pops up a candidate list (with Chinese descriptions); `↑↓` to choose, `Enter`/`Tab` to confirm, `Esc` to close.
- **Auto-format**: when the cursor leaves a `Q:` line, the spaces between blocks are tidied automatically (a space is added before numbers, etc.); you do not need to fix spaces by hand or look for a "Format" command.
- **Reflow lines**: the top bar "Reflow" or "File → Reflow Script…" opens a dialog — **it first merges the short Q lines of the same paragraph into one continuous score, then breaks the lines again by the rules** (it does not reflow each Q line on its own); it breaks only after bar lines, and you can choose "at most N measures per line / fixed part width over X% / by target line count". Multiple voices are cut into blocks by the same measure, and lyrics are split along with them; applying it is **a single undo** (`Ctrl+Z` goes back to before the reflow). Open volta brackets on the right are drawn by "2 measures or to the right edge of the line" and adjust automatically to the new line width after reflow.
- **Undo / Redo**: `Ctrl+Z` / `Ctrl+Y` (these two are no longer in the menu; the shortcuts always work).
- **Paste import**: when a phone cannot see a local `.jps`, use "File → **Import by Pasting Source**" to paste the source in (it does not go through the system file picker).
- **Find and replace** (`Ctrl+F`): the bottom bar switches to the "Find and Replace" tab (to the right of "Import") — it has two input boxes, **Find** and **Replace**,
  a match counter (`match n of m`), and four buttons "Previous / Next / Replace / Replace All".
  - `Ctrl+F` only **focuses the find box** (pressing it repeatedly does not collapse the bottom bar); if text is **selected** in the editor, pressing `Ctrl+F` **prefills** it into the find box.
  - In the find box, `Enter` = next, `Shift+Enter` = previous; matches are **highlighted at the same time** in the editing area and in the preview area.
  - An **empty** replace box = **delete** the matched content; "Replace All" replaces every match at once (including ordinary text spanning lines, matched **literally**, so syntax characters such as
    `#`/`$`/`[`/`]` do not need escaping).

### Jianpu Input Toolbar (phone / tablet)

An **input toolbar** sits permanently at the bottom of the editor (controlled by the top bar "Input bar" switch; on by default on phones/tablets, off by default on PCs),
so phone users can enter jianpu notation symbols without switching back and forth between the letter keyboard and the symbol keyboard.

- **Single row, horizontally scrollable**: primary and secondary keys share the same toolbar; keys that do not fit are revealed by scrolling left and right.
- **Primary key → secondary**: the primary keys are Description / Duration / Measure / Brackets-Grace / Ornament / Volta bracket / Accidental / Instrument; tap once to expand the secondary keys, and they collapse automatically after a choice (Duration, Brackets-Grace, Volta bracket and Accidental groups stay expanded so you can tap several in a row).
- **What gets inserted is a "skeleton"**: the **left side** of a menu item shows **the text that will actually be inserted** (such as the slur `(`, the prefix grace note `[]`, the suffix grace note `[h]`), and the **right side** is usage guidance (such as "Prefix grace note: written after the main note, e.g. `1[65]`"). After a grace-note key is inserted, **the cursor stops before the `]`**, so you can type the grace-note digits next.
- **Soft keyboard switch**: the "⌨" button at the far right shows/hides the system soft keyboard.

## 4. Preview

- The score is rendered live as multi-page SVG (automatic pagination, automatic line wrapping).
- `−` / `+` or the toolbar zoom adjusts the preview magnification (50%–200%).
- **Layout guide lines**: a toolbar switch; when on, it shows guide lines for the margins / line spacing / description-header area, and **you can drag a guide line to adjust spacing** (description-header height, four margins, melody/lyrics line spacing, etc.); the change is written into this score automatically.
- Click a note in the score → the editor cursor jumps to the corresponding position (it lands at **the end of that note block, before the space**, so you can type `&` modifiers next); **double-click a note** (or `Ctrl+click`) = open the small player bar and start playback from this note.
- For a short single-line piece, measure width is decided by "Score Settings → Layout → Minimum measures for justification" (see §6).

## 5. Playback

- The top bar "Playback" or `Ctrl+Q` = **toggle the small player bar below the top bar** (play·pause / stop / settings); only clicking "Settings" on the small player bar opens the Playback tab. After the Playback tab is collapsed, the small player bar stays on display. This is the same for both the right-bar and bottom-bar operation bars.
- **Speed**: 30–240 beats per minute (default taken from the `J:` description header).
- **Instrument**: "Auto (follow the score's voices/instruments)" or a specified GM instrument; the available instruments come from the favorites checked in "Global Settings → Soundfont Library".
- **Play / Pause / Stop**: the play button is a toggle — press it while playing to pause (it shows "Resume"), press again to continue from where you paused; after clicking, the focus stays on the button, so **pressing space** pauses/resumes.
- **Space shortcut**: when the focus is not in the editing area and not in the right/bottom bar, **space = play/pause** (inside the editor, space still types as usual; if playback has never been opened, the key is not captured either, and space scrolls the page as usual).
- **Moving color blocks**: during playback each voice has a semi-transparent color block sliding along the beats, indicating the current playing position.
- Repeat signs and volta brackets are expanded automatically for playback (a numeric label means play it for that pass number; text means "play only on the last pass").
- **Marked section (practice a small passage)**: the row below the playback area is the "Marked section" button group, used to mark a short passage for repeated practice.
  - **How to mark**: click a note in the score → press "**Start**"; click another note → press "**End**"; once both ends are marked, press "**Add**",
    which creates "Section 1" and selects it automatically.
  - **How playback goes**: with a section selected, press play ⇒ **only that section plays**; the first item in the dropdown, "**None (play the whole piece)**", is the default value and **cannot be deleted**.
  - **Loop**: press "⟲" to turn it on ⇒ after this pass ends it stays **silent for 3 seconds** and then starts over (the user's rationale: you can tell where the loop is, and there is a breather for practice);
    before each pass, a **3-2-1** white circular countdown is shown **to the left of the start note**, and sound begins only when the countdown ends; pressing stop during the countdown cancels it immediately.
  - **How it looks on the score**: a **thin cyan line** is drawn below the notes this section covers (one segment per line; no background fill, so it does not compete with the playback color blocks);
    each end has a small vertical tick; **when loop is on, the two ends are replaced by a ⟲** (instead of the ticks, to be clearer); shown only while the playback panel is open.
  - **Across lines and repeats**: crossing lines is allowed, and "start after end" is also allowed (`:|` jumps back / volta brackets) — the line is drawn line by line in **playback order**,
    and passages that are skipped and **not played** do **not** get a line.
  - **Pass**: when the same start/end pair corresponds to several places after expansion, the button group shows an extra "**Pass**" dropdown (pass N / including jumps),
    and the pass you choose is remembered.
  - **The end note is played in full**: the end note's own **dot / augmentation dash** is always played completely;
    to go as far as **the end of a slur**, mark "End" on the **last principal note** of that slur (slurs are **not detected automatically**).
  - **Where it is saved**: marked sections are remembered **per document** in the local cache (keyed by workspace / local file / file name) and are **not written into the `.jps`**;
    opening the same score on another machine does not bring them along.
  - The "▾" at the top left **collapses the whole group** (after collapsing, the expand button moves **before the song title** and takes no extra line).
- **Sound source**: on desktop it is bundled with the installer (`<install dir>\generaluser_gs.sf2`), so it plays right after installation with no download prompt; on the web it is downloaded once online and then cached locally.

## 6. Settings

The "**Global**" and "**Score**" buttons in the top bar (or the menu "Settings → Global Settings… / Score Settings…") open the two settings tabs in the bottom bar:

| Bottom-bar tab | Sub-tab | What it controls | Saved with the score |
|---|---|---|---|
| **Global** | Layout | Side-by-side direction, input bar switch, automatic line wrapping, layout guide lines, editor font size/font, font override | Local preference, not saved with the score |
| **Global** | Theme | Light / Dark / Follow system + Chinese-color theme palettes + **Preview softening (Off / Light / Medium)** | Local preference, not saved with the score |
| **Global** | Soundfont Library | Sound source for playback/export and GM instrument checkboxes, importing/exporting soundfont files and favorites | Local preference, not saved with the score |
| **Score** | Layout | Paper and margins, **description header (author justified)**, spacing (description-header height / first line to description header / melody to melody / melody to lyrics / lyrics to lyrics / melody to upper lyrics / **voice spacing**), temporary sections (top and bottom spacing of bz / dsb sections / spacing from the substitute score down to the lyrics line), note layout (space-first/duration-first, slur style, **minimum measures for justification**) | **Saved with the score** (written into `# jps-config`) |
| **Score** | Fonts | Fonts and font sizes for the description header/title/subtitle/notes/lyrics/annotations, whether to show instrument names, lyrics compression | **Saved with the score** |

- **Score settings** are **previewed immediately** in the panel: only after you click "**Save Settings**" are they written into the score; closing the panel directly restores the original state.
  The three "Global" sub-tabs are **local preferences** and take effect as soon as you change them, so they have **no** "Save Settings" button.
- In the "Score" tab, any setting that **differs from the default** gets a **red `*`** after its label — so you can see at a glance which items "Save Settings" will write.
- **Light/dark mode** is available not only via the top bar "Theme" button and the `Ctrl+T` shortcut, but also under "**Menu → Settings → Light/Dark Mode**"
  (when the top bar on a narrow phone screen has no room, the entry is still here, and all three options are selectable).
- **Preview softening (Off / Light / Medium, default "Light")**: only reduces glare in the preview; **it does not affect export**.
  · **Dark**: the paper base is raised from pure black to a neutral dark gray, and the ink is pulled from pure white to light gray (white on black is no longer harsh);
  · **Light**: only the **paper color** changes from pure white to cream (Light `#FDFBF5` / Medium `#F7EFDD`); text and lines stay unchanged and stay crisp;
  · When a page has a **background image**, the image is above the paper color; when the image covers only part of the page, the exposed margin shows this paper color (no white blocks appear).
- Saving uses **differential writing**: only items that differ from the default are recorded (when everything is default, the settings line is removed). Change one item and the `*` appears at once; change it back to the default and the `*` disappears immediately.
- **Self-contained score (adj480)**: layout settings have only two layers — **code defaults ← the score's own `# jps-config`** — and the program **no longer keeps a separate local copy of "page settings"**.
  So "what you see" is decided only by "defaults + the score": copy the source to someone else (or open it on another machine/browser) and it displays the same;
  the only exception is **fonts** — the font **family** travels with the score, but the other machine may not have that font installed and falls back along the font stack (see the "Fonts" item below).
- "**Restore Defaults**" changes the current draft back to the default values (you still need to click "Save Settings" for it to be written to disk).
- **Measure slots for a single-line melody part**: when a melody part has only one line (as in a new file or the sample scores), and its measure count is less than "minimum measures for justification" (default 4), the whole line is **pre-split into measure slots** at that value — each measure takes one slot, the notes inside a slot spread out automatically, and the end of the line is left blank; if a measure's content does not fit, it is laid out at its own natural width. This way a short score of 1–3 measures does not squeeze into a small patch on the left.
- Font choices are all **complete font stacks** (ending with a fallback font), so switching machines does not drop to an unsuitable default font; when the score's font is not installed locally, you can check "Override the score's fonts with mine" in "Global".
- **Editor font/font size** are local preferences and are never written into the score.

## 7. Export

The "Export" dialog supports:

- **SVG** vector graphics; **PNG / JPG** images (2x / 4x / 6x resolution).
- **Export background color** (default **Transparent**) / **Include background image** (default **off**) — the two are **independent**:
  · The background color can be **Transparent / White / Paper color (following the paper-color step of preview softening)**; PNG supports transparency, but **JPG / PDF have no alpha channel ⇒ the transparent option is exported on a white background**;
  · With the background image off, the exposed page margins show the **paper color** (not white blocks);
  · Export **always outputs on light paper** — the dark theme is only a preview display effect and is never carried into images/PDF (printing is the same).
- **PDF document (print · vector)**: brings up the **system print dialog**; choose "Save as PDF" as the destination — **vector output, stays sharp when enlarged**,
  and printing goes through the **current window** (no new window ⇒ it is not caught by a "popup blocker"). **Default file name = the value of the score's first `B:`** (the title).
- **PDF image (bitmap)**: downloads a `.pdf` directly with one click (no dialog); resolution follows the steps above —
  suitable when you "do not want to go through the print dialog" or need a fixed resolution; text cannot be selected and blurs when enlarged.
- **Source file `.jps`**: exports the current source to the local machine.
- **MIDI** (multiple voices on separate tracks, for DAWs), **WAV**, **MP3** (rendered offline; playable in any player).
- **Dynamic score video (desktop only)**: on desktop, "Export → Dynamic Score Video" or playback "Marked section → Export this dynamic score"
  opens the camera position in the preview area; it supports **9:16 / 1:1 / 16:9**, **3 minutes / whole piece**, **whole piece / marked section**, and produces an MP4 with sound;
  for intro/outro card templates, my templates and zip migration, see **§13.3**. **The website and the Obsidian plugin do not show this entry**.
- Exporting audio needs a sound source: the app no longer bundles a soundfont library; first download/import a library in "Settings → Soundfont Library" and click "Use" to make it the current library (see §13.1).

## 8. Files and Saving

- `Ctrl+N` new, `Ctrl+O` open, `Ctrl+S` save, `Ctrl+Shift+S` (menu "Save As") save as.
  - **New asks first** (`adj963`): when the current document has unsaved changes, a confirmation bar first asks "whether to discard them" —
    new only swaps in a blank template; **the original file on disk is not affected**.
- **Open Sample** (menu "File → Open Sample…"): lists the sample scores provided with the app (such as "Jasmine Flower" and "Farewell"); clicking one loads it into the editor, and you can edit it directly or save it as your own score.
- **Open** supports `.jps`, and also reads `.md` / `.txt` in as text (when the file picker does not show `.jps`, you can change the extension; see §11).
- **Drag it in to open** (`adj968`, requested by the user): drag a `.jps` **into the window** from the file manager and drop it to open —
  - a prompt first lights up at the top of the window saying "Release to open 'xxx.jps'" (it does not light up if what you drag is not a `.jps`);
  - **Desktop**: the real path is obtained, so after opening you **can write back to the original file** (the same chain as opening by double-click);
  - **Web / PWA (Chrome, Edge)**: drag-and-drop gives a writable handle, so it **can also write back** (it may ask for permission once the first time);
  - **Firefox / Safari**: only the content can be read in (to save, use "Save As" / export; the interface will tell you);
  - Dragging several at once opens only the **first** `.jps` (the rest are reported as not opened); if the current document has unsaved changes, it **asks first** before replacing it.
- **Save** picks its route automatically by **where you are using it** (`adj963` gathered this decision in one place, so the menu and `Ctrl+S` behave identically):
  - **Desktop**: the system save dialog (writes back once a location is chosen; a `.jps` opened by double-click is written back to the original file directly);
  - **Web (desktop browser)**: as above; reading and writing use the browser's file system access capability;
  - **Web (phone / unsupported environment)**: opens the **workspace bottom bar**; choose a location in the panel, fill in a name and save;
  - **Obsidian plugin (embedded version)**: opens the **"Save to Workspace" dialog** — fill in the file name (defaults to the first `B:` in the description header) + click a subfolder in the vault.
- When there are unsaved changes, a dot appears next to the file name.
- **Import by Pasting Source** (menu "File → Import by Pasting Source"): does not rely on the system file picker, and is good for source copied from WeChat / cloud storage on a phone.
- **PWA**: after opening the site in a phone browser, "Add to Home Screen" lets you use it as an app; when a new version exists, a prompt appears at the top of the page saying "New version found, click to refresh".

## 9. Shortcuts

| Key | Action |
|---|---|
| `Ctrl+N` (web `Alt+N`) / `Ctrl+O` / `Ctrl+S` | New / Open / Save (`Ctrl+N` is taken by the browser for "open a new window", so the web version uses `Alt+N` instead; on desktop both work) |
| `Ctrl+Z` / `Ctrl+Y` | Undo / Redo |
| `Ctrl+F` | Find and replace (bottom bar "Find and Replace" tab; when the focus is in the editing area, the selected text is prefilled into the find box first, and `Enter`/`Shift+Enter` finds the next/previous) |
| `Ctrl+Q` | Playback |
| `Tab` | Switch Code / Preview |
| `1` / `2` / `3` | View: Code / Split / Preview |
| `q` `c` `b` `z` `d` `p` `j` `y` `s` `v` | Insert a command header at the start of the line (see §3) |
| `Ctrl+~` | Shortcut cheat sheet |
| `Space` in the playback dialog | Pause / Resume |

## 10. Interface Tips

- When the top bar has too many buttons, the ones that do not fit go into the "More" dropdown (they come back automatically as the window widens).
- Drag a dialog's title bar to move it; `Esc` closes the dialog.
- The divider between the editor and the preview can be dragged to adjust the ratio; it can also be dragged under the "Split" view.

## 11. FAQ

| Symptom | Cause / Fix |
|---|---|
| The phone's "Open" does not show `.jps` files | The file is still in cloud storage / WeChat and has not landed on the phone, or the system hides unknown extensions by type. **Fix**: ① first save/download the file to the phone; ② look in the "Downloads" folder; ③ changing the extension to `.md`/`.txt` also reads it in as text; ④ use "File → Import by Pasting Source" to paste the source in |
| Clicking "Open" does nothing (no picker appears) | Some phone browsers/PWAs fail silently. **Fix**: open the site in the browser instead, or use "Import by Pasting Source" |
| In the installed PWA the keyboard covers the editing area | Update to the latest version (the viewport already adapts to the soft keyboard); if it still happens, open it in a browser |
| Exporting PDF is reported as a "blocked popup" | **It is not**: `Ctrl+P` / the menu "Print" / the export "PDF document (print)" all print in the **current window** and do not open a new window; if the print dialog has no "Save as PDF", install a system virtual printer (Windows includes "Microsoft Print to PDF") or switch to "PDF image (bitmap)" for one-click download |
| The printed/saved PDF file name is wrong | The default name is taken from **the score's first `B:` (title)**; with no `B:`, the current file name is used. To change the name, edit the `B:` line |
| No sound during playback | The app no longer bundles a soundfont library: first download/import a library in "Global Settings → Soundfont Library", click "Use" to switch to it as the current library, and make sure an instrument is checked; the official site's [recommended soundfonts](/soundfonts/) has download links |
| The score does not follow my edits | Check the editor's problem bar: where there is a syntax error, that part does not render normally |
| The interface is cramped on a phone | The top bar collapses into "More" automatically; you can also use landscape, or turn off the input bar in "Global Settings → Layout" |

## 12. Script Compatibility and Acknowledgments

- **Compatible with "Tomato Jianpu" scripts**: this script's rules are highly compatible with "Tomato Jianpu" scripts — replicated from the script specification of the original `doc.lezhi99.com/zhipu` online editor; scores exported from the original site can be copied straight in and used, and the `.jps` suffix matches the original.
- **Special thanks** to the original authors and community of "Tomato Jianpu" — this project drew heavily on the original site's implementation for script syntax, score parsing, UI interaction, and more; this is our tribute to the original project.
- **"Score Smith"**: people who write jianpu notation with iJipu are what we call "Score Smiths".
- **Command-line workflow** (planned): `jps compile` compiles a score, `jps run` plays it back.
- **Open-source license**: this project is open-sourced under **AGPL-3.0** (see `LICENSE` in the repository); you are welcome to study, modify, and redistribute it; our salute to the "Tomato Jianpu" community.

> How to write scripts: see "Help → **Script Syntax Reference**" (includes a five-minute quick start, a syntax reference table, a set of copy-paste combination examples, and error troubleshooting).

## 13. Soundfont Library, Dynamic Score Video, and Card Templates (v0.71.0)

### 13.1 Soundfont Library

- **Empty on first run**: the app no longer ships with a soundfont library; the first time you open "Global Settings → Soundfonts" the list is empty — follow the prompts to download or import one.
- **Adding a soundfont library**:
  - On desktop, use "Soundfonts → Discover" to scan a directory, read SF2 headers, and import into "My Soundfonts";
  - To download recommended libraries see the official site's **[Soundfont Recommendations](/soundfonts/)** (links only to the original authors' pages), then use "Add Soundfont Library…" in the app;
  - On desktop, downloads go through the system curl with progress and are not subject to browser CORS restrictions.
- **Shared soundfont directory**: desktop playback and export both recognize `%LOCALAPPDATA%\iJipuData\soundfonts`, shared by all iJipu desktop apps. Resource installers place libraries here, and you can also copy soundfont files in directly. Uninstalling the main app does not delete this directory.
- **Installing resource packs**: from the **separate resources Release** on GitHub (`releases/tag/resources`), download the **individual** resource installers you need,
  for example `iJipu-SoundFont-GeneralUserGS_1.471.1_x64-setup.exe`,
  `iJipu-SoundFont-FluidR3GM_1.0.1_x64-setup.exe`,
  `iJipu-Tool-FFmpeg_1.0.0_x64-setup.exe`. The installer installs directly into the shared directory and does not depend on where the main app is installed,
  and installs only that one resource file (**including the third-party LICENSE**); afterwards just click "Use" in "Soundfonts". **Resource installers do not upgrade with the app version** —
  a new version is released only when the resource itself is updated. When uninstalling the main program you are asked **full uninstall / keep soundfonts and resource packs**
  (kept by default, reused directly on the next install); each resource can also be uninstalled separately in "Apps & features".
  For naming rules see `docs/INSTALLER-NAMING.md`.
- **Use and favorites**: click "Use" in the list to switch the current soundfont library; each library has its own set of favorite soundfonts; switching libraries rebuilds the playback backend automatically.
- **Ethnic instruments**: shown with an "(imitation)" mapping; they take part in playback/export only after being ticked on the soundfont page.

### 13.2 Dynamic Score Video (**Desktop Only**)

- **Entry points**: on desktop, "Export → Dynamic Score Video" or, during playback, "Marked Section → Export This Dynamic Score" both open
  **the same camera panel** in the **preview area**. The export-panel entry takes no parameters (it reuses the camera panel's last marked section/soundfont); the playback entry brings **the currently marked section
  and playback soundfont** in as this session's defaults, and you can still change them in the camera panel after it opens.
  The website and the Obsidian plugin **do not show** the entry or the camera panel (performance and browser limits; to be re-evaluated later).
- **Marked section**: the camera panel has a "Marked Section" dropdown: **Whole Score / Section 1 / Section 2 …**. Changing the section re-renders the preview and decides the finished video's range at the same time,
  and writes `range` (plus the current section) back to `xxx.jps.sync.json`; next time it opens on the same section (`adj1165`).
- **Picture**: it does not re-layout your score; it frames by the camera; supports **9:16 / 1:1 / 16:9**, and you can choose **3 minutes / whole piece** and **whole score / marked section**.
- **Soundfont**: the camera panel has a "Soundfont" dropdown that defaults to **Auto (follow score)** (per the score's `Y:` / `@instrument name@`);
  you can also pick a specific soundfont so that all voices, the `{bz}`/`{dsb}` accompaniment layers, and in-score switches all use it uniformly.
  Entering from the playback entry brings the current playback soundfont in as the default (Auto still follows the score); changing the soundfont in the camera panel **does not** change playback's soundfont.
  Preview and the finished video use the same one (`adj1164` / `adj1165`).
- **Intro/outro**: the **checkbox** in front of "Card" (tooltip "With intro and outro", checked by default) controls whether the finished video has them.
  When checked it is a 3-second self-made title card (title/author/key signature/time signature/tempo) plus a 0.7-second push-in to the first beat; the outro is a brand end card;
  **unchecking exports only the dynamic score**, the picture starts right at the first beat, and the preview is immediately re-rendered on that basis too (`adj1113` / `adj1116`).
  Which template set the intro/outro use **follows the score** (stored in `xxx.jps.sync.json`), and switching back to this score restores it automatically (`adj1176`, see §13.3).
  The outro URL is shown as a **full address** (including `https://`), so you can copy it and open it directly.
- **Cover**: the finished video carries its own cover = the **full frame** of the intro title card (the frame at the 3-second mark); without intro/outro it takes **the first-beat picture**.
  System thumbnails and player covers show it directly instead of a blank background (`adj1111` / `adj1113`).
- **Bouncing ball**: it lands on each beat's color block and squashes on impact; across lines, repeats, and jumps it follows the actual performance order after expansion.
- **Generate video**: `Generate Video` encodes MP4 with WebCodecs (including sound); the desktop shell's WebView must support WebCodecs,
  and it is disabled with a notice when it does not.
- **Export location**: after generation finishes, choose the directory and file name in the system save dialog; on success it shows the full path and offers
  two buttons, "Open File / Open Folder" (`adj1183`). Clicking cancel shows "Export canceled". The web version still uses browser download and only says "Download started".

### 13.3 Card Templates and Customization

- **Entry point**: "Manage Templates…" next to "Card" in the camera panel, or **menu → Settings → Card Templates…** (desktop; not shown on the website or in the plugin).
- The "Card" dropdown in the camera panel has two groups: **Built-in Templates** (Deep Space Blue / Paper / Ink / Minimal) and **My Templates**.
  Whichever set you pick is recorded in **this score's** `xxx.jps.sync.json` (`card.template`); switch to another score and back,
  and the template this score used last time is restored automatically (`adj1176`).
- Click "Manage Templates…" to open the template library:
  - **New Template** / **Save Template** / **Save As Copy** / **Delete** (confirmation before deleting); after saving it appears in the card dropdown immediately;
  - **Saving a template does not close the dialog**, so you can keep adjusting and save repeatedly; the "Starting Template" is remembered along with the template
    (reopening this template set still shows the starting point chosen last time instead of always going back to Deep Space Blue);
  - the template name is only for recognizing it in the list; the template library is **one shared copy per machine** and is not copied with scores (moving machines, use "Settings → Local Configuration" or a template zip).
- Adjustable in a template:
  - **Title font**: follow score / serif / sans-serif, or **Local Font** — type a font name installed on the system directly into "Local Font",
    and click "Read Local Fonts" to list the fonts installed on this machine (typing the name by hand works if it cannot read them); a value in Local Font takes precedence over the presets.
  - three-stop background color, accent color, title gradient, and the color of each text element;
  - watermark text/color/opacity/size/font, and **the watermark can be several characters** (up to 12; long text shrinks its font size automatically so it does not overflow);
    the watermark and the seal can also each use their own **Local Font**;
  - particles/light sweep/motion effects, staff transparency, vignette, cinnabar seal:
    - the seal can be **text** (up to 6 characters, vertical, font selectable; the frame is an **irregular arc that hugs the text** —
      nearly square for a single character, tall and narrow for several), or an **image** (≤2.5MB; a transparent-background PNG is recommended; an image takes precedence when present);
    - both text and image seals can be adjusted with the three sliders "Seal Size / Seal Horizontal / Seal Vertical"
      (size is based on 12% of the picture's short edge; position 0 = flush left/top, 1 = flush right/bottom);
    - inside the "Cinnabar Seal" box there is **an effect preview on the right**: a text seal is drawn with the same geometry as the finished video, so changing the text/font/color/size
      is visible on the spot; an image seal shows the image directly (`adj1186`);
  - **background image** (≤2.5MB; a theme-color layer is applied automatically to keep the title readable), with adjustable **horizontal/vertical framing** and **zoom**;
    the preview in the dialog uses the same geometry as the finished video — what you see is what gets exported.
- **Moving templates**: "Export This Template…" packs the current design + background image into a zip (default file name **`ijipu-card-<template name>.zip`**,
  save location optional); "Import Template Zip" **adds it straight into "My Templates" and selects it**, so you can check the result and then decide whether to fine-tune it.
- **Local fonts and sharing**: a template records the font's **name**; on another machine without that font it falls back to a generic family automatically
  and never turns into boxes or blanks. For an exact match, give the font to the other person as well, or switch to a built-in preset.
- The outro branding (iJipu + tagline + URL) is retained in all templates.
