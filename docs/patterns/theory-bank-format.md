# The theory bank format (YAML)

Status: plan (2026-12-11, Task 82). This doc decides how music theory is stored as data: YAML
files that a small interpreter in `lib/theory/` reads, with styles naming rules by id and weight.
The research behind it is [../research/theory-bank.md](../research/theory-bank.md). The bank
replaces the functions-plus-strings of [theory.md](theory.md) step by step; nothing is built yet.
The book itself is written: [../theory-book/](../theory-book/README.md) (YAML, the source of truth);
the file list below is where its TypeScript form will live.

## Principles

1. **Three layers, never mixed.** Every line rule is written in three separate layers:
   - pitch roles: which chord or scale tone;
   - contour: direction and size of the step;
   - rhythm: onsets on the 16th grid.

   Feel (swing, accents, timing) is a fourth layer that applies to everything. This is Impro-Visor's
   split (`B4 S4 C4 A4`, `slope 2 5`).
2. **Everything in degrees.** Positions are relative to the chord (R, 3, 5, 7) or the key (scale
   step 1–7). Changes are written as Roman numerals (V-I). The bank never contains absolute notes.
3. **Every rule has an id, a weight and a source.** The source is the web page, the dataset
   measurement, or "the user". Weights from data are stated as measured percentages.
4. **Options must differ.** Every rule declares what it changes. The interpreter refuses two
   options of one choice that give the same notes on the test changes (the lesson of the C → G
   showcase).
5. **Constraints are rules too.** Each constraint (`same tone after a dotted quarter`, `no parallel
   fifths`) has a scope (a role, a style family) and a strength between 0 (off) and 1 (always).

## Files

```
lib/theory/bank/
  scales.yaml     chords.yaml     voicings.yaml     changes.yaml
  bass.yaml       comp.yaml       arp.yaml          drums.yaml
  rhythm.yaml     feel.yaml       phrase.yaml       constraints.yaml
```

## The vocabulary, with examples

### scales.yaml, chords.yaml: plain lists (tonal-compatible)

```yaml
scales:
  major:      [0, 2, 4, 5, 7, 9, 11]
  minor:      [0, 2, 3, 5, 7, 8, 10]
  mixolydian: [0, 2, 4, 5, 7, 9, 10]
  blues:      [0, 3, 5, 6, 7, 10]          # splice: disco bass
chords:
  maj: { tones: [0, 4, 7], scale: major }
  min: { tones: [0, 3, 7], scale: minor }
  '7': { tones: [0, 4, 7, 10], scale: mixolydian }
```

### voicings.yaml: shapes, with the top tone as the choice that always differs

```yaml
voicings:
  close:  { order: [R, 3, 5], top: any, range: [52, 79] }   # inversions picked by top
  shell:  { tones: [R, 3, 7] }                              # jazz comping (pianowithjonny)
  drop2:  { from: close4, drop: 2 }
  wide:   { tones: [R, 5, 10] }                             # 10th = 3 an octave up
leads:                                                       # how the next chord is voiced
  top.R:      { top: R }
  top.3:      { top: '3' }
  top.5:      { top: '5' }
  top.keep:   { top: common, else: nearest }                 # attack: top line moves little
  top.contra: { top: nearest, motion: contrary-to-bass }
```

### changes.yaml: the chord changes and how common they are

```yaml
changes:
  V-I:   { weight: 9, tag: common }    # hooktheory: IV and V as frequent as I
  IV-I:  { weight: 8, tag: common }
  vi-IV: { weight: 8, tag: common }    # I-V-vi-IV, the commonest progression
  ii-V:  { weight: 6, tag: common }
  ♭VII-I: { weight: 2, tag: rare }
```

### bass.yaml: lines as rhythm × roles × contour

A line is a rhythm (the 16th string as today) plus a role for each onset. The interpreter
resolves each role to a note in the register, given the chord, the key and the note before.

```yaml
lines:
  root.whole:   { rhythm: '1...............', roles: [R],             weight: 22 }  # POP909 22.2 %
  root.halves:  { rhythm: '1.......1.......', roles: [R, R],          weight: 10 }  # 9.7 %
  root.fifth8:  { rhythm: '1.1.............', roles: [R, 5],          weight: 8 }   # 7.9 %
  dotted.same:  { rhythm: '1.....1.1.......', roles: [R, same, R] }                 # the user's rule as a line
  walk.down:    { rhythm: '1.......1...1...', roles: [R, 3, 2],       source: user }
endings:          # replace only the last onset(s) before a change; the groove stays
  pass.scale:   { at: last, role: passing, of: key-scale }       # C E → F → G (built: passing.ts)
  pass.half:    { at: last, role: approach, by: half-step }      # swing ~31 % (JJazzLab)
  next.early:   { at: last-eighth, role: next-root, tie: true }  # POP909 16.5 %
  own.fifth:    { at: last, role: '5' }                          # POP909 28.4 %
```

