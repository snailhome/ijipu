# Soundfont Recommendations

The app **does not bundle** a soundfont: on first launch the list is empty, and you need to install a basic library before you can hear anything.
The five below are all free General MIDI (GM) soundfonts that are still widely used, and each contains the full 128 standard instruments,
which is enough for previewing Jianpu scores or MIDI. Just pick one by size and by how it sounds.

## One by One

### GeneralUser GS (about 30 MB, install this first)

Very efficient: volume balance and envelopes are finely tuned per instrument, so it stays clear in dense ensembles. The first choice for everyday previews and demos.
License: GeneralUser GS License v2.0 (permits use in software projects).
Download page: <https://www.schristiancollins.com/generaluser.php>

### FluidR3 GM (about 141 MB)

A long-standing classic of the open-source community, and the default sound source in many Linux distributions; warm pianos, full strings, well balanced overall.
Pick it if you want a somewhat more detailed sound than GeneralUser GS. License: MIT.
Download page: <https://sourceforge.net/projects/pianobooster/files/pianobooster/1.0.0/FluidR3_GM.sf2/download>

### Arachno SoundFont (about 148 MB)

Known for punch and a modern feel: drums, bass and synths are powerful, well suited to rock, electronic and game-soundtrack style pieces.
License: free (see the author's page for the exact terms).
Download page: <https://www.arachnosoft.com/main/download.php?category=soundfonts>

### Timbres of Heaven (about 399 MB)

One of the most detailed free GMs, with velocity layers (soft and hard presses trigger different samples) and a strong sense of realism;
it also uses more memory and CPU, so be careful on low-end machines. License: free (see the author's page).
Download page: <https://www.midkar.com/SoundFonts/coolsoft.html>

### SGM-V2.01 (about 235 MB)

Common in the Japanese MIDI community, with a bright, crisp sound that does well on fast-tempo tracks and JRPG-style soundtracks.
License: free (the original author's site is offline; see the mirror page for the terms).
Download page: <https://musical-artifacts.com/artifacts/5826>

## How to Install It in the App

1. Get the `.sf2` file from the download page of the entry above.
2. Open the app → "Settings → Soundfonts" → click "Add Soundfont…" and select it;
   or put it into "My Soundfont Folder" (click "Open Soundfont Folder" to open it directly), then click "Rescan".
3. In the list, click "Use", then "Assign Instrument…" to pick the instrument for this session.
   On the desktop version, GeneralUser GS can also be installed from the empty screen by clicking "Download Basic Soundfont".

## Two Notes

- **This site only links the original author's or project's pages**, never third-party collections with no stated license — their source and authorization cannot be verified,
  so installing one into the app would just pass the risk on to users.
- **Chinese traditional instruments** (erhu, pipa, guzheng…) have no samples in GM, so the app maps them to the closest GM instrument as a "pseudo" sound;
  it only sounds similar, it is not a real sample; for genuine traditional sounds use an external sound source (you can export MIDI first).
  The soundfont only affects sound, not the score content or layout.
