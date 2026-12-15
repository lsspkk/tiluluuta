# How a style is made: real playing, picked and fitted (the M19 method)

Status: plan (2026-12-13, the user: "this should be the way we rebuild styles"). This is the method
for every new style and every improvement to an existing one, from now on. It replaces writing
styles from theory rules (Task 100) and scoring generated candidates by ear (M15). Why:
[../research/backing-process-review.md](../research/backing-process-review.md). The epic that
applies it: M19 in [../epics.md](../epics.md).

This doc is refined while M19 is done: every M19 task updates the section it learned something
about and adds a line to § 8 (Changes). What a task found that contradicts this doc is written here
before the code changes.

## 1. The rules

1. Real playing first. A style's drums, comping and bass are phrases real musicians played,
   taken from open data (§ 2), not patterns we write and not draws from averaged statistics.
2. A phrase stays whole. A drum bar keeps every drum of that bar together (one drummer, one
   moment), a comping phrase keeps its rhythm and its voicing shape, a bass phrase its line.
3. Hold, then change. One phrase per role plays through a musical phrase of the song (4 or 8
   bars); changes happen at phrase ends: a fill on the last bar, a new phrase or a lift into the
   chorus. Never a new pattern on every chord.
4. Keep the feel, in what our player can play. A hit snaps to the grid with the style's swing and
   keeps its loudness as one of three levels (accent, normal, ghost) at the player's own velocity
   per level (changed 2026-12-15, the user: per-hit timing and loudness curves are not what makes a
   backing lively; drumming.yaml levels). The style sets only each drum's overall loudness, so the
   mix stays.
