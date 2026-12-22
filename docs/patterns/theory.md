# The theory each role plays by

Status: built (2026-12-11, the user: "find music theory that is mathematical and fits the chord
patterns, per each accomp style: chords, drums, bass, and arpeggio melody like banjo"; memory:
theory-per-role). Decides which rules make the variations of the lane styles (`lib/styles/fun.ts`,
`acoustic.ts`), one rule per role, each computed in `app/src/lib/theory/` and offered on the world
page as options with weights (0–9) per chord change (by degrees: V-I, IV-V, vi-IV …,
`lib/styles/pick.ts` Step, `lib/styles/moves.ts` STEP_VIEWS). No combination generator.

## Bass: passing notes from the note played before (`lib/theory/passing.ts`)

A passing tone fills the gap between two notes by step, in the same direction
([theory-omt-embellishing-tones](../web/theory-omt-embellishing-tones.txt)). The arranger keeps the
last note each bass line played; the letter decides the kind:

| Letter | Note | C, E, ? → G (I → V in C) |
| ------ | ---- | ------------------------ |
| `P` | the key's scale tone strictly between the last note and the next root, nearest the root | F |
| `H` | the half step next to the root on the side the line comes from | F# |
| `T` | the next root an 8th early, held over the change (not struck again) | G on the "and" of 4 |

From above the same rule turns round (high C, ? → G: `P` = A, `H` = G#). No room between: `P`
takes the half step between, else the root's lower scale neighbour. Patterns:
`lineAlts(template, befores, weights)`: the note before (3, 5, 8 …) then `P` or `H`, per change.

Any lane, any role: `_` holds the note (or chord) before it through that step, so `1___` is a root
held a quarter and `5_______<.` a fifth held two beats, then the step into the next root (Task 146:
fills with a long note). A lane with an articulation (the flute) sets its own lengths instead.

## Chords: voice-leading motion (`lib/theory/voicing.ts`, Lead)

The next chord's inversion is chosen by how the voices move from the last voicing
(motion types: [lib-music21-voiceleading](../web/lib-music21-voiceleading.txt); common tones and
the shortest way: [vl-berklee-voice-leading](../web/vl-berklee-voice-leading.txt),
[vl-wiki-voice-leading](../web/vl-wiki-voice-leading.txt)):

| Lead | Rule |
| ---- | ---- |
| near | the least total movement |
| common | the most notes kept in place, then the least movement |
| contrary | the voices' summed movement against the bass's direction |
| up / down | the voices' summed movement and the top note up / down (similar motion) |

Every lead avoids a top voice in parallel fifths or octaves with the bass (a penalty). Patterns:
`leadAlts(rhythm, weights)` per change; the lead applies at the change into the next chord.

## Rhythm: syncopation by anticipation (`lib/theory/rhythm.ts`)

A note that belongs on a strong beat comes an 8th early and the beat stays silent. Bass and chord
lanes of the verse and chorus get `synk3` (beat 3 early) and `synk` (beats 2, 3, 4 early) as rare
alternatives; at a change, `T` (bass) and `N` (chords, `leadAlts(…, 'synk')`) tie the next chord
over the bar line.

## Not yet: drums and arpeggios

Drums (Task 79) and the arpeggio / roll line (Task 80) get their own rules the same way.
