# The song file format

Status: built, version 1 (2026-12-22, Task 174). Decides how a song is saved to a file, shared and
read back. Code: `app/src/lib/songFile/` (`write.ts`, `read.ts`, `deliver.ts`, `songFile.test.ts`).

## The choice

A song file is plain-text [ChordPro](../web/fmt-chordpro-implementation.txt), the ready-made format
for chord sheets. Its grids hold bars of chords, one cell per beat
([fmt-chordpro-grid](../web/fmt-chordpro-grid.txt)), and its custom `x_` directives may carry an
app's own data, which other programs must skip
([fmt-chordpro-custom](../web/fmt-chordpro-custom.txt)). So the same file opens in other chord apps
and can be read and edited by a person. Weighed and not taken: our own JSON (nobody else reads it,
and phones do not list `.json` among the files a web page may share,
[web-share-mdn](../web/web-share-mdn.txt)); iReal Pro's links (scrambled, no parts of our kind);
MusicXML (large, made for notes).

## An example

```
{title: Yöjuna}
{key: Gm}
{time: 4/4}
{tempo: 112}
{comment: Intro - A - B - A}
{x_tiluluuta_version: 1}
{x_tiluluuta_form: intro A B A}
{x_tiluluuta_styles: frame=pop A=pop B=pop}

{x_tiluluuta_part: A}
{start_of_grid: shape="4x4" label="A"}
| Gm . . . | Eb . F . | Bbmaj7 . . . | F/A . . D7b9 |
{end_of_grid}
```

- Each part is written once; `form` says the order they play in. The comment says it to people.
- A cell is a beat (two in a 6/8 bar); `.` holds the chord before.
- Note names are the English ones: B is the app's H, Bb is the app's B.
- Many songs in one file: `{new_song}` between them.
- The file is `<song name>.txt`, UTF-8: phones share text files.

| Line | Meaning | If missing |
| ---- | ------- | ---------- |
| `x_tiluluuta_version` | the format's version, a whole number | another program's file |
| `x_tiluluuta_form` | part ids in playing order: intro A B C D vali vali2 loppu | the grids in their order |
| `x_tiluluuta_part` | which part the next grid is | read from the grid's label |
| `x_tiluluuta_styles` | style ids: frame, A, B | the time signature's default |
| `x_tiluluuta_key: guessed` | the app found the key, the child did not choose it | the key is chosen |
| `x_tiluluuta_tempo: by-hand` | a style change keeps the tempo | the style sets it |
| `x_tiluluuta_mix` | drums, bass, piano, 0–10 | all normal |

## Versions

A bare version number only lets a reader refuse a file, so additions are made in a way that needs no new
version ([fmt-versioning-lowentropy](../web/fmt-versioning-lowentropy.txt)).

- A new optional line: no version change. An older app skips lines it does not know.
- A change that an older app would read wrongly: raise `SONG_FILE_VERSION`, add a step to
  `UPGRADES` in `read.ts`, and add a saved example of the new version to the test. Old examples in the
  test are never edited: files like them are on people's devices.
- A file newer than the app is refused with a message to update; it is never half read.
- A style the app does not have becomes the default style.

## Reading other programs' files

Files with grids are read: section labels (verse, chorus, bridge, säkeistö, kertosäe …) become parts,
the same bars twice become one part played twice, repeats and first and second endings are played
out, `%` and `%%` repeat bars. Unknown chords are left out and named to the user. Not read: lyrics
with chords over the words and no bars (`[C]Tuiki [G]tuiki`), since they do not say how long a chord
lasts.

## Sharing

On a phone the share sheet, when it takes a text file; else, and always on a laptop, a download.
Import adds songs as new ones with free names; nothing is replaced. Nothing goes to any server.