5. Theory fits, it does not generate. Voice leading, chord tones and approach notes move a phrase
   onto our chords (transpose, re-voice, retarget the bass's chord tones); the theory book
   (docs/theory-book/) is used for that fit, not to invent lines.
6. Web research says what a style must have; data says how it is played. Per style, saved pages
   on how its drummer, bassist and comping player play it (memory: music research depth) give a
   spec of required and forbidden things (§ 4); the phrases come from data that meets the spec.
7. Tests judge, not ears. Every style passes the automated checks of § 5. The user does not
   listen-test styles (the user, 2026-12-13: "i want totally automated process").
8. Licences travel with the phrase. Every phrase source has a row in sources.md, its credit in
   Tietoa (licence policy: docs/research/README.md).

## 2. The data

| Role | Source | Licence | What it gives |
| ---- | ------ | ------- | ------------- |
| Drums | Groove MIDI Dataset (research/repos/groove-midi) | CC BY 4.0, credit | Real drummers by genre (rock, pop, funk, jazz, latin, soul, …), beat bars and fills, with each hit's timing and velocity |
| Piano / comping | POP909 (research/repos/pop909) | MIT, credit | Piano arrangements of 909 pop songs by professional musicians, with beats and chords |
| Bass, pop | POP909's piano left hand (measured in accompaniment-data.md; used by Task 108) | MIT | Root and fifth lines and early moves into the next root; no separate bass track. Note lengths from bassists' lessons, not from it |
| Bass and drums, swing | JJazzLab JJSwing phrases | measure only, until the author confirms | Recorded walking bass and swing drums |

Not yet open (the first task of each role decides): a real bass-track source for pop and rock
(Slakh2100's tracks come from songs: check before use, Task 83), guitar strumming, strings.

## 3. The pipeline per role

1. Extract (a script in scripts/, read-only on the data): cut the data into phrases of one, two
   or four bars, labelled by genre, part kind (groove or fill), meter, density and the chords they
   were played over. Output: a phrase library file per role and genre, generated, with its source
   per phrase.
2. Select for a style: the phrases whose genre and features meet the style's spec (§ 4).
3. Fit to a song: per musical phrase of the song, choose the phrase that fits the chords best and
   follows the previous one best (AccoMontage's two scores: fit and transition); transpose and
   re-voice by the theory (rule 5).
4. Play: the arranger plays the chosen phrases with their timing and velocity; fills at phrase
   ends; the chorus gets the denser or louder choice.

Decided by Task 106 (drums): a phrase fits the lane format as it is: one lane per kit piece, its
bars as 16-step strings of a / n / g, its velocity per level (lib/styles/realDrums.ts plays a
generated groove as lanes). The extraction runs offline and writes a generated file with each
phrase's source (scripts/gmd-phrases.mjs → lib/styles/popDrums.gen.ts); nothing of the data ships
but the chosen phrases. A drum phrase is a 2-bar groove the drummer played again right after (a
held groove); a style's verse and chorus come from one drummer, the chorus the lift. A part holds
its groove; the fills at part ends are real drummers' too (lib/audio/drumMoves.ts, Task 109).

## 4. A style's spec (from web research)

docs/research/styles/<style>.yaml, one per style, each line with its saved source: tempo range;
per part (verse, chorus) the drum hits that must be there and that must not (for example pop
verse: kick on 1, backbeat on 2 and 4, 8th hats; never a four-on-the-floor kick); the bass's
relation to the kick and the chord; the comping rhythm and density; the instruments. Written from
what the sources say, never from what our pattern does.

## 5. The automated checks

Built for drums (Task 106): lib/styles/styleCheck.ts with styleCheck.test.ts. Each check names
its rule in docs/theory-book/drumming.yaml or the style's spec and reads its limit from the rule's
`check` field (backbeat, levels, time-keeper, kick on one, no four-on-the-floor, hold, fills where
and how often, crash on the chorus, the chorus's lift). The plan for the other roles:

A vitest per style arranges fixed test songs (I–V–vi–IV, a ii–V–I, a verse and a chorus, 8-bar
phrases) and measures. Thresholds come from the data (the same measure on the source phrases),
not from guesses:

- Spec: every required hit present, no forbidden hit, tempo of every songbook chart in range.
- Consistency: groove consistency (how alike adjacent bars' onsets are) inside a phrase, within
  the data's range; the number of phrase changes per 8 bars, within the data's range.
- Fit: chord tones on strong beats for bass and comping; no clash between a held chord and the
  chord sounding.
- Form: a fill on phrase ends where the data has them; the chorus denser or louder than the verse.
- Feel: timing offsets and velocity spread inside the data's range (not all on the grid, not all
  one loudness).

## 6. Gaps: styles without open data

Nordic dances, polka, march and some 3/4 styles have little or no open recorded data. Until a
source is found (each M19 task for such a style searches first): the nearest data genre's phrases
where the feel matches (named in the style's spec, with the reason), else grids from musicians'
lessons and transcriptions saved as pages, played with the feel measured from the nearest genre.
Never rules alone.

## 7. Who does what

An agent builds a style end to end: research and spec, extraction, selection, tests; the review
message reports the test results. The user decides direction, not by ear test.

## 8. Changes

- 2026-12-13: first version, from the review (the user's go-ahead).
- 2026-12-15 (Task 106): rule 4 changed to three loudness levels on the grid; § 3 decided the
  drum phrase format (lanes, generated file, held 2-bar grooves, verse and chorus from one
  drummer); § 5's drum checks built. The pop family (Pop, Purkkapop, Rock, Balladi) has real
  drummers' grooves; their piano and bass are still Task 100's until Tasks 107 and 108.
  Contradiction found: drumming.yaml ghosts.max-in-a-row says no three ghosts in a row, but the
  Pop drummer plays a three-ghost drag; the data wins, so that rule is not a check.
- 2026-12-15 (Task 107): the piano the same way. POP909's right hand on the annotated beats, a
  2-bar rhythm the pianist played again right after (123 of 909 songs hold one exactly), x for a
  struck chord and a for one note, the pianist's velocities and note length; verse and chorus from
  one song, the chorus fuller. A real phrase's lane is marked `real` and gets no rule-made
  syncopations (lib/styles/fun.ts), which had broken the hold. Checks: comping.hold, comping.lift.
- 2026-12-15 (Task 108): the bass as a hybrid. The rhythm and note roles are real (the pianist's
  left hand, the piano's bars); the web gives the style's preferences, not lines (the user): lock
  with the kick, the root on the change, and the note lengths, which make the groove (short pulse,
  long weight, cut for the snare). Data whose length is not the target instrument's (a piano's
  pedal) is not used for length. Slakh2100 is song transcriptions: not a source.
