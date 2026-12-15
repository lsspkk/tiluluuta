# How a band varies a style, and the theory the arranger needs (Task 59)

Status: research, round 2 (2026-12-10). Round 1 (the same day) had grids of our own; the user:
"no gaps ... I dont want you to invent ... study them". Rebuilt from Tasks 70–72: every pattern
below is a pattern from an open program (with its weight), a frequency measured from an open
dataset, or a cited lesson; where none exists the row says "open" and names the search.
Input for Task 55 (the library and the pick) and Task 60 (the variations).

Sources in short:
- [theory-libraries.md](theory-libraries.md) (Task 70): tonal for chords, voicings, voice leading,
  approach notes.
- [accompaniment-generators.md](accompaniment-generators.md) (Task 71): how MMA, Impro-Visor,
  JJazzLab and AccoMontage pick and adapt patterns.
- [accompaniment-data.md](accompaniment-data.md) (Task 72): POP909 pop piano, JJSwing walking
  bass, Groove MIDI drums, measured.

In one screen:
- How a pattern is picked: per chord, by the chord's length, at random by weight, with no repeat
  next to itself. A fill goes in the part's last bar. Each part has its own drum set (§ 1).
- Theory is not ours: tonal voices the chords and gives the approach notes (§ 2).
- Disko-pop, pop ballad and swing patterns, with weights from their source (§§ 3–5).
- The measured difference that matters most: pop bass and the piano's left hand stay on the
  root and the fifth and only anticipate the next root. Swing walks into the next root, about
  a third of the time by a half step (§§ 4–5).

## 1. How a pattern is picked (the programs agree)

| Step | Rule | Source |
| ---- | ---- | ------ |
| Candidates | patterns whose length equals the chord's length (1, 2, 4, 8 beats); drums per bar | Impro-Visor ("in relation to other patterns of the same length", `HelpDialog.java`); Band-in-a-Box ([style-biab-substyles](../web/style-biab-substyles.txt)) |
| Masks | part (A / B, intro, ending), chord kind, the next chord's interval | Band-in-a-Box |
| Choice | random by weight | Impro-Visor `(weight n)`; Band-in-a-Box 0–9 |
| Repeats | longest first, no phrase twice, a repeat as far away as possible | JJSwing `TilerLongestFirstNoRepeat`, `TilerMaxDistance` |
| Fill | a 1-bar fill phrase on the part's last bar when the part asks for one; the bass plays only that bar's first note on a "break" | JJSwing `DrumsGenerator.getFillDpSource`, `BassGenerator` (break) |
| Section colour | each part's variation picks a drum style: A brushes, B hi-hat, C ride | JJSwing `RP_DrumsStyle.getAutoModeRpValueFromVariation` |
| Similar alternatives | "different-but-similar phrases ... used randomly ... to sound less repetitive" | JJazzLab ([pat-jjazz-extended-guide](../web/pat-jjazz-extended-guide.txt)) |

## 2. The theory: tonal does it

| Need | tonal | Notes |
| ---- | ----- | ----- |
| Chord tones, chord scale | `Chord.get`, `Chord.chordScale(chord, { key })` | our seven kinds map to "", m, 7, maj7, m7, dim, sus4 |
| Voicing for the piano, guitar, e-piano | `Voicing.sequence(chords, { voices, extensions, bass: "external", range, template / spacing })` | pop: `triad-over-root` (from Harrison, _The Pop Piano Book_) or close; swing: `guide-tones` or `rootless` (Levine, DeGreg) |
| Voice leading | the exact smoothest path in `Voicing.sequence`, cost weights checked on 148 textbook voicings | replaces our greedy `voiceChord` |
| Low register limits | built in (Lindsay, _Jazz Arranging Techniques_) | replaces our unsourced lower bound |
| Approach notes | `Scale.approaches(scale, target)`: below, above, scaleBelow, scaleAbove, dominantBelow / Above, enclosure, chromaticEnclosure, doubleBelow / Above | which one, when: §§ 3–5 |
| A pattern over any chord | `Chord.fitNote(note, from, to)` | for patterns written over one chord (MMA, Yamaha-style) |
| Arpeggio orders | `@tonaljs/pattern` over `Voicing.steps` | ballad broken chords |

Classical part-writing rules (parallel fifths, doubling) are not used for pop and swing comping
([vl-berklee-voice-leading](../web/vl-berklee-voice-leading.txt); music21 and Open Music Theory
check them, [theory-omt-chords-satb](../web/theory-omt-chords-satb.txt)). The names of
non-chord notes (passing, neighbour, anticipation) follow Open Music Theory
([theory-omt-embellishing-tones](../web/theory-omt-embellishing-tones.txt)).

## 3. Disko-pop

