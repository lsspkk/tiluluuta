# Open accompaniment data, measured (Task 72)

Status: research (2026-12-10). Which open datasets of real playing we may use, and what they
measure for Disko-pop, pop ballad and swing. Input for Task 59 round 2 and Task 60. Scripts (ours,
read-only on the data): `scripts/pop909-measure.mjs`, `scripts/jjswing-bass-measure.mjs`,
`scripts/gmd-grid.mjs` (now with `--triplets` for swing).

In one screen: POP909 (MIT) is the find. It has 909 pop songs whose piano accompaniment was
arranged by professional musicians, with beat and chord annotations. It shows how a pop piano
accompanies. The left hand plays the root on beat 1 (82–84%) and the fifth on the "and"
(55–68%). It almost never approaches chromatically: under 3% of root changes. Instead it moves
to the next root early in 11–15% of changes. The right hand is mostly single notes (58–65% of
onsets), a broken chord, on 8ths. Swing is the opposite. JJazzLab's recorded walking lines land
on the next root 73% of the time. They reach it by half step in about 31% of changes, a whole
step above in 14% and from the dominant in 10%. That is the same short list tonal cites from
FiloBass. Our current pop styles use a chromatic approach note, which this data says pop doesn't
do.

## 1. Datasets and licences

| Dataset | What | Licence | Use |
| ------- | ---- | ------- | --- |
| POP909 ([data-pop909-readme](../web/data-pop909-readme.txt)) | 909 pop songs (mostly Chinese pop), MIDI with MELODY, BRIDGE, PIANO tracks; beat, chord and key annotations | MIT ([data-pop909-license](../web/data-pop909-license.txt)) | measure; phrases may even ship, with credit |
| Groove MIDI ([repos/groove-midi.md](repos/groove-midi.md)) | 13.6 h of drums, by genre, beats and fills | CC BY 4.0 | measure (done for dance in Task 49; pop and jazz here) |
| JJazzLab JJSwing databases ([repos/jjazzlab.md](repos/jjazzlab.md)) | recorded walking-bass sessions (2-feel and 4-feel) with chord markers; swing drum phrases | LGPL with the code; the phrases' origin is not stated (sessions named `Downes`, `pjl`, `Hinton`, `Mooney`, standards such as Autumn Leaves, Satin Doll) | measure only, until the author confirms the phrases are free to reuse |
| Impro-Visor styles ([repos/improvisor.md](repos/improvisor.md)) | 145 hand-written styles: bass role rules, drum and comping rhythms with weights | GPL-2.0+ | port as patterns, with credit |
| FiloBass ([data-filobass-about](../web/data-filobass-about.txt)) | 48 transcribed jazz bass lines | research-only, no redistribution | not used; its findings reach us through tonal's `Scale.approaches` notes |
| Weimar Jazz Database ([data-wjazzd-overview](../web/data-wjazzd-overview.txt)) | jazz solos, beat-wise bass pitches | unclear (CC BY / ODbL in different places) | not needed now |
| AccoMontage ([gen-accomontage-paper](../web/gen-accomontage-paper.txt)) | phrase selection over POP909 | paper CC BY 4.0 | its method, not data |

## 2. Pop piano: POP909, PIANO track, 4/4 bars

`node scripts/pop909-measure.mjs`. Left hand = piano notes at or below E3 (MIDI 52). Bands by the
annotated beat: slow under 85 bpm (598 songs, 40,414 bars), mid 85–110 (177 songs, 15,296),
fast 110 and up (134 songs, 13,187). Beat tracking can halve or double a tempo; the bands are
rough.

Onsets per 16th, % of bars (steps 1–16; beat 1 = step 1, beat 2 = step 5):

| band | hand | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 |
| ---- | ---- | - | - | - | - | - | - | - | - | - | -- | -- | -- | -- | -- | -- | -- |
| slow | LH | 72 | 20 | 32 | 9 | 17 | 14 | 17 | 9 | 57 | 19 | 25 | 8 | 15 | 14 | 14 | 9 |
| slow | RH | 56 | 20 | 46 | 38 | 69 | 30 | 58 | 36 | 58 | 22 | 47 | 40 | 68 | 31 | 55 | 32 |
| mid | LH | 61 | 6 | 27 | 6 | 33 | 5 | 21 | 5 | 35 | 5 | 22 | 4 | 17 | 6 | 15 | 5 |
| mid | RH | 56 | 9 | 46 | 13 | 66 | 9 | 54 | 17 | 56 | 10 | 55 | 13 | 59 | 10 | 56 | 12 |
| fast | LH | 54 | 5 | 17 | 5 | 34 | 4 | 18 | 4 | 28 | 4 | 11 | 3 | 19 | 3 | 10 | 6 |
| fast | RH | 56 | 8 | 32 | 10 | 57 | 8 | 49 | 12 | 53 | 8 | 52 | 12 | 47 | 9 | 50 | 13 |

Most common left-hand bars (x = onset): slow `x.......x.......` 10%, `x...............` 6%,
`x.x.....x.x.....` 3%, `x.x.....x.......` 3%; mid and fast `x...............` 12–13%,
`....x...........` 7–8%, `x.......x.......` 6%. Right hand: steady 8ths `x.x.x.x.x.x.x.x.`
(3–6%) and quarters `x...x...x...x...` (2–4%) lead a long tail. Right-hand notes per onset:
one 53–65%, two 19–21%, three 14–23%: mostly a broken chord, not a block chord.

