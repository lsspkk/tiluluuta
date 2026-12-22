# docs/theory-book: the theory book

Status: plan (2026-12-11, Task 82). The music theory the band plays by, written as data. It is
YAML: easy to read for a person and for Claude, and it holds one rule per entry, with a weight and
a source. Later tasks turn it into TypeScript in `app/src/lib/theory/`. The pattern and variation
generators read the rules, so the book decides what the band can play. The research behind it is
[../research/theory-bank.md](../research/theory-bank.md), and the format's reasoning is in
[../patterns/theory-bank-format.md](../patterns/theory-bank-format.md).

| File | Contents |
| ---- | -------- |
| [pitch.yaml](pitch.yaml) | Scales, chord kinds and colours, chord-scales and avoid notes |
| [harmony.yaml](harmony.yaml) | Chord functions, the changes with measured weights, inversions that connect bass notes, passing chords (secondary dominants), borrowed chords, pedal points, cadences |
| [voicing.yaml](voicing.yaml) | Voicing shapes, top-tone leads, tendency tones, suspensions, line clichés, spacing and low limits, colour per style |
| [bass.yaml](bass.yaml) | Lines as rhythm × roles, endings into the next chord, the user's rules |
| [drums.yaml](drums.yaml) | Measured: the 12 most common one-bar patterns per drum, per family of our styles, from real drummers (Groove MIDI Dataset, CC BY 4.0), 4/4 and since Task 100 also 3/4 (`waltz`) and 6/8 (`rock68`); written by `scripts/gmd-patterns.mjs` |
| [drumming.yaml](drumming.yaml) | What drummers and drum teachers say makes a backing groove lively (Task 79): three loudness levels, the backbeat, holding a 1- or 2-bar groove, ghost notes, fills (where, how often, how long, five kinds and which one by the change ahead), the crash landing, the energy ladder of verse and chorus, the ending; per family (pop, chill, jazz, bossa, folk) only where they differ. Each rule has saved pages, the measured numbers that test it, a verdict and a check for Task 106 |
| [drum-sound.yaml](drum-sound.yaml) | How each lab's drum kit is produced (Task 109): the GS kit per world, the producers' chains (pop punchy, jazz room and gentle, folk natural and damped, chill lo-fi), loudness matched to the shared hits, the toms; mixed for a normal speaker. Built by `scripts/render-fun-sounds.py --kits` |
| [drum-moves.yaml](drum-moves.yaml) | Measured: the same moves in the Groove MIDI Dataset's long performances and fill clips, per family; written by `scripts/gmd-moves.mjs` |
| [jazz.yaml](jazz.yaml) | Jazz (Task 141): guide tones and their lines, shell, rootless A / B, quartal and swing-guitar voicings per chord kind (Impro-Visor's vocabulary and the lessons), the comping rhythms by name, cadences inside a song form, and the chord kinds the app lacks |
| [jazz-comping.yaml](jazz-comping.yaml) | Measured: the seven pianist styles in Impro-Visor (Red Garland, Barry Harris, Bobby Timmons, Bud Powell, Horace Silver, Sonny Clark, Tad Dameron), their chords a bar, off-beat share, the share on each 8th and commonest bars; written by `scripts/improvisor-comping.py` |
| [genres.yaml](genres.yaml) | Per genre of our styles (Task 100): what its drums, bass, comping and feel are made of, with weights and the saved pages behind each rule; the rewritten styles cite their family |
| [comping.yaml](comping.yaml) | Measured: the 12 most common right-hand piano rhythms per tempo band, struck chords and broken chords (POP909, MIT); written by `scripts/pop909-comping.mjs` |
| [rhythm.yaml](rhythm.yaml) | Comping rhythms and rhythm transforms (anticipation, thinning, 3-3-2) |
| [feel.yaml](feel.yaml) | Swing curves and percentages, accent templates, humanising |
| [form.yaml](form.yaml) | Phrase shapes, hooks as motif plus variation, energy per part |

After editing a YAML file, run `python3 scripts/theory-book.py`: it writes the book into
`app/src/lib/theory/book/book.json`, which the app reads. A test fails while that JSON is stale.

Not yet in the book: the arpeggio's note order (Task 80; the measured broken-chord rhythms are in
comping.yaml).

## Conventions (every file)

- **Chord tones** are written as `R b2 2 b3 3 4 #4 b5 5 #5 b6 6 b7 7 9 11 13`, counted from the
  chord's root. Intervals are semitones from the root.
- **Degrees** are Roman numerals counted from the major tonic. A minor key counts from its
  relative major, as the app does (Am in C is `vi`). The case shows the quality: `V` is major, `vi`
  is minor. A change is written `from-to`, such as `V-I`.
- **Rhythm** is a list of 16th positions in a 4/4 bar (0–15), or a 16-character string where `.`
  is a rest. Durations are in 16ths.
- **Roles** (which note) are chord tones plus:
  - `same`: the note before;
  - `oct`: the note before, an octave up;
  - `step+` / `step-`: the next scale tone up or down;
  - `passing`: the scale tone between the note before and the target;
  - `approach`: a half step from the target;
  - `next.R`: the next chord's root;
  - `pedal`: the held note;
  - `dead`: a muted note.
- **weight** is a relative 0–9 among the options of one choice; 9 means always, 0 means off.
  **strength** is 0–1 for a constraint: how often it overrides other rules.
- **measured** is a percentage from data, with the script that produced it. **source** lists
  where a rule comes from:
  - `web:<name>`: a saved page in `docs/web/<name>.txt`;
  - `data:<script>`: one of our measurement scripts in `scripts/`;
  - `repo:<name>`: a studied project in `docs/research/repos/`;
  - `user`: the user's own rule;
  - `general`: textbook knowledge with no single source; to be checked by ear.
- An entry's `say` field is a one-line plain-English summary, so the book reads without the code.

## Measurement scripts (POP909, MIT; 909 pop songs, read only)

- `node scripts/pop909-harmony.mjs`: chord colours, inversions, suspensions, changes by degree,
  secondary dominants, borrowed chords.
- `node scripts/pop909-lines.mjs`: the piano's left-hand line, pitch and rhythm together.
- `node scripts/pop909-measure.mjs`: rhythms per 16th, left-hand roles, chord lengths.

## Measurement scripts (Groove MIDI Dataset, CC BY 4.0; ten drummers, read only)

- `node scripts/gmd-patterns.mjs`: drums.yaml, the common one-bar pattern per drum and family.
- `node scripts/gmd-moves.mjs`: drum-moves.yaml, the drummer's moves (holding, fills, landing,
  ghosts, cymbal changes) per family. A fill bar is detected, not labelled: two toms or more in a
  take whose groove has no toms, or the hat or ride stopping in the bar's second half while the
  hands play the drums.
