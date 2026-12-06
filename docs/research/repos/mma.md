# MMA (Musical MIDI Accompaniment)

Status: built (2026-12-07, Task 9). What we learned from MMA and what we take from it. Not
authoritative; `docs/patterns/sources.md` and `scripts/mma-groove.mjs` are.

- Repo: https://github.com/infojunkie/mma (mirror of Bob van der Poel's MMA), commit c52943c.
- Licence: GPL-2.0-or-later ("either version 2 … or any later version", `mma.py` header). Fits
  our GPL-3.0-or-later. Credit: a row per groove in `docs/patterns/sources.md`, a line on Tietoa.

## Groove files

- `lib/stdlib/*.mma`, shared patterns in `includes/stdpats.mma` and `stdpats34.mma`.
- Drum `beat dur vol`, Chord `beat len vol…` (one vol per chord note, 0 = silent), Bass `beat len
  degree vol` (degree 1–7, `#`/`b`, `+`/`-` octave), Walk / Arpeggio `beat len vol`, Plectrum
  `beat strum vol…`. Beats are 1-based.
- A pattern item can end with `Shift n` (move by n beats) and `* N` (N copies across the bar,
  offsets and lengths ÷ N: `mulPatRiff` in `MMA/pat.py`).
- `Sequence` lists one pattern per bar: a name, `{inline}`, `/` (repeat), `z` (rest), `*` (keep),
  `-` (track off). It repeats to fill `SeqSize`.
- `DefGroove` snapshots all tracks; `Groove X` restores one; `<Track> Groove X` copies one track.
- `SwingMode On` moves off-beat 8ths to the last third of the beat when a pattern is defined
  (`MMA/swing.py`). `stdpats` turns it on and restores it with `StackValue` / `$_StackValue`.
- 2/4 dances (polka, march, dixiemarch) are written in 4/4 at double tempo: one MMA bar is one
  2/4 bar with every beat halved.

## Per-track settings and velocity

- `Volume` names: pp .25, p .40, mp .70, m 1.0, mf 1.10, f 1.30, ff 1.60 (`MMA/volume.py`).
- Velocity: `vol × (0.6 × track Volume + 0.4 × master)`, then `Accent`, then `RVolume`; `RSkip`
  drops notes (`adjustVolume` in `MMA/pat.py`).
- `Articulate` = note length in % (default 90). `RTime` in ticks of 192 per beat.

## What we take

Four grooves from each of 14 files (list in `scripts/mma-groove.mjs` PICKS): the base groove
(verse), a livelier variation (chorus: `…Plus`, `…1`, `…4` or `…Walk`), `…Intro` and `…End`,
converted to `app/src/lib/styles/mma-grooves.gen.ts` (Task 23). Not taken yet: `…Sus` (strings),
`…Fill`.
