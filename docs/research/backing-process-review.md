# How we made the styles, and why it sounds bad: a review (2026-12-13)

Status: research (2026-12-13). Not authoritative. The method this review led to is
[../patterns/style-method.md](../patterns/style-method.md), the plan is epic M19 in
[../epics.md](../epics.md). The user (2026-12-13), after Pop on the Axis chart sounded bad: "if mma
was musician written material. then it was super boring and bad sounding", and "just theory makes
no music"; and: no time to test by ear, "i want totally automated process".

In one screen: we generated playing from rules and averages and drew each bar or chord on its own.
Every statistic came out right and the playing had no player in it. The field (and our own Task 71
research) says the good-sounding way is to pick and adapt phrases real musicians played, and to use
theory only to fit them to the chords. A computer can check fit and consistency without an ear; it
cannot check whether rules make music.

## 1. What we did, in order

| Step | Tasks | What it gave |
| ---- | ----- | ------------ |
| MMA grooves converted | 9, 37 | Musician-written, but one- and two-bar loops, played the same every bar, on the grid, one velocity per hit, no fills, little verse-to-chorus change: the "MIDI style" sound. |
| Dance styles written from analyses of hits | 48–53 | The styles the user liked: grids from named hits, samples with effects (memory: fun sound not toy). |
| Theory libraries, generators, datasets studied | 70–72 | accompaniment-generators.md: every good-sounding program uses recorded phrases or weighted musician patterns. accompaniment-data.md: POP909 and GMD measured. |
| Pattern library and pick | 55, 85, 86 | A pattern drawn at random by weight per chord span (per bar for drums), no repeat next to itself. |
| Theory book | 82, 100 | Rules with weights per role (bass, voicing, drums, feel), many from dataset averages. |
| All 26 raw styles rewritten from the book | 100 | Drums: GMD's most common one-bar pattern per drum, each drum measured on its own (scripts/gmd-patterns.mjs). Comping: POP909's commonest rhythms. Bass: genre rules. Moves into every chord change. |

## 2. What went wrong

1. Averages are not a player. "The root on beat 1 in 82 % of bars" (POP909) is true of many
   pianists together; drawing every bar from that distribution gives a pianist who changes mind
   every bar. The drums are worse: gmd-patterns.mjs measured each drum separately, so a kick
   pattern from one drummer meets a hat pattern from another. Real bars keep the whole kit
   together.
2. Variation in the wrong place. Our own variation-studio.md says producers change one element
   every 4 to 8 bars; the arranger changes the pattern at almost every chord (Task 55's pick, Task
   85's moves). That is the restless sound.
3. Our best finding was not used. Task 71 recommended phrases from real recordings (JJazzLab's
   JJSwing, AccoMontage) at least for swing. We built rules instead.
4. Nothing judged the result but the user's ear (M15's scoring studio was planned around two
   listeners). The user has no time for that.
5. No feel. Hits sit on the grid with a velocity from a lane letter; real drummers' timing and
   loudness (which GMD records) were measured only as which steps are hit.

## 3. What others do

- Band-in-a-Box has two kinds of style: MIDI styles, "chord patterns based on a C7 chord, played by
  the keyboard player" who made the style, and RealTracks, "Real Musician, playing on a Real
  Instrument": recordings that the program stretches and fits to the chords. The vendor says the
  recorded ones sound better ([gen-biab-dare-to-compare](../web/gen-biab-dare-to-compare.txt);
  a vendor claim; earlier: [pat-biab-realtracks](../web/pat-biab-realtracks.txt)). Our MMA and
  theory styles are the MIDI kind.
- AccoMontage picks pop piano phrases from POP909 for a lead sheet, scored for fit to the chords
  and for how well one phrase follows another, and re-harmonises the chosen texture onto the new
  chords ([gen-accomontage-paper](../web/gen-accomontage-paper.txt)). AccoMontage-3 orchestrates
  that piano into a full band ([gen-accomontage3](../web/gen-accomontage3.txt)).
- JJazzLab's JJSwing tiles recorded walking-bass and swing-drum phrases over the chart and scores
  them for fit ([repos/jjazzlab.md](repos/jjazzlab.md)).
- How generated accompaniment is judged: against human playing. Groove consistency (how alike the
  onsets of adjacent bars are), pitch-class entropy and scale consistency are compared with the
  values of human music: closer is better ([gen-mmtbert-metrics](../web/gen-mmtbert-metrics.txt)).
  For drums, one study argues the usual metrics do not fit and looks at patterns and fills
  instead ([gen-lm-drummers-eval](../web/gen-lm-drummers-eval.txt)). Papers still add listening
  tests: no automatic measure says "this is good music". So the automated route is to start
  from real playing, where the tests only have to check fit and consistency.

## 4. What follows

Rebuild the styles by picking and adapting real players' phrases, held for a phrase, with their own
timing and loudness, and fitted to our chords by the theory we have (voice leading, chord tones,
approach notes). Check everything with tests measured against the same data. Written as the method
in [../patterns/style-method.md](../patterns/style-method.md); the epic is M19.

The data we may use (licences in [accompaniment-data.md](accompaniment-data.md)): Groove MIDI
(CC BY 4.0, real drummers by genre, beats and fills, with timing and velocity), POP909 (MIT,
piano arrangements of 909 pop songs, with chords and beats). JJazzLab's recorded phrases are for
measuring only until the author confirms their licence. Gaps: Nordic dances, polka and march have
little or no open recorded data; for those the method says what to do (style-method.md § Gaps).