| Instrument | Patterns (weight) | Source |
| ---------- | ----------------- | ------ |
| drums | the shipped groove; hat, ghost-snare and velocity variants as measured from the GMD `dance/disco` takes | Task 49, [fun-patterns.md](fun-patterns.md) § 2 |
| drums, alternative | four on the floor, closed hat 8ths, open hat on the "and" of 2 and 4, cowbell, clap and snare on 2 and 4 (one pattern, 10) | Impro-Visor `funk-disco.sty`, from Marvin Gaye's "Got to Get It Up" |
| bass | the shipped Chic-style octave line with dead notes and the pushed next root | [fun-patterns.md](fun-patterns.md) § 6 (Task 49 sources) |
| bass, alternatives | `B4 R4. (X 7 4) B4 R2 (X 7 4) B8`, `B4 R2 (X b7 8) B4 R4. (X 4 4) (X 3 8) (X b7 8)`, `B4 R4. B8 A4`, `B4 R2 A4`, `B4 R4. C4 A8`, `B4`, `B2` (each 10) | `funk-disco.sty` |
| chords | rhythm only: whole bar, two halves, half, quarter (each 10) over the shipped chop lanes | `funk-disco.sty`; voicing by tonal |
| piano / keys | right hand on 8ths `x.x.x.x.x.x.x.x.` (5% of bars), `x...x.x.x.x.x.x.` (3%), quarters (2%); a broken chord more often than a block (one note per onset 53%) | POP909 fast band ([accompaniment-data](accompaniment-data.md) § 2) |
| into the next chord | the next root early (the shipped `p` push): 15% of root changes in POP909's fast band; otherwise the root or fifth held; no chromatic approach (under 3%) | POP909 |
| fill | open: the GMD has no dance fills; measure its funk fills (107) and pop fills (12) in Task 60 with `gmd-grid.mjs` | [repos/groove-midi.md](repos/groove-midi.md) |

Impro-Visor's `A` in its disco bass contradicts POP909's pop measure; it is kept as one weighted
option, not the default.

## 4. Pop ballad

Drums, measured (GMD `pop/soft`, 83 bpm, % of bars per 16th; [accompaniment-data](accompaniment-data.md) § 4):

```
step       1 . 3 . 5 . 7 . 9 . 11 . 13 . 15 .
kick       89  3  3 81  4 28  0  9     1, the "and" of 2, sometimes the "and" of 3
snare       5 14 72  8 15 28 72  9     2 and 4
ride       43 20 45 26 38 31 30 24     8ths
pedal hat  53  0 54  1 50 15 51  1     every beat
```

Bass and the piano's left hand (POP909 slow band, 598 songs; the % is the pattern's share of bars,
used as its weight):

| Pattern (16ths) | Weight | Notes on the steps |
| --------------- | ------ | ------------------ |
| `x.......x.......` | 10 | root on 1 (84%), root on 3 (83%) |
| `x...............` | 6 | the root, held |
| `x.x.....x.x.....` | 3 | root, the 5th on the "and" (64%), root, 5th (55%) |
| `x.x.....x.......` | 3 | |
| `x.x.............` | 3 | |
| `x.......x.x.....` | 2 | |
| `xx......xx......` | 2 | |

Into the next chord: the root (51%) or the 5th (25%) of this chord, the next root early in 11%;
non-chord approaches under 5% in all. No pickup walk.

Right hand: one note per onset 65%, two 19%, three 14%: a broken chord. Most common bars:
quarters `x...x...x...x...` (4%), 8ths (3%), then a long tail of 8th and 16th figures; onsets
on every 8th are 46–69%, and on 16ths 20–40%. Notes from tonal's voicing, order from
`@tonaljs/pattern` (up, up-down).

Verse and chorus: the lessons say the verse is sparse and high and the chorus fuller and wider
([ballad-berklee-piano-songwriting](../web/ballad-berklee-piano-songwriting.txt),
[ballad-pwj-accompaniment-6-steps](../web/ballad-pwj-accompaniment-6-steps.txt),
[drums-oak-pop-contrast](../web/drums-oak-pop-contrast.txt)). Measured per section: open. POP909
has no section labels in its own files. A lead to check: the human phrase annotations of POP909
published by Dai, Zhang and Dannenberg (ISMIR 2020). With those, `pop909-measure.mjs` can split
verse and chorus.

Impro-Visor's `ballad.sty` (swing ballad, swing 0.55): bass `B4. R8 C4 A4` (10), `B4` (10),
`B4. A8` (7); ride `X4 X8 X8`, hi-hat on 2 and 4; chords whole and half notes. It is a jazz ballad,
so it is a source for a slow swing ballad, not for the pop ballad.

## 5. Swing

Drums (Impro-Visor `swing.sty`; swing 0.67; on a 12-step triplet grid, 3 per beat):