Left hand's note against the chord (slow band; mid and fast within a few points):

| step | root | 3rd | 5th | 7th | other |
| ---- | ---- | --- | --- | --- | ----- |
| 1 (beat 1) | 84 | 3 | 4 | 0 | 9 |
| 3 (and of 1) | 27 | 3 | 64 | 0 | 5 |
| 5 (beat 2) | 62 | 8 | 18 | 2 | 11 |
| 9 (beat 3) | 83 | 4 | 6 | 1 | 7 |
| 11 (and of 3) | 34 | 3 | 55 | 1 | 7 |
| 13 (beat 4) | 52 | 10 | 23 | 3 | 13 |

Last left-hand note before a change of root (slow 56,532 changes; mid and fast within 2 points):
root of this chord 50–51%, its 5th 23–26%, the next root early 11–15%, its 3rd 5–6%, its 7th 1–2%,
any non-chord tone 3–5% (half step, whole step, dominant together). Three quarters of these last
notes are not in the last 8th: the left hand holds or repeats, it doesn't walk into the change.

Chord lengths: slow 2 beats 61%, 4 beats 22%, 1 beat 13%; mid 2 beats 37%, 4 beats 32%, 1 beat
18%, 3 beats 13%.

## 3. Swing bass: JJSwing's recorded walking lines (statistics only)

`node scripts/jjswing-bass-measure.mjs WalkingBassMidiDB.mid WalkingBass2feelAMidiDB.mid`. 4-feel:
5,048 notes, 61 sessions; 2-feel: 338 notes.

| beat | 4-feel: root / 3rd / 5th / 7th / other | 2-feel |
| ---- | -------------------------------------- | ------ |
| 1 | 67 / 8 / 15 / 2 / 9 | 81 / 9 / 5 / 1 / 4 |
| 2 | 15 / 17 / 15 / 12 / 41 | (rare) |
| 3 | 25 / 22 / 14 / 10 / 29 | 40 / 15 / 33 / 11 / 2 |
| 4 | 13 / 18 / 24 / 6 / 40 | 39 / 14 / 11 / 18 / 18 (28 notes) |

Into a change of root (4-feel, 1,051 changes): the next chord starts on its root 73% (3rd 9%,
5th 9%). The last note before it: half step below 20% (the 3rd of this chord 10%, a non-chord
tone 8%, the root 2%), half step above 11%, whole step above 14% (mostly this chord's 5th),
a fifth above, the dominant, 10% (this chord's root, as in ii–V), others below 5% each. 2-feel: a
half note on the root, then the root again or the 5th on beat 3; into a change mostly from this
chord's root a fifth above (34%) or its 5th a whole step above (14%).

Chord lengths in the sessions: 2 beats 49%, 4 beats 37%, 8 beats 11%.

## 4. Drums: Groove MIDI, pop and jazz beats

`gmd-grid.mjs` on the `pop/soft` beats (drummer 7, 83 bpm, 74 bars), % of bars per 16th:

| drum | 1 | 3 | 5 | 7 | 9 | 11 | 13 | 15 |
| ---- | - | - | - | - | - | -- | -- | -- |
| kick | 89 | 3 | 3 | 81 | 4 | 28 | 0 | 9 |
| snare | 5 | 14 | 72 | 8 | 15 | 28 | 72 | 9 |
| hat | 26 | 11 | 35 | 20 | 35 | 12 | 32 | 8 |
| ride | 43 | 20 | 45 | 26 | 38 | 31 | 30 | 24 |
| pedal hat | 53 | 0 | 54 | 1 | 50 | 15 | 51 | 1 |

The ballad groove is kick on 1 and on the "and" of 2 (step 7), snare on 2 and 4, 8ths on the ride or
hat, the hat pedal on every beat; the kick is soft (velocity 18–33), the snare loud (93–98).

`pop` beats (132–142 bpm, 181 bars): hat 8ths with accents on the beat (velocity about 117 vs
28–56), snare on beat 3 in 52% of bars (half time) and on 2 and 4 in 36–40%, kick
spread over the 8ths.

`jazz/swing` beats (707 bars, mostly 215 bpm, triplet grid): busy drummer comping (snare and toms
on many triplets, the ride on a third of the beats) rather than time-keeping; not a pattern
source. Swing time-keeping comes from Impro-Visor's `swing.sty` (ride `X4 X8 X8` triplet figure,
hi-hat pedal on 2 and 4) and JJSwing's drum phrase styles (brushes, hi-hat, ride; see
[accompaniment-generators.md](accompaniment-generators.md)).

Disko-pop drums are already measured from the GMD `dance/disco` takes (Task 49,
[fun-patterns.md](fun-patterns.md) § 2).

## 5. What it changes

- Pop ballad and Disko-pop bass and piano left hand: root on 1 and 3, the 5th on the "and" (or
  beat 2 and 4), the next root early as the only lead-in; no chromatic approach. Our 'A' approach
  letter belongs to swing.
- Pop right hand: broken chords (one note per onset) on 8ths, a block chord on beat 1; tonal's
  `Voicing` gives the notes and `@tonaljs/pattern` the order.
- Swing walking bass: root on 1 (two thirds of the time), free chord and scale tones on 2–3, the
  approach on 4 chosen from half step below / above, whole step above, dominant, in about that
  order.
- Chord lengths to cover first: 2 and 4 beats (over 80% in both), then 1 and 8.
