# Style history: codes and every style's steps

Status: built (2026-12-13, Task 100). Decides how a style's origin and the work done on it are
recorded. Every style (lib/styles/*.ts) has a `history`: dated steps, oldest first. The first step
is an origin code (how it began), every later step a work code (what was done). The codes live in
`app/src/lib/styles/history.ts`; a test checks every style's history starts with an origin and has
only known codes and dates. Replaces a single status field (the user, 2026-12-13: "i would like a
history of it ... formal codes and descriptions").

A new code is added to history.ts and this table; a code is never reused for another meaning.
When work is done on a style, append a step; never rewrite the old ones. A task that changes a
style is not finished until its step is in the history: the style report reads only these.

The style report shows every style's state from these histories: `node scripts/styles.mjs`
(the longest unrefined first; `--newest`, `--brief`, `--family=`, `--without=human-ear`, a style
id, `--help`; `app/src/lib/styles/report.ts` collects the facts).

## Codes

| Code | Kind | Meaning |
| ---- | ---- | ------- |
| `from-mma` | origin | Converted from a groove of MMA's style library (Musical MIDI Accompaniment, GPL-2.0-or-later) by scripts/mma-groove.mjs, as MMA plays it. |
| `from-card` | origin | Written by us from a one-bar pattern card of our own (docs/patterns/recommended.md). |
| `written-research` | origin | Written by us from research saved before it was written (docs/research, docs/web). |
| `written-quick` | origin | Written by us without research behind it: a first take. |
| `generated` | origin | Made by the variation generator from the theory book (lib/studio/generate.ts). |
| `rewrite-web-book` | work | Rewritten from new web research (saved in docs/web) together with the theory book's rules (docs/theory-book). |
| `rewrite-book` | work | Rewritten from the theory book's rules alone, without new web research. |
| `real-playing` | work | Phrases real musicians played, kept whole and held through the part: one drummer's groove per part from the Groove MIDI Dataset, picked by the style's spec (the M19 method, docs/patterns/style-method.md). |
| `measured` | work | Patterns taken from measured data: real drummers (Groove MIDI Dataset), real pianists (POP909) or bass players, as the theory book lists them. |
| `compared` | work | Compared with good sources (a transcription, a teacher's lesson, another program's style of the genre) and corrected where it differed. |
| `variations` | work | Alternatives and moves into the chord changes added, so a repeated part varies (lib/styles/moves.ts, pick.ts). |
| `human-ear` | work | The human listened on the phone and kept, picked or dropped options by ear. |
| `human-edit` | work | The human changed the pattern by hand (the workbench, the style studio) or asked for a change. |
| `studio-scored` | work | Scored in the style studio; the picks became the style's library. |
| `mix` | work | The sound changed: the instruments, their levels or the samples' effects. |
| `scored` | work | Variation weights from scores against human-made patterns (MMA, Impro-Visor, Groove MIDI, POP909) and the theory book's points, small found variations added, a pattern tiring after it played (lib/styles/score, Task 144). |

A step has `code`, `date` (YYYY-MM-DD; the day the work was accepted when the build day isn't
known), `task`, and optionally `note` and `sources` (docs paths).

## Every style's history (2026-12-13)

| Styles | Steps |
| ------ | ----- |
| pop | (as the row below until 2026-12-21, then) compared 2026-12-21 Task 160 (rewritten as synth-pop after As It Was's groove, the producers' sound rules); human-ear 2026-12-21 Task 160 (as-it-was-juno chosen: the Juno-style pad) |
| rock | (as the row below until 2026-12-21, then) rewrite-web-book 2026-12-21 Task 161 (copied from the lessons: the basic rock beat, palm-muted chug with accented stabs, ringing chorus power chords with an AC/DC push, the American Band bass pivot); rewrite-web-book 2026-12-21 Task 161 (grunge: quiet verse, loud chorus, Grohl's drums, the amped rockgtr); human-edit 2026-12-21 Task 161 (Teen Spirit's 16th chorus rhythm with dead strums, a soft chug in the verse, the parts closer in level); human-edit 2026-12-21 Task 161 (rockbass, a recorded Squier Jazz, for every bass; the verse guitar rockcrunch, the amped guitar at low gain; kept by ear) |
| pop, purkkapop, rock, balladi | from-mma 2026-12-07 v1.0; rewrite-web-book, measured, variations, mix 2026-12-13 Task 100; real-playing 2026-12-15 Task 106 (the drums), Task 107 (the piano; not Rock's), Task 108 (the bass; not Rock's) |
| disko | from-mma 2026-12-07 v1.0; rewrite-web-book, measured, variations, mix 2026-12-13 Task 100; compared 2026-12-20 Task 146 (bass and piano: a main groove per part with small variations and riffs into the next chord, the piano's stabs around the backbeat, the open hat on the ands); human-edit 2026-12-21 Task 146 (discobass: the electric bass with a little synth bass under it; a tiny syncopation in the verse bass); compared 2026-12-21 Task 146 (the verse bass after Bernard Edwards: Good Times and We Are Family question-and-answer loops); human-ear 2026-12-21 Task 146 (ready) |
| dance | from-mma 2026-12-07 v1.0; rewrite-web-book, measured, variations, mix 2026-12-13 Task 100 (the K-pop club beat); rewrite-web-book 2026-12-20 Task 146 (2000s trance meets Avicii; the club beat kept as a candidate) |
| swing | from-mma 2026-12-07 v1.0; rewrite-web-book, measured, variations, mix 2026-12-13 Task 100; mix 2026-12-20 Task 147 (no brass: the piano's shout chords an octave up); human-edit 2026-12-21 Task 147 (the guitar louder, a quick strum, chords of different lengths); human-ear 2026-12-21 Task 147 (ready) |
| dixie | from-mma 2026-12-07 v1.0; rewrite-web-book, measured, variations, mix 2026-12-13 Task 100; mix 2026-12-20 Task 147 (no brass); rewrite-web-book 2026-12-20 Task 158 (the two-beat: clarinet obbligato from rules, tuba two-feel, piano oom-pah with ragtime, the shimmy beat with an echo press roll; its own module dixie.ts); human-ear 2026-12-20 Task 158 (chosen over the old code version); human-edit 2026-12-20 Task 158 (the tuba's note lengths by a breathing rule, patterns for staying and changing) |
| folk | from-mma 2026-12-07 v1.0; rewrite-web-book, measured, variations, mix 2026-12-13 Task 100; compared 2026-12-20 Task 139 (after Wagon Wheel's strum); human-edit, human-ear 2026-12-20 Task 157 (soft: ringing chords on the top four strings, a steady strum, a tambourine on 2 and 4, 92 bpm; picked by the user) |
| jazzvalssi, bossa, country, kantrivalssi, valssi, kehtolaulu, polkka, marssi | from-mma 2026-12-07 v1.0; rewrite-web-book, measured, variations, mix 2026-12-13 Task 100 |
| swing68 | from-mma 2026-12-13 Task 37; rewrite-web-book, measured, variations, mix 2026-12-13 Task 100; mix 2026-12-20 Task 147 (no brass) |
| tuutu68, blues68, marssi68 | from-mma 2026-12-13 Task 37; rewrite-web-book, measured, variations, mix 2026-12-13 Task 100 |
| pelimannivalssi, hidasvalssi, polska, sottiisi, jenkka | from-card 2026-12-06 Task 14; rewrite-web-book, measured, variations, mix 2026-12-13 Task 100 |
| diskopop | written-research and human-ear 2026-12-09 Task 52; variations 2026-12-13 Task 60; human-edit 2026-12-21 Task 159 (an open hat ends the verse bar; a smoother riff, moves that step; voice-led guitar ticks); compared, human-ear 2026-12-21 Task 159 (Dua Lipa merged in: a constant bass riff per part, fusion with a sparser one a phrase in five; e-piano and brass on the push before 2, tight guitar 8ths, tambourine, string swell; dua-fusion chosen); human-edit 2026-12-21 Task 159 (a little of dua-space in it: the two riffs as bands per phrase, not yet heard) |
| euroviisu | written-research and human-ear 2026-12-09 Task 53; variations 2026-12-13 Task 60; human-edit 2026-12-23 Task 153 (the verse on the warm pad in place of the supersaw, so the chorus rises more) |
| synthpop, futurebass | written-research and human-ear 2026-12-09 Task 53; variations 2026-12-13 Task 60 |
| popballad, swingband | written-research, variations, human-ear 2026-12-13 Task 60 |
| folkband | written-research, variations 2026-12-13 Task 68; human-edit 2026-12-20 Task 136 (the flute a line by the bass's letters, rest / normal / build phases per part, a second voice a sixth below in the chorus); human-edit 2026-12-20 Task 136 (the flute without the root, by step, rhythm themes per phrase, calm verse and busier chorus); human-edit 2026-12-20 Task 136 (the chorus's second voice: consonant thirds and sixths on chord tones) |
| chillhop | written-research, variations 2026-12-13 Task 69; compared 2026-12-21 Task 138 (merged in: MMA's hip-hop and after J Dilla's Fall In Love); human-edit 2026-12-21 Task 138 (the user: code, mma-hiphop and after-dilla merged, each a band drawn per four-bar phrase; its own module chillhop.ts); human-edit 2026-12-21 Task 138 (the e-piano louder, one constant loop per part: chord, top two notes, top note, chord); human-ear 2026-12-21 Task 138 (gtr-lick chosen: a clean electric guitar hook, lo-fi effects, in place of the steel guitar picking) |
| jouluyo, porokyyti, sylvia, maakaunis | written-research 2026-12-13 Task 92; human-ear 2026-12-21 (the user: the x-mas styles are ok, kept) |
| varpunen, taivassyli | written-research 2026-12-13 Task 102; human-ear 2026-12-21 (the user: the x-mas styles are ok, kept) |

Task 100's steps on the rewritten styles: the genre rules in
[../theory-book/genres.yaml](../theory-book/genres.yaml) from pages saved in docs/web, the drums from
the drummers' bars of each family ([../theory-book/drums.yaml](../theory-book/drums.yaml): rock, latin,
neworleans, rock68 and waltz were measured for this), alternatives and moves into each change, and
the move from the old sample band to the lane band with new tuba, accordion, clarinet, nylon and
drive guitars. Not yet: `human-ear` (the phone test) and `compared`.