```
                                 1 . . 2 . . 3 . . 4 . .
weight 60  ride X4 X4 X8 X8 X4   x . . x . . x . x x . .
           hat  R4 X4 R4 X4      . . . x . . . . . x . .
           snare R2+4 X8 R8      . . . . . . . . . x . .   (velocity 50)
weight 50  ride X4 X8 X8 X4 X8 X8 x . . x . x x . . x . x
           snare R4 X8 R4+8 X8 R8 . . . x . . . . . x . .  (50)
weight 30  ride X8 X8 X4 X4 X4   x . x x . . x . . x . .
           snare R2. X4          . . . . . . . . . x . .
```

Lower weights: a snare triplet crescendo on beats 3–4 (10; a fill), others 5–15. Per part, as
JJSwing does: A brushes, B hi-hat, C ride. The GMD `jazz/swing` takes are drum solos, not a
source ([accompaniment-data](accompaniment-data.md) § 4).

Bass (Impro-Visor `swing.sty` patterns; the approach kind weighted by JJSwing's recorded lines):

| Chord length | Patterns (weight) |
| ------------ | ----------------- |
| 4 beats | `B4 S4 C4 A4` (10), `B4 C4 C4 A4` (5), `B4 S4 C4 A8 A8` (3), `B4 S4 C4 S4` (2), `B4 S4 C4 S8 A8` (2), `B4 C4 C8 S8 S8 A8` (5) |
| 2 beats | `B4 C4` (5), `B4 C8 A8` (5), `B4 S4` (3), `B4 A4` (2), `B2` |
| long notes | `B2+4`, `B4+8` (100: when the chart holds) |

Measured, JJSwing 4-feel (5,048 notes): root on beat 1 in 67%; beats 2 and 4 are 40% non-chord
tones; the next chord starts on its root 73%. The last note before a change of root is a half
step below the next root in 20%, a half step above in 11%, a whole step above in 14%, and a
fifth above (the dominant) in 10%. As weights for `A` through `Scale.approaches`: below 20,
above 11, scaleAbove 14, dominantAbove 10. The same short list, from the FiloBass corpus, is in
tonal's notes.

Two-feel (JJSwing 2-feel, 338 notes): a half note on the root (81% on beat 1), then the root
again or the 5th on beat 3; into a change mostly from this chord's root, a fifth above the next.
"A two-feel bass line produces a more open and relaxed feel"
([swing-pwj-two-feel](../web/swing-pwj-two-feel.txt)): part A in two, part B walking, as JJSwing's
TWO_FEEL / WALKING bass styles per part.

Piano comping: rhythm from Impro-Visor (`X2+4+8 R8` 50, `X2 R4 X4` 30, `X1+1+1+1` 10 pushed) and
the Charleston (1 and the "and" of 2), reverse Charleston, the next chord early on the "and" of 4
([comp-pianowithjonny-guide](../web/comp-pianowithjonny-guide.txt)). Notes from tonal's
`guide-tones` or `rootless` template, with `bass: "external"`.

## 6. What Task 55 must hold

| Field | Values | Source |
| ----- | ------ | ------ |
| instrument | a lane of the style | ours (`fun.ts`) |
| grid | 16 steps a bar; 12 (triplets) for swing | Impro-Visor's durations, the GMD triplet measure |
| length | drums: bars; bass and chords: the chord's length in beats (1, 2, 4, 8) | Impro-Visor, Band-in-a-Box; lengths 2 and 4 are over 80% of chords in POP909 and JJSwing |
| notes | bass by role: `B` bass note, `C` chord tone, `S` scale tone, `A` approach (with a kind), `N` next bass, `=` same, a degree (`3`, `5`, `b7`), `-` rest | Impro-Visor's bass rules; tonal's `Scale.approaches` kinds; our letters 1, 3, 5, 8, 7, d, p map onto them |
| chords | rhythm and accents only; notes from tonal's `Voicing.sequence` | Impro-Visor, MMA |
| weight | a number; 0 = off (the world page, Task 56) | Impro-Visor, Band-in-a-Box |
| part | A, B, intro, ending, fill | Band-in-a-Box, JJSwing |
| masks | chord kind, the next chord's interval | Band-in-a-Box |
| source | where the pattern came from (a style file, a dataset measure, a lesson) | the licence policy |

## 7. What stays open (each a search, not a guess)

- Pop ballad verse vs chorus measured: POP909 phrase annotations (Dai, Zhang, Dannenberg 2020);
  check the licence, then split the measure.
- Disko-pop and ballad fills: measure the GMD pop (12) and funk (107) fills with `gmd-grid.mjs`
  (Task 60).
- Shipping JJSwing's phrases as data (not only their statistics): ask JJazzLab's author where the
  sessions come from (`Downes`, `pjl`, `Hinton`, `Mooney`).
- Disko-pop chord-change moves beyond the push: none found in the sources; the push is enough.
