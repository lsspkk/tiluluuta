# Songbook format (version 1)

Status: plan → built with Tasks 92–93 (2026-12-13). Decides how a collection of chord charts
("Sointulappuja netistä") is written in the repo, the bar syntax, which chord spellings are read,
and how a chart becomes an ordinary song in the song list. Sources and what we may take:
[songbook-sources.md](../research/songbook-sources.md).

## Where the files live

One JSON file per collection in `app/src/lib/songbook/collections/<id>.json`, imported by
`app/src/lib/songbook/collections.ts` (bundled into the songbook screen's own chunk, so nothing
downloads separately and the main bundle stays small). A collection is read-only data in the app:
a copy into the song list is a new song with its own id.

Why our JSON and not ChordPro `.cho`: ChordPro's `{start_of_grid}` is the closest public text
format (one cell per beat, bar lines, repeats: [fmt-chordpro-grid](../web/fmt-chordpro-grid.txt)),
and our bar string borrows its look, but a chart also needs the style, the part names the app
uses, the form and the licence fields, which ChordPro would carry only as free comments. A ChordPro
grid line can be pasted into a `bars` string with small changes (see Import below).

## A collection

```json
{
  "format": "tiluluuta-songbook",
  "version": 1,
  "id": "joululaulut",
  "title": "Joululaulut",
  "language": "fi",
  "songs": [ /* charts, below */ ]
}
```

`format` and `version` are checked on load; a file of a newer version is refused with a message
in the console (the collection is not shown).

## A chart

```json
{
  "id": "esimerkki",
  "title": "Esimerkkilaulu",
  "otherTitles": ["Example Song"],
  "music": "Trad.",
  "time": "4/4",
  "key": "C",
  "bpm": 96,
  "style": "porokyyti",
  "fallbackStyle": "pop",
  "parts": {
    "intro": { "bars": "G7 . . . | C . G7 ." },
    "A": { "label": "säkeistö", "bars": "C . . . | F . G7 . | C . . . | G7 . . ." },
    "B": { "label": "kertosäe", "bars": "F . . . | C . . . | (2/4) G7 . | C . . ." },
    "loppu": { "bars": "C . . ." }
  },
  "form": ["intro", "A", "A", "B", "A", "loppu"],
  "source": {
    "licence": "public domain",
    "reason": "melody 1818, composer died 1863",
    "urls": ["https://example.org/score.pdf"],
    "method": "score",
    "adaptedBy": "Tiluluuta (AI agent, checked by the developer)"
  },
  "notes": "Chords written to the melody of the saved score."
}
```

| Field | Required | Meaning |
| ----- | -------- | ------- |
| `id` | yes | Unique in the collection, lowercase ASCII. |
| `title` | yes | The song's own name in the collection's language; the copy gets it. |
| `otherTitles` | no | Original or other-language titles. |
| `music`, `lyrics` | no | Who wrote them and when (for the licence line; no lyrics are ever stored). |
| `time` | yes | The written time signature: `4/4`, `3/4`, `2/4`, `6/8`, `12/8`, `9/8`, `5/4` … |
| `key` | yes | A chord symbol of the home chord: `C`, `Am`, `Bb`, `F#m`. |
| `bpm` | yes | Felt beats per minute (in 12/8 a dotted quarter). |
| `style` | yes | A StyleId (`lib/styles/styles.ts`) to play the whole song with. |
| `fallbackStyle` | no | Used if `style` is unknown or doesn't fit the time signature. |
| `parts` | yes | Part id → `{ label?, bars }`. Part ids are the app's: `intro`, `A`, `B`, `C`, `D`, `vali`, `vali2`, `loppu`. |
| `breaks` | no | Bars to choose between two verses (Task 177): `{ "1": "G9 . . .", "2": "…", "4": "…" }`, a bar string by its number of bars. The chosen one becomes the `vali` part before every `A` but the first; 0 leaves `vali` out. The chart's own `vali` is one more choice and the default. |
| `form` | yes | The order the parts play in; a repeat is the id written again. |
| `source` | yes | `licence` (`public domain`, `CC-BY-4.0`, …, or `chords only` for a song in copyright: the chord changes as facts, the title, no lyrics, no melody; or `common practice` for a named chord progression, Task 94), `reason` (why it is free, or what was taken), `urls` (every page or score relied on), `method` (`score`, `charts` — at least two that agree, `ear`, `theory` — a progression written from theory pages), `adaptedBy`. |
| `examples` | no | Songs that use the progression, `Title (Artist)`, named on a theory page (Task 94: study material, the titles only); shown on the chart as "Esimerkkejä". |
| `notes` | no | Anything a reader of the chart needs: the key chosen, how 12/8 was written, an interlude added. |

The chart's part names are the app's own part ids so the copy needs no mapping table. A chart
written from a verse–chorus song puts the verse in `A`, the chorus in `B`, a bridge in `C` (or `D`
for a second one), the instrumental bit between verses in `vali`; `label` keeps the chart's own
word for it (shown only in the songbook preview, not copied).