Role names:

| Role | Meaning |
| ---- | ------- |
| `R` `3` `5` `7` | chord tones |
| `2` `4` `6` | scale steps over the chord |
| `same` | the note before |
| `oct` | the note before, an octave up |
| `passing` | the scale tone between the note before and the target |
| `approach` | a half step from the target |
| `next-root` | the next chord's root |
| `dead` | a muted note |

### constraints.yaml: the user's rules as data

```yaml
constraints:
  - id: dotted-then-eighth-same
    say: a dotted quarter and the 8th after it are the same tone (C … C)
    when: { role: bass, rhythm: [6, 2] }     # 6 sixteenths, then 2 sixteenths
    then: { second: same }
    strength: 0.8
    scope: [pop, disco, rock]
    source: user                             # POP909 piano LH: only 24 %; test on Slakh (Task 83)
  - id: held-chord-walk-3-2
    say: on a held chord starting on R, the last two quarters are 3 and 2 (C … E D)
    when: { role: bass, chord: held-bar, first: R, rhythm: [8, 4, 4] }
    then: { roles: [R, 3, 2] }
    strength: 0.5
    source: user
  - id: no-parallel-fifths
    when: { role: comp }
    then: { avoid: parallel-5-8 }
    strength: 0.7                             # pop allows them; classical never
```

### rhythm.yaml: transforms of a rhythm, not more rhythms

```yaml
transforms:
  anticipate:  { move: [beat], by: -eighth, tie: true }       # built: rhythm.ts
  charleston:  { onsets: [0, 6] }                              # comping (pianowithjonny)
  three-three-two: { onsets: [0, 6, 12] }                      # cumbia / reggaeton (splice)
  thin:        { drop: weakest, keep: downbeat }               # metric weight
  double:      { split: each, into: 2 }
```

### feel.yaml: swing as a curve, accents as a template

```yaml
swing:
  jazz:      { unit: 8,  ratio: { at: [[80, 3.0], [140, 2.0], [240, 1.3], [300, 1.0]] } }  # Friberg
  chillhop:  { unit: 16, percent: 58 }      # drum-machine 16C (attack)
  house:     { unit: 16, percent: 54 }      # loosens without sounding swung
accents:
  pop16:     [100, 40, 60, 45, 90, 40, 65, 45, 95, 40, 60, 45, 90, 40, 70, 50]  # GMD template
humanise:   { time_ms: 6, velocity: 8 }    # MMA RTime / RVolume
```

### phrase.yaml: hooks as motif plus a phrase shape

```yaml
phrases:
  AAAB: { bars: [A, A, A, B], B: { vary: one-of [last-beat, register, one-note] } }
  ABAB: { bars: [A, B, A, B] }
energy:   # the same motif, more energy in the chorus (Max Martin)
  verse:  { density: 0.5, register: 0 }
  chorus: { density: 1.0, register: +12 }
```

### A style uses the bank by id

```yaml
popballad:
  feel: { swing: none, accents: pop16 }
  bass:
    groove: { root.halves: 6, root.fifth8: 3, dotted.same: 2 }
    endings:
      default: { own.fifth: 3, pass.scale: 2, next.early: 2 }
      V-I:     { pass.scale: 4, next.early: 3 }
  comp:
    voicing: close
    leads: { top.keep: 4, top.3: 2, top.5: 2 }
  constraints: { dotted-then-eighth-same: 0.8, held-chord-walk-3-2: 0.5 }
  phrase: AAAB
```

The world page's sliders change those numbers. The export ("Kopioi valinnat") is the same YAML/JSON
shape: rule ids and weights only.

## The interpreter (lib/theory/, plain functions)

| Function | Purpose |
| -------- | ------- |
| `loadBank()` | Validates ids, roles and references; fails on unknown names, and on two options of one choice that give the same notes on the test changes (C → G, Am → F, G → C). |
| `resolveRole(role, ctx)` | Turns a role into a MIDI note. `ctx` holds the chord, the next chord, the key, the note before and the register. |
| `lineFor(bar, rule, ctx)` | Rhythm × roles, then the ending rule on the last onset, then the constraints. |
| `voiceFor(chord, lead, prev, bassMove)` | Voicing shape plus top-tone choice. |
| `applyFeel(notes, feel, bpm)` | Swing curve, accents, humanising. |

The arranger keeps its job: spans, parts and the weighted pick. It asks the interpreter for the
notes instead of reading letters such as `P`, `H` and `T`.
