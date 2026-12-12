# iJipu（爱记谱）

**English** · [中文](README.md)

> **Write the code, the score appears** — a next-generation code-style numbered musical notation engine.

We bring the logical rigor of programming languages into the creation of traditional Chinese numbered musical notation (jianpu). With a minimal `.jps` markup language, musicians arrange notes the way programmers write code, and programmers tune pitch the way they tune parameters. Write the code, the score appears — numbered-notation composition enters the "script era".

- **Chinese short name**: i记谱 (i Jì Pǔ) — "I wrote a tune with i记谱."
- **File extension**: `.jps` (the extension of **iJipu Script**, compatible with the original 「番茄简谱」)
- **Command line**: **shipped with the desktop app** (`ijipu.exe cli <command>` — embedded in the exe, **no Node install required**);
  a **standalone Node package** `@ijipu/cli` is also kept (for CI / environments without the app): `format` / `lint` / `info` / `render` /
  `play` / `batch` / `settings` / `config` / `doctor` / `completions` — usage and exit codes in [docs/CLI.md](docs/CLI.md)
- **User identity**: Score Smith (谱师) — those who write code are programmers; those who write numbered notation with iJipu are score smiths
- **Brand colors**: deep-space blue `#1E2A5E` (the depth and rigor of music) + neon cyan `#00F0FF` (code and technology)

## What it is

A modern redesign of the 「番茄简谱」 online numbered-notation editor (zhipu.lezhi99.com). The core is a **pure front-end single-page app** (Web + installable PWA), plus a **Tauri v2 desktop app** (Windows installer); it is compatible with the original site's `.jps` script syntax — scores from the original site can be copied in directly.

## Download

- **Main program** (Windows installer): <https://github.com/snailhome/ijipu/releases/latest>
- **Resource packs (soundfonts / tools)**: <https://github.com/snailhome/ijipu/releases/tag/resources>
  - Resource installers are **released separately and do not follow app versions**; the resource version is bumped only when the resources themselves change.
  - Download individual resources as needed, e.g. `iJipu-SoundFont-GeneralUserGS_1.471.1_x64-setup.exe`;
    see the naming rules in [docs/INSTALLER-NAMING.md](docs/INSTALLER-NAMING.md).

## Feature status

- [x] Project skeleton and brand system
- [x] Script editor: syntax highlighting (color by token type) / auto-format / line-start command shortcuts / autocomplete (`&` modifiers, `@` instruments) / undo-redo (input coalescing)
- [x] **Embedded numbered-notation input toolbar** (adj314): a single horizontally scrollable row shared by primary and secondary keys; on by default on mobile/PAD, off by default on PC; controlled by the "Input bar" toggle, so phones need no letter/symbol keyboard switching
- [x] Live render preview (Code / Split / Preview views)
- [x] Two-way cursor linking (editor ↔ score)
- [x] Page setup (paper / margins / font / line spacing / note layout mode: duration-first vs space-first)
- [x] Audition playback (Web Audio synthesis + switchable sampled instruments, MIDI/WAV/MP3 export)
- [x] Export (PDF / JPG / SVG / PNG / MIDI / WAV / MP3)
- [x] Multi-voice support (Q1/Q2 vertical stacking, voice brackets, named voices)
- [x] PWA (installable as a standalone app, works offline); Tauri desktop app (Windows installer)
- [ ] Backend stage (reserved): Python FastAPI accounts / cloud score library / server-side PDF

> **Note layout mode**: supports "space-first" (default) and "duration-first" width allocation. Space-first allocates by each element's own width plus a share of the distributable blank space; for multiple voices the bar is the alignment unit and each beat may differ in width. Duration-first assigns a width per beat.

## Tech stack

- **Frontend**: Vite 8 + React 19 + TypeScript 6 + Zustand
- **Engine**: a pure TypeScript implementation of `.jps` parse → layout → SVG render → playback sequence (zero React/DOM dependencies, unit-testable on its own); consumed by the app as the local package `@ijipu/engine` (`packages/ijipu-engine`), and also importable standalone
- **Storage**: browser-local (localStorage / IndexedDB); backend interfaces are reserved in the architecture

## Quick start

```bash
npm install          # 依赖安装（自动执行 scripts/patch-vite.js 沙箱适配）
npm run dev          # 本地开发 http://localhost:5173
npm run build        # 类型检查 + 产物构建
npm run lint         # oxlint 代码检查
npm run smoke        # 引擎冒烟测试（覆盖解析/时值/布局/渲染/播放/多声部空间优先等，条数以实际输出为准）
```

## Desktop (Tauri v2, Windows)

