/**
 * helpEn.ts — 命令行 `--help` 的英文正文（adj1339）
 * 与 cli.ts 的 `HELP` 逐行对应；改中文那边时要同步这里（见 docs/I18N.md）。
 */
export const HELP_EN = `iJipu Command Line

Usage: ijipu cli [global options] <command> [command options]

The first argument must be exactly cli; the CLI and the GUI share one executable and split on it.
Omitting cli (for example ijipu my-score.jps or ijipu --help) opens the GUI and runs no command.
After registering PATH, cli is still required: the command-line entry does not fill it in.

Commands:
  format        -i <file|-> [-o <file|->] [--check] [--in-place] [--diff]   Normalize source per app style
  reflow        -i <file|-> [-o <file|->] [--max-bars N] [--target-lines N]  Reflow measures to page settings
                [--ink-ratio 0.05-1] [--check] [--in-place] [--diff]        Check / in-place / diff like format
  lint          -i <file|dir|-> [--format text|json|gh] [--watch]          Syntax check (exit 3 on errors)
                [-r] [--filter <pattern>]                                    Batch check if input is a directory
  info          -i <file|-> [-t text|json]                                Score overview (lines, groups, issues)
  render        -i <file|-> -t svg|midi|musicxml|png|jpg|pdf|mp4 -o <output>  Render and export
                [--crop page|score] [--pad N] [--ink x,y,w,h]             Canvas range (default: full page)
                [--from 27:3 --to 50:1 [--pass 2]]                        Export one passage only (mp4)
                [--mark intro]                                            Marker segment export (no from/to)
                [--sync <sidecar>]                                        Sync file; default <input>.sync.json
                [--aspect 9:16|1:1|16:9]                                 Canvas aspect ratio (default 9:16)
                [--card [brand|paper|ink|minimal]]                         Card: default none, bare = minimal
                [--sound synth|file|mix]                                  Synth/backing/mix (default synth)
                [--accomp <audio>]                                         Sidecar backing path (file/mix only)
                [--accomp-gain 0-2] [--synth-gain 0-2]                    Backing / synth gain (1; mix 0.5)
                [--nosound]                                               Silent video (default: with sound)
  play          -i <file|-> -t midi|wav -o <output>                           Export audio
  batch         --in <dir> [-o <dir>] [-t lint,svg,midi,fmt]              Directory batch operations
                [-r] [--filter <pattern>] [--in-place]                       Tasks combine; no -o = beside sources
  settings      -i <score> <key> [-s k=v]                                    Show value and source (read-only)
  set           -i <file|dir|-> k=v [k=v ...]                             Write settings to # jps-config
                [--in-place | -o <dir>] [-r] [--filter <pattern>]            No destination = stdout (no write)
  config        -i <score> [-t effective] [--quiet]                           Effective settings table + sources
  doctor        [--json]                                                   Self-check: reports capabilities
  completions   bash|zsh|powershell                                        Print a shell completion script
  register      [--json]                                                   Register CLI entry dir on user PATH
  unregister    [--json]                                                   Remove it from the user PATH
  status        [--json]                                                   Show if registered (reads system)

Directory options (same set for lint -i <dir>, batch, and set):
  -r, --recursive            Include subdirectories when input is a directory (default: current level only)
  --filter <pattern>          Only names matching the pattern (supports * and ?, e.g. --filter "prelude*");
                             Has no effect for a single file (the file is already named explicitly)
  --in-place                 Write back to the source file in place (only -t fmt in batch; conflicts with -o)

Output destination (pick one; batch, set, format, reflow share rules; -o differs by kind):
  -o <dir|file>             Save there (a directory for batch and set, a file for format and reflow)
  Omit -o                    Beside each source (also with -r; format/reflow/set on one file prints to stdout)
  --in-place                 Overwrite the source file in place
    · set: the normal way to write settings into this score; must be given explicitly
    · batch -t fmt: in-place overwrite changes the source; refused without --in-place
  A pure -t lint batch produces no files, so -o is not needed
  -o and --in-place conflict (save-as vs in place) and raise a usage error, judged the same in all four
  format/reflow --check is read-only: even with --in-place, no byte is written

reflow uses the score's page settings when no options are given; --max-bars caps measures per line,
--target-lines tries a line count, and --ink-ratio caps the fixed-width fraction (0.05-1). Syntax errors exit 3
without output; blocks it cannot safely reflow (temporary voices, page breaks, etc.) are kept and reported on stderr.

Global options:
  -i, --input <file|dir|->       input (- is stdin; also reads stdin when omitted); --in is an alias
  -o, --output <file|->        output file (- or omitted = stdout); in batch, the output directory
  -t, --type <type>            output type (inferred from the -o suffix when omitted; comma lists in batch)
  --json                      machine-readable output (with a schema version)
  --quiet                     suppress non-essential output
  --deterministic             output carries no timestamps (for byte-for-byte CI comparison)
  -s <k=v>                    temporary setting (repeatable; highest priority, never persisted)
                             applies to settings, config, render, play, and batch; a bad key exits with code 5
  --config <file>             CLI config file (not implemented yet; passing it exits with code 5)
  -h, --help                  help
  -v, --version               version

Desktop-only: render -t png|jpg|pdf|mp4 (canvas, fonts, paging, WebCodecs) and play -t wav (audio, timbres).
  With a host it works; without one (standalone Node) it exits with code 4 and explains
  (-t svg, -t midi, or desktop ijipu cli render -t mp4); no partial files, never a false success.

Video passage syntax (only <bar>:<beat> is accepted; without --from/--to the whole score is used):
  --from 27:3 --to 50:1     from bar 27 beat 3 up to, but not including, bar 50 beat 1
  --pass 2                  the 2nd pass of a repeated passage (1-based; default is the parser's first pass)
  Beats may be decimal (e.g. 27:3.5 = the offbeat of bar 27 beat 3); the end excludes that beat's note.

Register commands (register, unregister, status) are embedded-build only (ijipu.exe cli register):
  They need to read and write user PATH and App Paths, injected by the desktop; without it, exit code 6.
  PATH gets the CLI entry dir <install dir>\\bin; after registering, output order, exit codes and redirects work,
  .jps double-click still opens the GUI. Reopen the terminal after registering (old ones keep the old PATH);
  It applies to the current user only and needs no administrator rights.

Exit codes: 0 success | 1 usage | 2 no input | 3 syntax | 4 render | 5 bad setting | 6 no capability
`