## The bar string

```
"C . . . | F . G7 . | (2/4) G7 . | Am . . ."
```

- Bars are separated by `|`. A leading or trailing `|` is allowed (`"| C . . . |"`).
- Inside a bar, one token per felt beat (one slot, as `Bar` in `lib/song/song.ts`). A chord token
  starts a chord on that beat; `.` keeps the chord before sounding. A bar that starts with `.`
  continues the last chord of the bar before.
- The number of beats in a bar is the number of tokens. A bar with fewer or more beats than the
  song's time is an odd bar; it may carry its own time signature in brackets first, `(2/4)`, which
  is documentation for now (the app reads the token count).
- Felt beats per bar: 4/4 → 4, 3/4 → 3, 2/4 → 2, 6/8 → 2, 12/8 → 4, 9/8 → 3, 5/4 → 5.
- `%` alone repeats the whole bar before (as in ChordPro and iReal).
- No repeat signs inside the string: repeats are written in `form` (repeat the part) so every bar
  the band plays is visible in one place.

## Chord symbols

The root is a note name with an optional accidental: `C D E F G A H`, `Bb` (or `B♭`) for the
black key under H, `#`/`♯` and `b`/`♭`. A bare `B` is refused as ambiguous (Finnish B is B♭,
English B is H): write `H` or `Bb`. Then the kind:

The one parser is `app/src/lib/theory/symbols.ts` (Task 96); the kinds and their tones are in
`app/src/lib/theory/kinds.ts`. Spellings as MuseScore and iReal Pro charts write them
([ux-musescore-chord-symbols](../web/ux-musescore-chord-symbols.txt)): parentheses and commas
are ignored, `♭` = `b`, `♯` = `#`.

| Written | App kind |
| ------- | -------- |
| (nothing), `maj`, `M`, `Ma` | duuri |
| `m`, `mi`, `min`, `-` | molli |
| `7` | 7 |
| `maj7`, `M7`, `Ma7`, `Δ`, `Δ7` | maj7 |
| `m7`, `mi7`, `min7`, `-7` | m7 |
| `dim`, `o`, `°` | dim |
| `sus4`, `sus`, `4` | sus4 |
| `sus2`, `2` | sus2 |
| `7sus4`, `7sus`, `9sus4` | 7sus4 |
| `6`; `6/9`, `69` | 6; 6/9 |
| `add9`, `add2` | add9 |
| `maj9`, `9`, `13` | maj9, 9, 13 |
| `7b9`, `7(b9)`; `7#9` | 7♭9; 7♯9 |
| `aug`, `+` | aug |
| `m6`, `m9` | m6, m9 |
| `mMaj7`, `m(maj7)`, `-Δ7` | m(maj7) |
| `m7b5`, `-7b5`, `ø`, `ø7`, `0` | m7♭5 |
| `dim7`, `o7`, `°7` | dim7 |
| `madd9`, `11`, `7#5`, `7b5` | read as m, 7sus4, aug, 7: played simpler, listed |

A slash bass (`C/E`, `Am/G`, `C6/9/E`) is kept on the chord as its bass note, and
the band's bass plays it (Task 97). A symbol the reader doesn't know is
an error in the test, so a chart can't ship with one. The listed chords (`approximations`) let the
preview say the band plays a simpler chord.

## From chart to song (the copy)

`toSong(chart)` in `lib/songbook/songbook.ts`:

- A new id, `title` as the name (the store adds " 2", " 3" … when the name is taken), the chart's
  `form`, `bpm`, the key (tonic and mode from the `key` symbol).
- Time signature: the app has 4/4, 3/4, 2/4 and 6/8. 12/8 → 4/4 (four felt beats: a 12/8 style
  such as `sylvia` plays a triplet grid inside each beat); 9/8 → 3/4; other unknown ones → 4/4,
  with every bar fitted.
- Odd bars: fitted to the song's beats per bar (extra slots cut, missing slots added as holds).
  The chart keeps them; the copy loses the odd length. Noted in the preview as "tahdit sovitettu".
- Style: `style` if it exists for the app's time signature, else `fallbackStyle`, else the time
  signature's default; one style for frame, A and B.
- Part labels and source fields are not copied (the song model has no place for them; no store
  migration). The copy is an ordinary song: changing it never touches the collection.

## Import from text (not built)

- A ChordPro grid line `| C . . . | G7 . . . |` is already almost our bar string; a reader for it
  needs only the `{start_of_grid}` cell count and `|:`, `:|` repeats unfolded into the form.
- A tab (chords over lyrics) has no bar lines: it can be used only with the user counting the
  bars while singing. Not worth a task now (noted in ideas).
- A plain "chords per bar" line (`C | F G | C`) reads with the rule "chords share the bar evenly".
