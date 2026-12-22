# docs/patterns — the musical content

**Status: plan** (2026-12-06). What the band plays: the chord vocabulary, the pattern format,
and the record of where every pattern came from.

| File (when it exists) | Contents |
| --------------------- | -------- |
| `chords.md` | The chord kinds the app offers (duuri, molli, 7, maj7, m7, sus4, dim, …), their notes, Finnish names, and which are "first screen" vs "Lisää" |
| `format.md` | Our pattern format (Epic R1 output): how a style is a set of parts (main A/B, fill, intro, ending), how a pattern is written relative to the chord, how it is transposed and voiced |
| `styles.md` | The styles we ship and what each contains |
| `theory.md` | The theory each role plays by: bass passing notes from the last note, chord voice-leading leads, syncopation; built 2026-12-11 |
| `theory-bank-format.md` | The theory bank as YAML: roles × contour × rhythm, voicings by top tone, endings, constraints, swing curves, phrases; a style names rules by id and weight. Plan 2026-12-11 |
| `songbook-format.md` | The songbook format (version 1): a JSON collection per file, the bar string (`C . G7 . \| F . . .`), the chord spellings read, and how a chart becomes a song (Task 91, built with Tasks 92–93) |
| `song-file-format.md` | A song as a file: ChordPro text with the app's own lines, its versions, sharing and import (Task 174, built) |
| `sources.md` | One row per shipped pattern or style: written by us / adapted from X / generated; licence; credit |
| `recommended.md` | How a pattern earns its place (candidate → written → ear-tested → shipped), feel rules, the catalogue of well-regarded pop / folk / Nordic patterns and the instruments that suit them |
| `style-method.md` | How a style is made from now on (M19): real players' phrases from open data, held per phrase, fitted to the chords by theory, judged by automated checks. Refined by every M19 task. Read before changing any style |
| `style-history.md` | Every style's history: the origin and work codes, and each style's dated steps (Task 100) |

## Where patterns can come from

Since 2026-12-13 a style is made by [style-method.md](style-method.md); the list below is the older plan.

1. **Written by us** after studying many projects — the default.
2. **Adapted from permissively licensed data** (CC0, CC-BY, MIT), credited in `sources.md`.
3. **Generated** from simple rules for the most basic styles (e.g. bass root–fifth, chord on each
   beat), small enough to sit in `app/public/patterns/` or in code.

GPL pattern data only if the app's licence allows it (Epic 0). See
`../research/README.md` § Licence policy.
