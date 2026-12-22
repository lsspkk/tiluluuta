# Impro-Visor

Status: research (2026-12-10, Task 71). Its style grammar for bass, chords and drums.

- Repo: https://github.com/Impro-Visor/Impro-Visor. Licence: GPL-2.0-or-later (COPYING.txt).
  Compatible with our GPL-3.0; the style files (`styles/*.sty`, 145 styles) may be ported with
  credit, one row each in `docs/patterns/sources.md`.
- Style help: `src/imp/gui/HelpDialog.java` (styleHelpList1). Patterns are "rules"; "a weight
  determines how often that pattern is used in relation to other patterns of the same length":
  a pattern is chosen for a chord by its length, at random by weight.
- Bass rules (`src/imp/style/stylePatterns/BassPattern.java`, `applyRules`): `B` the bass note
  (root or slash bass), `C` a chord tone, `S` a note of the chord's first scale, `A` a half step
  above or below the next chord's bass (random, `APPROACH`), `N` the next chord's bass, `R` rest,
  `=` the same note, `(X n d)` a scale degree (`b`/`#` allowed), `U`/`D` force up or down. Each
  note is placed near the previous one within `bass-low` / `bass-high`; `V` sets the velocity.
- Chord patterns are rhythm only (`X` strike, `R` rest); "the voicings ... are decided based on a
  voice-leading algorithm", with `voicing-type` (closed, open, ...) and `chord-low` / `chord-high`.
- Drum patterns: one line per drum, `X` / `R` with durations, a weight.
- Examples: `swing.sty` (bass `B4 S4 C4 A4` weight 10, `B4 C4 C4 A4` 5, `B2+4` 100 for long
  notes; ride `X4 X8 X8 X4 X8 X8` with hi-hat on 2 and 4, swing 0.67); `ballad.sty` (swing 0.55,
  bass `B4. R8 C4 A4`, chords `X1`, `X2`, `X1+1`...); `funk-disco.sty` (bass and drums from
  Marvin Gaye's "Got to Get It Up": octave and b7 figures, four-on-the-floor, claps on 2 and 4).

## Jazz theory (Task 141, 2026-12-20)

- Chord vocabulary `vocab/My.voc`: per chord `spell`, `color` (allowed tensions), `priority` (which
  tones to keep first: the 3rd and 7th lead, e.g. CM7 `b e g c`, C7 `bb e g c`, Cm7 `eb bb g c`) and
  named voicings: `left-hand-A` (3 at the bottom), `left-hand-B` (7 at the bottom), `two-hand-A`.
  C9 A `e g bb d`, B `bb d e g`; C13 A `e a bb d`, B `bb d e a`; Cm7b5 A `eb gb bb c`. Into
  `docs/theory-book/jazz.yaml` § voicings.
- Voicing presets `voicings/*.fv` (Shell, Closed-Low/High, Open-Low, Quartal): hand ranges, notes per
  hand, `rootless on/off`, motion multipliers. Shell: right hand only, two notes, 55-72.
- The pianist styles `styles/swing-<pianist>.sty` (Red Garland, Barry Harris, Bobby Timmons, Bud
  Powell, Horace Silver, Sonny Clark, Tad Dameron): their chord rules measured by
  `scripts/improvisor-comping.py` into `docs/theory-book/jazz-comping.yaml`: about two chords a
  bar, 45-78 % off the beat, the and of 4 the commonest single 8th in five of seven.
