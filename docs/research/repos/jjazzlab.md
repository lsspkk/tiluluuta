# JJazzLab (JJSwing generator)

Status: research (2026-12-10, Task 71). How JJazzLab's own swing generator works. Not
authoritative; `docs/research/accompaniment-generators.md` holds the recommendation.

- Repo: https://github.com/jjazzboss/JJazzLab. Licence: LGPL-2.1 file; source headers say "Lesser
  GNU General Public License (LGPLv3) ... or any later version". Compatible with our GPL-3.0:
  code and data may be taken with credit and the licence kept.
- Plugin: `plugins/JJSwing/src/main/java/org/jjazz/jjswing/`.

## Bass: real phrases tiled over the chords

- Data: `resources/.../bass/db/WalkingBassMidiDB.mid` (52 KB), `WalkingBass2feelAMidiDB.mid`,
  `WalkingBass2feelBMidiDB.mid`: recorded walking bass "sessions", each with chord symbols,
  sections marked `_SectionName`, `_END` (`bass/db/WbpSourceDatabase.java`, `WbpSession.java`).
- A session is sliced into every 1-, 2-, 3- and 4-bar phrase (`WbpSession.extract...`: a 4-bar
  phrase gives up to 10 sources); a phrase is kept only when no note crosses its bar lines, and
  optionally only when it starts on the chord root. Chord symbols are simplified to what the notes
  use (C7b9 played as C E G becomes C).
- Each source keeps its target note: the first note of what followed it in the recording.
- `WalkingPhraseBuilder.build`: tiling in phases, "premium" score threshold first, then
  "standard"; tilers `TilerLongestFirstNoRepeat` (longest phrases first, no phrase twice) then
  `TilerMaxDistance` (a repeat as far away as possible); bars still uncovered get a generated
  custom phrase.
- Fit to the song's chords: `DefaultPhraseAdapter` transposes the phrase so the first chord roots
  match. `WbpsaScorer`: a score 0–100 from harmonic compatibility per chord
  (`WbpSourceSlice.getHarmonicCompatibilityScore`: every phrase note checked against the target
  chord's degrees; a missing root costs 15, other degrees 10), tempo compatibility,
  transposability (range), and the pre/post target-note match (the phrase's last note should lead
  to the next phrase's first note).
- Bass styles (`api/BassStyle.java`): INTRO, ENDING, TWO_FEEL, WALKING, WALKING_DOUBLE_NOTE,
  WALKING_DOUBLE_TIME. Post-processing: pedal bass, slash chords, accents, chord anticipations,
  intensity, a fill "break" (last bar: only the first note, short).

## Drums: real phrases, a fill bar

- Data: `drums/db/drums44DB.mid`, `DpSource`: drums style + alternate id, type main or fill
  (fills are 1 bar). Styles (`api/DrumsStyle.java`): BRUSHES_1/2, HI_HAT_1/2, RIDE_1–4,
  SHUFFLE_1/2, DOUBLE_1, INTRO, ENDING; the song part's variation chooses one
  (`RP_DrumsStyle.getAutoModeRpValueFromVariation`: Main A brushes, B hi-hat, C ride, D/E more
  ride, double time).
- `DrumsGenerator`: a part is tiled with random phrases of its style; when the part asks for a
  fill, its last bar is a random fill phrase.
