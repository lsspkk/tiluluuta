# Strudel

Status: research (2026-12-10, Task 70). Studied for its chord voicings; nothing taken.

- Repo: https://codeberg.org/uzu/strudel. Licence: AGPL-3.0 (LICENSE). Code can't be copied into
  our GPL-3.0 app without making it AGPL; ideas only.
- `packages/tonal/voicings.mjs`: `voicing()` and the older `voicings(dict)` use tonal's
  dictionary voicing with `anchor` and `mode` (below, duck, above, root) and keep the last voicing
  for voice leading. Dictionaries: `ireal` (default), `lefthand`, `triads`, `guidetones`.
- `packages/tonal/ireal.mjs`: 126 chord symbols' voicings, "scraped via ... ireal-midi-scraper"
  (comment at the top): taken from iReal Pro's MIDI output, a proprietary app. Not usable: the
  provenance is a commercial product. tonal's own rule-based voicings (repos/tonal.md) replace it.
- `rootNotes(octave)`: the chord's root in an octave, for a simple bass.
