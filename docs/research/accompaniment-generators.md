# Open accompaniment generators: how they do it (Task 71)

Status: research (2026-12-10). How open programs turn a chord chart into bass, comping and drums,
and what Task 55 takes over. Notes per program: [repos/jjazzlab.md](repos/jjazzlab.md),
[repos/improvisor.md](repos/improvisor.md), [repos/mma.md](repos/mma.md); theory from Task 70
([theory-libraries.md](theory-libraries.md)).

In one screen: every program that sounds good uses one of two things, never hand rules alone.
(1) Patterns with a weight, chosen per chord by the chord's length (Impro-Visor, Band-in-a-Box,
MMA). The bass notes are written as roles (bass note, chord tone, scale tone, approach to the next
bass), the chords as rhythm only, and the voicing is left to a voice-leading algorithm.
(2) Phrases cut from real recordings, tiled over the song and scored for fit (JJazzLab's JJSwing
for walking bass and swing drums, AccoMontage for pop piano). Recommendation: (1) as the format of
our library, with Impro-Visor's role letters and tonal for voicings and approach notes; (2) for
swing bass and drums, porting JJSwing's recorded phrase databases (LGPL), not writing walking
lines ourselves.

## 1. The programs

| | MMA | Impro-Visor | JJazzLab JJSwing | AccoMontage |
| --- | --- | --- | --- | --- |
| Licence | GPL-2.0+ | GPL-2.0+ | LGPL (headers LGPLv3+) | paper CC BY 4.0; code licence to check (Task 72) |
| Pattern unit | a bar per track (`Sequence`), grooves per section (`…Plus`, `…Intro`, `…End`) | a pattern of any length per chord, chosen by length and weight | a 1–4-bar phrase from a recorded session | a phrase of POP909 piano accompaniment |
| Bass notes | degrees (`1 3 5 b7`); `Walk`: a random walk over scale notes 1–6 that ignores the next chord (`MMA/patWalk.py`; root on beat 1 about half the time) | roles: `B` bass, `C` chord tone, `S` scale tone, `A` half step above / below the next bass, `N` next bass, `=` same, `(X n d)` degree, `U` / `D` up / down (`BassPattern.java`) | recorded notes, transposed to the first chord root, scored by fit | (piano only) |
| Chords | rhythm with a volume per note; voicing modes `OPTIMAL`, `KEY`, `ROOTKEY`, `COMPRESSED`, `INVERT`, `DROP2`, `DROP3` (`MMA/patChord.py`) | rhythm only (`X`, `R`); voicing by voice leading in `chord-low`…`chord-high`, `voicing-type` closed / open | (bass and drums only) | phrase texture kept, re-harmonised by style transfer |
| Into the next chord | approach only if the pattern writes it | `A` and `N` rules read the next chord | the phrase's own last note must lead to the next phrase's first (target-note score) | the transition score between phrases |
| Variation | `SeqRnd`, `RSkip`, `RVolume`, alternate grooves | random by weight among patterns of the same length | the longest phrases first, never the same one twice, a repeat as far away as possible (`TilerLongestFirstNoRepeat`, `TilerMaxDistance`) | the best path through the candidates (dynamic programming over a layered graph: [gen-accomontage-paper](../web/gen-accomontage-paper.txt) § 3.2) |
| Fills | separate fill grooves | none | a 1-bar fill phrase on the part's last bar; bass "break" keeps only its first note | none |
| Sections | groove per section | one style | the part's variation chooses the drum style: A brushes, B hi-hat, C ride, D–E ride and double time (`RP_DrumsStyle`) | phrase structure from the lead sheet |

## 2. What Task 55 takes over

| Need | Taken from | How |
| ---- | ---------- | --- |
| Pattern record | Impro-Visor `(bass-pattern (rules …) (weight n))`, Band-in-a-Box chord-length masks | a pattern has a length in beats, a weight and masks (part, chord kind); the arranger picks among the patterns of the chord's length, by weight |
| Bass note roles | Impro-Visor's letters | B, C, S, A, N, =, a degree; our lane letters (1, 3, 5, 8, 7, A) are the degree and approach subset of them |
| Approach kinds | tonal `Scale.approaches` (Task 70) | `A` takes a kind: half step below / above (Impro-Visor's random choice of the two), scale step, dominant, enclosure; the pattern names it |
| Chord comping | Impro-Visor, MMA | the pattern is rhythm (and accents) only; tonal `Voicing.sequence` voices the chords over the whole part |
| Variation | JJSwing tilers, Impro-Visor weights | random by weight, the same pattern not twice in a row, repeats spaced out |
| Fill | JJSwing `DrumsGenerator`, MMA fill grooves | a 1-bar fill on the part's last bar when the part asks for it; the bass plays only the first note of that bar on a break |
| Sections | JJSwing variation → drum style | each part (A, B, intro, ending) points at its own drum set, e.g. swing A hi-hat, B ride |
| Swing bass and drums | JJSwing's recorded databases (`WalkingBassMidiDB.mid`, `WalkingBass2feel*.mid`, `drums44DB.mid`) | port as data: a script reads the MIDI (as `gmd-groove.mjs` does for Groove MIDI), slices 1–4-bar phrases with their chords, and the arranger tiles and transposes them; credit in `docs/patterns/sources.md` |
| Pop piano | AccoMontage's idea, POP909's data | Task 72: licence and measurement first |

Ported style files: Impro-Visor's `ballad.sty`, `swing.sty`, `funk-disco.sty` (and its rock and
bossa styles) are GPL data written by its authors, so they can be read by a script like
`mma-groove.mjs` into our pattern format, with a row per style in `docs/patterns/sources.md`.

## 3. Not taken

- MMA's `Walk`: a random walk over the scale that doesn't look at the next chord; JJSwing's
  recorded phrases and Impro-Visor's `A` / `N` rules do better.
- AccoMontage's neural style transfer: a trained model, too heavy for a phone; only its phrase
  selection idea (best path over candidates) is kept, and tonal's exact voice-leading path does the
  same for voicings.
