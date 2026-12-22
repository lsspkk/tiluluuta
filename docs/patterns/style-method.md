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

0. Where the ideas come from, in the user's order of preference (2026-12-20, the user: "when
   refining i prefer using mma and i prefer more if you find some clear examples of songs and
   styles from the web ready analyzed, and do not make identical 100% to a real song, but use
   general ideas of that song almost just like they are and create the options for me to choose
   from based on those"):
   a. MMA's grooves for the style (research/repos/mma, GPL-2.0-or-later: allowed), as the base;
   b. songs and styles already analysed on the web, first from our own saved library (docs/web,
      over 500 pages: read docs/web/INDEX.md before any search; the user, 2026-12-20: "always
      remember that we have tons of knowledge already in our own web search library"), a new
      search only for what it lacks: a lesson, a transcription or a breakdown that
      names a real song's or style's drum beat, bass line, comping rhythm or voicings. Their
      general ideas are taken almost as they are (the groove's shape, the bass's moves, the
      comping's rhythm and voicing), never a whole song's part note for note: some change is
      made (the fill, a variation, the voicing, the length), and the page is saved and cited;
   c. open data (§ 2) and the theory book, to fill gaps, fit the chords and add variety.
   The user chooses: a refinement offers options (versions, Task 137) built from these, each named
   after its source ("MMA 8Beat", "after <song>'s groove"), and the ear picks.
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
7. The ear judges (changed 2026-12-19/20, the user: "no automated checks for music styles").
   The user listens on the speaker and that decides; a major change comes with a listening page
   (a topic in the listening room, /listen.html: docs/audio/listening-room.md). The checks of § 5 stay as they are, none are added.
   Was (2026-12-13): tests judge, not ears; every style passes the automated checks of § 5.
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

- 2026-12-21: § 9, the lessons of the user's rounds on Tasks 146, 147, 157–161; the jazz and
  old-time groups (Tasks 162–168) are planned by it.

- 2026-12-20 (Tasks 136, 137, 144): versions are compared as candidates in the listening room
  (docs/audio/listening-room.md § Candidates), the MMA original among them; a melodic line lane
  (the flute) plays by the bass's letters with energy phases per part; variation weights can come
  from scores against human-made patterns (lib/styles/score, `node scripts/variation-scores.mjs`),
  applied as a candidate, never as a gate.

- 2026-12-20: rule 0, the sources in the user's order: MMA first, then songs and styles analysed
  on the web (general ideas almost as they are, never a 100 % copy), then open data and theory;
  every refinement offers named versions for the user to choose from.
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

## 9. Lessons from the user's rounds (2026-12-20/21)

Written after the pop, rock, disco, dixie, folk and swing group (Tasks 146, 147, 157–161), where
the user had to step in two to six times per style. Each lesson names the round that taught it. A
style task reads this section before the first version and answers it in its review note (§ 9.13).

1. Real research, said honestly. A version is named after saved pages it actually follows; a
   version from the theory book alone is labelled so (`rewrite-book`). Taught by Dixie ("did you
   really refine dixie from web research?") and Pop ("i doubt you did any research").
2. Study what each player plays, not only the beat. Per role (drums, bass, comping, the lead or
   obbligato) a lesson or transcription of what that player does in this genre, in the verse and in
   the chorus, and how the roles answer each other. Taught by Dixie's clarinet ("you dont have a
   clue what clarinet role ... should do"), Rock round 4 ("study what to play not just sound"), the
   swing trio's pianist (both hands when there is no guitar).
3. Sound before patterns. A weak sample ruins a good pattern: the clarinet (GS 71 → VSCO 2), the
   rock guitar (→ our own amp), the rock bass ("sounds cheap" → Growlybass), the one pad every style
   shared (→ junopad, voxpad), Folk's brush snare ("from another world"). Before the patterns, list
   each instrument's sample, its source and whether it is the genre's sound; where it is not, plan a
   licensed replacement (sound-library.md) or say it in the review note as a known weak spot.
4. Not a robot. Every lane has a length rule (long, middle, lifted, detached; before a change
   lifted), not one length (Dixie's tuba: "always the same and sound mechanical"); chords held on
   with `_` now and then (Swing's guitar: "not being such a robot"); a strum's speed follows the
   note's length (Folk); rolls and echoes vary a little (Dixie's roll); seeded draws, so a pattern
   sounds alike each time and a roll changes the character.
5. Hold the groove, vary inside it. A part has one groove or riff (the rhythm and harmonic pulse),
   drawn per four-bar phrase as a band; variations change a note, a length, a fill or a rest inside
   it, the plain bar still the likeliest (Diskopop round 5: "A part and B part grooves should be
   kinda constant"). Each lane holds several patterns of one feel, the way Band-in-a-Box styles do
   (the user on Swing 6/8). A lead or obbligato line runs about a minute without the same bar twice
   (Dixie's check: 90 bars, 56 different).
6. Moderate contrast between parts. The chorus changes rhythm and density, not the whole band and
   not a big jump in level (Rock round 4: "sound difference between a and b part is too big"). The
   verse is not dead or whining (Dixie's A part: long high notes, "absolutely horrible").
7. No 3-3-2 unless the genre asks. Accents on steps 0, 3 and 6 of a bar crept in twice (Rock,
   Diskopop round 1). Read every pattern's strong notes before the review. No reggae chop outside
   reggae (Folk: "why the folk sounds like reggae").
8. Register and touch. Leads in the instrument's warm range; soft styles ring on the top strings and
   never damp every chord (Folk: "really low string heavy", "muted too much").
9. Keep what was liked. A fix changes the named thing and keeps the rest ("you lost some cool vibe
   ... move backward a bit"); when unsure, two small versions instead of one big change ("dont
   overdo, or create few alternatives, let me choose").
10. A version is a whole band. Each of the three versions changes every role coherently to its
    source (one drummer, one bassist, one comping player of one record or lesson), not one lane
    against the code's others. The code version stays until the user picks.
11. The user's taste (memories): light drums in swing, no brass in swing; no fiddle or banjo on a
    backing, no stomp-clap; samples and effects over plain grids (a plain grid sounds like a toy).
12. Levels near the family's. First guesses at the family's levels, the bass not on top (Folk: "the
    bass and guitar is loud"); the user sets the rest with the room's mixer.
13. The review note answers this section: per role the saved page it follows; the samples and any
    weak one; the length rule per lane; the steps 0 / 3 / 6 check; how many patterns per lane and
    how long the lead runs without a repeat; what each version takes from its source. A reading of
    the patterns, not an automated test (rule 7).
