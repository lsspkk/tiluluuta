# docs/patterns — the musical content

**Status: plan** (2026-12-06). What the band plays: the chord vocabulary, the pattern format,
and the record of where every pattern came from.

| File (when it exists) | Contents |
| --------------------- | -------- |
| `chords.md` | The chord kinds the app offers (duuri, molli, 7, maj7, m7, sus4, dim, …), their notes, Finnish names, and which are "first screen" vs "Lisää" |
| `format.md` | Our pattern format (Epic R1 output): how a style is a set of parts (main A/B, fill, intro, ending), how a pattern is written relative to the chord, how it is transposed and voiced |
| `styles.md` | The styles we ship and what each contains |
| `sources.md` | One row per shipped pattern or style: written by us / adapted from X / generated; licence; credit |
| `recommended.md` | How a pattern earns its place (candidate → written → ear-tested → shipped), feel rules, the catalogue of well-regarded pop / folk / Nordic patterns and the instruments that suit them |

## Where patterns can come from

1. **Written by us** after studying many projects — the default.
2. **Adapted from permissively licensed data** (CC0, CC-BY, MIT), credited in `sources.md`.
3. **Generated** from simple rules for the most basic styles (e.g. bass root–fifth, chord on each
   beat), small enough to sit in `app/public/patterns/` or in code.

GPL pattern data only if the app's licence allows it (Epic 0). See
`../research/README.md` § Licence policy.
