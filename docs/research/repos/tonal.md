# tonal (tonal.js)

Status: research (2026-12-10, Task 70). What tonal offers the arranger. Not authoritative;
`docs/research/theory-libraries.md` holds the recommendation.

- Repo: https://github.com/tonaljs/tonal, commit 6c71cf5 (2026-12-04). npm `tonal` 6.19.1 and the
  `@tonaljs/*` packages (the same code, published).
- Licence: MIT, per package (`packages/*/LICENSE`, "Copyright (c) 2020 felixroos" for voicing; the
  repo root has no LICENSE file, every package has one; npm says MIT). May be a dependency.
- Size: `@tonaljs/voicing` with its dependencies (note, chord, range, interval, voice-leading,
  voicing-dictionary); unpacked 0.36 MB on npm (source, maps, types), tree-shaken in our bundle.

## What it has that we wrote ourselves

| Need | tonal | Ours today |
| ---- | ----- | ---------- |
| Chord tones by symbol, degrees, chord scales | `Chord.get`, `Chord.degrees`, `Chord.chordScale(chord, { key })` | `chords.ts` (7 kinds), `scaleOf` |
| A voicing for a chord, by rules | `Voicing.get(chord, { voices, extensions, bass, range, spacing, template, previous })` (`packages/voicing/index.ts`, `place.ts`, `spacing.ts`, `templates.ts`, `tones.ts`) | `pianoVoicing`, `voiceChord` (`voicing.ts`) |
| The smoothest voicings through a progression | `Voicing.sequence(chords, options)`: an exact path (not greedy) through `Voicing.search` candidates, cost = voice-leading distance + the voicing's own cost (`@tonaljs/voice-leading`, metrics L1 / L2 / Linf, `maxLeap`) | `voiceChord` keeps the closest of the inversions to the previous one (greedy) |
| Voicing templates from the books | `shell`, `guide-tones`, `rootless`, `rootless-spread`, `so-what`, `fourths`, `upper-structure-*`, `triad-over-root` (pop: Harrison, _The Pop Piano Book_); each from two or more jazz piano books (README § Templates) | none |
| Spacings | `close`, `open`, `drop2`, `drop3`, `drop24`, `spread`, `block` | none |
| Low interval limits (no muddy thirds low down) | built in (Lindsay, _Jazz Arranging Techniques_): a major 3rd not under Bb2–D3, a minor 3rd not under C3–Eb3, a 5th not under Bb1–F2 | an unsourced lower bound (55) |
| A bass line's approach notes | `Scale.approaches(scale, target)`: half step below / above, scale step below / above, the dominant below / above, enclosure, chromatic enclosure, double below / above; "the most common ways a walking bass moves into a chord change (in the FiloBass corpus ...)" | `bassNote('A')`: half step only |
| A pattern written over one chord, played over another | `Chord.fitNote(note, from, to, { bass })`: each note keeps its role (3rd to 3rd), right for major vs minor, unlike transposing by the root | MMA degrees, our lane letters |
| Bass notes in range | `Chord.bass`, `Note.fold(notes, range)` | `bassRoot` |
| Arpeggio orders | `@tonaljs/pattern` (`Pattern.arpeggio("up-down", n)`, "pinky-up", "thumb"…) with `Voicing.steps` | MMA arp directions in `arrange.ts` |
| Rhythms | `@tonaljs/rhythm-pattern` (euclid, binary, hex, onsets, rotate, probability) | lane strings |
| Charts and events | `@tonaljs/chart` (bars, sections, the chord at a position), `@tonaljs/events` (`byChord`, `unroll`, `sustain`) | `song.ts`, `arrange.ts` |

## Sources tonal cites (README of `packages/voicing`)

Mark Levine, The Jazz Piano Book; Phil DeGreg, Jazz Keyboard Harmony (its 148 voicings check the
cost weights); Rawlins & Bahha, Jazzology; Dan Haerle; Tim Richards; Frank Mantooth; Jeremy
Siskind; Mark Harrison, The Pop Piano Book and R&B Keyboard; Gary Lindsay, Jazz Arranging
Techniques (low interval limits, spread voicings, drops); Dmitri Tymoczko, Tonality. The approach
notes cite the FiloBass corpus (transcribed jazz bass lines).

## What it doesn't have

No accompaniment generator: no bass line, comping rhythm or drum pattern is chosen for you
(`Scale.approaches`: "Which one to use, and when, is up to the app"). That is Task 71's question.
