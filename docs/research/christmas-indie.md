# IndieTrip's Christmas styles — where each lane comes from

Status: plan (first takes, Task 102, 2026-12-13; to be kept or dropped by ear). Decides the lanes
of the Christmas styles in `app/src/lib/styles/christmas.ts` and names their sources. The first
four (Jouluyö, Porokyyti, Joulusylvia, Kaunismaa) carry their notes as comments in the code; this
file was missing until Task 102 and holds the two new ones: Varpunen and Taivassyli.

## Varpunen — after Varpunen jouluaamuna (3/4, minor)

Sources:
- Ilkka Kuusisto's setting for voice, harp and strings (Fennica Gehrman, parts hp-str, strings
  33221 and harp): [xmas-fg-varpunen-hpstr](../web/xmas-fg-varpunen-hpstr.txt).
- Panu Pärssinen's trio (Fennica Gehrman 2020), the publisher's preview PDF
  (webshop.fennicagehrman.fi/onix/media/2739781; [xmas-fg-varpunen-trio](../web/xmas-fg-varpunen-trio.txt)):
  3/4, "Moderato con calore", an 8-bar intro; the low voice holds a dotted half a bar, the middle
  voice walks a counter-line in quarters.

| Lane | What it plays | Why |
| ---- | ------------- | --- |
| piano | the chord in rising 8ths, six a bar; alts: rolled up on beat 1, quarters | stands in for the harp of Kuusisto's setting (we have no harp sample) |
| strings | the chord held | the string section of the same setting |
| bass (upright) | a dotted half; alt: root and fifth on 3, moves into the next chord | the trio's low voice: dotted halves |
| flute (chorus) | quarters on 2 and 3, from the chord | the trio's middle voice, a counter-line in quarters |
| glockenspiel (verse) | two soft off-beat 8ths near the bar's end, often none | the peculiar touch (the sparrow's chirp); ours, no source, kept only if it pleases by ear |
| drums | soft kick on 1; brushes on 2 and 3 only in the chorus | the waltz pulse at a whisper, as in Jouluyö |

Tempo 96 (Moderato).

## Taivassyli — after Taivas sylissäni (6/8 written as 3/4, minor)

Sources:
- The song is Carola Häggkvist's "Himlen i min famn" (1999, Jul i Betlehem): a mother singing to
  the child in her arms ([xmas-wiki-carola](../web/xmas-wiki-carola.txt)).
- It rocks in two groups of three 8ths (the user, 2026-12-13: "6/8 or 3/4, rocking"); the charts'
  intro rocks between Am and G over an A pedal ([xmas-chords-taivas-cat](../web/xmas-chords-taivas-cat.txt)).
- The lullaby left hand: six 8ths up the chord and back fill a bar of 6/8
  ([xmas-pianote-silent-night](../web/xmas-pianote-silent-night.txt)).

| Lane | What it plays | Why |
| ---- | ------------- | --- |
| piano | the chord in six 8ths; alts: four and a rest, one on each group | the 6/8 lullaby left hand |
| warm pad (verse), strings (chorus) | the chord held, the pad as a ninth | the soft bed of a pop ballad; strings lift the chorus |
| bass (upright) | a dotted quarter on each group: root, then fifth; alts: root twice, held, moving to the next chord | the rocking: one low note per group |
| bells in a hall (chorus) | one bell chord on 1, every other bar or so | the heaven of the title; the same bells Kaunismaa uses |
| drums | soft kick on 1, a brush on the second group | the rock of the cradle, nothing more |

Tempo 78 (a quarter; the dotted quarter about 52).

## Open

- Both are first takes, checked by nobody's ear yet.
- No harp, no triangle samples: if the user wants them, a sound task.
