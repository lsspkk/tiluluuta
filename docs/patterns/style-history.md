# Style history: codes and every style's steps

Status: built (2026-12-13, Task 100). Decides how a style's origin and the work done on it are
recorded. Every style (lib/styles/*.ts) has a `history`: dated steps, oldest first. The first step
is an origin code (how it began), every later step a work code (what was done). The codes live in
`app/src/lib/styles/history.ts`; a test checks every style's history starts with an origin and has
only known codes and dates. Replaces a single status field (the user, 2026-12-13: "i would like a
history of it ... formal codes and descriptions").

A new code is added to history.ts and this table; a code is never reused for another meaning.
When work is done on a style, append a step; never rewrite the old ones.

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

A step has `code`, `date` (YYYY-MM-DD; the day the work was accepted when the build day isn't
known), `task`, and optionally `note` and `sources` (docs paths).

## Every style's history (2026-12-13)

| Styles | Steps |
| ------ | ----- |
| pop, purkkapop, rock, balladi | from-mma 2026-12-07 v1.0; rewrite-web-book, measured, variations, mix 2026-12-13 Task 100; real-playing 2026-12-15 Task 106 (the drums), Task 107 (the piano; not Rock's), Task 108 (the bass; not Rock's) |
| disko, dance, swing, dixie, jazzvalssi, bossa, folk, country, kantrivalssi, valssi, kehtolaulu, polkka, marssi | from-mma 2026-12-07 v1.0; rewrite-web-book, measured, variations, mix 2026-12-13 Task 100 |
| tuutu68, swing68, blues68, marssi68 | from-mma 2026-12-13 Task 37; rewrite-web-book, measured, variations, mix 2026-12-13 Task 100 |
| pelimannivalssi, hidasvalssi, polska, sottiisi, jenkka | from-card 2026-12-06 Task 14; rewrite-web-book, measured, variations, mix 2026-12-13 Task 100 |
| diskopop | written-research and human-ear 2026-12-09 Task 52; variations 2026-12-13 Task 60 |
| euroviisu, synthpop, futurebass | written-research and human-ear 2026-12-09 Task 53; variations 2026-12-13 Task 60 |
| popballad, swingband | written-research, variations, human-ear 2026-12-13 Task 60 |
| folkband, chillhop | written-research, variations 2026-12-13 Tasks 68, 69 |
| jouluyo, porokyyti, sylvia, maakaunis | written-research 2026-12-13 Task 92 |
| varpunen, taivassyli | written-research 2026-12-13 Task 102 |

Task 100's steps on the rewritten styles: the genre rules in
[../theory-book/genres.yaml](../theory-book/genres.yaml) from pages saved in docs/web, the drums from
the drummers' bars of each family ([../theory-book/drums.yaml](../theory-book/drums.yaml): rock, latin,
neworleans, rock68 and waltz were measured for this), alternatives and moves into each change, and
the move from the old sample band to the lane band with new tuba, accordion, clarinet, nylon and
drive guitars. Not yet: `human-ear` (the phone test) and `compared`.