Setup: install [Rust](https://rustup.rs/) (either the MSVC or the GNU toolchain works on Windows) and
[Tauri CLI](https://tauri.app/); for system dependencies see [Tauri prerequisites](https://tauri.app/start/prerequisites/).
Once installed:

```bash
. .\scripts\tauri-env.ps1   # 可选：有工作区工具链时用它，否则沿用你自己的 rustup/cargo
npx tauri build             # 打包 → src-tauri/target/release/bundle/nsis/*-setup.exe
```

> **DSH sandbox note**: cargo/tauri builds and running the GUI need full permissions (the sandbox isolates the certificate store and WebView2 initialization); see docs/ERRORS-LOG.md E-2026-031/032.

> **Needed only in the DSH sandbox**: npm commands must pass an explicit cache directory (the sandbox allows writes only in the workspace):
> `npm install --cache "<workspace>/.npm-cache"`
> The project `.npmrc` already sets a cache path, but the `npm_config_cache` environment variable injected by DSH takes precedence and overrides it,
> so the `--cache` argument is what finally takes effect. **A normal dev environment does not need this step.**

## License

This project is open source under the **[GNU Affero General Public License v3.0 (AGPL-3.0)](LICENSE)**.

**Author**: 蜗牛🐌 ([snail.zh@foxmail.com](mailto:snail.zh@foxmail.com))

- **Permitted**: free use, study, modification, and redistribution; anyone deploying it as an online service/website must publish the complete modified source to its users (the AGPL network clause).
- **How to comply**: when you modify and derive from this project, you must release it under AGPL-3.0 as well and keep the copyright notice.

> This project is highly compatible with 「番茄简谱」 (a closed-source freeware) at the `.jps` syntax level, but all engine code is independently implemented (a clean-room rewrite) and contains no code, assets, or trademarks from the original site. Hats off to the original author and the community of 「番茄简谱」.

## Third-party assets

- **GeneralUser GS v1.471** (by S. Christian Collins, [homepage](http://www.schristiancollins.com)) —
  the bundled soundfont `resources/soundfonts/generaluser_gs.sf2`, distributed under the **GeneralUser GS License v2.0**;
  **not bundled in the main installer**; at release time it is packaged, per [`docs/INSTALLER-NAMING.md`](docs/INSTALLER-NAMING.md), into
  the standalone resource installer `iJipu-SoundFont-GeneralUserGS_1.471.1_x64-setup.exe`
  (the resource version is independent of the app version; see [`docs/INSTALLER-NAMING.md`](docs/INSTALLER-NAMING.md)).
  The license text is in `resources/soundfonts/LICENSE-GeneralUserGS.txt`; provenance, attribution, and one **reservation users must know about**
  (the original author states that some sample sources cannot be traced with 100% certainty) are in [`resources/soundfonts/README.md`](resources/soundfonts/README.md).

  That license **explicitly allows** use in software projects and adjusting the packaging as needed, and asks that the author's download files not be hot-linked but a local copy provided instead —
  shipping a local copy with the installer is exactly what that requirement calls for.

## Directory layout

```
ijipu/
├── src/                 应用源码（React）—— 按职责分层，数据流单向
│   ├── brand/           品牌身份（tokens / copy / themes / version）
│   ├── editor/          代码编辑器（textarea + 高亮层 + 行号栏 + 输入工具条）
│   ├── preview/         SVG 乐谱预览与光标联动
│   ├── store/           Zustand 状态（docStore / uiStore）
│   ├── ui/              通用组件（TopBar / Modal / Toast / 状态栏）
│   ├── dialogs/         功能对话框（页面设置 / 试听 / 导出 / 关于 / 示例）
│   ├── export/          导出模块（PDF/JPG/SVG/PNG/MIDI/WAV/MP3）
│   ├── styles/          主题样式（品牌 token CSS 变量）
│   └── samples/         示例谱登记（构建期用 `import.meta.glob` 自动发现 `public/samples/*.jps`）
├── packages/ijipu-engine/  简谱引擎（纯 TS，零 React/DOM 依赖，可单测）
│   └── src/engine/      types / parser / format / layout / render / playback / cursorMap
├── src-tauri/          Tauri 桌面端配置
├── public/samples/     .jps 示例谱（应用「打开示例」、首页示例、冒烟测试共用）
├── resources/soundfonts/  内置音色库与它的许可/来源说明（第三方作品，见「第三方资源」）
├── docs/               文档（语法说明 / 操作手册 / 需求 / 路线图 / 错误日志）
└── scripts/            工具脚本（patch-vite.js / gen-build-info.mjs / smoke.mts / verify-site.mjs 等）
```

> The engine's data flow is one-way: `source(.jps) → parse → layout → render / playback`, and it can be imported standalone from `@ijipu/engine`.

## Brand assets

See [docs/BRAND.md](docs/BRAND.md).

## Project docs

- [Requirements specification](docs/REQUIREMENTS.md) (includes a list of requirements still to be filled in, for the requester)
- [Phased requirement breakdown (iteration roadmap)](docs/ROADMAP.md) (M0 is done, M1 is next)
- [Error log and lessons learned](docs/ERRORS-LOG.md) (every error is recorded so it is not repeated)
- [Script syntax reference](docs/SYNTAX.md) (**the single public reference for `.jps` syntax**: tutorial + syntax reference + worked examples)
- [Brand handbook](docs/BRAND.md)
