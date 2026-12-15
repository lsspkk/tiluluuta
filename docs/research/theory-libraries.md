# Ready-made theory and voicing libraries (Task 70)

Status: research (2026-12-10). Decides where the arranger's theory comes from: not written by us,
taken from a library that cites its books. Input for Task 55. Notes per repo:
[repos/tonal.md](repos/tonal.md), [repos/strudel.md](repos/strudel.md).

In one screen: tonal (MIT, npm `tonal` 6.19.1 / `@tonaljs/*`) already does everything our theory
layer does and much more, with sources: chord tones and chord scales, rule-based voicings with
templates and spacings taken from jazz and pop piano books, low interval limits, the smoothest
voicings through a whole progression, every kind of bass approach note, and a function that plays
a pattern written over one chord over any other chord. Recommendation: make `@tonaljs/voicing`,
`@tonaljs/chord`, `@tonaljs/scale` (and later `@tonaljs/pattern`) dependencies and retire our
`voicing.ts`, `pianoVoicing`, `scaleOf` and the half-step-only approach in `bassNote`. tonal has no
accompaniment generator: which pattern plays when is Task 71's question.

## 1. Compared

| | tonal | Strudel | music21 | Open Music Theory |
| --- | --- | --- | --- | --- |
| What | TypeScript music theory library (chords, scales, keys, voicings, voice leading, charts, rhythm and note patterns) | Live-coding environment; its `voicing()` uses tonal's dictionary voicing | Python toolkit for musicology (analysis, voice-leading checks) | Open textbook (theory, as citable text) |
| Licence | MIT per package | AGPL-3.0 | BSD-3 | CC BY-SA (figures by J. Peterson et al.) |
| Voicing data | rules + templates, each template from two or more piano books ([tonal](repos/tonal.md)) | `ireal` dictionary scraped from iReal Pro's MIDI (provenance: a commercial app, not usable) | none for jazz / pop voicing | none (SATB rules) |
| Voice leading | `Voicing.sequence`: an exact smoothest path, distance L1 / L2 / Linf, `maxLeap`; voicing cost weights checked against Phil DeGreg's 148 textbook voicings | the last voicing's top note (greedy) | `VoiceLeadingQuartet`: parallel and hidden fifths and octaves, motion types ([lib-music21-voiceleading](../web/lib-music21-voiceleading.txt)) | common-practice rules ([theory-omt-chords-satb](../web/theory-omt-chords-satb.txt)) |
| Bass approach notes | `Scale.approaches`: half step below / above, scale step, dominant, enclosures, doubles; the common ones "in the FiloBass corpus" | `rootNotes` only | no | embellishing tones defined ([theory-omt-embellishing-tones](../web/theory-omt-embellishing-tones.txt)) |
| Pattern over any chord | `Chord.fitNote` (by role: 3rd to 3rd) | no | no | no |
| In our app | yes (TypeScript, tree-shaken) | no (AGPL) | no (Python); usable in an offline script | as citations |

## 2. What we adopt (for Task 55)

| Our code today | Replaced by | Why |
| -------------- | ----------- | --- |
| `lib/theory/voicing.ts` (`voiceChord`: triad, seventh, ninth, wide; greedy closest inversion; lower bound 55, ours) | `Voicing.sequence(chords, { voices, extensions, bass: "external", range, spacing / template })` per chord track | sourced templates and spacings, the low interval limits of Lindsay, an exact voice-leading path |
| `pianoVoicing` (`chords.ts`) for the acoustic piano | the same, with a pop template (`triad-over-root`, `close`) or `guide-tones` / `rootless` for swing | swing's guide-tone comping ([comp-pianowithjonny-guide](../web/comp-pianowithjonny-guide.txt)) is a template, not our code |
| `bassNote('A')`: the half step nearer the next root | `Scale.approaches(Chord.chordScale(chord, { key }), target)`: the kind (below, above, scale, dominant, enclosure) chosen by the pattern | the moves of a walking bass, with corpus backing |
| MMA degrees and our bass letters, resolved in `bassNote` | `Chord.fitNote` from the pattern's source chord, or degrees through `Chord.degrees` | right roles over every chord kind |
| arpeggio directions (`arpNote`) | `@tonaljs/pattern` orders over `Voicing.steps` | the same orders, named |

Mapping our seven kinds to tonal symbols: maj "", min "m", 7 "7", maj7 "maj7", m7 "m7", dim "dim",
sus4 "sus4"; the root as a pitch-class name (`Note.pitchClass`), spelled by the key as
`rootName(root, key)` does.

Kept from our side: the song model, the form, the per-beat chord map in `arrange.ts` (tonal's
`Chart` and `Events` could replace it later, not needed now), and the sequencer.

## 3. Not adopted

- Strudel: AGPL, and its default voicings come from iReal Pro's output.
- music21: a Python library; the pop and swing styles don't follow its common-practice checks
  (parallel fifths are a classical rule: [vl-berklee-voice-leading](../web/vl-berklee-voice-leading.txt)).
  Possible later in an offline scoring script (Task 60), not in the app.
- tonal's `voicing-dictionary` package: deprecated in 6.10, removed in 7; the rule-based API
  replaces it.

## 4. Watch out (for Task 55)

- Bundle: import the scoped packages (`@tonaljs/voicing`, `@tonaljs/chord`, `@tonaljs/scale`), not
  `tonal`, so only those are bundled; measure the chunk once.
- Cost: `Voicing.sequence` searches every candidate per chord; it runs in `arrange()`, once per
  play and per style change, never per beat (`docs/dev/player-performance.md`); check its time on
  a long song on the phone.
- tonal speaks note names; the sequencer wants MIDI: `Note.midi`.
- tonal 7 will drop the deprecated positional `Voicing` form; use only the options form.
- Licence row in `docs/patterns/sources.md` (code dependency, MIT) and on Tietoa's credits.
