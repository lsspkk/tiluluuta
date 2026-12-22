# Chord symbols: the font and how they fit a bar

Status: built (2026-12-22, Task 170; waits for the user's phone). Decides the font of the chord
symbols and what happens when a bar has more chords than room. Always 4 bars a row.

The user: the symbols were "too bold, or difficult to read", and "not that many characters fit into a
bar, they overlap".

## What the research says

- Open, humanist letters (Frutiger) are read faster at a glance than square ones, and dark on light
  faster than light on dark ([Dobres et al.](../web/ux-glance-legibility-dobres.txt)).
- Bigger is faster; condensed letters took 11 % longer than regular ones
  ([NN/g](../web/style-nng-glanceable-fonts.txt)).
- People who engrave chord charts pick a condensed humanist sans when room is short, "I wouldn't go
  too narrow or too small", semi-condensed ([Dorico forum](../web/ux-dorico-narrow-chord-font.txt)).

No study compares fonts for chord symbols themselves; the choice is drawn from the above.

## The font

Open Sans, a humanist sans with a width axis: weight 600 (before: Baloo 2, 800).
The sharp and flat come from Noto Sans Symbols, made as tall as the capitals. Both are under the SIL
Open Font License 1.1 (licence texts beside the files), cut to the letters chords use by
`scripts/make-chord-font.py`: 25 kB in `app/src/assets/fonts/`.

## The kind is smaller than the root

What follows the root (m, 7, maj7, a bass note) is 0.78 of its size, 14 px beside 18.
m, dim, aug and a bass note stand on the line; 7, maj7, sus4, 9 and the other additions are raised
(the user, 2026-12-22: "for 7 and maj7 i'd like superscript i think thats more standard"). The root is read first and long symbols take less room (the user, 2026-12-22: "common
approach in some notation software"). An open renderer of iReal Pro charts
([ireal-renderer](https://github.com/daumling/ireal-renderer), MIT, only its proportions were looked at)
also makes the kind small and sets it low, the bass note at 0.8. MuseScore's jazz style raises the
additions. The m stays down: raised it was hard to read (the user, 2026-12-08).

What is raised, checked against the theory pages' own typesetting (2026-12-22, the user: "not sure
abut dim etc. you should study"):

| Part | Here | [Open Music Theory](../web/chordsym-openmusictheory.txt) | [Wikipedia](../web/chordsym-wikipedia.txt) | [Integrated Music Theory](../web/chordsym-intmus.txt) |
| ---- | ---- | --- | --- | --- |
| m | on the line | on the line | on the line | on the line |
| 7, maj7, 9, 13 | raised | raised | raised | raised |
| dim, aug | on the line | on the line (raised once, as another way) | on the line | on the line |
| dim7 | dim on the line, 7 raised | the ° and 7 raised | dim on the line, 7 raised | dim on the line, 7 raised |
| add9, 6 | raised | raised | add9 raised | |
| sus4, 7sus4 | raised | sus on the line, its number raised | raised | sus on the line |

Only sus is truly split. Raised is kept: 7sus4 then stays in one piece, not up, down and up again.
The signs ° and + are common too, but dim and aug are the words on the app's buttons.

## Fitting a bar (`app/src/lib/sheet/fitBar.ts`)

In this order, only as far as the bar needs:

1. 18 px (20 was too big, the user 2026-12-22), full width, even beats.
2. The beats give way: a long chord takes room from the empty beats beside it.
3. Narrower letters, down to 75 %.
4. Smaller letters, down to 14 px (the kind never under 11 on one line, unless the root is).
5. Below that, the kind goes under the root, if it keeps the letters bigger. At worst 9 px.

Every bar is a quarter of the row. On a 360 px phone it is 83 px in the player (before: 74) and 86 px
in the chord editor (before: 80). The widths come from a table of the font's own letters
(`chordWidths.ts`), so nothing is measured on the screen while playing.
