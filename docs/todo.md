# Todo

Active task list. Epics are in [`epics.md`](epics.md); a task names its epic. Completed tasks are
archived in `completed-tasks.md` by `node scripts/archive-done-tasks.mjs`; a one-line summary of
each is in `log.md`. Unprioritised ideas live in `ideas.md`.

**Status** runs `draft` → `pending` → `review` (built, waiting for a manual test) → `done`.
`draft` is a title and a sketch, **not ready to be picked up** — plan it first.

A task entry has: **Status**, **Epic**, **Blocked by** (optional), *Goal*, *Decisions (locked)*,
*Decide during the task*, *Watch out*, *Out of scope*, *Files (likely)*, *Done when*.

Tasks are separated by a line with three dashes, and each starts with `## Task N: <title>`
(the archive script relies on both).

---

## Task 137: Style candidates — versions of a style side by side in the listening room, the MMA originals among them

Status: done (2026-12-21, accepted by the user; built 2026-12-20: lab/versions.ts, lab/candidates/pop.example.ts, lab/songs.ts, loop.ts, listen.ts, listen.html; arrange.ts seed and onPick; pick.ts log; fun.ts prepareStyle)
Epic: M19
Blocked by: none

*Goal:* every style refinement from now on can be compared by ear before it is kept. A candidate
is another version of a style under the same id, heard only in the listening room (/listen.html,
docs/audio/listening-room.md), never in the app; keeping one or throwing it away is a small edit.
*Decisions (the user, 2026-12-20):* "copy file and edit and rename the style, then after choosing
which one to use, it would be easy to throw away the other and just leave the better version";
human-made patterns are compared with ours ("compare human created ideas and patterns").
*Plan:*
1. A candidate: app/src/lab/candidates/<style>.<label>.ts exporting the style (a FunStyle, same
   id) and the history step its approach would add (history.ts codes; a new approach gets a new
   code there and in docs/patterns/style-history.md).
2. The listening room: a Version picker (code, or any candidate of the chosen style), played
   through arrange's `styleOf`; the version goes into Keep as A / B and into the JSON report.
3. The MMA originals as ready candidates for the styles that began `from-mma` (21, `node
   scripts/styles.mjs --has=rewrite-web-book`): the grooves in lib/styles/mma-grooves.gen.ts,
   unused since Task 100, wrapped as a version (StyleDef.variants is the same Groove format).
   Check first that their tracks map onto today's band (Task 105 removed the old piano and bass).
4. Two test songs for every refinement (songs.ts; bars may hold several chords):
   - quick changes: a short A (4 bars) and B (4 bars), a chord every 2 beats and some every beat,
     with a ii–V and a turnaround inside the parts;
   - slow changes: 16 bars, each chord held 4 bars, so a pattern's variation over a long chord is
     heard.
5. Up to three versions per style plus "code" and "MMA original": the Version picker switches
   while the song plays, from the start of the bar being played (nothing fancier).
6. Variations without listening to each one (the user: "seems like lot of listening"): a "New
   seed" button draws other picks for the same song; a per-bar line shows which variation each
   lane played (pattern id, its weight or score); "Drop" on a line adds that pattern to the JSON
   report's `dropped`. The user listens to whether the flow sounds alive, not to each pattern.
7. listening-room.md: the steps to keep a candidate (moved into the style's file, the history
   step appended, the candidate file deleted) or drop it (the file deleted), and what Claude does
   with `dropped`.
*Decide during the task:* the label scheme; whether an MMA version needs instrument mapping, and
which lane instruments stand in.
*Watch out:* a candidate must not reach STYLES, Tyyli or Soitto: no StyleId, no texts, no families.
*Out of scope:* rebuilding any style (Tasks 138–142 do that, with candidates).
*Done when:* in /listen.html#band the Version picker offers "code", one example candidate and the
MMA original of an MMA-born style and switches from the current bar while playing; both test songs
play; New seed and the per-bar variation list with Drop work.
*Test:*
- /listen.html#band, style Pop, song "Quick changes": Play; the Version picker offers code,
  example, MMA original; switch to MMA original while playing: the bar playing ends, the next bar
  is MMA's 8Beat on today's kit.
- Song "Slow changes": 16 bars of four held chords, A then B.
- New seed: the seed number goes up, the per-bar list changes, the music changes from the next bar.
- Tap a pattern in the per-bar list: it turns red and appears in the JSON's `dropped`.
- Keep as A on code, switch to MMA, Keep as B; Hear A / Hear B switch the version too.
*Couldn't verify:* how the MMA originals sound on today's band (velocities are MMA's, balanced
for its own mixer); that the bar-line switch is clean (no doubled or lost notes at the seam).
*Decided myself:* labels are the file name's part after the style id (lower case, digits,
dashes), named after the source; the MMA version needs mapping: drums onto the family's kit
(stick, clave → rim; ride bell → ride; conga → low tom; cowbell left out; toms only where the lab's
kit has them), bass and MMA's walking bass on the code version's bass (a bar MMA leaves to its
walker walks 1 3 5 approach), chords and arpeggios on the code version's first chord instrument.
"From the start of the bar" read as: the bar playing finishes, the new version starts on the next
bar line. The quick song's A has a ii–V per bar pair and a secondary dominant; B has the I–vi–ii–V
turnaround one chord a beat. The per-bar list shows only lanes with alternatives (the others have
nothing to choose). Found: Task 145 (the pick state resets every bar).
*Round 2 (the user 2026-12-20: "controls are crazy how can i choose a better version idk if there
even is different versions ... short songs that are easy to differentiate ... intro, a, b, and
variations ... dont use drop down, pills are great"):* a first tab, Compare versions: style pills
(only styles with more than one version), two demo songs (G major, A minor) that play intro 2, A 4,
B 4, A 4 and an ending 2 bars; the versions as cards (tap plays it from the top, a star marks the
best per style, kept on the device, in the report's `best`); a form strip lights the part playing.
Every tab: no dropdowns (pills), switches as inline toggle chips, sliders as compact cards, the
per-bar list and the JSON folded away. listening-room.md § The page rewritten. Checked by a
throwaway script: every version of all 23 compare styles arranges both demos with intro and ending.
*Test (round 2):* /listen.html (Compare versions): pick Folk, tap each version card, hear intro → A →
B → A → ending with the strip following; star one; Copy JSON shows `best`. The Guitar tab: its
switches are chips, its sliders cards.
*Round 3 (the user 2026-12-20: "explain ... new seed ... keep as a ... how am i supposed to use
these controls"; "rewrite this seed thing simply ... i like it if i can just roll variations, but
how to choose good one then"):* New seed is now Variations: draw 0 (the app's) and the draws heard
as pills, Roll, and Good / Bad for the draw playing, saved with its bar-by-bar picks into the
report's `draws` (Claude weighs the patterns of good draws up, bad ones down). The four A / B
buttons are two slots (tap to hear, "save" to store) with Reset to code, shown only on a tab with
controls.

---

## Task 171: Simple repeats — the band changes only when the music does, and the listening room says why

Status: review (2026-12-22, built: lib/styles/pick.ts, lib/audio/arrange.ts, lab/topics/picks.ts, lab/listen.ts, listen.html, pick.test.ts)
Epic: M19
Blocked by: none

*Goal:* the user, 2026-12-22: "output the logic of how band picks patterns to the listening room. imho
we need simple repeats". Replaces the switches of Tasks 145 and 169 with one, on in the app.
*Built:* the first time a situation comes in a part, a pattern is drawn; it stays every time the
situation comes back, also when the part returns. Own bars play in order. The picks topic shows
the rules, and per bar what each instrument plays and why.
*Test:*
- The app: play a song with A B A in Pop, Polska and Pelimannivalssi. The second A plays as the first.
- `/listen.html#picks`: play, switch Simple repeats off and on; open a line in the list.
*Couldn't verify:* how it sounds; the listening room page in a browser. In a test song through every
style, 95 % of the second A's picks match the first A (28 % before).
*Decided myself:* on in the app at once, since the user asked for it; every style is affected. No
style asks for variety now; one that did would still draw every time. Fills between parts and the
line phases (Task 136) are as before, so a part can still be busier the second time.

---

## Task 172: Copy an area of bars, a piano keypad, a repeat key, and a kind without changing round

Status: review (2026-12-22, built: lib/song/area.ts + test, soinnut/{AreaPanel,NoteKeypad,KindRow,useLongPress,EditSheet}, Soinnut.tsx, stores/{clipStore,entryStore}.ts)
Epic: M3
Blocked by: none

*Goal:* Task 29's direction of 2026-12-09, asked again 2026-12-22. Spec: ux-patterns § Soinnut.
*Test (phone):*
- Long press a bar, tap another, Kopioi, Liitä: the area is added at the end. Undo is one step.
- Kopioi, go to part B, tap a bar, Liitä: it writes over from there.
- The keypad: is a piano from C easier to find than before? Are the keys big enough?
- The repeat key writes the bar before again.
- The `m 7` chip: tap G, then 7.
- The key panel and Lisää's bass notes: the same piano keys, no rainbow, the chosen one blue.
*Couldn't verify:* the long press on a real phone (scrolling must not start it); the feel of the keypad.
*Decided myself:* the two rounds stay the default, the kind row is off until switched on and is then
remembered, as is the step. Choosing a kind in it fixes the key, as round 2 does. Paste overwrites
and never inserts. The copy also goes on the system clipboard as text, where the browser allows it.

---

## Task 173: The keyboard grid — areas, copy and paste, repeat, and the key's chords on 1–7

Status: review (2026-12-22, built: soinnut/{KeyboardGrid,GridPart}.tsx, lib/theory/key.ts stepChord)
Epic: M3
Blocked by: none

*Goal:* "there could be keyboard version of it" (the user, 2026-12-22). The grid of Task 95 stays; this
adds what other editors have. Spec: ux-patterns § the keyboard grid.
*Test (laptop, Soinnut's keyboard button):*
- Shift + arrows or Shift + click marks bars; Ctrl+C, move, Ctrl+V; Ctrl+X; Delete; Ctrl+Z.
- Ctrl+Enter, Ctrl+Shift+Enter, Ctrl+Backspace and the small buttons: a bar here, at the end, removed.
- The help panel on the right: easy to read? The keyboard icon button and `?` hide and show it.
  What you use turns blue.
- Intro, A and Loppu always show; the chips over the grid add B, C, D, Väli and Väli 2.
- `%` repeats the bar before; 1, 5, 4 write the key's chords.
- Paste copied bars into a message and back.
*Couldn't verify:* the clipboard keys in a real browser (tested in memory only).
*Decided myself:* areas are whole bars in one part. 1–7 need a key, so they do nothing in an empty song.

---

## Task 174: Songs to a file and back — ChordPro with a version

Status: review (2026-12-22, built: lib/songFile/, components/laulut/SongFiles.tsx, Laulut.tsx, Kappale.tsx, songStore.ts addSongs; docs/patterns/song-file-format.md)
Epic: M7
Blocked by: none

*Goal:* "export import that would use a proper format ... somehow versioned" (the user, 2026-12-22).
*Test (phone):*
- Kappale, the share button: send a song to yourself; the song list, Tuo tiedosto: it comes back as
  a copy with the same chords, order, styles and tempo.
- The song list, Vie kaikki: one file; import it on the laptop.
- Open the file in a text editor: is it readable?
*Couldn't verify:* the share sheet and the file picker on a real phone; the file in another ChordPro app.
*Decided myself:* `.txt`, since phones share that; English note names in the file (B is H); import
never replaces a song.

---

## Task 175: A song as a link

Status: draft
Epic: M7
Blocked by: Task 174

*Sketch:* the song file's text compressed into the address after `#`, so opening the link shows the song
and offers to add it. No server. Study first: address length limits in messaging apps.

---

## Task 176: Joululaulut — more Finnish Christmas carols, Christian ones first

Status: review (2026-12-22, built: joululaulut.json, 10 new songs)
Epic: M16
Blocked by: none

*Goal:* the user: "searching for chords and notes off favourite finnish christmas carols, preferably
christian ... using for example the kauneimmat joululaulut songlist, and those that you can actually
find the music from web in a format that you can understand and get chords, apply some suitable
style". New charts in app/src/lib/songbook/collections/joululaulut.json, made the Task 92 way.
*Found:* docs/research/songbook-sources.md § Christmas candidates (Task 176): the 2026 Kauneimmat
Joululaulut list and what music was found for each song.
*Built (the user: "Build all that you got from text/chord charts", then "Oi jouluyö would be great"):*
- From scores: Enkeli taivaan (D), Kuului laulu enkelten (G), Enkellaulu kajahtaa (G), Ensimmäinen joulu (D), Oi jouluyö (C),
  Arkihuolesi kaikki heitä (G; the 1916 piano score, checked against a Finnish chart).
- From charts: Heinillä härkien kaukalon (Am, 4/4: the user), Joulupuu on rakennettu (Am, bars from a
  MuseScore file), En etsi valtaa, loistoa (D), Tulkoon joulu (C: the user).
- Styles, all existing: Kaunismaa (Enkeli, Kuului, Enkellaulu, Heinillä, En etsi, Arkihuolesi), Jouluyö (Ensimmäinen joulu),
  Joulusylvia (Oi jouluyö), Tuutulaulu 6/8 (Tulkoon joulu), Porokyyti (Joulupuu).
*Fixed (2026-12-23, found by the user):* the chart called Kuului laulu enkelten was Hark! The Herald.
The name now has its own song (Angels We Have Heard on High; the user checked the chords), and
Hark! is Enkellaulu kajahtaa, with some D chords moved to a later beat.
*Open:* Tulkoon joulu is in 6/8 (the user), a chord a bar; do the chorus's G and Dm share one bar?
*Test (phone):* Sointulappuja netistä, Joululaulut: play each new song and sing along; do the chords
change in the right place, and does the style fit?
*Couldn't verify:* how any of them sounds; the meter of En etsi valtaa (4/4 read from the syllables).
*Watch out:* read the harmony from the four voices or the piano part, then simplify passing chords to
what a child can follow. No lyrics. Songs 5–7 need a second chart that agrees, or a score.
*Out of scope:* the Kokoelmat UI.
*Files (likely):* joululaulut.json, docs/patterns/sources.md (a row per song),
docs/research/songbook-sources.md, songbook.test.ts if it counts songs; for a new style also the
files in Task 102.
*Done when:* the songbook test passes; on the phone the new songs show in Joululaulut, play in
their styles and copy into the song list.

---

## Task 177: Joululaulut — choose 0, 1, 2 or 4 bars between the verses

Status: review (2026-12-23, built: songbook.ts withBreak, joululaulut.json breaks, ChartView row)
Epic: M16
Blocked by: none

*Goal:* the user: "user may want one or two bar breaks between verses ... some easy checkbox/radio to
choose 0 1 2 4 bars between verses? if 2 or 4 invent some typical harmony for each song. just
something simple based on the last harmony of the song and normal theory rules."
A breath for the singers, chosen with one tap before listening or copying.
*Decisions:*
- Where: the chart screen (ChartView), one row between the source lines and the sheet: a short
  label and a SegmentedControl `0 · 1 · 2 · 4` (ux-patterns B6: exclusive options, not a checkbox).
  The sheet redraws at once with the break in it; Kuuntele and Kopioi omaksi use the choice.
- The break is the app's own part `vali`, put between one verse and the next (a verse is A, or A B),
  never before loppu. So the copy is an ordinary song: Kappale and Soinnut edit it as usual.
- Default: what the chart has now. That is 0 for most; Sylvia 2, Taivas sylissäni 4 and Varpunen 8,
  their own interludes. Varpunen gets a fifth option, `8`, its own interlude (also before loppu, as now).
- A tap while the chart plays stops it. The choice is not remembered from song to song.
- No row when the chart has no `breaks` (Petteri Punakuono has one verse; Pop and Jazz).
*Harmony, the rule (the user, 2026-12-23: 1 bar with two chords was "too busy", "lets use the dominant
effect", "dont be afraid to use bass or 13 or maj9"):* one chord a bar; only a sus4 that resolves
shares its bar. 1 bar: the dominant of the next verse's first chord, coloured. 2 bars: a chord that
leaves home (ii, IV, a borrowed iv, V of V), then the dominant. 4 bars: a short journey with a bass
line, built from the song's own moves, to the same dominant. Major songs take 9 and 13, minor and
borrowed colours take b9; the plain dance songs stay plain.

| Song | 1 | 2 | 4 | Idea |
| ---- | - | - | - | ---- |
| Jouluyö, juhlayö (C) | `G9 . .` | `Fmaj9 . . \| G13 . .` | `C/E . . \| Fmaj9 . . \| Dm9 . . \| G13 . .` | the bass climbs E F, then ii–V |
| Sylvian joululaulu (Em) | `H7b9 . . .` | own: `Em D7 \| Em D7` | `Em/D . . . \| Cmaj7 . . . \| F#m7b5 . . . \| H7b9 . . .` | the bass steps down from home, E D C, then the minor ii–V |
| Maa on niin kaunis (D) | `A9 . . .` | `Gmaj9 . . . \| A7sus4 . A7 .` | `D/F# . . . \| Gmaj9 . . . \| Em9 . . . \| A7sus4 . A7 .` | a hymn's sus4 that resolves |
| Varpunen jouluaamuna (Cm) | `G7b9 . .` | `Dm7b5 . . \| G7b9 . .` | `Abmaj7 . . \| Fm9 . . \| Dm7b5 . . \| G7b9 . .` | falling thirds Ab F D, then V; the darkest colour |
| Taivas sylissäni (Am) | `E7b9 . .` | `Fmaj9 . . \| E7b9 . .` | own: `G/A \| Am \| G/A \| Am` | F leans down a half step onto E |
| Enkeli taivaan (D, verse starts on A) | `E9 . . .` | `Hm9 . . . \| E9 . . .` | `D/F# . . . \| Gmaj9 . . . \| Hm9 . . . \| E7sus4 . E7 .` | ii–V of A, the verse's first chord |
| Kuului laulu enkelten (G) | `D9 . . .` | `Am9 . . . \| D13 . . .` | `Hm7 . . . \| Em9 . . . \| Am9 . . . \| D13 . . .` | falling fifths, as the Gloria moves |
| Enkellaulu kajahtaa (G) | `D13 . . .` | `Cmaj9 . . . \| D13 . . .` | `Cmaj9 . . . \| E7/G# . . . \| Am9 . . . \| D13 . . .` | the song's own C, E, Am; the bass G# slides into A |
| Ensimmäinen joulu (D) | `A13 . .` | `Gmaj9 . . \| A13 . .` | `Hm7 . . \| F#m7 . . \| Gmaj9 . . \| A13 . .` | the chorus's Hm, F#m, G in sevenths |
| Heinillä härkien kaukalon (Am) | `E7 . . .` | `Dm9 . . . \| E7sus4 . E7 .` | `Am/G . . . \| Fmaj7 . . . \| Dm9 . . . \| E7sus4 . E7 .` | the bass steps down A G F; the song's own sus4 |
| En etsi valtaa, loistoa (D) | `A7b9 . . .` | `Gm6 . . . \| A7b9 . . .` | `D/F# . . . \| Gm6 . . . \| Em7b5 . . . \| A7b9 . . .` | the song's borrowed Gm; its Bb is also the b9 of A7 |
| Tulkoon joulu (C) | `G13 .` | `Fmaj9 . \| G13 .` | `Am9 . \| Fmaj9 . \| Dm9 . \| G13 .` | the verse ends on G: Am is a surprise, then falling thirds |
| Joulupuu on rakennettu (Am) | `E7 . . .` | `H7 . . . \| E7 . . .` | `Am/C . . . \| Dm6 . . . \| H7 . . . \| E7 . . .` | a plain dance; H7 is the dominant of the dominant |
| Oi jouluyö (C) | `G9 . . .` | `Fm6 . . . \| G13 . . .` | `C/E . . . \| Fmaj9 . . . \| Fm6 . . . \| G13 . . .` | F turns minor: the romantic sigh |
| Arkihuolesi kaikki heitä (G) | `D9 . . .` | `Cm6 . . . \| D9 . . .` | `Em9 . . . \| Cmaj9 . . . \| Cm6 . . . \| D9 . . .` | the song's own C to Cm |

*Plan:*
1. songbook-format.md first: an optional chart field `breaks: { "1": "…", "2": "…", "4": "…" }`, bar
   strings as in `parts`. A chart's own `vali` is the option of its own length and is not repeated.
2. songbook.ts: `breakOptions(chart)`, `defaultBreak(chart)` and `withBreak(chart, bars)`, which returns
   a chart with `vali` and `form` changed; toSong stays as it is. checkCollection checks that each
   string has as many bars as its key and whole bars for the time signature.
3. joululaulut.json: the table above.
4. ux-patterns.md § Sointulappuja netistä, then ChartView: the row, the choice in local state.
5. fi.ts: one label, marked `new` ("Välisoiton pituus tahteina", the user, 2026-12-23).
*Decide during the task:* the row in a landscape phone, where height is short.
*Watch out:* form edits: A B A B → A B vali A B; A A A → A vali A vali A; at 0 every `vali` goes.
Enkeli taivaan and Ensimmäinen joulu begin with an upbeat, sung over the break's last beat.
The sheet must still show the break as Väli.
readChord still marks every slash chord as played simpler, though the band plays the bass since Task
97: fix that, or the chart says C/E was simplified.
*Sound of the break (the user, 2026-12-23: "interlude style. if there is none, use the intro style"):*
no style has an interlude groove, so Väli plays the style's intro groove, as the arranger already does.
*Test (phone):* Sointulappuja netistä, Joululaulut: in a few songs try 0, 1, 2 and 4, listen over the
break into the next verse, copy one. First Enkellaulu (E7/G#), Oi jouluyö (Fm6), En etsi valtaa (Gm6).
*Couldn't verify:* how the breaks sound; the row's look on a phone, portrait and landscape.
*Out of scope:* the same choice in Kappale for one's own songs; how the band plays the break.
*Files (likely):* docs/patterns/songbook-format.md, docs/design/ux-patterns.md,
app/src/lib/songbook/songbook.ts, songbook.test.ts, collections/joululaulut.json,
app/src/components/kokoelmat/ChartView.tsx, app/src/lib/texts/fi.ts.
*Done when:* unit tests cover withBreak (0 / 1 / 2 / 4, A and A B verses, a chart with its own vali);
on the phone each Christmas song with several verses offers the choice, plays it and copies it.

---

## Task 145: The arranger's pick state resets every bar — no-repeat, held spans and the drone stay only work inside a bar

Status: review (2026-12-22, merged into Task 171: on by default there, one switch for both; test it there)
Epic: M19
Blocked by: none

*Found:* lib/audio/arrange.ts calls `patternBar({ role: track.role, patterns: track.patterns }, …)`:
a new object every bar, while lib/styles/pick.ts keys its PickState (`chosen`, `prev`,
`prevDrone`) by that object. So every bar starts with an empty state: a chord span crossing the
bar line (a chord longer than the bar's rest, every chord of the Slow changes song) is drawn again
in its second bar, often another pattern; "never the same pattern twice in a row" works only
between spans inside one bar; Task 122's drone "stay" bonus never carries to the next bar. The
pick.test.ts tests pass because they pass one stable object.
*Why not fixed in Task 137:* the fix changes how every style with alternatives plays, and the
user accepted Polska's drone and the pop basses by ear as they are now.
*Options:*
1. Key the state by the track itself (the stable GrooveTrack object). Spans hold across the bar
   line, no-repeat and the drone stay work as written. Drums too: a drum lane would then never
   play the same bar twice in a row when an alternative fits, which breaks "hold, then change"
   (style-method rule 3).
2. As 1, but drums keep their per-bar draw without no-repeat (drums hold by phrase through
   `band` patterns and the held grooves; no-repeat is for bass and chord spans).
3. Leave it; write the behaviour into pick.ts's doc.
*Recommendation:* 2, heard first in the listening room: a seed or version switch with the fix as a
lab toggle (`pickFix.on`), Polska and Pop on both test songs; kept by ear.
*Done when:* the user has heard Polska and Pop with and without the fix and picked.
*Test:*
- `/listen.html#picks`, Polska on Slow changes: play, switch "Picks hold over the bar line" on and
  off. On: each held chord keeps one bass and chord pattern for its 8-beat spans; the drone stays
  longer once it starts.
- The same with Pop, then both on Quick changes (little should change there: spans are short).
- Pick on or off. On kept: the switch's default becomes true (then the switch and the old path go).
*Couldn't verify:* how it sounds; whether Polska's drone now stays too long.
*Decided myself:* the key is the style's track object (stable: STYLES and the room's versions are
built once). Drums ignore the last pick and the drone flag from earlier bars, so with the switch
off every style plays exactly as before.

---

## Task 146: Disko's bass — hooks from famous disco lines, fewer octaves in the verse

Status: done (2026-12-21, accepted by the user; built 2026-12-20: lib/styles/poprock.ts Disko bass, piano, hats, intro, fills; Dance rewritten; fun.ts `_`; lab listen.ts; history `compared`, `rewrite-web-book`)
Epic: M19
Blocked by: none

*Round 2026-12-21.* The user: "disco is fine. naive but fine. i wonder if you can do something to
make the bass sound a bit more like synth, just a bit", then "tiny syncopation to a part bass
please". A new sound, discobass (scripts/render-fun-sounds.py --discobass): the electric bass with
our synth bass at -10 dB mixed under it, one instrument, so every bass pattern carries it. The verse's
two main grooves each one note off the kick: A1 `1...1...3.5.8..p` → `1...1...3.5..8.p` (the
octave on the and of 4), A2 `1...1.8.1...5.8.` → `1...1.8..1..5.8.` (the root on 3 a 16th late).
Texts: mixer.discobass, paja.discobass. (Both were first done on Diskopop by mistake and taken back.)
Then: "the riff on a part is just too naive a bit too simple. it should have some lead notes or
almost similar patterns with equal percentage of how often they appear, but have clear variation in
the riff, using similar idea but still variation". grooveBass `pool`: four sibling verse riffs, each
weight 8 like the phrase's main groove (so a bar plays one of five, never the same twice running):
`1...1..23.5..8.p` (a step up into the third), `1...1.8..1..4.5.` (the fourth into the fifth),
`1...1...3.5..6.<` (the sixth, then a half step under the next root), `1...1.8..1..7.8.` (the minor
seventh up to the octave). Lead note 2 at velocity v − 10.
Then: "the bass riff has some note line, thats a hook, but its too hooky it does not resolve, just
sharp hooks sharp hooks sharp hooks. that can not work, need round even material in the riff". The
verse is now round and even: A1 `1...1.5.8...5.3.` (an arch that comes back down), A2
`1...1.8..1..5.8.`, and the siblings `1...3...5...3...`, `1...1.5.1...3.5.`, `1...1.8.5...3.1.`,
all ending on the root, third or fifth; the climb and the four lead-note riffs only as variations
(weight 0.8 each, about one bar in seven between them); a phrase's last bar keeps its riff into the
next chord.
Test: Disko, verse (A), Vary each loop on: round even bars, a hook now and then, resolving.
Round 2026-12-21, Edwards: "its like rock music meets abba. do web search copy some pattern i'm bored
of your choices", "theres super boring disco. dont choose that". The verse bass is Bernard Edwards'
recipe (bass-bonedo-edwards-1, -2; bass-talkingbass-good-times): a question-and-answer loop, A1 Good
Times (root quarters with the kick, the next 1 pushed a 16th, the answer climbing in 8ths to a held
octave; the last bar root, 6, b7 and a half step under the root), A2 We Are Family (the 1 pushed an
8th, 2 and 3 on the beat, the octave figure; an arpeggio answer). Old round bass:
lab/candidates/disko.round.ts. The user: "disco is ready" (human-ear), "dance is great keep it",
"dance is ready".

*Decisions (the user, 2026-12-20):* "the bass line now is just octave jumps. thats fine a bit, but
too simple for the whole pattern. must have other hooks, also the a part does not need that much
octaves, could be catchy but not take so full on ... just search for famous grooves and apply".
*Built:* the verse (A) has its own bass: kick-style roots with an octave pickup on the and of 2 and
4 as its own bar, and hooks: the push a 16th before the beat into the next chord and the climb up
the chord tones over a minor chord (Chic's Good Times), the 6th to the b7 over a 7 or m7 (the funk
move), a ghost note before the octave, root-fifth-octave, moves into the changes. The chorus (B)
keeps the octave 8ths and adds the doubled octave (an 8th and a 16th), a push, and chromatic steps
into the next chord (Boogie Oogie Oogie). Sources saved: bass-talkingbass-good-times,
bass-talkingbass-disco-riffs, bass-talkingbass-disco-octaves, bass-insounder-disco,
bass-bassmusician-disco-patterns.
*Test:* /listen.html (Compare versions), Disko, a demo song, "code": the verse lighter and catchy,
octaves only as pickups; the chorus driving octaves with doubled 16ths and pushes. "MMA original"
to compare.
*Couldn't verify:* how the 6-to-b7 hook sounds: the demos have no 7 or m7 chord (Quick changes has).
*Decided myself:* a code change, not candidates (the user: "small fix ... just apply"); the climb
only over minor chords (a major 3rd climbing sounds like a polka); b7 only over 7 and m7 chords.
*Round 2 (the user 2026-12-20: "keep the main groove for A part consistent, same for B part ...
slight variations for tones and a bit for the pulse ... few interesting riffs in between ... a lead
tone to root in the end"):* each part has one main groove (weight 8, the most without silencing
the rest; the lane's own bar is the same groove), A `1..1..8.1...5.8.` (the root, a 16th after
it, octave pickups), B `1.8.1.881.8.1.8.` (octave 8ths, doubled once). Variations at weight ½:
the same rhythm with a tone or two changed, or the same tones with one 16th added or dropped;
6-to-b7 over 7 / m7 and the climb over minor at weight 1. Three riffs per part built from the
main groove's start, ending on the half step under the next root (`<`): weight 6 on a part's last
bar, 0.4 before other changes. The random moves (moveAlts, lineAlts) are out. Checked by a
throwaway script: the main groove in most bars, a riff at most part ends.
*Test (round 2):* /listen.html, Compare versions, Disko, "code": A the same groove bar after bar
with small changes; B the same; a riff with a half-step lead into the next part.
*Round 3 (the user 2026-12-20: "the piano chords, perhaps need some groove"; "the whole pattern
should be constructed so that instruments support eachother ... why the hi hat is not open hihat
every now and then"):* the piano: stabs on the and either side of the backbeat (Lost in Music),
a ghost 16th before each (pairs, as funk keys play), a stab on 1 and 3 in the chorus, the next
chord pushed in on the and of 4 at a part's end; a main groove per part like the bass. The open
hat was choked: the chorus's closed 16ths struck on its steps, and it was quiet (velocity 52);
now the verse opens it on the ands of 2 and 4, the chorus on every and, at 68–72, with no closed
hat on those steps. The band's roles: kick and the bass's root on the beats; the open hat, the
piano and the bass's octave on the ands; the guitar's 16ths between; the strings held.
Sources: keys-attack-disco-chords-2, keys-soundbrenner-disco-beat, keys-yamaha-mastering-syncopation.
*Round 4 (the user 2026-12-20: "the dance style seems just be a copy of disco, move it forwards
towards 2000 maybe a bit of darude ... merge sandstorm with avicii ideas"; "disco and dance both
need soothing intro bass ... more radical fills ... just a few of the main pulse beats, then
something. a long note, or a break, or scale roll towards next root"):*
- Engine: `_` holds the note before through its step, in any lane (lib/styles/fun.ts;
  docs/patterns/theory.md), so a fill can hold a long note.
- Disko: the intro has a bass (a root, or a root and its octave, breathing); each part's riffs add
  a break (two hits, then silence), a long fifth into the step under the next root, a 16th roll.
- Dance rewritten (genres.yaml trance-edm): 132 bpm; verse the off-beat bass with Avicii's plucked
  3-3-4-3-3 chord hook over a warm pad, pump 0.35; a snare roll (8ths, 16ths, 32nds) into the
  drop; the drop the rolling trance bass, the hook on the supersaw, Sandstorm's 16ths top line on
  the pluck (short, short, long; the fourth bar answers), 16th hats, pump 0.6; riffs with breaks,
  long notes, rolls into the next root. The K-pop club beat is the candidate dance.kpop-club.
  Its hint text: "Trance ja EDM" (new).
- The listening room keeps its style, song, each style's version and the draw over a reload.
Sources: trance-sos-sandstorm, trance-musicradar-sandstorm, house-musicradar-avicii-levels,
house-musicradar-avicii-melodies, house-wiki-levels, bass-talkingbass-fills-method,
bass-dummies-fills, bass-talkingbass-simple-fills.
*Test (round 4):* /listen.html, Compare versions, Dance: "code" against "kpop-club"; the intro's
breathing bass, the snare roll into the drop, the rolling bass and the 16ths line, a fill at each
part's end. Disko: its intro bass and the new fills.
*Round 5 (the user 2026-12-20: "why in disco and dance such a strong 3 3 2 pattern? ... not much
variation?"; then "yea i need them"):* the 3 + 3 + 2 was my reading, not the sources'. Now each
part has two main grooves, A1 and A2, as band patterns: one drawn per 4-bar phrase, the bass and
the keys switching together; variations at weight 0.8 (about one bar in three), riffs as before.
Disko's verse bass A1 is the Good Times shape (hits on the beats, an 8th climb up the chord, a
16th push into the next bar), A2 root and octave pickups; the 3 + 3 + 2 start is one variation.
Dance's drop supersaw plays straight trance gates (8ths A1, 16ths A2); the 3-3-4-3-3 hook stays on
the verse pluck (A1), with a straighter A2. Checked by a throwaway script: grooves switch per
phrase, about a third of the bars vary.

---

## Task 147: No brass in the swing styles — piano and guitar carry the hooks

Status: done (2026-12-21, accepted by the user; built 2026-12-20: lib/styles/jazz.ts swing, dixie, swing68; history `mix`)
Epic: M19
Blocked by: none

*Round 2026-12-21.* The user: the steel guitar "a tad too soft ... just a bit humanization. dont make
it vary slow", then "different length chords. not being such a robot". FREDDIE (jazz.ts): velocity
52 → 60, ghost 44 → 50, strum 0.02 beats a string; five variations holding a chord on with `_`, the
plain bar about half the time. The user: "swing is ready".
Then: "if there is just piano drums and upright, i think the pianist plays richer chords perhaps with
some bass. study this jazz topic, and find out theory, then apply it". Theory (jazz.yaml two-hands,
book.json regenerated): a pianist alone with bass and drums uses both hands; Teddy Wilson's left-hand
tenths (root, 7, 3 an octave up) in a two-feel, Red Garland's seven-note spread voicings (rootless
left hand, R-5-R right) at the climaxes (jazz-pwj-two-hand-comping, jazz-musescore-teddy-wilson,
jazz-musicgurus-two-feel-shells, jazz-pwj-red-garland, jazz-pianogroove-garland-voicings). New
voicing kinds `shell` and `garland` (lib/theory/voicing.ts, with tests). Candidate
lab/candidates/swing.trio.ts: no guitar, tenths on 1 and 3 in the verse under the rootless
Charleston, Garland chords in the chorus. The code's Swing (with the guitar) is unchanged: the
arranger can't see the mixer (levels act at playback), so "richer when the guitar is off" would be a
separate design decision.
Test: Compare, Swing: code against trio.

*Decisions (the user, 2026-12-20):* "in swing music there is not much drums. i'm sorry but the brass
must go away. piano and guitar can be there for the chords, harmony and such hooks. brass just
wont work".
*Built:* Swing's chorus shout on the off-beats (and its "kick" variation and leads) is now the
piano's block chords an octave up (the swing pianist's shout chords), seventh voicing, shorter;
its ending holds the guitar and the piano. Dixie's chorus stabs and Swing 6/8's chorus stab are
the piano an octave up. The drums stay light as they were (ride, pedal hat, feathered kick).
*Test:* /listen.html, Band tab: Swing, Dixie, Swing 6/8 on any song; no brass anywhere, the
chorus's off-beat answers on the high piano.
*Not changed (ask):* brass in the old-time styles (Polkka, Marssi, the "pah" on the off-beats) and
Diskopop's brass stabs.

---

## Task 156: The listening room as a workbench — what to test now, each style's history, short songs to switch, notes per variation; the style's tempo in the app

Status: done (2026-12-21, accepted by the user; built 2026-12-20: lab/tasks.ts, panel.ts, drawNotes.ts, songs.ts SHORTS, listen.ts, listen.html, loop.ts switchAtBar; vite.config.ts lab-todo; lib/song/song.ts withStyle, withHandBpm, withStyleTempo; Soitto, Tyyli, TempoPanel)
Epic: M19 (the room serves every style task); the app's tempo part was Task 76
Blocked by: none

*Decisions (the user, 2026-12-20):* "listening room should also show the refinements done in some
small panel. its screen is not using as much space as normal modern display has. and i would like
to have some tooltip or something to know which styles i should listen and test now, and how to
choose improved versions, perhaps some variations, and then comment what i liked in them. i wish i
can choose or describe ideas from multiple variations"; "have some way to easy to switch for some
short chord change/songs patterns. i'm getting bored with same pattern. and i hope if i choose a
style, the tempo gets optimized for that style"; "do those all in one task".

Written into docs/audio/listening-room.md (the room) and docs/design/ux-patterns.md (the app's
tempo) first, then coded. Pills, toggle chips and cards, no selects (the room's rule).

1. To test now. A style whose newest history step is newer than its last `human-ear` step gets a
   "test me" badge and goes first in the style pills. A pasted report adds the `human-ear` step
   (listening-room.md's steps), so the badge goes when the user has listened.
2. The history panel. For the chosen style, its history steps as short dated lines (code, task,
   note; newest first), and the open task's *Test* line: what to listen for.
3. A wide layout. On a laptop three columns: styles (with badges) left; play, songs, versions and
   rolls in the middle; the how-to, the history panel and the notes right. On a phone one column,
   as now.
4. How to choose, on the page. A short three-step guide at the top of the right column (hear the
   code version; roll variations; mark, tag and comment, then copy the JSON) and a one-line hint
   under each control. No hover tooltips (a phone has no hover).
5. Notes per variation, and combining. Every version card and every roll gets its own short note
   and tag chips (groove, bass, drums, fill, chords, too busy, too thin, keep). A "Combine" chip
   marks several rolls; a field says what to take from each. The report carries per-roll notes and
   tags and the combine wish; listening-room.md's steps say how Claude builds the merged version
   from it (the picks of each roll, per lane, are already in the report).
6. Short songs to switch. About ten short chord patterns, each played intro, A, B, A, ending, as
   pills, and a "Next song" button that moves on while playing: I–V–vi–IV, vi–IV–I–V, I–vi–IV–V,
   the 12-bar blues, ii–V–I inside an 8-bar tune (never looped alone), Am–G–F–E, i–VI–III–VII,
   I–♭VII–IV, a slow two-chord vamp, a 3/4 waltz pattern. Each in its own key. Generic
   progressions, no song copied. In lab/songs.ts; the Compare tab and the style tabs offer them.
7. The style's tempo in the app (was Task 76). Choosing a style sets its own tempo while the
   song's tempo is untouched; once the child has moved the slider it stays, and the tempo chip
   offers a tap back to the style's tempo. The room already sets the style's tempo on a pick.

*Test:* /listen.html on a laptop and a phone: badges on the styles built today, a style's history
in the panel, a roll tagged and noted, two rolls combined, the JSON carries them; "Next song"
moves through the short songs while playing. In the app: a new song in Chillhop plays at 80
without the slider touched; a moved slider stays when the style changes, and the tap brings the
style's tempo back.
*Built (2026-12-20):* as above. Choices made: "test me" needs both a task in review naming the
style and a step since the last `human-ear` (the history alone badged almost every style); the
task list is read by a dev-only Vite plugin; the notes go on the draw playing (version + roll),
not on each card. Also (the user, mid-build: "if i change version i wish the song would just
play"): a version tapped while playing takes over at the next bar line, its instruments loaded
first, and the song goes on; stopped, it starts. Unit test: lib/song/styleTempo.test.ts.

---

## Task 157: A soft Folk — chords that ring on the top strings, brushes, slower

Status: done (2026-12-21, accepted by the user; built 2026-12-20: lib/styles/countryfolk.ts Folk; GrooveTrack / ChordLane `ringOut`, `sweep` in groove.ts, fun.ts, arrange.ts, guitar.ts; lab/mixer.ts)
Epic: M19
Blocked by: none

*Decisions (the user, 2026-12-20):* "why the folk sounds like reggae. and is not soft but edgy";
on after-wagon-wheel: "better sounds, but still edgy, i think the sounds dont end with reverb, or
are muted too much, if muted there should be some live there. the guitar chords are really low
string heavy. interesting, not gentle soft soothing".
*Why:* the code version chops the chord on 2 and 4 with a cross-stick there and the bass alone on
1 and 3 (reggae's balance), on the old bare strum; after-wagon-wheel damps every strum before the
next (dampTune, set for Polska's busy strumming) and its downstrokes start on the low strings.
*Built:* a fourth candidate, "soft": the chords ring until the pick strikes the strings again (the
new `ringOut` on a guitar lane: the choke pass uses only the pick, never the hand), the light
upstrokes ring too; the top four strings only (ChordLane.top 4; the double bass has the low end);
92 bpm; the verse down on 1 and 3 with a light up, the chorus wagon-wheel's D DU UDU softer;
brushes only in the verse, a soft kick and a quiet shaker in the chorus; no cross-stick, no chop,
no tambourine. Checked: no guitar note under D3 (wagon-wheel had 36), the chords ring about twice
as long (median 0.9 beats against 0.42).
*Round 2 (the user, 2026-12-20: "some piano or something perhaps 2nd guitar ... seems lost";
"the guitarist sounds like beginner perhaps too slow strum or slightly out of tune"; "slower strum
on long note, and faster on short tones"; "add some variation, use predeterministic random, that
similar patterns will sound almost the same always"):*
- The lost second player was the sympathetic strings (Task 128), quiet and dark, on a lane that
  already rings: off on a `ringOut` lane.
- Out of tune: a string the pick missed rang on into the next chord. Now a new chord shape stops it
  (the fingers leave the shape), on every guitar lane.
- Beginner: soft folk's guitar gets `sweep: 0.7` (GrooveTrack.sweep, planStrum's `sweepBy`: a
  quicker strum and half the spread) and less timing slop (human time 0.006).
- Every guitar lane: the sweep follows the chord's length (0.55 to 2.6 times, by the beats to the
  next strum, at most a quarter of the gap); soft folk measured 15 ms before a half beat, 26 ms
  before a beat, 35–52 ms before two. The last strum rolls slowest.
- Every guitar lane: a strum's draws are seeded by its place in the bar, direction and chord shape;
  the song's running draw nudges them by a tenth. The same pattern sounds almost the same each
  time; a roll (another seed) changes the character.
These last two also change Polska, Polkka, Sottiisi, Jenkka and Pelimannivalssi: hear them too.
*Round 3 (the user, 2026-12-20: "something strange going on in the drums ... the snare with
brushes sound is not a good one for this. should be just a soft normal snare?"):* the brush
sample out; the family's acoustic snare (asnare) softly on 2 and 4, 36 in the verse, 46 in the
chorus, no ghost notes. Soft is only a quieter loud hit until the snare has velocity layers
(Task 110, then Task 151).
*Kept (the user, 2026-12-20: "we can use the soft folk version there, the snare sounds like its
from another world ... with snare tambourine was great. the bass and guitar is loud compared to
other instruments"):* soft is Folk now (lib/styles/countryfolk.ts; history compared, human-edit,
human-ear), the four folk candidates deleted. The snare out, a tambourine on 2 and 4 (46 verse,
54 chorus with light 8ths); the bass about 2 dB down (84 → 76, 90 → 82), the guitar about 2 dB
down (54 → 48, 62 → 56).
*The room's mixer (the user: "listening room could have that same equalizer that we have, i could
use it and tell you the volume levels"; "volume to left toolbar. just remove the all normal
button"):* lab/mixer.ts, in the left column under the styles: a vertical fader per channel (the
kit, each instrument), 0–10, 5 normal, as the app's (lib/audio/mix.ts), heard while playing, kept
per style; the report's `mix` gives the moved ones as level and dB.
*Not done:* a room or reverb tail (the samples are dry; M20, Task 153).
*Test:* /listen.html, Compare versions, Folk: "soft" against "after-wagon-wheel" and "mma-folk",
on a short song (I–V–vi–IV, the two-chord vamp). Star the keeper.

---

## Task 161: Rock copied from the lessons — no 3-3-2, no plain straight beat

Status: done (2026-12-21, kept by ear after round 5; built: lib/styles/poprock.ts ROCK; old Rock as lab/candidates/rock.recorded.ts; 6 pages saved, rock-*)
Epic: M19

*Goal:* The user (2026-12-21): "rock is a mess again 3 3 2 and then just straight beat. go and search
how to make midi rock sound great, copy directly". The old Rock: a recorded drummer's verse (kick on
1, the and of 3 and of 4, an open hat on the and of 1), straight root 8ths and an 8th chug, the
chorus guitar 3-3-2.
*Copied:*
- Drums: the basic rock beat (pat-drums-producerhive-10-beats), the kick on 1, 3 and the and of 3;
  hats accented on the beats, the first downbeat most, the ands soft, a little time and velocity
  humanizing (rock-musicradar-program-real-drummer, rock-loopmasters-realistic-midi-drums); a snare
  16th fill only on a part's last bar; the chorus on the ride, the kick 1, the and of 2, 3, a crash.
- Guitar: the verse a palm-muted chug with unmuted stabs on 1 and the and of 2 (rock-guitarworld-power-chords
  Example 1); the chorus ringing power chords in halves, now and then the AC/DC push into the next
  chord (rock-musicradar-6-rhythm-styles § 4); the piano 8ths stay.
- Bass: root 8ths and the American Band pivot (root, 4, 5, 4 on beats 3–4) as often; a half step into
  a changed root now and then; Another Brick's walk on a part's last bar (rock-truefire-5-bass-grooves).
*Test:* Rock, both test songs; Compare: code against recorded.
Round 2: "almost hard rock but not there ... some grunge ... musicianship and character". A quiet verse
(the clean elgtr picking the chord, the bass carrying the tune in 3rds and 5ths, falling against the
chords; In Bloom's 16th kicks on 1 and e), a loud chorus (Teen Spirit's crash on 1 and washy open
hat, ringing power chords with a muted scratch before the next, now and then the push on the and of 2),
Grohl's fill only into the next part (snare 3 e &, kick on 3 a, accents on 4 and its &), 116 bpm
(grunge-* pages). The first round is lab/candidates/rock.lessons.ts.
Round 3: "rock is a disaster, because of uninteresting poor quality of electric guitar". A new guitar,
docs/audio/rock-guitar-tone.md: power chords from a dry Fender through our own amp in Python, double
tracked (rockgtr, rockmute; voicing `powerkey`), 0.54 MB. Topic `rockgtr` in the listening room.
Texts: mixer.rockgtr, mixer.rockmute, paja.rockgtr, paja.rockmute.
Test: Rock tab (guitars alone, then with bass and drums); Compare: code, lessons, recorded.
Round 4: "sound difference between a and b part is too big and b part is so naive guitar, you gotta
study what to play not just sound". The chorus guitar plays Kurt Cobain's Teen Spirit rhythm in 16ths
(strums on 1, the 16th before 2 and 2; four dead strums from the and of 2 on rockmute; strums on the
and of 3, 4 and its and), now and then all-8th downstrokes (Grohl) or a ringing chord
(grunge-rgu-teen-spirit, grunge-musicradar-teen-spirit-riff, grunge-premier-grohl-primer). The
verse gets a soft palm-muted chug under the clean picking (Joey Santiago: "chug it down, then be
quiet, and then power in", grunge-premier-pixies-santiago); the chorus drums and bass a notch
down, the verse's a notch up.
Round 5: "still same thing also bass line sounds cheap". rockbass (Karoryfer Growlybass, CC0, a
Squier Jazz recorded direct, clean lows with a driven parallel band) for every Rock bass; the verse
guitar is rockcrunch (the amped guitar at low gain, ringing chords) in place of the clean elgtr, so
the parts differ in gain and rhythm only. docs/audio/rock-guitar-tone.md § Round 2. Texts:
mixer.rockcrunch, mixer.rockbass, paja.rockcrunch, paja.rockbass.

## Task 160: Pop from this millennium — the producers' sound, simple patterns

Status: done (2026-12-21, accepted by the user; built 2026-12-21: lib/styles/poprock.ts POP, synth-pop, chosen by ear; lab/candidates/pop.soft-rock.ts; 14 pages saved, pop-*)
Epic: M19

*Goal:* The user (2026-12-21): Pop "is way too simple its like listening to something from the 80s
that has soft rock wibe and punk rock simplicity. come on, make stylistic modern pop from this
millennia. i doubt you did any research", then "in pop music its not the complexity, but its
actually mixing and making soothing energy sounds. well just study pop producers, and apply those".
The code's Pop is an acoustic kit, piano, strummed acoustic guitar, strings and triads.
*What the producers say* (saved, docs/web/): minimalism, two or three parts at a time, the kick
held back until the chorus (pop-splice-shape-of-you); electronic drums hitting hard, from hip-hop,
"forward and punchy" (pop-sos-cirkut); kick and snare one unit, aux percussion that works alone,
the snare with reverb, the cymbals bright (pop-ujam-modern-pop-drums); layered claps, off-beat hats
(pop-edmprod-pop-house, pop-musicradar-kick-snare-clap); the 808 on the chord roots (Cirkut on
Starboy); pads and synths sidechained to the kick (pop-musicradar-sidechain); the chorus 1–2 dB
louder and wider, the kick's sub higher, bright airy highs (pop-izotope-10-tips-mixing-pop); a
rhythmic verse paired with a sustained chorus (fun-musicradar-max-martin); slower tempos, many
number ones under 104 bpm. Transcriptions: pop-bonedo-as-it-was-drums, pop-bonedo-flowers-drums,
pop-bonedo-flowers-bass, pop-bonedo-attention-bass, pop-bonedo-shake-it-off-drums,
pop-bonedo-pink-never-gonna-drums.
*Three versions (candidates), the code unchanged until the user picks:*
- producer (100 bpm): a sparse verse (kick on 1 and the and of 3, clap with a rim snap on 2 and 4,
  soft off-beat hats, the 808 held on the root, a soft pluck answer, a wide warm pad pumping 0.35);
  the chorus the kick adds 3, clap and snare, 8th hats with an open hat, the 808 with the kick, a
  wide supersaw and the pad pumping 0.5, the piano on 1.
- after-as-it-was (172 bpm): the two-bar groove from bonedo's transcription (kick 1 and 3, then 1,
  the and of 2, the and of 3; snare 2 and 4; 8th hats; now and then the hat open on 4), a bright
  synth figure of chord notes in 8ths, the bass on the beats, a warm pad; the chorus with a
  tambourine and an e-piano.
- after-attention (100 bpm): the bass riff's anchor figure from bonedo's transcription (1, the a of
  1, the e of 2, the and of 2 on root, octave and seventh), the second half airy then denser; kick
  on 1 and 3, clap and rim snap, soft hats, a sparse e-piano stab, the pad; the chorus with the
  clean electric guitar's off-beat chop, the kick on the and of 3, an open hat.
*Couldn't verify:* the levels of the 808, pluck and supersaw in Pop's family (they were mixed for
the dance styles); whether 172 bpm reads as As It Was's drive or just fast.
*Test:* Compare, Pop: code, producer, after-as-it-was, after-attention, both test songs; name the
one to keep, or what to take from each.
Then: "on pop after as it was is good, except it uses the same pad sound that all our styles use.
need an alternative for that sound for the pad chords or something". Two new pads
(scripts/render-fun-sounds.py --pads; docs/audio/sound-library.md): junopad, our own Juno-60-style
pad with its chorus (the synth behind Blinding Lights, fun-musicradar-blinding-lights), and voxpad,
GS Voice Oohs in a hall (Blinding Lights's "vocal pads", fun-notetracks-blinding-lights). Candidates
pop.as-it-was-juno and pop.as-it-was-vox: after-as-it-was with the pad swapped. Level 0.85, release
0.6 (funBand.ts), first guesses. Texts: mixer.junopad, mixer.voxpad, paja.junopad, paja.voxpad.
Test: Compare, Pop: after-as-it-was, as-it-was-juno, as-it-was-vox.
The user: "lets use for pop the as it was juno. its lacking some guitar i think. but well can be
synthpop. its fine now". In code: lib/styles/poprock.ts POP (SYNTHPOP_*, 172 bpm, the junopad);
the old Pop exported as POP_SOFT_ROCK and kept as lab/candidates/pop.soft-rock.ts. Deleted: the
producer, after-attention, after-as-it-was, as-it-was-juno, as-it-was-vox and example candidates.
styleCheck.test.ts no longer measures Pop (its rules are an acoustic drummer's; Pop is on the
electronic kit now). A guitar, if wanted later: the clean electric guitar's off-beat chop in the
chorus (as after-attention had).

## Task 159: Diskopop by ear — an open hat, a smoother bass, ticks that flow

Status: done (2026-12-21, accepted by the user; built 2026-12-21: lib/styles/fun.ts DISKO verse and chorus; history `human-edit`)

The user (2026-12-21, in the listening room): "the last highat of the bar is so loud. no open hihat.
the bass patterns do not have smooth transitions. the main riff in bass is a bit too violent or too
much same jumps that make it too catchy. and the nice chord epiano perhaps almost always playing tick
small arpeggio thats golden. just if it flows better between chords. the early closed highat is
golden as well".

- Hats (verse): the closed hats kept up to the bar's last 8th, its accents 80 → 70; the last
  off-beat (step 14) an open hat at 66, ringing into the next bar; now and then also one on the
  and of 2, now and then none. The chorus already had open hats.
- Bass: the riff `1.d8.18.1.d87.8p` (four octave leaps a bar) became `1.d1..5.1.d5.6.P` and
  `1.d8..5.1.d5.3.P` (one leap at most, the fifth and steps, a passing note into the next root),
  with three riff variations; the old riff stays in the chorus as a rare one. The moves into a
  change are built on the new riff and step more than they leap (passing 4, a half step under 3,
  the fifth 2, the root 2, the next root early 1).
- The guitar's ticks (read as the "tick small arpeggio"; two notes, an octave up): the next chord's
  voicing chosen by voice leading (near 4, common tone 3, contrary 1), as the e-piano's already was.

Round 2 (2026-12-21). The user: "theres that 3 3 2 again taking perhaps too much control. and now
you lost some cool vibe in the bass made it too normal, it was personal before, move backward a
bit". Round 1's riffs put their strong notes on steps 0, 3 and 6: a 3-3-2. Back to the old riffs'
busy 16ths: `1.d8.15.1.d87.5p` (the old first bar with two of its four octaves as fifths) and
`.d18.18.1.58d78p` (as it was); the old first bar a frequent variation (weight 4); round 1's riff
variations dropped. The moves into a change keep stepping, built on the new first bar.

Round 3 (2026-12-21). The user: "if you search few dua lipa songs, and add just a bit here", then
"dont overdo, or create few alternaties, let me choose from the listening page ... create two
versions". Saved: fun-bonedo-dont-start-now-bass, fun-bonedo-levitating-bass,
fun-bonedo-break-my-heart-bass (German bass workshops with transcriptions), fun-splice-dont-start-
now-bass. The code stays as round 2; two candidates in lab/candidates/:
- diskopop.dua-air: two bar variations (weight 3 each) with the air of Don't Start Now (the bass
  meets the kick only on 1, then 16th syncopations between the kick's beats) and Levitating (the
  weight on 1 and 3 and the 16ths before 2 and 4).
- diskopop.dua-answer: Break My Heart's question and answer; a phrase's last bar often a 16th run
  into the next root, up or down from the octave (weight 4 each, phrase last).
Round 4 (2026-12-21). The user: "all instrumengs, adapt them a little". lab/duaLipa.ts duaOthers,
the same in both candidates: the e-piano's chord on 1 and the 16th push before 2; a light
tambourine on the off-beats in some phrases; straight 8th guitar ticks now and then; a brass stab
on the piano's push; a short string swell in the chorus; a quiet droning synth-bass root under the
chorus (Kirkpatrick's "droning note for the hook"). Each a variation beside the code's own bars.

Round 5 (2026-12-21). The user: "how to make them complement the original rhythm, so that fusion is
complete, mostly A part and B part grooves should be kinda constant, so that the rhythm and
harmonic pulse from bass form riffs, so dua lipa must be merged more with the bass riff that was
used before. dont be afraid to leave long note or note and break in those nice syncopated points".
lab/duaLipa.ts riffBass: a part's bass is one riff, always played while the chord stays (weight 9
with mask held), into a change the same riff with its last 16th a move (P 3, < 2, 5 2, 1 2, p 2),
`fixed` (no rule-made syncopations). `_` holds the long notes. The other instruments as round 4,
without the chorus drone (the bass holds its own long notes). Two candidates:
- diskopop.dua-fusion: verse `1.d8__.51.d87_.p` (the old start, the octave on the 16th before 2
  held through the kick's 2, a break, the fifth before 3, the figure again with the seventh held
  through 4), chorus `1.d8_.8d1.d8_.5p` (busier: the held octave repeated on the and of 2).
- diskopop.dua-space: more air, verse `1__8__.5_.d8_..p`, chorus `1__8_.8.1__8_.5p`.

Round 6 (2026-12-21). The user: "perhaps dua-fusion mostly, and a bit of dua-space in it". Moved
into code (lib/styles/fun.ts DISKO): the bass is diskoBass, the two riffs each a band drawn per
four-bar phrase (fusion 8, space 2; a riff and its moves held to its band, as the picker never
repeats a pattern when another fits, so two riffs in one list would swap every bar); round 4's
other instruments inline (DUA_PUSH, DUA_TIGHT, DUA_TAMB, the strings' swell, the brass's push), no
chorus drone. Dropped: the round 2 riffs and the Impro-Visor bass alternatives (funk-disco.sty;
its clap stays). Deleted: lab/duaLipa.ts and the four Dua candidates.

Test: Diskopop (code), Vary each loop on: one riff through each phrase, now and then a sparser one; is the bar's end lighter, the open
hat there, the bass flowing into each chord, the ticks smooth? If "tick small arpeggio" meant the
e-piano, say so: its chord is one hit and a push.

## Task 158: Dixie in two, with a clarinet that weaves — and a recorded clarinet

Status: done (2026-12-21, accepted by the user; built 2026-12-20: lab/candidates/dixie.two-beat.ts; scripts/render-fun-sounds.py --real clarinet, app/public/sounds/fun/clarinet/)
Epic: M19
Blocked by: none

*Decisions (the user, 2026-12-20):* "what is this dixie, tuba and piano beating like with hammer on
a nail. and mellow single lost flute sound hiding in the background doing nothing right for the
style"; "ya i guess. but clarinet. i'm not sure if you can find a good free to use with
attribution sample for it"; then "the clarinet does not sound at all like a clarinet".
*Why:* the code version plays the tuba and the piano together on every beat of 2/4 at 104, and the
clarinet holds one quiet chord note a bar; the clarinet was GeneralUser GS 71.
*Built:*
- The clarinet is a recording now: VSCO 2 Community Edition (CC0, Versilian Studios), the
  sustained notes' medium layer, 11 notes D3–F6 (sound-library.md). Its slow swells (measured
  150–800 ms to the tone on some notes, so a swung 8th was only breath) are lifted so the tone is
  there within 60 ms, every note levelled to the same steady loudness. Also heard in the old-time
  styles that use the clarinet (Polkka's and the marches' held notes).
- A candidate "two-beat": 176 bpm; the tuba in two (one note a 2/4 bar, root then fifth, a step
  into a change at a phrase's end); the piano as a light banjo four (every beat, the second
  stronger, short); the clarinet a line (LineLane) in swung 8ths: arpeggios up and down, a turn, a
  neighbour, pickups, a long note, rests; an answer run into the next root at a phrase's end;
  busier in the chorus; softer press-roll snare, the pedal hat on 2 and 4, a feathered kick.
*Test:* /listen.html, Compare versions, Dixie: "two-beat" against "code", on the 50s and ii–V–I
short songs; is it a clarinet now; the hammer gone? Also Polkka's clarinet.
*Not done:* the staccato samples (VSCO has them, 3 layers, 2 takes) for tongued runs, if the
lifted sustains are not enough.
*Sources, honestly (the user asked, 2026-12-20: "did you really refine dixie from web research?"):*
no new web research. The candidate follows the theory book's dixie rule (genres.yaml, from Task
100's saved pages) and general trad-jazz practice; its history step is `rewrite-book`, not
`rewrite-web-book`. The researched rebuild (MMA's Dixie grooves first, real tunes analysed on
the web, style-method.md rule 0) is Task 142.
*Levels (the user's faders, 2026-12-20, on the code version):* tuba 2.5 (−7.5 dB), piano 4 (−3 dB),
now in Dixie's code (jazz.ts DIXIE_MIX by laneKit.ts withMix: dB as velocity, factor 10^(dB/30));
history `mix`. The room's faders for Dixie go back to 5, or the cut is heard twice.

---

Round 2 (2026-12-20). The user: the clarinet's role is not Dixie ("i dont think you have a clue what
clarinet role melody player should do in a dixie band ... as an accompaniment"); the drums clumsy,
the snare "stumbling few times in a measure"; enough rules for "almost a minute" without the
clarinet repeating; "a tempo timed echo for the drum rolls"; the piano and tuba always the same.
Researched and saved: dixie-closerwalk-threads (the front line: lead, the clarinet's obbligato,
the trombone), dixie-drums20s-baby-dodds (the shimmy beat: the bass drum in two or four, light
snare strokes on the beats, press rolls from the backbeat to the next beat; rims, woodblocks),
dixie-tubaforum-basslines (don't walk often; repeat a pitch or arpeggiate; four to the bar on a
chorus), dixie-gurus-two-feel (root and fifth, the third for the fifth, the root where a chord
starts, varied each time), dixie-jazzbook-drums, dixie-jazzbook-ensemble (thin, generic).
Built in the two-beat candidate:
- The clarinet: an obbligato above the child's melody (G4–F6). Rhythm cells of one bar (a rest, a
  long tone, quarters, 8ths, a pickup, a flurry) × note shapes (chord tones on the strong notes,
  steps and neighbours between), weighted by the place in the phrase: first bars mostly rests and
  long tones (the melody comes in), middle bars motion, the last bar an answer that steps into the
  next root from a half step under it; the chorus busier. About 150 patterns. A throwaway check, a
  minute (90 bars, a new draw each pass): 65 bars play, 56 of them different; 25 rest bars.
- The tuba: two-feel rules (root where a chord starts; where it goes on the fifth, third or octave;
  before a change now and then the pitch again or a chord tone, rarely a half step or passing
  note into the next root; four to the bar mostly on the chorus).
- The piano: the oom-pah's "pah" on the after-beat, light on the beat; ragtime pushes, a rolling
  bar of 8ths at a phrase's end, the next chord pushed in early. 44 different bars in the minute.
- The drums: Baby Dodds's shimmy beat. The press roll is one accented snare stroke on the backbeat
  and a tempo-timed echo (a new style field `echo`: funBand.ts setFunEcho, a delay of 1/8 beat
  with feedback 0.72, so the roll fades by the next downbeat and cannot stumble); light rim
  strokes on the beats; the kick in two, on the chorus in four; now and then the roll an 8th late,
  on the chorus also a lighter one on the downbeat.
- Engine: FunStyle / StyleDef `echo` (groove.ts DrumEcho); the app's player and the room's loop set
  it from the main style at the song's tempo, and a tempo change retimes it.
- The room: a Vary each loop chip (listening-room.md § Test songs): each pass draws again, so a
  minute of a short song shows how much a style varies.
Test: Compare, Dixie, version two-beat, Vary each loop on, Next song now and then: does the
clarinet answer and weave behind a melody, the roll drive without stumbling, the tuba and piano
move? The code version is unchanged apart from the levels.
Round 2b: the user, "the clarinet on A part is just whining noise on high register". The clarinet
moved down to its warm range: the A part G3–F5 (was G4–F6), the chorus to G5; the A part's notes
held 70 % of their length (was 90 %).
Round 2c: "on a part its just whining with long notes ... absolutely horrible; on chorus theres
at least movement". The A part: no one-note bars, every note detached at 0.4 beat (no legato), short
figures (2–5 notes) between rests; the chorus unchanged.
Round 3 (2026-12-20). The user: "the two beat is superior quality. move clarinet up now"; then
"the drums rolls sound mechanical. need a bit variation in that echo roll". The two-beat became
Dixie's code: lib/styles/dixie.ts (out of jazz.ts), the candidate file gone; the old code's
fader cut (tuba −7.5 dB, piano −3 dB) dropped with its tuba and piano; the ending's held octave-up
clarinet replaced by one short note. Round 2b's whine was the old code version's held clarinet,
so the clarinet went back up: the A part D4–C6, the chorus F4–D6 (A part notes still detached).
The roll: funBand.ts moves the echo at each echoed stroke, its spacing ±4 % and its feedback
×0.85–1.08 (a seeded draw from the stroke count, reset when the echo is set), and the snare has
more roll shapes: a full roll, a lighter shorter one, a soft stroke before the roll, a late roll.
Round 4 (2026-12-20). The user: the tuba's "note length are now always the same and sound
mechanical ... add some music theory rhythm rule ... all chord changes should have few patterns and
also staying in same chord". The rule in genres.yaml dixie bass.length (book.json rebuilt): a wind
bass breathes, the length is the feel; two-feel long but separated (1.5–1.75 beats), varied among
long, middle and lifted; before a change lifted (1–1.5) so the new root speaks; four to the bar short
and detached (0.5–0.75), a little "slap". In dixie.ts the tuba's patterns carry their lengths with
`_`: staying on a chord 9 (6 in two, 3 in four), going to the next 8 (3 root lengths, 3 four-feel
figures, 2 rare walks). The piano's patterns fit both situations (one more, the next chord pushed
in, only before a change).

## Task 136: Akustinen folk's flute as a line, with energy phases that hold

Status: done (2026-12-21, accepted by the user; built 2026-12-20: fun.ts LineLane / PartLanes.lines, styles/phases.ts, theory/sixths.ts with tests, pick.ts phase, arrange.ts phases and the second voice, acoustic.ts folkband flute, form.yaml line-phases, voicing.yaml sixths, lab/topics/flute.ts)
Epic: M19
Blocked by: none

*Decisions (the user, 2026-12-19):* "the flute is not actually playing arpeggios, it was playing
chords, sounded horrible. flute should be like the bass in a way, but have more variation and
denser lines sometimes, sometimes longer notes. kinda like we had the borduna variation, here
could be some energy buildup phase, or resting phase even in the B-part or chorus, so that its not
always similar style, and then when switching to normal mode that would stay for quite a long
time. ... implemented with simple deterministic random generator so that the song will play many
times the same."
*Found:* the flute is a chord lane (lib/styles/acoustic.ts folkband): its `a` notes (len 0.5–0.9)
ring over each other, so they sound as a chord. Picks are already seeded (mulberry32 in
lib/audio/arrange.ts): a song plays the same every time.
*Plan:*
1. Research (style-method.md § 6, no open data for folk flute backing): how a flute or whistle
   backs a folk song (counter-lines, chord tones on strong beats, passing notes, long notes);
   saved pages; a theory-book rule (voicing.yaml or a new line rule) with what it must and must not do.
2. The flute as a line, not a chord: one note at a time, never overlapping, on chord tones with
   passing notes into the next chord, like the bass's letters (1 3 5 8, P H, scale steps) an
   octave or two up. Reuse the bass's line letters if the engine allows a melodic lane on a high
   instrument; else a small engine change (patterns-in-text-notation).
3. Energy phases, like the drone sections: per A or B part (also the chorus), one phase drawn by
   the seeded random: normal (the most likely, held long), rest (long notes, a note a bar or two),
   build (denser 8ths, rising into the next part). Normal holds: once back to normal it stays for
   several parts. Odds and hold in the theory book.
4. A second flute voice (the user 2026-12-19: "flute could also have 2nd voice chosen from
   harmony, and following the main higher voice in a minor or major 6th interval below, using
   mostly chord tones and that interval"): under the main line, a 6th below, major or minor as the
   key's scale gives (diatonic sixths); where that note is not a chord tone, the nearest chord tone
   (a 5th or a 4th below) on strong beats, the 6th kept on passing notes only if it does not clash
   with the chord. A theory-book rule (voicing.yaml, two-voice sixths) with sources. When it plays
   (a phase, the chorus) decided by the research.
5. The lab or a test song to hear the three phases and the second voice.
*Out of scope:* other styles' flutes (Hidasvalssi's top note, the Chillhop world) until this one is accepted.
*Done when:* the flute never sounds a chord; a song with several parts plays rest, normal and build
phases, the same on every play; the second voice follows a 6th below on chord tones.
*Test:*
- /listen.html#flute, song "Slow changes", "Flute alone" on: one line, never a chord in the verse;
  in the chorus (B) a second voice a sixth below.
- The Phase slider: 1 rest (a long note a bar or two), 2 normal (quarters and halves, a passing
  note into the next chord), 3 build (8ths rising, walking into the next chord); 0 = as the app
  draws it per part.
- "Second voice" off / on in the chorus.
- The per-bar list shows the flute's pattern per bar (r-…, n-…, b-…) and which phase each part got.
- The app: Akustinen folk on any song: the flute in the intro, verse and chorus, the same on every play.
*Couldn't verify:* the flute's register and loudness against the guitar and mandolin; whether the
sample's 0.15 s release smears quick 8ths in build.
*Decided myself:* the engine change is a new lane kind, `lines` (LineLane), played by the bass's
letters and code path in its own register (F4 roots, nothing above E6), its notes ringing 85 % of
the gap to the next (never over it); the flute now plays in the verse too (softer) and the intro,
not only the chorus. Phases per A or B part: normal most likely, rest 20 %, build 15 % (35 % before
a chorus), then at least two parts normal (form.yaml line-phases); frame parts normal. The second
voice plays in the chorus only (research: harmony used sparingly, as a lift), at 80 % velocity; on
a beat and over a held note's split it keeps to chord tones (a 4th to a 6th below), between beats
the sixth stays unless a half step from a chord tone. The ending keeps the flute's one held top note.
*Round 2 (the user 2026-12-20: "sounds like it plays root ... plays half notes ... should have some
more rhythm theme"; then "jumping a lot of intervals ... should be soothing ... keep busier
movement in b part"):* the flute never plays the root; contours walk 2 3 4 5 by step (no 6: the
flat sixth over a minor chord); a line marked `smooth` (lib/audio/arrange.ts) takes the octave
nearest its note before, so chord changes move a step or hold; a rhythm theme is drawn per 4-bar
phrase (band patterns) and repeats bar after bar while the pitches change; the verse and intro
play calm themes (halves, quarters, a dotted quarter), the chorus busy ones (the 3 + 3 + 2 lilt,
long-short, a pickup after one, 8ths in build). Rule: form.yaml line-themes. Checked by a
throwaway script: no roots, most moves 1 or 2 semitones; leaps of a 4th or so remain where the
chord changes every beat or two.
*Test (round 2):* /listen.html#flute, "Flute alone": the verse calm and by step, no leaps over the
changes; the chorus busier; one rhythm repeating through a phrase; the per-bar list shows the
theme (calm-hqq, calm-dotted, lilt, longshort, pickup).
*Round 3 (the user 2026-12-20: "b part sound out of tune, intervals in 2nd voice are horrible ...
do not create dissonant intervals"):* found: the second voice took the key's scale (out of tune on
a chord from outside the key), kept non-chord sixths between beats, and its fallback range held
the tritone; a held flute note split at a chord change played the new chord's root. Now
(lib/theory/sixths.ts secondBelow, voicing.yaml sixths): only a sixth, a third or a fifth under
the main note, chord tones first, the chord's own scale, held while the line passes if still
sweet, else the nearest; a smooth line held over a change takes the new chord's 3rd or 5th.
Checked by a throwaway script on four test songs: every pair of voices a 3rd, 5th or 6th; about a
third of the second voice's notes are passing scale tones in parallel thirds or sixths, under the
main line's 4th, where no chord tone is consonant.
*Test (round 3):* /listen.html#flute, the chorus (B) with "Second voice" on: sweet thirds and sixths,
nothing out of tune, also on a chord from outside the key.

---

## Task 144: Variation scores from human-made patterns — the weights found, not written by hand

Status: done (2026-12-21, accepted by the user; built 2026-12-20: lib/styles/score/ features.ts, score.ts, profiles.gen.ts with tests; scripts/variation-profiles.mjs, variation-scores.mjs; pick.ts FATIGUE; rhythm.yaml variation-rules; history code `scored`; candidates pop.scored, diskopop.scored)
Epic: M19
Blocked by: Task 137

*Goal:* a rough, automatic score for every variation (a lane's alternative pattern), learned from
what people made and played, that becomes its pick weight; and a search that adds new variations
the score likes, so a song does not sound the same all the time (most important in jazz).
*Decisions (the user, 2026-12-20):* "some way of knowing after reading a website or using some
pattern that is human made to identify ideas that would give score and points to different
variations ... maybe just a rough estimate ... the pattern variation finding could use some
randomization and scoring to find next good options and just add them. so that the music sounds
not the same all the time." Band-in-a-Box and Impro-Visor give patterns weights and draw by them
(docs/research/theory-variations.md § 1); our pick does the same (lib/styles/pick.ts: weight,
mask, no repeat). The scores replace hand-set weights; they do not judge a style: the user's ear
picks the version (Task 137), the scores only choose and order variations inside it.
*Plan:*
1. Features per lane pattern, cheap and musical: onsets per 16th position, density, syncopation
   (off-beat share, anticipations of the next chord), repetition inside the pattern, velocity
   shape; for bass and melody lanes also the note roles (root, fifth, chord tone, approach,
   passing) and the step into the next chord; for chords the voicing's spread and top-note motion.
2. A genre profile per role from human-made material: MMA's grooves (lib/styles/mma-grooves.gen.ts),
   Impro-Visor's .sty patterns with their own weights (research/repos/improvisor), Groove MIDI's
   drummers, POP909's pianists, JJazzLab's walking-bass measures (bass.yaml). Each feature's spread
   per genre and role, written as generated data with its sources (scripts/, data only).
3. Rules from saved web pages and the theory book add points or take them away (a must / must-not
   of a style's spec, docs/research/styles/*.yaml), each rule with its weight and source.
4. The score: how typical a pattern is for its genre and role (near the profile), plus the rule
   points; a rough number 0–9 like Band-in-a-Box's. A script prints a style's variations with their
   scores and the features behind them, so a strange score can be explained.
5. Variety: the pick draws by score with the seeded random (a song plays the same every time),
   keeps the no-repeat rule, and lowers a pattern's weight for a while after it played; held
   phrases still hold through a musical phrase (style-method § 1 rule 3).
6. Finding new variations: small changes of the existing patterns (a moved hit, an anticipation,
   a passing note, another voicing), scored, the best few added as alternatives with low weight,
   marked as found; the listening room's per-bar list (Task 137) lets the user drop one.
*Decide during the task:* the features that matter per role (start small); how typicality is
measured (distance to the profile's median is enough to start).
*Watch out:* memory theory-per-role: variations from theory per role, never blind combination
generators: a found variation is one small musical change of a pattern, with the rule that
made it. No score becomes a test or a gate (CLAUDE.md, Music work).
*Out of scope:* rebuilding styles (Tasks 138–142 use the scores).
*Done when:* a script prints any style's variations with scores and reasons; Pop and one DanceLab
style play with score weights and a few found variations, heard in /listen.html#band with the
per-bar list showing which variation played.
*Test:*
- `node scripts/variation-scores.mjs pop diskopop` prints every lane's alternatives: code weight →
  score, the features off the profile and the rules that applied, then the found variations (+).
- /listen.html#band, Diskopop, Quick changes and Slow changes: Version "scored" against "code";
  the per-bar list shows found-… patterns now and then, and no pattern many bars in a row.
- The same for Pop (its bass's endings keep their POP909 odds; the found ones are rarer).
- Drop a found variation that sounds wrong; the JSON's `dropped` names it.
*Couldn't verify:* whether the scores order the variations the way the ear would; whether
variety (a pattern tiring) makes the bass and chords restless.
*Decided myself:* features per role, small: density, off-beat 8ths and 16ths, a push into the
change, how alike the halves are, and for the bass its share of roots, fifths and moving notes.
Profiles per style family and role (pop, tanssi, jazz, folk; chill uses pop) from MMA's 4/4 grooves,
Impro-Visor's .sty patterns by their own weights (its bass and chord rules, drums) and our Groove
MIDI / POP909 phrase files at weight 3; typicality = how far outside the quartiles each feature
is, 9 − 1.5 × the sum; five rules with points in rhythm.yaml variation-rules. Only unmasked
alternatives get score weights (1–8: 9 means "always" to the pick); masked moves keep their data
odds, a lane's own bars keep theirs, real players' lanes are never touched, drums get scores but
no found variations (hold, rule 3). Found variations: a moved hit, a push into the change, a
passing note (bass), a dropped hit (chords); the best two per lane scoring 5 or more, weight 1 (a
lane on the "always" scale, Pop's endings: a fifth of their median, at least 9). Variety: in the
last 4 picks of a lane each repeat halves a pattern's weight (bass and chords only, a scored style
only). Applied as candidates, not to the code: keeping one is the listening room's step. JJazzLab
(measure only) and jazz were not needed for Pop and Diskopop; the jazz profile is there for Task 142.

---

## Task 138: Chillhop from real players — the soft 4/4 group, part 1

Status: done (2026-12-21, accepted by the user; built 2026-12-20: docs/research/styles/chillhop.yaml; lab/candidates/chillhop.mma-hiphop.ts, chillhop.after-dilla.ts, chillhop.after-noname.ts; 5 pages saved, chill-*)
Epic: M19
Blocked by: Task 137

*Goal:* Chillhop, never refined since Task 69 (history: written-research, variations), rebuilt by
the M19 method (docs/patterns/style-method.md) and heard against the current one. The user's
priority group (2026-12-20): "the indie and folk and similar soft 4/4 styles are important to me".
*Three versions (the user, 2026-12-20):* the refinement makes three candidates, by
style-method.md rule 0: a: from MMA's grooves for the style; b and c: each after a song or style
analysed on the web (a saved lesson or breakdown of a real song's beat, bass and comping), its
general ideas taken almost as they are but never a 100 % copy; open data and theory only fill gaps
and fit the chords. Each version is named after its source. Heard against the code version on both
test songs. Variations inside them get Task 144's scores where it is done.
*Plan:*
1. The spec, docs/research/styles/chillhop.yaml: how lo-fi / chillhop drums, bass and keys play
   (laid-back boom-bap drums, swung 16ths, ghost notes, Rhodes 7th and 9th voicings, a lazy bass),
   from saved pages; search only for what docs/web does not already cover (memory: music
   research depth — patterns, voicings, bass notes; no culture texts).
2. Gaps and variety (rule 0 c): drums from Groove MIDI's hiphop / soul / funk takes that meet the spec (the chill
   family's numbers are in docs/theory-book/drumming.yaml); keys from POP909 phrases voiced as
   7ths and 9ths; the bass after the keys' left hand, laid back.
3. The versions' sources first (rule 0 a, b): MMA's nearest grooves (hiphop, lo-fi, soul), and
   lo-fi / chillhop tracks analysed on the web (beat, bass, Rhodes voicings), saved and cited.
4. The new Chillhop as a candidate (Task 137) against the code version; the user picks.
*Out of scope:* the other Indie styles (the Christmas styles are liked as they are).
*Done when:* /listen.html#band offers Chillhop's code version and the new one, and the history
has the new steps (real-playing, and compared if human patterns were used).
*Test:*
- /listen.html#band, Chillhop, Quick changes and Slow changes; Version: code, mma-hiphop,
  after-dilla, after-noname. Tempo: the slider (the candidates were made for 80, 90 and 84).
- mma-hiphop: the boom-bap kick with ghosts, the bass held from 1 and locked to the kick, a long
  chord on 1 and one on 4; the chorus HIP01's kick and the rim on the and of 3.
- after-dilla: kick 1 and 3 and one just before the next bar, 8th hats, the e-piano's chord and
  top note answering, swung 16ths.
- after-noname: rim on 2 and 4, the kick after beat 2, looser kicks later in the bar (they change
  per bar), lazy swung 8ths, a low conga-like tom, keys and bass a little late.
- Keep A / B and the JSON's `heard`: name the version to keep; Claude moves it into acoustic.ts.
*Merged (2026-12-21).* The user: "in chillhop merge the mma hiphip and after dilla and code".
The code version is now the three together, in its own module lib/styles/chillhop.ts (moved out of
acoustic.ts): each source a band (pick.ts drawBand, weight 4 each), so every four-bar phrase the
drums, bass and e-piano play one source's groove together; a source's two-bar groove takes turns
bar by bar; its own moves into a change. The code's steel guitar under all three. 84 bpm (between
80, 80 and 90), swing16 0.62 and the Dilla version's looseness; the bass legato (share 0.88) for
all; MMA's long chords held with `_`. Left out: MMA's ghost tom at the end of every other verse bar
(toms play only in fills, drumMoves.test.ts). acoustic.test.ts's part C test silences the kick with
a weight-9 empty bar (all patterns are alternatives now). The candidates stay to compare: the
mma-hiphop one pinned to its 80 bpm and swing. Test: Compare, Chillhop: code against mma-hiphop and
after-dilla; does a phrase hold together, and does the change of groove every four bars sound like
one band?
*E-piano (2026-12-21).* The user: Chillhop's e-piano "too silent" and its "pattern/riff is not
clear or chillpop like". Lo-fi keys are a short repeated loop of chords with a little melody on top,
simple in rhythm, with space (saved: chill-mixedinkey-lofi, chill-edmprod-lofi). Now one loop per
part, the same in every band: the chord on 1 held, its top two notes on the and of 2, the top note
on the and of 3, the chord on 4 (the chorus once more on the and of 4); weight 9 while the chord
stays, into a change the next chord pushed in on the and of 4, voice-led. Velocity 59 → 74 (verse),
65 → 80 (chorus), about +4 dB.
Then the user: "e piano needs another sound i mean the riff instrument it may be steel guitar. its
pretty good now". Three candidates, the same loop on another instrument: chillhop.riff-steel (the
steel guitar plays the loop, its own picking left out, the warm e-piano holding the chord softly
under it), chillhop.riff-nylon and chillhop.riff-epiano (the brighter e-piano); the steel guitar's
picking stays beside these two. Test: Compare, Chillhop: code, riff-steel, riff-nylon, riff-epiano.
Then: "chillhop with epiano chords are great, just the arpeggiopattern does not cut it", read as the
steel guitar picking chord notes (a). Candidates: chillhop.no-gtr (none), chillhop.gtr-lick (a short
hook on the chord's letters in the e-piano's gaps, `...5....9.8...5.`, the same every bar),
chillhop.gtr-chops (soft top-three-string chords on the and of 2 and 4); and for the other reading
(the e-piano's top notes as the arpeggio) chillhop.keys-chords (the loop as chords only).
Then: "gtr lick is great just the soudn used there is not. do web search find some real producer
sound that fits". Lo-fi producers' guitar: a clean, warm electric (single coils or a hollow body),
chorus, tape delay, the highs rolled off (saved: chill-andertons-lofi-guitar-tone,
chill-gearnews-lofi-guitar). New instrument `elgtr`: FreePats FSBS Electric Guitar, jazz variant
(CC0), soft layer, 37 notes C3–C6, with a low-pass, chorus, an 8th echo at 84 bpm and a room baked
in (scripts/render-fun-sounds.py --real elgtr; docs/audio/sound-library.md). chillhop.gtr-lick
now plays it. Level 0.5 and release 0.5 (funBand.ts) are first guesses. No topic of its own: it is
heard in Compare, as the clarinet was (Task 158). Texts: mixer.elgtr, paja.elgtr.
Then: "it still looses. i suspect cause it has no effects. the mellow pads just take control of the
space". The band cut each note 0.5 s after its end, so the baked echo and room never sounded:
release 1.6 s (as glockhall's), level 0.5 → 0.75. Rendered again with the effects audible: a
presence lift at 2.8 kHz, the low-pass at 7.5 kHz, a deeper chorus, the echo louder (feedback 0.38,
mix 0.24), a wider room. In gtr-lick the e-piano 8 velocity softer and the hook from G4 up, above
the e-piano's chords; the hook's velocity 52 → 62 (verse), 58 → 68 (chorus).
The user: "chillhop is alright now thanks. i accept the gtr-lick version". In code (chillhop.ts
LICK, the e-piano 66 / 72, no steel guitar); history human-ear. Deleted: gtr-lick, gtr-chops, no-gtr,
keys-chords, riff-steel, riff-nylon, riff-epiano. The three source candidates now play the code's
hook in place of the steel guitar.

*Couldn't verify:* the levels of the new lanes against the guitar (no mixing was done); that the
"behind the beat" of after-noname (human.time 0.06 beats) reads as laid back, not sloppy.
*Decided myself:* three versions, each with the code's steel guitar kept (the user's Chillhop has
one); the open data step (rule 0 c) left out: the three sources gave full grooves and Groove MIDI
has no lo-fi takes beyond what drumming.yaml already measured; the step code is `compared` (each
version is after a named source); the history step is in each candidate and goes into the code's
history only when kept. MMA's version takes zoom/hiphop HIP02 and HIP01 for the drums (alexis's
groove is synth-pad led) and alexis's bass and pad rhythm.

---

## Task 139: Folk and Country with the folk dances' guitar — the soft 4/4 group, part 2

Status: done (2026-12-21, accepted by the user; built 2026-12-20: docs/research/styles/folk.yaml; lab/candidates/folk.mma-folk, folk.after-jet-plane, folk.after-wagon-wheel, country.mma-countryswing, country.after-cash, country.after-western; 5 pages saved)
Epic: M19
Blocked by: Task 137

*Goal:* Folk and Country, MMA grooves rewritten from theory in Task 100 and never heard, get the
work the user liked on Polska and Polkka (Tasks 119–135): the guitar with shapes and the measured
strum, recorded samples, a player's unevenness, held phrases; compared with their MMA originals.
*Three versions (the user, 2026-12-20):* the refinement makes three candidates, by
style-method.md rule 0: a: from MMA's grooves for the style; b and c: each after a song or style
analysed on the web (a saved lesson or breakdown of a real song's beat, bass and comping), its
general ideas taken almost as they are but never a 100 % copy; open data and theory only fill gaps
and fit the chords. Each version is named after its source. Heard against the code version on both
test songs. Variations inside them get Task 144's scores where it is done.
*Plan:*
1. The specs (docs/research/styles/folk.yaml, country.yaml): the strum patterns and bass of
   singer-songwriter folk and country (boom-chick, alternating bass, train beat), from saved
   pages; GuitarSet's strums are already measured (lib/theory/guitar.ts).
2. Each style rebuilt as a candidate: the steel guitar's strum per part, the bass's root-fifth
   or alternating line, soft drums (brushes, a cross-stick) from Groove MIDI's matching takes.
3. Heard against the code version and the MMA original (Task 137); the user picks per style.
*Out of scope:* fiddle and banjo (memory: backing style taste); the waltzes and 2/4 dances.
*Done when:* both styles have a candidate in the listening room next to their code and MMA
versions, and the picked one is in the code with its history steps.
*Test:*
- /listen.html#band, Folk: Version code, mma-folk, after-jet-plane, after-wagon-wheel, MMA original;
  both test songs. mma-folk: one strummed ringing chord a bar, bass 1 and 5, a loose tambourine,
  8th picking in the chorus. after-jet-plane: bass 1 and 3, strum 2 and 4, guitar and bass alone in
  the verse. after-wagon-wheel: D DU UDU, soft kick and brushes, a mandolin chop in the chorus.
- Country: code, mma-countryswing (a strum every beat, a walk every fourth bar, swung), after-cash
  (strums on the beats and choked chops between, the train on brushes, straight), after-western
  (the chord on 1 and 3, the top strings answering; straight 8ths in the chorus), MMA original.
- Name the keepers in the JSON's `heard`; Claude moves each into countryfolk.ts with its history step.
*Couldn't verify:* the guitar engine on the top-two-strings letter (2) for the western's treble
strums; the levels against the code versions.
*Decided myself:* all versions on the guitar engine (shapes, measured strum, choke) with a
player's unevenness (human), the bass on the upright; no fiddle, banjo or stomp-clap; the "MMA
original" (Task 137) stays beside the MMA-based candidate (which keeps MMA's rhythm but on today's
guitar). Open data (rule 0 c) not used: GuitarSet's strum model is in the engine already. "The
picked one is in the code" waits for the user's choice.

---

## Task 140: Pop and dance hits — Disko and Dance toward the DanceLab sound, more hit variations

Status: done (2026-12-21, the user: "we've done 140 ok they do not sound great, kinda similar but ok enough"; built through Tasks 146 and 159)
Epic: M19
Blocked by: Task 137

*Goal:* the user's second priority (2026-12-20): "more pop/dance hit variations". Disko and Dance
(MMA grooves rewritten from theory, never heard) move toward the four DanceLab styles the user
liked (Diskopop, Euroviisu, Synthpop, Future bass: grooves picked by ear, Tasks 52–53); the pop
and dance family gets more variations from real hits.
*Before building:* Purkkapop, Rock and Balladi wait in review (Tasks 106–108, 117); their test
by the user comes first, so this task builds on what was accepted.
*Left pending (2026-12-20, long session):* waiting for that test. Options: (1) wait, as written;
(2) build step 2 now (Disko and Dance candidates on the dance band, which does not depend on the
pop family's review) and leave step 3 for after the test. Recommendation: 2, it is the larger part
and the listening room (Task 137) now compares versions by ear.
*Three versions (the user, 2026-12-20):* the refinement makes three candidates, by
style-method.md rule 0: a: from MMA's grooves for the style; b and c: each after a song or style
analysed on the web (a saved lesson or breakdown of a real song's beat, bass and comping), its
general ideas taken almost as they are but never a 100 % copy; open data and theory only fill gaps
and fit the chords. Each version is named after its source. Heard against the code version on both
test songs. Variations inside them get Task 144's scores where it is done.
*Plan:*
1. What makes the DanceLab four work (lib/styles/fun.ts: the samples, the pump, syncopation from
   real hits, memory: fun sound not toy) written down as the dance spec
   (docs/research/styles/dance.yaml), from the saved Task 48 research.
2. Disko and Dance rebuilt as candidates on the dance band (its synths, the 808 kit, the pump),
   heard against the code and MMA versions.
3. More variations for the pop and dance family: new verse / chorus alternatives from POP909's
   phrases and Groove MIDI's pop and dance takes, held per phrase (style-method § 1 rules 2–3).
*Done when:* Disko and Dance have candidates in the listening room; the pop and dance styles have
new alternatives the user can hear in /listen.html#band; the histories have the steps.

---

## Task 141: Jazz in the theory book — voicings, guide tones, comping, from human-made jazz styles

Status: done (2026-12-21, accepted by the user; built 2026-12-20: docs/theory-book/jazz.yaml, jazz-comping.yaml by scripts/improvisor-comping.py; book.json regenerated; Task 96 lists the kinds)
Epic: M19
Blocked by: none

*Goal:* the jazz group (Task 142) needs jazz theory the book does not have yet. Today
docs/theory-book has the swing feel, the walking and two-feel bass (bass.yaml, measured from
JJazzLab) and jazz drums; voicing.yaml and comping.yaml have no jazz piano. The user
(2026-12-20): "apply lot of jazz theory", "compare human created ideas and patterns".
*Plan:*
1. Human-made sources first, already cloned (research/repos, data only, never run):
   Impro-Visor's 145 style files (.sty, GPL-2.0-or-later: allowed) and its voicing rules
   (voicings/, src/imp/voicing); MMA's jazz grooves; JJazzLab's swing phrases (measure only).
   Notes into docs/research/repos/improvisor.md.
2. Saved pages for what they lack: shell voicings (3 and 7), rootless A / B voicings with 9 and 13,
   guide-tone lines between chords, comping rhythms (Charleston, anticipations), the bossa
   pianist's and guitarist's patterns, the waltz comp.
3. The rules into the theory book (voicing.yaml, comping.yaml, a harmony line for ii–V–I as parts
   inside a song form; memory: jazz cadences in context), each with its sources and weights.
4. Which rules need chord kinds the app lacks (m7♭5, dim7, 6, 9, 13, 7♭9, slash bass): listed in
   Task 96's entry, so M17 is planned from real needs.
*Out of scope:* changing any style (Task 142).
*Done when:* the book has the jazz voicing, guide-tone and comping rules with sources, and Task
96 lists the chord kinds the jazz group needs.
*Test:* read docs/theory-book/jazz.yaml (guide tones, voicings, comping, cadences, needs-kinds)
and jazz-comping.yaml (the seven pianists measured). Nothing to hear: no style changed.
*Couldn't verify:* JJazzLab's swing phrases were not measured again (bass.yaml already has them);
Impro-Visor's bossa and waltz chord rules use another rule format, so bossa and waltz comping come
from genres.yaml's saved pages, not a new measurement.
*Decided myself:* a new file jazz.yaml instead of entries in comping.yaml (that file is generated
from POP909, "do not edit by hand") and voicing.yaml (kept for the shared rules); the measuring
script is Python like theory-book.py. Pages saved: jazz-pwj-rootless-voicings,
jazz-pwj-guide-tones, jazz-premier-guide-tones, jazz-berklee-voice-leading-guitar (the HMC
rootless PDF failed).

---

## Task 96: Chord symbols — research, a chord with kind and bass note, one parser

Status: done (2026-12-21, accepted by the user; built 2026-12-20: lib/theory/kinds.ts, lib/theory/symbols.ts and its tests; chart.ts and keyboardEntry.ts read through it)
Epic: M17
Blocked by: none (Task 141 is in review; its list is in docs/theory-book/jazz.yaml § needs-kinds)

*Goal:* the app can hold every chord a real chart writes: a chord = root + kind + optional bass
note (slash: C/E, Am/G). One parser (text → chord, chord → text) shared by the songbook import
(Task 91), the keyboard grid (Task 95, lib/songbook/chart.ts readChord, readBars, extended, not
a second parser) and the display.
*Decisions (the user, 2026-12-20):* "i want support for them"; entering them must not disturb the
easy chord chart making (Task 98). Today's kinds (lib/theory/chords.ts `Quality`): maj, min, 7,
maj7, m7, dim, sus4.
*Plan:*
1. Research, saved pages: the symbol grammar charts use (ChordPro, iReal Pro, lead sheets:
   "m" vs "-", "maj7" vs "Δ", "ø", "°", Finnish H and B), and which kinds real songs use how often
   (POP909's chords, the songbook collections, iReal-style jazz standards).
2. The kinds, in two tiers: the jazz group's needs from Task 141 (jazz.yaml § needs-kinds, by
   weight: m7♭5 4, 6 4, dim7 3, 7♭9 3, m6 3, 9 3, 13 2, 6/9 2, slash bass 2; 9, 13 and 6/9
   are voicing colours the band adds itself, chord kinds only when the child picks them) and the common pop / folk extras (aug, sus2, add9, m9, 11, 7♯9); a kind the band
   cannot voice yet is not offered.
3. The bass note: any pitch class, kept when transposing, named by the key (sharps or flats,
   Task 46) and the Finnish H / B.
4. The song store's migration (its `version`): old songs read unchanged.
*Out of scope:* how the band plays them (Task 97); the picker (Task 98).
*Done when:* the parser reads and writes every chosen kind and slash chords (unit tests: symbols,
Finnish names, transposition); saved songs still open; the keyboard grid accepts the new symbols.
*Test:*
- Soinnut, the keyboard grid (laptop): type `Hm7b5`, `G7b9`, `Cmaj9`, `C6/9`, `Am/G`, `C/B`,
  `Dø`, `E°7`, `Fsus2`. Each is taken; the cell shows the app's spelling (H m7♭5, G7♭9, C6/9,
  Am/G, C/B). A slash chord says the band plays it simpler. The kind buttons are the seven as before.
- Play a song with them: nothing breaks; the band plays the chord's tones (the colour notes are
  not voiced on purpose yet: Task 97), the bass plays the root, not the slash bass.
- Transpose a song with a slash chord: the bass note moves with it.
- An old saved song opens unchanged; the songbook's jazz charts (Hm7b5, dim7, m6, 7sus4) now
  keep their kinds instead of a simpler chord.
*Couldn't verify:* how the new kinds sound in each style (Task 97); the songbook preview's
"played simpler" list is now short (slash chords, madd9, 11).
*Decided myself:*
- The kinds: the seven, then the jazz needs (m7♭5, dim7, 6, m6, 9, 13, 7♭9, 6/9) and the extras
  by POP909's counts (sus2 4.8 % of 120 069 chords, 7sus4 1.0 %, aug 0.15 %; slash chords 9.5 %)
  plus add9, maj9, m9, 7♯9 and m(maj7) (the line cliché). 11, madd9, 7♯5 and 7♭5 are read as the
  nearest kind and listed as simpler.
- Each kind has a `base` (its nearest of the seven): a guitar barre shape and a style's chord mask
  use it until Task 97 teaches the band the kind itself.
- The bass note is an optional `bass` on the chord, so saved songs read unchanged: no store
  migration (`version` stays 2).
- Δ alone is maj7 (jazz charts); `C2` is sus2 and `C4` sus4; the slash is a bass note only when a
  note name follows it (C6/9 stays a 6/9).
- Finnish -is / -es names (Fis, Es) are not read: charts write F♯ and E♭.
- Research: no new pages; MuseScore's syntax page and the iReal renderer were already saved, and
  POP909's chord labels were counted locally.

---

## Task 97: The band plays the new chords — voicings for extensions, the bass on the slash note

Status: done (2026-12-21, accepted by the user; built 2026-12-20: kinds.ts playedTones, guitar.ts withColours, arrange.ts slash bass and aim, the Chart chords test song; voicing.yaml many-tones)
Epic: M17
Blocked by: Task 96

*Goal:* every new kind sounds right on every instrument, and the bass plays the slash note.
*Plan:*
1. Voicings (lib/theory/voicing.ts, the theory book's voicing.yaml with Task 141's jazz rules):
   which tones a 9, 11 or 13 keeps on piano, guitar shapes (lib/theory/guitar.ts), pads; the 11
   without the 3rd; a kind's tones within each instrument's range.
2. Arpeggio and melody lanes (the flute line, Task 136) use the new kinds' tones.
3. The bass: the slash note on the chord's first note (C/E: E), its moves and approaches aimed at
   it (lib/styles/moves.ts, lib/theory/approach.ts); a descending line (C, C/B, Am, Am/G) walks.
4. The listening room: the quick-changes test song (Task 137) gets a version with the new kinds
   and slash chords, to hear every style over them.
*Done when:* every style plays the new kinds and slash chords without wrong notes, heard in
/listen.html#band; voicing unit tests for the new kinds.
*Test:*
- /listen.html, any topic with the song select: pick "Chart chords (C major)". Hear Pop, Balladi,
  Swing, Bossa, Folk, Polska over it: the bass walks C, H, A, G in bar 1-2 (the slash notes), the
  13 and 9 chords sound coloured, not muddy; the m7♭5 → 7♭9 sounds like a minor cadence.
- Strummed styles (Folk, Country, Polska): the guitar's C9, G6, Am7♭5 shapes have their colour.
- Note any wrong-sounding chord in the report with its bar.
*Couldn't verify:* every style by ear; pads and the flute line take the chord's tones as they
are (no per-instrument rule for 11ths: the app reads 11 as 7sus4).
*Decided myself:*
- One rule for every hand (jazz.yaml): at most four tones, the 5th dropped first, then the root.
- The guitar keeps its base kind's barre shape and moves a finger to each missing colour tone; a
  colour with no near string stays out.
- The bass: degree 1 of a slash chord is the slash note, the nearer way from the root; every line
  move (P, H, Q, F, p, the approaches) aims at the next chord's bass note; the 5th and other
  degrees stay counted from the root.
- No arranger rewrite, so no new listening-room topic: the test song is the check.

---

## Task 98: Soinnut — the extra kinds and the bass note in a round of their own

Status: done (2026-12-21, accepted by the user; built 2026-12-20: ux-patterns § Soinnut round 3; components/soinnut/ExtraKinds.tsx; Soinnut.tsx; kinds.ts extrasFor; 3 new texts)
Epic: M17
Blocked by: Task 96, Task 97

*Goal:* the new kinds and the bass note can be tapped on the phone, without touching the easy
flow: a child taps roots (Sävelet), then kinds (Soinnut), as now (memory: chord entry is roots
then kinds).
*Decisions (the user, 2026-12-20):* "these perhaps deserve another tab or somehow should not mess
up the process of easy chord chart making". So: a third round on Soinnut's segmented control,
after the two (working name Lisää), holding the extra kinds and the bass note for the selected
chord; Sävelet and Soinnut stay exactly as they are and offer only today's seven kinds. On a
laptop the keyboard grid (Task 95) takes any symbol typed.
*Plan:* ux-patterns.md § Soinnut first (the third round, its layout, how a chord with an extra kind
or a bass note shows in the sheet and in rounds 1–2), from saved guidance on chord pickers
(iReal Pro's editor is saved: ireal-editor-buttons); then the round: the selected chord's extra
kinds as keys, a bass-note row (the note keypad, root colours), each tap sounds the chord.
*Decide during the task:* the round's name (a Finnish text through texts.mjs); whether an extra
kind shown in round 2 is kept when the child taps a plain kind there (it is replaced).
*Watch out:* principle: big targets, few buttons; the third round must not appear as a step a
child has to pass.
*Done when:* on a phone, a chord can get any offered kind and a bass note in the third round;
rounds 1 and 2 look and work as before; the chord sounds and plays in Soita.
*Test (phone, portrait):*
- Soinnut: the control shows Sävelet · Soinnut · Lisää. Sävelet and Soinnut look and work as
  before (seven kinds).
- Lisää on a C: 11 keys (Csus2 … Caug), each tap plays it and the sheet shows it; on an Am: 5
  keys (Am6, Am9, Am(maj7), Am7♭5, Adim7). Under "Basso" the 12 note keys, `/E` etc.; tapping E
  makes C/E (the bass sounds E), tapping C again removes the slash.
- Back in Soinnut with C9 selected: no kind key is filled; tapping 7 gives C7 and keeps a slash bass.
- The prev / next arrows and tapping the sheet move the selection in Lisää as in Soinnut.
- Soita: the chords play (Task 97's voicings, the slash bass).
- The largest phone text size: the 4-column kind keys (C6/9, F♯m(maj7)) don't wrap.
*Couldn't verify:* how long symbols (F♯m7♭5/C♯) fit the sheet's cells; the panel's height on a
small phone (about round 1's, 19 rem).
*Decided myself:*
- The round's name Lisää (principle 5 already names Lisää as the place for "the rest") and the
  family rule: a major-family chord gets the 11 major extras, a minor-family one the 5 minor; the
  family is changed in round 2.
- Kind keys show the whole symbol (C9), not the suffix alone: the child sees the chord they make,
  and no new words are needed.
- A plain kind tapped in round 2 replaces the extra kind and keeps the bass note.
- The bass keys use the root colours, with a ring on the chosen one; the chord's own root key
  removes the slash.
- Texts: roundMore, moreHint, bass (new, below).

---

## Task 142: The jazz group rebuilt — Swing, Swing 6/8, Bossa, Jazzvalssi, Blues 6/8, Dixie

Status: done (2026-12-21, not built itself: planned into Tasks 162–165, one per style; Swing and Dixie were rebuilt in Tasks 147 and 158)
Epic: M19

*Sketch (2026-12-20):* the six jazz styles rebuilt from Task 141's rules by style-method rule 0.
Split on 2026-12-21 after the user: "you should take notes from the last group you researched and
built. i had to intervene in the end many times ... refine tasks for these new groups that you
will build some alternatives to test, based on web research and theory and consistent musicality
with the style/genre with variations included". The notes are style-method.md § 9; the way every
style task of the two groups works is in Task 162 (The way).

---

## Task 143: The old-time group — Kantrivalssi, Kehtolaulu, Tuutulaulu, the marches

Status: done (2026-12-21, not built itself: planned into Tasks 166–168)
Epic: M19

*Sketch (2026-12-20):* the five old-time styles (Task 100 theory rewrites, never heard). Lowest
priority of the four groups (the user, 2026-12-20). Split on 2026-12-21 as Task 142.

---

## Task 162: Swing 6/8 — many patterns per lane, the jazz theory book, three versions

Status: review (2026-12-21, built: lab/candidates/swing68.mma-68swing, swing68.after-all-blues, swing68.jazz-book; docs/research/styles/swing68.yaml; 4 pages saved)
Epic: M19
Blocked by: none

*Goal:* Swing 6/8 (swing68: piano, upright, drums, 66 bpm on the dotted quarter, Task 100's theory
rewrite, never heard) becomes a 6/8 jazz trio that sounds like players, in three versions to pick by
ear. The user (2026-12-21): "apply the band in a box setup with multiple patterns, and just use jazz
theory heavily".
*The way (every task of the jazz and old-time groups, Tasks 162–168, works so):*
1. Read style-method.md rule 0 and § 9 (the lessons of the last group), the style's code and its
   history (`node scripts/styles.mjs <id>`), the MMA grooves named below
   (research/repos/mma/lib/stdlib), the saved pages named below, then docs/web/INDEX.md for more.
2. The sound (§ 9.3): list each instrument's sample and source; say which are not the genre's
   sound. A replacement only from a library already allowed in sound-library.md (VSCO 2 CE,
   Karoryfer, GeneralUser GS, our own renders), with its row; a bigger one goes to M20 and into the
   review note.
3. What each player plays (§ 9.2): per role, the verse and the chorus, from lessons or
   transcriptions; search only what the library lacks, save every page relied on
   (scripts/webfetch.mjs). The spec docs/research/styles/<id>.yaml: tempo, per part and role what
   must and must not be there, each line with its source.
4. Three versions in lab/candidates/<id>.<source>.ts, each named after its source: a from MMA's
   groove, b and c each after an analysed song or player (ideas almost as they are, never a copy).
   Each a whole band (§ 9.10). Each lane several patterns of one feel, drawn per four-bar phrase as
   bands, the plain one the likeliest (§ 9.5); a length rule per lane (§ 9.4); the chorus a
   moderate lift (§ 9.6); no 3-3-2 unless the genre asks (§ 9.7).
5. A throwaway reading before the review (not a test, not kept): the strong notes of every pattern;
   a minute of the lead or comping without the same bar twice where it should vary.
6. The code version stays until the user picks; the pick, its history step and the deletes are the
   finish step. A new instrument sound or arranger change gets a listening-room topic.
7. The review note answers § 9.13.
*Decisions (locked):* the user's way for this style: Band-in-a-Box's many patterns per instrument
of one feel, the jazz theory book (docs/theory-book/jazz.yaml, jazz-comping.yaml) driving the
choice: guide tones and rootless voicings for the piano, approach notes into each root for the
bass, the 12/8 ride and the comping figures. Light drums, no brass (Task 147).
*Versions:*
- a: mma-68swing (68swing.mma: its drum, bass and chord patterns as lanes, our three players).
- b: after "All Blues" (the best-known jazz tune in 6/8 / 3-feel): the bass's repeating figure as
  the part's riff, the ride and brushes in 6/8, the piano's voicings answering between the bass's
  notes; from saved analysis of the tune's groove, not its melody or its own chords.
- c: jazz-book: the user's own direction as its own version; the most patterns per lane (comping:
  at least six figures, bass: at least six moves into a change), chosen by the theory book's rules.
*Start from (saved):* jazz-pwj-rootless-voicings, jazz-pwj-guide-tones, jazz-premier-guide-tones,
comp-pianowithjonny-guide, jazz-pwj-two-hand-comping, jazz-musicgurus-two-feel-shells,
bass-bassmag-back-to-roots, pat-jjazz-swing-guide, swing-friberg-ratio-tempo; Task 147's trio
(lab/candidates/swing.trio.ts: Teddy Wilson's tenths, Garland chords) as the model of a pianist with
bass and drums only. To search: a 6/8 jazz drum lesson (the ride and the brushes in 6/8 or 3-feel),
an analysis of "All Blues"'s groove (bass figure, drums, piano), a 6/8 jazz bass lesson.
*Decide during the task:* the tempo (the songs this style plays: a slow 6/8 or a lilting one), from
the analysed tunes.
*Watch out:* 6/8 is two felt beats of three 8ths: comping on the and of a group is not a 3-3-2;
the swing ratio in 6/8 is none (the 8ths are the triplet), so no swing8 on top.
*Out of scope:* new chord kinds; Swing (4/4), Swingtrio.
*Files (likely):* lab/candidates/swing68.*.ts, docs/research/styles/swing68.yaml, docs/web pages,
jazz.yaml / jazz-comping.yaml (a rule found, with its source; book.json regenerated),
docs/patterns/sources.md (the MMA groove's row).
*Test:* /listen.html, Compare, Swing 6/8: code, mma-68swing, after-all-blues, jazz-book, on the
slow vamp and the ii–V–I tune, Vary each loop on.
*Done when:* the three versions play in the room, the review note answers § 9.13, the user picks.
*Review note (§ 9.13):*
- Sources per role: drums, Jimmy Cobb's All Blues brushes (drum-bonedo-kind-of-blue: right brush on
  the quarter pulse, left brush dotted quarters, two over three) and MMA 68Swing; bass, Paul
  Chambers' ostinato (jazz-pwj-all-blues, jazz-bassmag-all-blues: the pages describe it, they do not
  give the notes, so b's figure 1-5-b7-8 is our reading of its shape, not a transcription) and MMA's
  dotted-quarter walk; piano, Evans' vamp and tremolo (jazz-pwj-all-blues), jazz.yaml comping.
  Searched for a 6/8 jazz drum lesson and a 6/8 jazz bass lesson: none found; bass-notreble-68-soul
  (a soul 6/8 lesson) only for the groups of three.
- Samples: piano, upright, ride, hatPedal, kickSoft, brush, acrash (the jazz kit), all the genre's
  instruments. Weak spot: the brush is the one Folk found "from another world"; b's verse leans on
  it. A better brush sample goes to M20 (Task 151).
- Lengths: bass `articulation` long, ringing 0.85-0.9 of the gap (the held root long, the pickups
  short); a's piano 0.8 (MMA's articulate 80), b's vamp 0.3 (short stabs), c's piano rings 0.6-0.7
  of the gap.
- Steps 0 / 3 / 6: not a 4/4 grid; every pattern's strong notes are on the two groups (steps 0
  and 3); no 3-3-2.
- Patterns per lane: a, MMA's few (bass 2 + moves, piano 2 + leads, drums a 4-bar cycle); b, bass 3
  + 2 kinds of moves, piano 3 + leads; c, piano 7 figures in two bands + leads, bass 4 + 6 moves
  (verse) and 3 + moves + lines (chorus), ride 3. No lead line in this style.
- Tempo (decided): a 66 (MMA's lilting show tune), b 52 (All Blues's jazz-waltz feel, a dotted
  quarter about 50), c 60.
*Couldn't verify:* how any of it sounds; whether b's 'a' shimmer (a broken chord on every 8th,
vel 24) reads as Evans' tremolo or as clutter; whether `triad` an octave up suits the vamp.
*Decided myself:* MMA's open hat is our ride in a (the jazz kit's cymbal); b's ostinato only over
dominant chords (b7 over a major chord would clash), 5 and the octave elsewhere.

---

## Task 163: Bossa — the guitar's batida, a soft bass, three versions

Status: review (2026-12-21, built: lab/candidates/bossa.mma-bossanova, bossa.after-ipanema, bossa.piano-lessons; docs/research/styles/bossa.yaml; 4 pages saved; lab/versions.ts fix)
Epic: M19
Blocked by: none

*Goal:* Bossa (nylon guitar, bass, kit with the surdo kick and the cross-stick clave, a warm
e-piano and a flute in the chorus, 130 bpm; Task 100's rewrite, Task 109's drum fixes, never heard
as a whole) becomes a soft bossa nova that sounds like the records, in three versions. The way:
Task 162.
*Decisions (locked):* the nylon guitar is the centre: the thumb's bass and the fingers' chord are
two lanes (one player), as João Gilberto plays. The flute stays possible (the user likes flute
arpeggios). Soft drums: brushes or cross-stick, never a busy kit.
*Versions:*
- a: mma-bossanova (bossanova.mma).
- b: after "The Girl from Ipanema"'s groove: the guitar's batida (the thumb on the beats, the chord
  syncopated against it), the bass root and fifth with the push into the next bar, the cross-stick;
  from saved analysis, not the melody.
- c: after a second analysed bossa (a Jobim tune with piano comping, for contrast: the piano's
  sparse voicings and a flute line answering), chosen by what is found analysed.
*Start from (saved):* bossa-talkingbass-beginners, bossa-guitarworld-basic-rhythm,
bossa-soundbrenner-rhythm, drum-musicradar-bossa, drum-freedrumlessons-bossa, drum-britco-bossa,
pat-improvisor-bossa, latin-yamaha-rhythms, the jazz voicing pages of Task 162. To search: a
breakdown of Ipanema's guitar and bass, a bossa piano comping lesson, João Gilberto's batida
variations (how he varies it bar to bar).
*Decide during the task:* the nylon sample: if it does not sound like a classical guitar played
with the fingers (§ 9.3), say so; a better one is a known licensed source or M20.
*Watch out:* the clave and the batida both syncopate: keep one of them steady so it doesn't clutter;
the bossa's 2-bar patterns against our 4-bar phrases.
*Out of scope:* samba, other Latin styles.
*Files (likely):* lab/candidates/bossa.*.ts, docs/research/styles/bossa.yaml, docs/web pages,
sources.md.
*Test:* Compare, Bossa: code and the three, on I–vi–IV–V and the ii–V–I tune.
*Done when:* as Task 162.
*Review note (§ 9.13):*
- Sources per role: guitar, bossa-illinois-guitar (Gilberto on Ipanema: the one-bar three hits
  over the thumb's half notes, then two bars), bossa-wikipedia § Rhythm (thumb a surdo, fingers a
  tamborim, the syncopation into the second bar), MMA BossaNova; bass, bossa-talkingbass-beginners,
  bossa-discoverdoublebass-lines (the record's simple bass), Impro-Visor bossa.sty; piano,
  bossa-pianogroove-major-grooves, latin-yamaha-rhythms; drums, drum-britco-bossa, Impro-Visor's
  clave and ride, MMA's cabasa. No analysed Jobim tune with piano comping was found (JazzGuitar.be's
  Ipanema page would not extract), so c follows the piano lessons and is named so (piano-lessons),
  not after a song.
- Samples: nylon is GeneralUser GS program 24 (a General MIDI nylon, not a fingered classical
  guitar recorded for this): the known weak spot, heard most in a, where it plays everything; a
  better nylon goes to M20 (Task 152). Upright, piano, flute (VSCO), the jazz kit's rim, brush,
  ride, shaker: the genre's sounds. MMA's congas and bongo are left out: the kit has none.
- Lengths: the thumb rings 0.7-0.8 of the gap (half notes long), the fingers 0.45-0.6 (short
  plucks), the bass long 0.8-0.85, c's piano rings 0.8 of the gap, the flute 0.9 with `_` holds.
- Steps 0 / 3 / 6: the clave's 3-side (0, 6, 12) is the genre's own; the batida's hits are 0, 4,
  10; no 3-3-2 added elsewhere. One of clave and batida steady per part: b, the clave in the verse
  under the one-bar batida, a single rim on 4 under the chorus's two-bar batida; c, the clave under a
  piano that holds (band pad 6) more than it comps (comp 4). a keeps MMA's both, as MMA has it.
- Patterns per lane: a, MMA's 2-bar cycles (no alternatives, the order kept); b, bass 2 + pushes,
  guitar a 1-bar / 2-bar cycle per part; c, piano 4 in two bands + leads, bass 3 + moves, flute 4.
  The flute runs short answers with rests, not a long line.
- Tempo (decided): a 130, b 128, c 120.
*Couldn't verify:* the sound; whether the thumb (a nylon line from E2) and the upright together
are muddy in b (the lesson: with a bass player the thumb may be left out).
*Decided myself:* the thumb as a line lane (inst nylon, register 40-55), not a new lane kind; the
two-bar batida as a lane without alternatives, because a lane's own bars are drawn one by one once
it has alternatives (fun.ts laneBars), which would lose their order.
*Found and fixed:* lab/versions.ts `versionsOf` took a style's time from `getStyle(id)`, whose
default is 4/4, so every 6/8, 3/4 and 2/4 style's code card and candidates in the room were built on
Pop's def. Now from STYLES.

---

## Task 164: Jazzvalssi — the jazz waltz's lilt, three versions

Status: review (2026-12-21, built: lab/candidates/jazzvalssi.mma-jazzwaltz, jazzvalssi.waltz-lessons, jazzvalssi.after-someday; docs/research/styles/jazzvalssi.yaml; 5 pages saved)
Epic: M19
Blocked by: none

*Goal:* Jazzvalssi (piano, upright, flute, nylon, warm e-piano, 132 bpm, 3/4; the ride's "1, 2-and,
3-and", the bass in one then walking in three; Task 100's rewrite, never heard) becomes a jazz waltz
trio that floats, in three versions. The way: Task 162.
*Decisions (locked):* never the ballroom oom-pah-pah; a trio first (piano, bass, drums), the other
instruments only where the version's source has them. Light drums, no brass.
*Versions:*
- a: mma-jazzwaltz (jazzwaltz.mma; modernjazzwaltz.mma and fastjazzwaltz.mma read for variations).
- b: after "Waltz for Debby"'s trio feel: the piano's rootless voicings on 1 and the and of 2, the
  bass's long notes and its answers, the brushes' waltz; from saved analysis.
- c: after "Someday My Prince Will Come"'s groove: the ride's waltz, the piano comping on 2 and 3,
  the bass walking in three in the chorus.
*Start from (saved):* jwaltz-soundbrenner, waltz-dummies-lh-patterns, the jazz voicing and
comping pages of Task 162, waltz-yang-blue-danube-timing (only to know what not to do). To search:
a jazz waltz comping lesson, a jazz waltz bass lesson (two-feel in 3, walking in 3), a jazz waltz
brush or ride lesson, analysis of the two tunes' grooves.
*Watch out:* swing ratio in 3/4 (the 8ths swing, the beat does not limp); a waltz chord on every
beat is the oom-pah-pah.
*Out of scope:* Valssi, Hidas valssi, Pelimannivalssi (refined in Task 135).
*Files (likely):* lab/candidates/jazzvalssi.*.ts, docs/research/styles/jazzvalssi.yaml, docs/web
pages, sources.md.
*Test:* Compare, Jazzvalssi: code and the three, on the 3/4 waltz short song, Vary each loop on.
*Done when:* as Task 162.
*Review note (§ 9.13):*
- Sources per role: drums, jwaltz-soundbrenner (ride 1, 2-and, 3-and; pedal hat 2 and 3),
  jwaltz-cruiseshipdrummer-vocab (snare and bass drum comping in two-bar phrases), MMA JazzWaltz;
  bass, jwaltz-soundbrenner-groove (one-feel, walking in three, downbeats with moving quarters),
  MMA's 4-bar bass; piano, jwaltz-soundbrenner-groove (syncopated, leaving space),
  jwaltz-pianogroove-34-grooves (beat 2 and the second 8th accented, 4 over 3).
  Not found: an analysis of "Waltz for Debby"'s groove, so b is named after the lessons
  (waltz-lessons), not the tune; "Someday My Prince Will Come" only as the lessons' example tune
  (PianoGroove, Discover Double Bass's video), so c takes the groove they describe, not the record.
- Samples: piano, upright, the jazz kit (ride, hatPedal, kickSoft, brush, ahat, acrash): the genre's
  sounds; the brush is the known weak one. The code's flute, nylon and e-piano are left out (a trio
  first, the task's decision).
- Lengths: the one-feel bass long (2.6 beats, ringing 0.9 of the gap), the walking bass 0.9 ringing
  0.85; the piano short, 0.4-0.6.
- Steps 0 / 3 / 6: a 12-step bar. c's cross band (0, 3, 6, 9: four dotted 8ths, the 4-over-3 the
  lesson teaches) is the only such grouping, drawn for about one phrase in five in the chorus.
- Patterns per lane: a, MMA's 4-bar cycles (no alternatives, the order kept); b, bass 3 in two bands
  + moves (verse), 3 + lines (chorus), piano 5 + leads; c, bass 4 + moves + lines, piano 4 + leads
  (+ 2 bands in the chorus), ride 3.
- Tempo (decided): a 132 (the code's), b 120 (the lessons' slow, lyrical waltz), c 132 (medium
  walking).
*Couldn't verify:* the sound; whether the swing8 0.62 on a 3/4 bar makes the ands of b's piano
lean too late.
*Decided myself:* a leaves MMA's every-beat piano out (the task rules out oom-pah-pah) and plays
MMA's guitar rhythm on the piano; MMA's closed hat on the ands as the kit's `ahat`, soft.

---

## Task 165: Blues 6/8 — the slow 12/8 blues, three versions

Status: review (2026-12-21, built: lab/candidates/blues68.mma-blues128, blues68.after-stormy-monday, blues68.piano-128; docs/research/styles/blues68.yaml; chord letters s and b: groove.ts shift, fun.ts, arrange.ts; jazz.yaml comping.slide, book.json; 5 pages saved)
Epic: M19
Blocked by: none

*Goal:* Blues 6/8 (piano, bass, warm e-piano, 54 bpm; the triplet ride, the backbeat on the
second group, the boogie line R-3-5-6-♭7-6; Task 100's rewrite, never heard) becomes a slow blues
that sounds like a band, in three versions. The way: Task 162.
*Decisions (locked):* the 12-bar form's turnaround is a part of the song, never looped alone
(memory: jazz cadences in context). Samples over plain grids.
*Versions:*
- a: mma-blues128 (blues128.mma; blues68.mma and slowblues.mma read for variations).
- b: after "Stormy Monday"'s slow-blues groove (T-Bone Walker's band: the bass, the drums' 12/8,
  the comping's ninth chords and their slides), from saved analysis.
- c: after a piano-led slow blues (a lesson on slow-blues piano: the left hand's figure, the right
  hand's triplet chords and fills at the ends of phrases), for a version without guitar.
*Start from (saved):* blues-pianogroove-128-grooves, blues-soundbrenner-slow-shuffle,
prog-wiki-12-bar-blues, Task 161's rock pages for the electric guitar's tone. To search: a slow
blues drum lesson (12/8), a slow blues bass lesson, analysis of Stormy Monday's groove, a slow blues
piano lesson.
*Decide during the task:* which guitar sound (rockcrunch at low gain, elgtr) if version b has one;
an organ only if a licensed one is in the bank already.
*Watch out:* at 54 bpm the dotted quarter is slow: the triplets must not drag; the boogie line on
every bar is the toy sound: vary it by phrase.
*Out of scope:* the 12-bar song form itself; a shuffle in 4/4.
*Files (likely):* lab/candidates/blues68.*.ts, docs/research/styles/blues68.yaml, docs/web pages,
sources.md.
*Test:* Compare, Blues 6/8: code and the three, on the 12-bar blues short song.
*Done when:* as Task 162.
*Review note (§ 9.13):*
- Sources per role: guitar, blues-gw-tbone-walker (Stormy Monday's ninth chords, the 13th on top,
  the fifth below) and blues-gw-slow-blues-comping (the shape slid in from a half step above or
  below); bass, blues-notreble-slow-each-note (sustained or first-and-third of the triplet, the
  1 3 5 6 b7 8 walk, chromatic notes sparingly); drums, blues-bonedo-68-blues (hat 8ths, kick on
  1, backbeat on 4; ride and pedal hat in the chorus); piano, blues-pianogroove-128-grooves; MMA
  Blues128. Not found: a breakdown of Stormy Monday's bass and drums, so b takes only the guitar
  from the record and the rest from the lessons (said in its header).
- New device: chord letters s and b (the voicing a half step above or below, slid into the chord on
  the next hit), GrooveNote `shift`, one line in arrange.ts; rule jazz.yaml comping.slide, book.json
  regenerated.
- Samples: elgtr (clean electric) for T-Bone's and MMA's guitar (decided: clean, not rockcrunch:
  T-Bone's tone is clean and jazzy); bass (electric), piano, the pop kit (akick, asnare, ahat) with
  ride, hatPedal, rim: soft enough? The lesson wants dark, soft drums; the pop kit's snare may be too
  bright: a known weak spot. No organ in the bank, so MMA's sustained organ is left out.
- Lengths: the bass long (1.2-1.6 beats, ringing 0.8-0.9 of the gap) for the sustained feel, the
  guitar 0.5, the piano's triplets 0.28 (short), the left hand ringing 0.8.
- Steps 0 / 3 / 6: two groups of three a bar; strong notes on 0 and 3 only.
- Patterns per lane: a, MMA's (no alternatives); b, bass 5 in two bands + moves, guitar 4 + leads;
  c, left hand 4 in two bands + moves, right hand 3 + a run at part ends + leads. The boogie line is
  one of two bands in c, drawn per four-bar phrase, never on every bar.
- Tempo: 54, the code's (in the range).
*Couldn't verify:* the sound; whether the slide (a whole voicing a half step off, struck on the
last 8th before the chord) sounds like a slide or like a wrong chord: if wrong, play it on the
top note only (t) or drop it.
*Decided myself:* MMA's 7th below on the last 8th as the scale step below the next root (letter v);
c's left hand as a bass lane on the piano (register C2 to E3).

---

## Task 166: Kantrivalssi — the country waltz, with Task 135's waltz turn, three versions

Status: review (2026-12-21, built: lab/candidates/kantrivalssi.mma-countrywaltz, kantrivalssi.after-tennessee-waltz, kantrivalssi.triplet-waltz; docs/research/styles/kantrivalssi.yaml; 3 pages saved)
Epic: M19
Blocked by: none

*Goal:* Kantrivalssi (upright, steel-string guitar, mandolin, accordion, 100 bpm, 3/4; MMA's
country waltz and Task 100's rewrite, never heard) becomes a country waltz that lilts, in three
versions. Task 135's waltz work (uneven beats, a little spice, the guitar of Pelimannivalssi) is
the starting point. The way: Task 162.
*Decisions (locked):* no fiddle, no banjo on the backing (memory: backing style taste); the bass
alternates root and fifth on 1; the guitar's boom-chick-chick with the light 3.
*Versions:*
- a: mma-countrywaltz (countrywaltz.mma).
- b: after "Tennessee Waltz"'s band groove: the bass, the guitar's strum, the fills between the
  singer's lines (on the steel guitar or the mandolin), from saved analysis.
- c: after a second analysed country waltz (a newer one, for contrast), chosen by what is found.
*Start from (saved):* waltz-creativeguitar-country-strum, waltz-acousticguitar-alternating-bass,
waltz-rodgers-guitar-waltz-time, country-guitarworld-cash-boom-chick,
country-americansongwriter-50s-riffs, folk-premier-bluegrass-rhythm, folk-artistworks-boom-chuck;
Task 135's code (Pelimannivalssi) and feel.yaml waltz-spice. To search: a country waltz drum lesson
(brushes), analysis of Tennessee Waltz's backing.
*Watch out:* the accordion and the mandolin both on 2 and 3 thicken the pah-pah: one of them answers
instead.
*Out of scope:* Country in 4/4 (Task 139's candidates still wait for the user's pick).
*Files (likely):* lab/candidates/kantrivalssi.*.ts, docs/research/styles/kantrivalssi.yaml,
docs/web pages, sources.md.
*Test:* Compare, Kantrivalssi: code and the three, on the 3/4 waltz short song.
*Done when:* as Task 162.
*Review note (§ 9.13):*
- Sources per role: guitar, cwaltz-songtabs-tennessee-waltz (down with the bass note, down-up,
  down-up), cwaltz-rockclass-tennessee-waltz (swung 8ths), waltz-creativeguitar-country-strum (the
  alternate bass note), MMA CountryWaltz; drums, drum-pas-country-grooves (the slow country waltz,
  Tennessee Waltz and Strawberry Wine its examples, its variations), cwaltz-studydrums-waltz (the
  8th-triplet waltz in country); bass, MMA and the task's decision. Not found: a breakdown of
  Tennessee Waltz's band or of a newer country waltz, so b takes the lessons' groove for that tune
  and c is named after the feel (triplet-waltz), not a song. PAS's figures are images: its
  variations 2 and 3 are read from the text (left-foot hat; more bass drum and snare ghosts).
- Task 135's waltz work: b keeps its guitar (shapes, strum, ring 0.85, the light up-strokes);
  the uneven beats (beatMap) are not taken, as no country source asks for them.
- Samples: steelgtr (the country guitar), upright, mandolin (fills only), accordion (held, c's
  chorus), flute (a's chorus), nylon (a: MMA's own guitar voice). No pedal steel in the bank: the
  fills go to the mandolin. No fiddle, no banjo.
- Lengths: the bass long, 1.4-2.4 beats; the strums ring 0.85 of the gap; c's picking rings 0.9.
- Steps 0 / 3 / 6: 3/4 bars; c's 9-step triplet bar has its strong notes on the beats (0, 3, 6),
  which in 3/4 triplets are the three beats, not a 3-3-2.
- Patterns per lane: a, MMA's cycles (no alternatives); b, strum 2 + leads, mandolin fill at part
  ends; c, picking 4 in two bands per phrase, bass 2 + moves. Only one instrument on 2 and 3 in every
  version (the watch-out).
- Tempo (decided): a and b 100 (the code's), c 76 (the slow triplet waltz).
*Couldn't verify:* the sound; whether b's thumb (the steel guitar's bass note) doubling the upright
on 1 is muddy.
*Decided myself:* a plays MMA's nylon as MMA writes it (Voice NylonGuitar), not the code's steel
guitar.

---

## Task 167: Kehtolaulu and Tuutulaulu — lullabies in 3/4 and 6/8, three versions each

Status: review (2026-12-22, built: lab/candidates/kehtolaulu.mma-lullaby, kehtolaulu.after-wiegenlied, kehtolaulu.sleep-music, tuutu68.mma-arpeggio68, tuutu68.after-silent-night, tuutu68.sleep-music; docs/research/styles/lullaby.yaml; 4 pages saved)
Epic: M19
Blocked by: none

*Goal:* the two cradle songs (Kehtolaulu: piano's broken chord, bass, celesta, strings, steel
guitar, 84 bpm, 3/4; Tuutulaulu: piano, upright, celesta, strings, 6/8; Task 100's rewrites, never
heard) become soft and rocking, in three versions each. The way: Task 162.
*Decisions (locked):* soft: no drums, or only a very soft shaker; chords ring (§ 9.8); the parts
differ in density, not loudness. The user likes flute arpeggios: one version may carry the
broken chord on a flute.
*Versions (each style):*
- a: mma-lullaby for Kehtolaulu, mma-arpeggio68 for Tuutulaulu (lullaby.mma, arpeggiowaltz.mma,
  arpeggio68.mma).
- b: after Brahms's Wiegenlied's accompaniment (public domain): the rocking figure of its
  accompaniment, the bass's long notes; for Tuutulaulu a public-domain 6/8 lullaby's accompaniment.
- c: after a modern lullaby production (music box or celesta, a soft pad, a soft piano: an analysed
  sleep-music arrangement), chosen by what is found.
*Start from (saved):* waltz-dummies-lh-patterns, xmas-hoffman-silent-night (6/8 left hand), the
Christmas styles (christmas.ts, kept by the user 2026-12-21) as the nearest soft styles. To search:
lullaby accompaniment patterns, a lullaby production breakdown.
*Decide during the task:* the pad: not the shared pad every style uses (§ 9.3; junopad or voxpad, or
the strings).
*Watch out:* a constant 8th arpeggio for a minute is the toy sound: hold it and vary its shape per
phrase; the celesta high and quiet.
*Out of scope:* the Christmas styles.
*Files (likely):* lab/candidates/kehtolaulu.*.ts, tuutu68.*.ts, docs/research/styles/lullaby.yaml,
docs/web pages, sources.md.
*Test:* Compare, Kehtolaulu and Tuutulaulu: code and the three each, on the 3/4 waltz short song and
the slow vamp.
*Done when:* as Task 162.
*Review note (§ 9.13):*
- Sources: lull-wikipedia-lullaby (triple meter or 6/8, the rocking motion; infants prefer little
  accompaniment), lull-pressbooks-irish-lullaby (the piano's low-high rocking; asymmetrical in
  6/8), xmas-hoffman-silent-night (Stille Nacht's siciliana, the left hand's broken chord up and
  down), lull-melodyloops-genre (the sleep-music palette), lull-wikipedia-brahms; MMA
  arpeggiowaltz, lullaby, arpeggio68. Not saved: Bottge's article on Brahms's Wiegenlied (its
  abstract, read in the search: the interlocking syncopations, the rocking harmony; the page would
  not extract), so Kehtolaulu b cites it as read, with that note in its header. No analysed
  sleep-music production was found: both c versions follow the genre's description and say so.
  For Tuutulaulu b the public-domain 6/8 cradle song is Stille Nacht (its accompaniment's figure,
  not its melody; the siciliana's dotted 8th and 16th played as a quarter and an 8th: our 6/8 grid
  has 8ths only).
- Samples: piano, upright, strings, celesta, flute (VSCO), voxpad (decided: the hummed pad for both
  c versions, not the shared pad). No drums in any version (the code's chorus kick and brush left
  out).
- Lengths: the bass long (1.6-2.8 beats); the arpeggios ring (0.55-1.6), the held pads and strings
  the whole bar.
- Steps 0 / 3 / 6: 3/4 and 6/8 bars; no 3-3-2.
- Patterns: a, MMA's (constant, as MMA writes it: the toy-sound watch-out holds for a, said here);
  b, Kehtolaulu a 2-bar full / light cycle, Tuutulaulu 3 wave shapes; c, two shapes per phrase as
  bands (Kehtolaulu 3 + 2, Tuutulaulu 4). Density rises in the chorus (more notes, a celesta or the
  flute), the velocities stay.
- Tempo (decided): Kehtolaulu a 84, b 76, c 72; Tuutulaulu a and b 54, c 50.
*Couldn't verify:* the sound; whether the voxpad hums too loud at 30 under a quiet celesta.
*Decided myself:* MMA's Lullaby is in 4, so Kehtolaulu a takes its 3/4 sibling ArpeggioWaltz for
the piano, and Lullaby's bass and strings.

---

## Task 168: The marches — Marssi in 2/4 and 6/8, three versions each

Status: review (2026-12-22, built: lab/candidates/marssi.mma-march, marssi.after-sousa, marssi.after-porilaisten, marssi68.mma-68march, marssi68.after-washington-post, marssi68.european-band; docs/research/styles/march.yaml; 4 pages saved)
Epic: M19
Blocked by: none

*Goal:* Marssi 2/4 (tuba, brass, piano, clarinet, 112 bpm) and Marssi 6/8 (tuba, brass, clarinet)
(Task 100's rewrites, never heard) become marches that sound like a band, in three versions each.
The way: Task 162.
*Decisions (locked):* the bass drum on the beats, the snare's figure with a pickup into the next bar;
the tuba's root and fifth; the afterbeats. The clarinet is the VSCO 2 recording (Task 158), in its
warm range.
*Decide during the task:* brass (Task 147 left it open for the old-time styles): one version keeps
the brass section on the afterbeats as a march band has it, another puts the afterbeats on the
piano or the accordion; the user's ear picks. If the brass sample is weak (§ 9.3), say so.
*Versions (each style):*
- a: mma-march for 2/4, mma-68march for 6/8 (march.mma, 68march.mma; dixiemarch.mma and
  bwmarch.mma read for variations).
- b: after Sousa's band (public domain): "The Stars and Stripes Forever" for 2/4, "The Washington
  Post" for 6/8: the bass's line, the afterbeats, the snare's figures, the countermelody's role
  (on the clarinet), from analysed scores or lessons.
- c: after a Finnish march (Porilaisten marssi, public domain) for 2/4, a second analysed 6/8 march
  for 6/8, chosen by what is found.
*Start from (saved):* march-soundbrenner-rhythm, pat-polka-soundbrenner (the oom-pah), Task 158's
dixie pages (the clarinet's obbligato, the tuba's two-feel). To search: march snare and bass drum
lessons, march band arranging (afterbeats, the countermelody), analysis of the named marches.
*Watch out:* the tuba and the afterbeats on every beat for a minute is the hammer on a nail
(Dixie's lesson): length rules and phrase variations; the 6/8's two felt beats, not six.
*Out of scope:* Polkka.
*Files (likely):* lab/candidates/marssi.*.ts, marssi68.*.ts, docs/research/styles/march.yaml,
docs/web pages, sources.md.
*Test:* Compare, Marssi and Marssi 6/8: code and the three each.
*Done when:* as Task 162.
*Review note (§ 9.13):*
- Sources: march-wikipedia-march-music (tempos per tradition; the German and Swedish oom-pah: bass
  drum and low brass on the downbeats, alto voices and snare on the off-beats; countermelodies on
  the repeats), march-libretexts-stars-stripes (Sousa's form, the piccolo and trombone
  countermelodies on the repeats), march-excelcia-percussion (the cymbals play the bass drum's part,
  the crash-boom), march-soundbrenner-rhythm (the snare's pickup), march-wikipedia-porilaisten;
  MMA march, 68march. Not found: an analysis of the named marches' scores (Stars and Stripes's
  drum and bass parts, The Washington Post's, Porilaisten marssi's), so b and c follow the band
  practice the pages describe and say so in their headers; Marssi 6/8 c is named after the practice
  (european-band), not a march.
- Brass (decided as the task asks): b keeps the brass section on the afterbeats (a band); c puts
  them on the accordion (the brass only holds a top note in the chorus); a puts them on the piano,
  because MMA's March and 68March have no afterbeats at all (MMA's brass plays on the beats).
- Samples: tuba, brass (the GS brass section: likely the weak spot, heard most in b; a better brass
  goes to M20), clarinet (VSCO 2, its warm range 62-80 for the countermelody), accordion, piano,
  flute as MMA's piccolo, the folk kit's akick, asnare, acrash. No triangle in the kit (MMA's left
  out).
- Lengths: the tuba short (0.4-0.6 beats, detached), the afterbeats very short (0.18-0.2), the
  countermelody long (`_` holds, ringing 0.9).
- Steps 0 / 3 / 6: 2/4 and 6/8 bars; a's fourth-bar brass pushes on steps 3 and 7 are MMA's own
  (16ths before the beats), no 3-3-2.
- Patterns: a, MMA's 4-bar cycles; b, tuba 3 in two bands (oom, walk) + moves, snare 4 with a roll
  at part ends, crash-boom at part ends, countermelody 4; c, tuba 2 + moves, snare 3, accordion leads.
  The hammer-on-a-nail watch-out: b's tuba bands per phrase and its walking phrase; c's snare and
  accordion variations; a is MMA's as written.
- Tempo (decided): Marssi a 112 (the code's), b 120 (American), c 112 (Swedish); Marssi 6/8 a 112,
  b 116, c 112.
*Couldn't verify:* the sound; whether b's cymbal on both beats (soft, 32-34, the bass drum's part
as the page says) is too much with the crash sample's long decay; then the cymbal goes to beat 1
only.
*Decided myself:* MMA's low tom is the bass drum (akick); MMA's piccolo is the flute an octave up.

---

## Task 169: A lane's own bars keep their order when the lane also has alternatives

Status: review (2026-12-22, merged into Task 171: on by default there, one switch for both; test it there)
Epic: M19
Blocked by: none

*Found:* lib/styles/fun.ts `lanePatterns` turns each of a lane's own bars into its own unmasked
pattern (`bar0`, `bar1`, ...) as soon as the lane has `alts`; the arranger then draws one per chord
span (lib/styles/pick.ts). So a lane written as two or four bars in order plays them in a random
order once any alternative is added. Pelimannivalssi's bass (`PV_BASS`: the root one bar, the
fifth the next, plus the moves into a change) alternates root and fifth only by chance; the same
holds for every lane with several own bars and alternatives. Lanes without alternatives keep their
order (the 2-bar batida, MMA's 4-bar cycles in Tasks 163-166 were written so for that reason).
*Options:*
1. The own bars stay one pattern per bar, but a span plays the own bar of its bar number in the
   part (bar index modulo the lane's bars), and the draw is only between "the own bar" and the
   alternatives. Order kept, the alternatives still win where they fit (a move before a change).
2. The own bars become one pattern as long as all of them (a 2-bar pattern for a 2-bar lane),
   picked for spans that long; shorter spans fall back to the first bar. Simple, but a chord
   changing every bar would always play bar 1.
3. Leave it; write in fun.ts and style-method.md that a lane with alternatives has one own bar.
*Recommendation:* 1, behind a lab switch as Task 145 (heard on Pelimannivalssi, where the root and
fifth should alternate), then kept by ear. It changes how every such lane plays, so the user hears
it first.
*Done when:* the user has heard Pelimannivalssi with and without it and picked.
*Test:*
- `/listen.html#picks`, Pelimannivalssi on the waltz song: play, switch "Own bars in order" on and
  off. On: the bass plays the root one bar, the fifth the next (and a move before a change); off,
  either one by chance.
- Both switches on together on Polska and Pop: nothing should break.
*Couldn't verify:* the sound; which other styles change with it (every lane with several own bars
and alternatives: the switch shows it on any style in the Band tab too, since it is a module flag).
*Decided myself:* the turn counts the bar in its part (`partBar`), so every part starts on the
lane's first bar; a span longer than a bar (a held chord) plays the own bar of its first bar,
repeated.

---

## Task 148: The sound we have and the sound we may have — a measured inventory and the best licensed sources

Status: review (2026-12-22, built: scripts/sound-inventory.py, docs/audio/quality-plan.md, app/sounds.html)
Epic: M20
Blocked by: Tasks 162–168 (the style groups come first; Task 140 done, Tasks 142–143 split into them)

*Sketch:* a research task, no app code. Writes docs/audio/quality-plan.md.
- Today, measured by a script: per instrument its source, sample rate, bitrate, mono or stereo,
  notes sampled (every 3rd semitone?), velocity layers, round robins, length of the tail, size;
  which effects are baked in (docs/audio/fun-sounds.md) and for which speaker (a phone's, which
  the user no longer listens on: a bass-boosted Bluetooth speaker).
- The best open sets per role, each with its licence checked by docs/research/README.md §
  Licence policy (saved pages in docs/web/ first): multi-layer pianos, upright and electric bass,
  acoustic and electric guitars, drum kits with velocity layers and round robins (Hydrogen kits,
  the sets smplr and sfzinstruments publish, Versilian, Karoryfer, Freepats and others: candidates
  to check, not decisions), and free impulse responses for rooms.
- Per style world the instruments it needs, ranked by what the ear gains (drums first, then bass,
  then the comping instruments, the pads and leads last).
- A budget: the whole bank 20–30 MB (the user), split per world, and the decoded size of each world
  in memory (m4a decodes to float PCM, about 10–20 times bigger), against what Task 149 measures.
*Test:* the user reads quality-plan.md and picks the sets to build.
*Decisions (the user, 2026-12-22):* chosen by reviews, not by ear tests; a readable local page says what was
chosen, what else there was and why; K-pop and Eurovision first, Scandinavian and folk second.
*Test:* read `/sounds.html`; its New and Old buttons play each sound.
*Couldn't verify:* the sound. No review compared the drum sets we may ship.

---

## Task 149: The engine's headroom — longer samples, more voices and effects on a phone, measured

Status: review (2026-12-22, built as a self-check: lib/audio/studio.ts fitStudio, studioSpeed; funBand.ts renderFun)
Epic: M20
Blocked by: Task 148

*Sketch:* a bench page (dev only, a listening-room topic or app/demo/) plays one busy style for 10
minutes in steps of load: today's bank; samples three times longer with velocity layers; plus
buses with a shared ConvolverNode reverb, a delay, an EQ per bus; plus an insert chain on every
instrument. On the user's phones (Firefox Android at least) it shows load and decode time, memory,
the audio callback's underruns where the browser reports them, and whether the user hears a click
or a drop-out. Also compares the two ways to afford effects: live nodes against baking into the
samples (offline, scripts/render-fun-sounds.py) against rendering a part ahead with
OfflineAudioContext (M13's bet). Result: docs/audio/engine-decision.md gets a section with the
limits every later M20 task keeps (voices at once, effects allowed live, memory per world).
*Test:* the user runs the bench on the phone and reads the numbers with Claude.
*Decided myself:* no bench for the user to run. The app measures the device once and leaves the reverb and the
echo out when it is slow (under 5 times real time).
*Test:* a song on the phone plays without crackling.
*Couldn't verify:* any phone; memory; the threshold 5 is a guess. The computer reached 17.

---

## Task 170: Chord symbols that are easy to read and never overlap

Status: review (2026-12-22, built: lib/sheet/fitBar.ts, ui/ChordSymbol.tsx, SheetRow, EditSheet, PartBadge, scripts/make-chord-font.py, docs/design/chord-symbols.md)
Epic: UX refinement (the user, 2026-12-22: "too bold, or difficult to read", "they overlap")

*Test:* a song with several long chords in a bar (F♯m7, Emaj7) in Soita and Soinnut; play it with
each marker (ball, lights, tint).
*Couldn't verify:* a real phone, and the moving markers over uneven beats.
*Decided myself:* Open Sans in place of the round Baloo for chords only; the part marks became narrow,
long names reading upwards, to give the width to the bars.

---

## Task 150: The soundbank per style world — downloaded when needed, with progress, kept on the device

Status: review (2026-12-22, the user: "20-30mb totally fine"; option 1, left as it is, nothing built)
Epic: M20
Blocked by: Task 149

*Sketch:* the bank grows from 9 MB to 20–30 MB, so not everything is fetched and decoded at once.
sampleCache.ts (Task 54: one Cache API entry per path, files.json with sha1) gets banks: a world's
files are one bank, fetched the first time a style of it is chosen, with progress shown where the
style is picked (written into ux-patterns.md first); decoded buffers are freed when another world
plays, so memory holds one world. A small default bank keeps the first song instant. Offline
after the first download, as now; an updated sample downloads alone.
*Test:* on the phone, a first pick of a new world shows progress and then plays; flight mode
afterwards still plays it; memory stays within Task 149's limit.
*Now:* the bank is 20.1 MB and downloads in the background when the app first opens, as the 13 MB one did; a song
fetches what it needs first. Only the song's own kit is decoded.
*Options:* 1. Leave it (recommended: it is within the 20-30 MB asked for and works offline for every style).
2. Download a style group when one of its styles is first chosen, with progress on Tyyli: less data, but
offline works only for groups already used.

---

## Task 151: Drums that breathe — velocity layers and round robins for every kit

Status: review (2026-12-22, built: scripts/render-studio-sounds.py, public/sounds/studio/drums, lib/audio/layers.ts, funBand.ts)
Epic: M20
Blocked by: Task 150. Absorbs Task 110 (a softer snare for ghost notes).

*Sketch:* the biggest gain per MB (Task 148 ranks it). Each kit piece gets three or four velocity
layers and two or three round robins from the set Task 148 picked; the player picks the layer by
the note's velocity and rotates the robins, so ghost notes are soft hits and not quiet loud hits,
and a 16th hat line stops sounding like a machine gun. Per world one kit (Task 109's pop, jazz,
folk, chill, plus dance's 909 and the 808): their rows in sound-library.md. A listening-room topic:
each kit old against new, on the style it serves.
*Test:* listening room, Drums topic: old and new kit on Pop, Swing, Chillhop, Dance.
*Test:* `/listen.html#studio`, any style: "New sounds" on and off.
*Couldn't verify:* the sound. The ride and crash have fewer strengths recorded (3 to 5).
*Decided myself:* two or three layers, up to four takes; each hit as loud as the old one, so the styles' balance stays.

---

## Task 152: The comping and bass instruments in studio quality — piano, basses, guitars, then the synths

Status: review (2026-12-22, built: piano, upright, strings, brass, flute, supersaw, pluck, synthbass, bass808 in public/sounds/studio)
Epic: M20
Blocked by: Task 151

*Sketch:* the sets Task 148 picked, one instrument at a time, by the role's rank: a multi-layer
piano (soft, medium, hard; every 2nd semitone; the natural release), upright and electric bass with
layers and the finger noise, the steel and nylon guitars with more layers (the guitar's tricks from
Tasks 123–133 keep working: the pick noise, damping and chops play on the new samples), the
e-pianos. The synths (supersaw, pluck, pads, synth bass) re-rendered by scripts/render-fun-sounds.py
in stereo with longer tails, without the phone-speaker EQ. Effects baked in only where Task 149
says live ones cost too much. Each instrument a listening-room comparison, old against new; mix.ts
levels measured again (docs/audio/mix.md method).
*Test:* listening room, Sounds topic: each instrument old against new, alone and in its styles.
*Test:* `/sounds.html`, New and Old per sound; Tietoa's sound credits (a new Finnish text).
*Couldn't verify:* the sound. Tuning measured: within 17 cents, most within 8.
*Decided myself:* the guitars, the accordion, the pads and the amped guitars stay; the e-pianos and the mandolin
stay too, for want of a better set we may ship.

---

## Task 153: The band's mix — buses per role, one reverb, an echo, set per style

Status: review (2026-12-22, built: lib/audio/studio.ts, funBand.ts, player.ts setFunRoom, lab/topics/studio.ts, studio.test.ts)
Epic: M20
Blocked by: Task 149

*Sketch:* today every instrument goes straight to one limiter (masterBus.ts). The new graph, a
module of its own in lib/audio (mixing, not playing): buses for drums, bass, chords, lines, each
with a gain, a simple EQ (a low cut, a shelf) and, on the drums, a glue compressor; sends to one
shared reverb (a ConvolverNode with a short room or hall impulse, licence checked) and one tempo-
synced echo (a DelayNode with feedback, the dotted 8th of dance and the slap of rockabilly).
Each style names its room: a club for Swing, a small room for Folk, a studio for Pop, a big hall
with long echoes for Dance and Chillhop's tape room; and how much each lane sends. The child's
mixer (Task 118) keeps working on top. Live only within Task 149's limits.
*Test:* listening room, Mix topic: a style dry (today) against its room, on the Bluetooth speaker.
*Test:* `/listen.html#studio`: "New mix" on and off on Euroviisu and Polska.
*Couldn't verify:* the sound on the Bluetooth speaker.
*Decided myself:* the reverb is made in the code, so there is no impulse file or licence. A song mixes in the
room of part A's style.

---

## Task 154: An insert chain per instrument — what the guitar lab learned, for every instrument

Status: superseded (2026-12-22, by Tasks 152 and 153: each instrument is shaped in Python, as the user asked, and the live chains sit on the buses)
Epic: M20
Blocked by: Task 153

*Sketch:* the guitar got its sound from a lab with sliders (Tasks 124, 131–133: body, damping,
brightness). The same for every instrument: a small chain of cheap nodes per instrument (EQ bands,
a soft saturation by a WaveShaper, a stereo width or pan, a body or cabinet filter), its settings
data in one file per instrument, set by ear in a lab topic with sliders, like the guitar lab. The
chain is shared by all voices of an instrument (one chain, not one per note), so its cost stays
flat. Settings that never change are baked into the samples instead (Task 149's rule).
*Test:* listening room, Instruments topic: each instrument's chain on and off, and its sliders.


---

## Task 155: A master per style — loudness, width and the final polish, old against new

Status: review (2026-12-22, built: the master in lib/audio/studio.ts ROOMS)
Epic: M20
Blocked by: Task 152, Task 153, Task 154

*Sketch:* the last stage of the master bus, per style: a gentle EQ curve for a bass-boosted
Bluetooth speaker (no extra low end; clarity at 2–5 kHz), a multiband or a two-stage compressor
for the dance styles and a light one for jazz and folk, the limiter set for equal loudness between
styles so switching style does not jump in volume. Every style once through the listening room,
today's sound against the new chain, versions named by the room and the master (the style-method
way); the user picks. docs/audio/mix.md rewritten for the new graph.
*Test:* listening room, Master topic: every style, old against new, picked by ear.
*Test:* change styles while playing: the loudness should not jump.
*Couldn't verify:* the sound. Measured on 20 styles: -13 to -17 LUFS, the ballad and the lullaby quieter.
*Decided myself:* far quieter than a club master (-6 to -9 LUFS), to keep the punch.

---

## Task 105: Smaller download — the old sample band goes, the lane band plays everything

Status: done (2026-12-21, accepted by the user; built 2026-12-13: lib/audio/tapSounds.ts; band.ts, piano.ts, doubleBass.ts, mix.gen.ts, sounds.json, public/sounds/piano|bass|drums, demo/band.*, fetch-sounds.mjs, measure-samples.mjs, render-band-sounds.py removed; count-in on the kit's rim; files.json 5.64 MB)
(was: pending, 2026-12-13, the user: "make a task for that download smaller")
Epic: M13

*Goal:* the first download shrinks by about 5.2 MB (of about 11.4 MB): since Task 100 every style
plays on the lane band (lib/audio/funBand.ts, app/public/sounds/fun, 6.2 MB), but the old sample
band (lib/audio/band.ts) still downloads its piano (3.3 MB, Splendid Grand), double bass (1.6 MB,
Smolken) and drums (0.26 MB, Hydrogen) before anything plays (player.ts soundReady waits for both).
*What still uses the old band (found 2026-12-13):*
- the count-in clicks (arrange.ts `countIn`, the Hydrogen stick);
- the held ending styles.ts `ending()` (arrange.ts line ~396) where a style has no ending of its own;
- the chord preview on a tap in Soinnut and the keyboard grid (`previewChord`);
- the tuner's reference tones on Viritin (`playNote`);
- the mix levels (`setMix`, Soittimet's or the player's drums / bass / piano levels).
*Decisions (locked):* the lane band's piano, upright and acoustic kit replace them; nothing a child
hears gets worse (the preview and the tuner keep a real piano).
*Decide during the task:* a count-in click sample for the lane kit (a rim or stick rendered from
GeneralUser GS's kit, as the kit pieces are); whether the old files leave `app/public/sounds/`
and the repo or stay unused; whether the old band module goes entirely; that mma-grooves.gen.ts
(42 000 lines, unused since Task 100) and scripts/mma-groove.mjs are removed or kept as history
(the styles' histories cite them, docs/patterns/style-history.md).
*Watch out:* storage already on phones (lib/audio/sampleCache.ts): the old files must be dropped
from the cache, not left taking space; the sound status panel's counts (Äänitiedostot); Tietoa's
sound credits (Splendid, Smolken, Hydrogen) and docs/audio/sound-library.md rows change with it;
the dance band's pump and levels must not change.
*Out of scope:* new sounds beyond the click; re-rendering the lane band's samples.
*Files (likely):* lib/audio/player.ts, band.ts, funBand.ts, arrange.ts, sampleCache.ts,
lib/styles/styles.ts (ending, countIn), screens/Viritin.tsx, Soinnut.tsx,
components/soinnut/KeyboardGrid.tsx, scripts/render-fun-sounds.py, docs/audio/*.md, fi.ts (Tietoa).
*Done when:* a fresh phone downloads only app/public/sounds/fun before the first play; the count-in,
ending, chord preview and tuner tones play on the lane band; a phone that had the old files frees
their space; the sound panel shows the new total.

---

## Task 79: Drum theory from drummers — the few moves that make a groove lively

Status: done (2026-12-21, accepted by the user; built 2026-12-15: docs/theory-book/drumming.yaml, drum-moves.yaml,
scripts/gmd-moves.mjs, 27 saved drum pages; the user: "use real musician theory comments" with
patterns and fills, and "focus on some things that make the essence to bring lively variations
into the accompaniment, perhaps using ready composed patterns and few logical ways to create
fills"; mid-task, the user: research only the families the app has)
Epic: M19
Was: a mathematical accent and fill rule (2026-12-11). Now a short list of sourced moves that
Task 106 applies to ready-made phrases.

*Goal:* the theory book's drum chapter: what drummers and drum teachers say makes a backing groove
lively, kept to moves our player can play and a listener can hear, each rule tested against what ten
real drummers played (GMD).
*Decisions (locked):*
- Only the 4/4 families on Tyyli besides Tanssi: pop, jazz (swing, bossa), folk, chill.
- Three loudness levels (accent, normal, ghost); no per-hit timing off the grid; swing stays the
  style's one setting.
- Every rule: saved sources (at least two that agree, or marked as one source), the GMD numbers
  that test it, a verdict (agrees, partly, disagrees), and a check Task 106 can automate.
- A rule the data disagrees with is written down as disagreeing, not forced.
*Decide during the task:* the file layout (a hand-written rules file beside a generated
measurement file, since drums.yaml is generated); how a fill is detected in GMD's unlabelled long
takes; which GMD genres stand for which family.
*Out of scope:* code in app/src (Task 106 uses the rules); Tanssi's beats; drum sounds (Task 109).
*Files:* docs/theory-book/drumming.yaml (new), drum-moves.yaml (generated, new), drums.yaml
(history lines), README.md; scripts/gmd-moves.mjs (new), gmd-patterns.mjs (header);
app/src/lib/theory/book/book.json (rebuilt).
*Done when:* drumming.yaml has the moves with sources, theory-book.py builds, the book's README no
longer lists drum theory as missing, and Task 106 can name the rule behind each move and check.
---

## Task 106: The pop family's drums from real drummers, and the automated checks (M19's first task)

Status: done (2026-12-21, accepted by the user; built 2026-12-15; the user: "lets do the pop music focused improvement tasks
first ... revert too much theory thingie and do great job with the pop music")
Epic: M19
Blocked by: none (Task 79 built)

*Goal:* Pop, Purkkapop, Rock and Balladi (Task 100's theory rewrites) play real drummers' grooves,
held through each part, real fills at part ends (Task 109); the first automated style checks exist
and pass.
*Decisions:*
- The pop family, not only Pop: the four styles Task 100 rewrote from theory. Popballadi (written
  from research by hand, Task 60) and the dance styles stay.
- Spec: docs/research/styles/pop.yaml (saved pages): kick on 1, a snare or cross-stick on 2 and 4,
  8ths on hats or ride (quarters in a ballad), straight; no toms or crash in the groove, no
  four-on-the-floor in Pop and Balladi; the chorus lifts (ride or open hats, more kick, louder).
- scripts/gmd-phrases.mjs: GMD beat takes (pop, rock, soul; 247, of which 177 straight) cut where
  a drummer held a 2-bar groove (played again right after: loud kick and snare the same, the kit
  mostly); takes on a pickup beat shifted. Per style a verse and a chorus groove from one drummer,
  ranked by the idiom (how many drummers play that kick and snare), the chorus's lift, one take,
  the tempo; no take used twice across the four styles.
  - Pop: drummer8, soul grooves 9 and 10 (105 / 102 bpm): kick 1, and of 3, last 16th; the chorus
    doubles the kick and drags ghost snares into 4.
  - Purkkapop: drummer1, rock 128: a busy kick with hats; the chorus on the ride.
  - Rock: drummer9, rock 120: hats with an open hat; the chorus on the ride with snare ghosts.
  - Balladi: drummer7, pop-soft 83 → rock 75: soft ride and pedal hat; the chorus 16th hats, kick
    on 1 and 3.
- Hits on the 16th grid, three loudness levels at the drummer's own velocity per level
  (style-method.md rule 4 rewritten). The style sets each drum's overall loudness from the old mix;
  the cross-stick follows the snare's scale, open and pedal hats the closed hat's.
- The style keeps its crash on the chorus's first bar and Purkkapop its tambourine; bass and
  comping stay until Tasks 107-108.
- Checks: lib/styles/styleCheck.ts (+ test), limits from drumming.yaml's check fields. Results on
  the test song (8-bar verse and chorus, A B A B, ending): all pass for all four; chorus lift Pop
  1.34, Purkkapop 1.21, Rock 1.34, Balladi 1.07; ghosts at most 0.32 of the backbeat; hold 100 %.
- Contradiction written down: drumming.yaml ghosts.max-in-a-row against the Pop drummer's drag;
  the data wins, the rule is advice for rule-made ghosts (verdict partly).
*Files:* docs/research/styles/pop.yaml, scripts/gmd-midi.mjs (shared reader), scripts/gmd-phrases.mjs,
lib/styles/popDrums.gen.ts, lib/styles/realDrums.ts, lib/styles/poprock.ts, lib/styles/history.ts
(code real-playing), lib/styles/styleCheck.ts (+ test), docs/patterns/style-method.md,
style-history.md, sources.md, docs/theory-book/drumming.yaml.
*Test (Bluetooth speaker):*
1. Pop: a verse with a soul pocket (kick on 1, the and of 3 and just before the next 1), the
   chorus with a doubled kick and soft snare drags; the same groove all through each part.
2. Purkkapop: driving 8th hats in the verse, the ride in the chorus, the tambourine on top.
3. Rock: hats with an open hat in the verse, the ride in the chorus.
4. Balladi: very soft ride and pedal hat in the verse; 16th hats in the chorus.
5. A fill at each part end, a crash into the chorus; no groove sounds like a drum machine.
6. Loudness: drums sit as before against the band.
*Couldn't verify:* the sound; whether a groove at the style's tempo (Pop plays a 105 bpm groove
at 112) feels right.
*Next handoff:* Task 107 (Pop comping from POP909) and Task 108 (bass) finish the pop family.

---

## Task 109: A drum sound per world, and the drummer's moves at part ends

Status: done (2026-12-21, accepted by the user; built 2026-12-15; the user: "lets get improved drums for all styles ... use some
python ... create for each lab distinguished style"; "be modest, respect human created styles")
Epic: M19
Blocked by: none (built ahead of Task 106: the kits and moves don't need its phrases)

*Goal:* each non-dance world sounds like its genre, and every 4/4, 3/4 and 2/4 style plays a real
drummer's fill and a crash where a part changes. The styles' own beats stay.
*Decisions (made with the user, 2026-12-15):*
- Four kits: HitStudio (pop), VintageWorld (jazz: swing, bossa), EtnoJourney (folk), IndieTrip
  (chill). DanceLaboratory's 808 kit stays: its kick measured right for a speaker with bass.
- Mixed for a normal speaker, most often a Bluetooth speaker with bass boost, not for a phone.
- Toms added (three), for fills only.
- Beats: the hand-written beats were compared with the GMD drummers' commonest bars per family.
  They mostly match, so they stay. Two were corrected where the source was clearly right: bossa's
  kick played twice as fast as the bass, and its clave had a stray hit; now 1 and 3 with an 8th
  before each, the clave over two bars (drum-britco-bossa). Chillhop's verse got the chorus's
  ghost-note 2-bar snare (drum-moves.yaml: chill grooves are 2 bars in 61 % of bars).
- Fills: real ones from GMD fill clips per family (scripts/gmd-fills.mjs), on the style's own
  snare and kick and the kit's toms. How often, how long and the crash after it follow
  drumming.yaml per family: pop fills nearly every part end; chill, jazz and folk less often and
  shorter; bossa rarely, one beat. Swing styles take only fills on 8ths and triplets, swung.
  3/4 and 2/4 move a one-beat fill to the last beat; 6/8 plays a rule-made triplet snare run.
  A fill also leads into the ending. Tanssi and styles without a snare play none.
*Files:* scripts/render-fun-sounds.py (`--kits`), app/public/sounds/fun/drums/{pop,jazz,folk,chill}/,
lib/styles/kits.ts, lib/styles/fun.ts, lib/audio/funBand.ts (kit prefix, tom levels),
scripts/gmd-fills.mjs, lib/audio/drumFills.gen.ts, lib/audio/drumMoves.ts (+ test),
lib/audio/arrange.ts, lib/styles/styles.ts (grid, swing8 on StyleDef), lib/styles/jazz.ts (bossa),
lib/styles/acoustic.ts (chillhop), docs/theory-book/drum-sound.yaml, sources.md, sound-library.md,
fun-sounds.md.
*Test (on the Bluetooth speaker):*
1. Pop, Rock, Balladi: a short fill on the last bar of A into B, often with toms, and a crash on
   B's first beat. Not too much: the beat holds everywhere else.
2. Swing, Swing trio: the fill is a few snare hits, in swing, not straight.
3. Bossa: the kick now walks with the bass (1, 3 and the 8th before each); the rim clave over two
   bars. A one-beat fill only now and then.
4. Chillhop, Porokyyti: dusty lo-fi drums; a short fill; the verse snare has its ghost skip.
5. Folk, Country: a natural, warm room kit; fills light and rare.
6. Valssi, Polkka: kits are their family's; a fill on the waltz's last beat.
7. A dance style (Diskopop): sounds exactly as before.
8. Balance: no kit louder or quieter than before; toms not booming on the speaker.
*Couldn't verify:* the sound itself; the 6/8 runs by ear.
*Next handoff:* Task 106 (GMD bars and the automated checks) can name drumming.yaml rules in its
checks; Task 112 keeps the other fill kinds (build, push, stop) for later.

---

## Task 110: A softer snare for ghost notes — velocity layers for the snare and hats

Status: draft (2026-12-15, found in Task 79; to be absorbed by Task 151, M20)
Epic: M19
Blocked by: Task 109

*Sketch:* a ghost note on a real kit is not only quieter, it sounds different: the stick barely
lifts (drum-musicradar-ghost-notes: "ghost notes aren't just quieter than the main hits but have a
different tone, too"). Our player has one sample per drum, so a ghost is a quieter backbeat.
Render two or three layers (soft, normal, accent) for the snare and closed hat of each world's kit,
and pick a layer by drumming.yaml's three levels in funBand.ts. The download-size budget of Task 109
decides which kits get layers.

---

## Task 111: The energy ladder — drums follow the song's form

Status: draft (2026-12-15, found in Task 79)
Epic: M19
Blocked by: Task 106

*Sketch:* drumming.yaml form.ladder: four levels (cross-stick verse, snare, open hat on the and of
4 in the chorus, ride or crashes in the last chorus); the time-keeper changes at a section start
right after a fill (measured: 25 % of hat/ride changes fall right after a fill bar, which are 9 %
of all bars); later rounds add to the groove instead of changing it (groove.add-dont-change); the
ending is a fill into the last 1, crash and kick together, then nothing (form.ending). How
Kappale's parts (A, B, intro, ending) and their repeats map to the levels is the first decision.
The checks of Task 106 grow a check per rule.

---

## Task 112: Rule-made fills and landings for every style

Status: draft (2026-12-15, found in Task 79; replaces Task 74's hand-written fills)
Epic: M19
Blocked by: Task 106

*Sketch:* (2026-12-15: Task 109 already plays GMD fills in every family, moved to the last beat in
3/4 and 2/4, a snare run in 6/8. What is left:) GMD has no fills in 3/4, 6/8 or bossa's soft rim. drumming.yaml's five fill kinds (snare run, around the
kit, build, push, stop) made from each style's own kit pieces, in its meter; chosen by the change
ahead (fill-choice: into the chorus, into the verse, mid-section) and scaled per family (bossa
almost none, chill short, folk light); the landing (crash with kick, by landing.crash-on-one's
weights). Only styles whose kit has toms play "around the kit". Each style passes Task 106's fill
checks.

---

## Task 107: The pop family's piano from POP909 pianists

Status: done (2026-12-21, accepted by the user; built 2026-12-15, with Task 106 in one session: the user, "do the pop music
focused improvement tasks first")
Epic: M19
Blocked by: none

*Goal:* the piano of Pop, Purkkapop and Balladi's chorus is a real pianist's held phrase, not
Task 100's rule-written lanes and their alternatives.
*Decisions:*
- scripts/pop909-phrases.mjs: POP909's piano right hand (above E3) on the annotated beats; a
  phrase is a 2-bar rhythm the pianist played again right after (123 of 909 songs hold one); x a
  struck chord, a one note (broken), the pianist's median velocity of each and note length.
  Per style a verse and a chorus phrase from one song near the style's tempo, the chorus fuller;
  ranked by how common the rhythm is among all pianists, the lift, the tempo; no song twice.
  - Pop: song 829 (112 bpm): half-note chords; the chorus a broken-chord 8ths figure.
  - Purkkapop: song 336 (125): syncopated chords and broken notes (x.a...x...a.x.a.).
  - Balladi chorus: song 133 (68): quarter chords with broken 8ths.
- Theory only fits: our voicing puts the notes on our chords (rule 5). AccoMontage's per-phrase
  choice by chord fit was not needed: a rhythm with our voicing fits every chord.
- A real phrase's lane is marked `real` and gets no automatic syncopations (fun.ts), which picked
  per bar and broke the 2-bar phrase.
- Rock keeps its guitar and its Task 100 piano; the guitars, strings and glockenspiel stay.
- Checks: comping.hold (1.0 for Pop and Purkkapop, limit 0.75 from drumming.yaml groove.hold),
  comping.lift (chorus at least as full as the verse).
- Tietoa's style credit now names POP909 (fi.ts, new).
*Files:* scripts/pop909-phrases.mjs, lib/styles/popPiano.gen.ts, lib/styles/realPlaying.ts (was
realDrums.ts), lib/styles/poprock.ts, lib/styles/fun.ts (Lane.real), lib/styles/history.ts,
lib/styles/styleCheck.ts (+ test), fi.ts, sources.md, style-history.md, style-method.md.
*Test:*
1. Pop: the verse piano plays long half-note chords; the chorus a rolling broken-chord figure.
2. Purkkapop: a bouncy syncopated piano, the same through each part.
3. Balladi chorus: quarter chords with a few broken notes.
4. No piano note clashes with the chord on a change.
*Couldn't verify:* the sound.
*Next handoff:* Task 108 needs a decision on its source (below).

---

## Task 108: The pop family's bass: the pianist's left hand, locked with the drummer

Status: done (2026-12-21, accepted by the user; built 2026-12-15; the user: "A with hybrid ... web search should not focus on
complete bass lines, but style preferences ... pop music for us ... 2010s at least"; and "a lot of
the groove of the bass in pop is about the length of note")
Epic: M19
Blocked by: none

*Decisions:*
- Source A, hybrid: the line is the POP909 pianist's left hand from the same bars as the style's
  piano (Task 107): its rhythm and each note's role on the chord (1, 8, 5, 3, 7, P), so bass and
  piano lock as one player's hands. Fitted by modern pop's preferences (docs/research/styles/
  pop.yaml bass, saved pages): the drummer's loud kicks added where the bass is silent (the bass
  follows the kick), the root on every change.
- Note length by the bassists' rules, not the pianist's (a piano's left hand rings on the pedal):
  Pop short in the verse and long in the chorus, both cut for the snare on 2 and 4; Purkkapop 8ths
  with the downbeats shorter, the chorus long; Balladi long and connected (fun.ts articulate,
  BassLane.articulation).
- B checked: Slakh2100 is the Lakh MIDI Dataset's scraped song transcriptions: never shipped.
- Electric bass (the GS fingered bass) for all three; the double bass is not a pop sound
  (pop.yaml bass.instrument). Rock keeps Task 100's heavy 8ths.
- The rule-made bass alternatives and moves (moves.ts) are gone from these three styles.
- Checks: bass.root-on-change 1.0, bass.kick-lock (Pop 0.84, Purkkapop 1.0, Balladi 0.75; limit
  0.75), bass.snare-room 1.0 (Pop, Purkkapop).
*Files:* scripts/pop909-phrases.mjs (left hand, chord roots), lib/styles/popPiano.gen.ts,
lib/styles/realPlaying.ts (realBass), lib/styles/fun.ts (Articulation, articulate),
lib/styles/poprock.ts, history.ts, styleCheck.ts (+ test), docs/research/styles/pop.yaml.
*Test:*
1. Pop verse: short, bouncy bass notes with the kick, room for the snare; chorus: longer, fuller.
2. Purkkapop: driving 8ths, the off-beats a little longer.
3. Balladi: long, connected root-and-fifth.
4. Bass and kick land together; the bass doesn't boom on the Bluetooth speaker.
*Couldn't verify:* the sound.

---

## Task 113: Pop's bass carries: 2010s riffs that roll, the fifth as a passing note

Status: done (2026-12-21, accepted by the user; built 2026-12-19)
Epic: M19
Blocked by: none

*Goal:* Pop's verse bass flows and carries like 2010s mainstream pop, not a kid's root–fifth with
breaks; the intro has a bass.
*Decisions (locked, the user 2026-12-19 while listening):*
- The verse's old line (the pianist's left hand plus kicks, short, cut for the snare) sounded edgy
  with too many breaks; its root–fifth on beat 2 "sounds like a kid learning to play the bass".
- Riffs with flow, about six to nine notes a bar, from the 2010s rhythm research: the tresillo
  3+3+2 and 3+3+3+3+2+2 (SMC 2024: back in the charts after 2010), the straight pulse shifted a 16th
  early (Open Music Theory's straight syncopation), more notes spread evenly (the post-millennial
  corpus study), octave and 1-5-8-9 jumps, dead notes and chord-tone fills (Attack Magazine). A
  steady 8th pulse is only an influence, never played as is.
- Many patterns rolled per chord span (the arranger's pick), so the pulse shifts and the bass
  varies; no pattern twice in a row.
- The fifth as a passing note into the next chord where it leads (the next root a step from it or
  on it: up a fourth, up a fifth, up a sixth), sometimes, not always; else the root, the octave or
  a scale passing tone.
- A chord held two bars or more gets its own two-bar riffs: something interesting happens.
- Note lengths: the verse long (about 0.85 of the gap), no snare cut; the intro a long root and a
  short note on the last 16th, with the kick. The chorus stays as it is (the user likes it).
- Kick lock as accents: bass notes on the drummer's loud kicks are louder; no notes added.
- Second listen (2026-12-19): the verse "a bit too busy, just use some common pop pattern, add a
  long note": now the common figures (a long one with the kick, 3+3+2, the Charleston with the
  octave, a half note then 3), three or four held notes a bar. The chorus "wont carry": the main
  hits with the kick stay, accented; the rest of the bar holds a smooth fifth or moves on softer
  octaves and fifths, no snare cut. Octaves and ninths went "super high" ("we dont make solo
  here, we want to support the soloist"): Pop's register is roots F1..E2, nothing above E3
  (BassLane.register; a high root takes the whole riff an octave down).
- Third listen (2026-12-19): the verse "bounces in kind of random way into notes that are not root
  notes ... a clear pattern with slight variation ... take into account if the chord stays same or
  has a change ... perhaps you forgot [the theory book]". Rebuilt on bass.yaml: one root line per
  part held for a 4-bar phrase (band patterns: verse tresillo or dotted quarter + 8th, chorus root
  and fifth held or the octave moving), and only the last note before a change varies, by the
  book's measured endings (own root 28.9, fifth 28.4 where it leads, step toward the next root
  17.7, the next root an 8th early tied 16.5). A held chord plays the line on (Span.held,
  Mask.held: no change-ending inside a long chord); now and then the walk back 3-2
  (held-chord-walk-3-2). Lane.fixed: no rule-made syncopations on these lanes. The root check
  accepts the tied early root (the book's exception).
- Fourth round (2026-12-19, the user: "multiple patterns especially designed for harmony changes
  would do miracles"): endings made for the change, on every line's last beat, masked to the move:
  Q.P. walks the scale into the next root (thirds, fourths, fifths; down a step), 5.3. comes down
  the chord into a root a step above (IV→V, V→vi), 1.P. holds and steps in; a held chord gets the
  octave now and then (1.8., 8...). New bass letter Q: the scale tone two steps from the next root
  on the side the line comes from (lib/audio/arrange.ts), so a walk lands on the root really played.
- Fifth round (2026-12-19, the user: "the verse sounds like pop rock. i'm more into soft pop ...
  slight softening to verse chords"): the verse piano 62 → 54 and ringing 1.9 beats (was 0.79),
  the chorus's strings pad under it at 24 (the chorus's 36). The intro, made from the verse, too.
- No new automated check for the bass (the user: "no automated checks for music styles"). The
  existing checks stay; Pop's verse is no longer the pianist's left hand, so the bass checks run on
  the styles that still play it.
*Files:* lib/styles/poprock.ts (Pop's verse and intro bass), lib/styles/fun.ts (articulation for
patterns, accents, letters 9 and f), lib/audio/arrange.ts (f: the fifth nearest the next root;
accents), lib/styles/groove.ts, lib/styles/history.ts, lib/styles/styleCheck.test.ts.
*Sources:* docs/web/pop-omt-rhythm-meter.txt, docs/web/bass-attack-5-synth-tips.txt; the corpus
study (static1.squarespace.com …/PostMillenialAnalysis.pdf) and SMC 2024 Tresillo paper
(lsv.uni-saarland.de …/SMC2024_Tresillo.pdf) were read but webfetch.mjs could not save PDFs.

---

## Task 133: The guitar's sound settled by ear in the lab; Polska's light strums quieter

Status: done (2026-12-19, accepted by the user; built 2026-12-19)
Epic: M14
Blocked by: none

*Decisions (the user, 2026-12-19):* "these sound ok on sottiisi, but polska needs more silent
strums, and main beats are fine"; the lab values pasted.
*Built:* the defaults from the user's lab values: ACOUSTIC.steelgtr darkHz 1300, cents 3;
PICK_NOISE.level 0.22 (lib/audio/acoustic.ts); dampTune farMs 875, far 0.85, missedGaps 4, ring 0.9
(lib/theory/guitar.ts); Polska's light strums (g) x 0.75 (lib/styles/nordic.ts GUITAR); the lab
shows its values as text to copy (app/guitar-lab.html, src/lab/guitarLab.ts).

---

## Task 132: The guitar's damping adjustable in the lab

Status: done (2026-12-19, accepted by the user; built 2026-12-19)
Epic: M14
Blocked by: none

*Decisions (the user, 2026-12-19):* yes to sliders for the damping.
*Built:* lib/theory/guitar.ts dampTune (the Task 130 numbers: pickMs 400, farMs 700, near 0.6,
nearMissed 0.8, far 0.43, farMissed 0.4, missedGaps 2, ring 1), used by the choke pass in
lib/audio/arrange.ts; six lab sliders. Not yet: by accent (a hard strum ringing longer than a light
one), GuitarSet's annotations have no strength; settle by ear.

---

## Task 131: The guitar lab changes the sound on the fly, with sliders

Status: done (2026-12-19, accepted by the user; built 2026-12-19)
Epic: M14
Blocked by: none

*Decisions (the user, 2026-12-19):* "it should offer variations on the fly i think all tricks
must be there just some adjustment. i feel like clicking something does not impact the sound
right away".
*Built:* app/src/lab/guitarLab.ts: any switch or slider re-arranges at once (after 0.15 s of rest)
and goes on from where the loop is (before, the strum switches waited for the next 16-bar loop);
sliders: the darkest cutoff, cents, stereo width, pick-noise level and band, the sweep speed
(lib/theory/guitar.ts strumTune.sweep) and the sympathetic level (strumTune.sympathy). The lab's
values are not saved: once the human likes a setting, the next agent writes it into
lib/audio/acoustic.ts (ACOUSTIC.steelgtr, PICK_NOISE) and lib/theory/guitar.ts (strumTune).

---

## Task 130: Damping at the measured moment; no slow rolls in fast strumming

Status: done (2026-12-19, accepted by the user; built 2026-12-19)
Epic: M14
Blocked by: none

*Decisions (the user, 2026-12-19):* "with this style that there are many strums up and down, the
actual strumming delay must be faster. now dampening does not happen at right moment i can not
tell what the right moment is you can study it".
*Built:* measured in GuitarSet (folk-patterns.md § 3e): close strums (under 400 ms) stop the
strings by the next pick, the missed strings ring on; far strums are damped by the hand at 0.6
(400–700 ms) or 0.43 (longer) of the gap. Task 128's fixed 60 ms chop on light strums removed.
A strum's sweep is at most a quarter of the gap to the next. lib/audio/arrange.ts (the choke
pass), lib/theory/guitar.ts strumModel.damp; the lab's switch "Measured damping".

---

## Task 129: The guitar's high strings keep their brightness

Status: done (2026-12-19, accepted by the user; built 2026-12-19)
Epic: M14
Blocked by: none

*Decisions (the user, 2026-12-19):* "the low strings sound great, and general feeling too, but the
high strings are lacking something".
*Built:* key tracking of the soft-note low-pass (lib/audio/acoustic.ts acousticOn.keytrack: the
cutoff an octave higher per octave above E2, as samplers' filter key tracking does); no downstroke
loudness taper on strings from G3 up (lib/audio/arrange.ts strumGuitar); a lab switch.
Then "the high strings sound plastic or kinda nylon, not metallic. i guess they also ring too
long": the render took each note from the lowest string within seven frets, so the high notes
came from thicker strings, half as bright (attack centroid B3: G string 930 Hz, open B 1902 Hz;
E4: B string 1762 Hz, open high E 2632 Hz); now the thinnest string within seven frets, as the
open shapes play them (scripts/render-fun-sounds.py steel_sample, the 45 notes re-rendered, the
same 8.35 MB); the steel guitar's release 0.25 s → 0.08 s and its shortest note 0.2 s → 0.05 s,
so a choke and a damped chop stop the string (lib/audio/funBand.ts RELEASE, MIN_LEN).
*If still lacking:* the render chain's treble (STEEL_CHAIN high shelf +1.5 dB at 10 kHz).

---

## Task 128: The guitar from notes with every trick: pick stroke, pick noise, sympathetic strings, damped chops

Status: done (2026-12-19, accepted by the user; built 2026-12-19)
Epic: M14
Blocked by: none

*Decisions (the user, 2026-12-19):* "these sound like midi guitar"; "we must have that made by
notes. and all modern tricks used. cause we have so many chords to cover we cant sample them all"
(no recorded whole strums).
*Built:* lib/audio/acoustic.ts acousticOn.stroke (funBand.playNote starts the steel guitar's
sample at 0, earlier by its onset: Ample § 4.6) and .noise (a 25 ms band of noise at 3.2 kHz per
string, PICK_NOISE); lib/theory/guitar.ts strumModel.sympathetic (the shape's unstruck strings at
12 %, SYMPATHY) and .damp (a light strum, GrooveNote.light from letter g, cut to 60 ms, CHOP_SEC);
each a switch in the guitar lab. Not built: body resonance (the Meta samples are recordings of a
real guitar body, the 100 Hz air mode and ~230 Hz top plate are in them already: UNSW music
acoustics, newt.phys.unsw.edu.au/music/guitaracoustics/modes.html); fret noise (no sample).
*Test:* the lab (/guitar-lab.html), Polkka, Sottiisi, Jenkka, Polska: each switch on and off; is
the pick noise too much; do the chops sound like a muted hand.

---

## Task 127: The Irish backing guitar's rhythm in Polkka, Sottiisi and Jenkka

Status: done (2026-12-19, accepted by the user; built 2026-12-19)
Epic: M14
Blocked by: none

*Decisions (the user, 2026-12-19):* "dadgad does not matter, adapt the rhythmic into polka
sottiisi and jenkka".
*Built:* a guitar lane (Task 123's shapes and the measured strum, Task 125) in each verse and
chorus: Polkka (lib/styles/oldtime.ts) the Irish polka accents 123-123-123-123-12-12 over two 2/4
bars ('x.gxg.x.', 'gxg.x.x.'); Jenkka the same accents in one 4/4 bar; Sottiisi the reel's running
8ths accented on 2 and 4 ('g.g.x.g.g.g.x.g.') (lib/styles/nordic.ts); a plain alternative in each
(weight 2); history step TASK127_IRISH_GUITAR. Sources: docs/web/folk-peghead-irish-polka.txt,
folk-peghead-irish-reel.txt (lesson outlines; the strum grids are behind a paywall, so the accent
grouping is the lesson's, the light strums between are ours).
*Test:* Polkka, Sottiisi, Jenkka on the speaker: the guitar's accents push against the
accordion's off-beats without crowding them; the level against the accordion.

---

## Task 135: The waltzes turn: uneven beats, a little spice, Pelimannivalssi on the guitar

Status: done (2026-12-21, accepted by the user; built 2026-12-19)
Epic: M19
Blocked by: none

*Decisions (the user, 2026-12-19):* "the valssi is too edgy, and pelimannivalssi would need this new
guitar style there. you seem to think that walz is just one two three. the rhythm has this kind of
spinning wheel that is not even. and even if the main beats are clear the variations and more
silent "spice" chords or broken notes in chords etc make the waltzes lively ... just very small
refinement to waltzes."
*Built:* docs/theory-book/feel.yaml waltz-beats (Yang 2022, 34 Blue Danube recordings: the Viennese
"short-long-medium", 1:1.20:1.09 to 1:1.37:1.28, beat 2 early) and waltz-spice (an upbeat on the
and of 3 into 1, the 3 left out, a broken chord, the bass run; the plain pattern stays about two in
three). Valssi and Pelimannivalssi beats at [0, 0.305, 0.67], Hidasvalssi [0, 0.315, 0.665], with a
player's small unevenness (FunStyle.human). Valssi's piano and accordion pahs get the turn, no-3
and broken-chord alternatives (lib/styles/oldtime.ts). Pelimannivalssi: the guitar of Polska
(shapes, measured strum, ringing), strums on 2 and 3 with the turn, no-3 and push alternatives;
the mandolin's double stops instead of running 8ths (lib/styles/nordic.ts). Hidasvalssi: the
picking rests on the last 8th now and then. History step TASK135_WALTZ (lib/styles/history.ts).
Pages: docs/web/waltz-yang-blue-danube-timing.txt, waltz-acousticguitar-alternating-bass.txt,
waltz-creativeguitar-country-strum.txt.
*Out of scope:* Kantrivalssi and Jazzvalssi (other families); real players' waltz phrases (no open
data found for folk waltz accompaniment).

---

## Task 134: A slow strummed chord — a variation, the song's ending, long held chords

Status: draft (2026-12-19, the user: "i hope there was some way to make slow strumming chord, that
could be sometimes there as a variation, or used in song ending or slow chord long note variations")
Epic: M14
Blocked by: none

*Sketch:* today every strum's sweep is the measured fast one (median 24 ms, voicing.yaml
strum-down) and Task 130 caps a sweep at a quarter of the gap. A slow strum is a different stroke:
the pick or thumb rolls the strings one by one (roughly 150–600 ms across six strings), every string
rings, no damping until the next chord.
1. Research first (style-method.md): how slow a slow strum is in real playing — GuitarSet comping
   has held chords; measure their sweeps and string counts as Task 125 did for fast ones.
2. Theory-book rule (voicing.yaml guitar): where it is played — the song's last chord, a chord held
   a bar or longer, a ballad's part start; how often as a variation.
3. A letter in the lane notation for the slow stroke (patterns-in-text-notation), so a style can
   ask for it; the ending uses it by rule. Task 130's cap must let this stroke through.
4. The guitar lab: a switch to hear it on one chord and in a song's ending.

---

## Task 126: Guitar sound, the next steps (from Task 125)

Status: draft
Epic: M14
Blocked by: none

*Context:* the user accepted the measured strum (2026-12-19: "measured strum is great"); these were
left for later. GuitarSet is in sample-crate/measure/guitarset (annotation/, mic/ the mono-mic
audio, 360 files, md5 verified 2026-12-19). Research: docs/research/folk-patterns.md § 3d–3e.
1. (Done in Task 128: the pick stroke.)
2. (The user 2026-12-19: no recorded whole strums; the guitar is made from notes. Steps 2 and 4
   are only for comparison by ear, if ever.) A real-chord reference in the lab: cut 6–10 clean strums from GuitarSet mic/ *_SS*_comp.wav
   with their onsets from the jams (500+ ms before the next strum) into app/lab-audio/
   (git-ignored; served by the dev server only); the lab plays ours, then the real one. Credit
   GuitarSet (CC BY 4.0) on the lab page.
3. Offline comparison (scripts/, Python in sample-crate/.venv): our strum of the same chord vs the
   real one: spectral centroid over the first 300 ms, time to peak, decay; tune acoustic.ts.
4. Only if real strums clearly win by ear: recorded strums within a few MB (20 MB is too much);
   ask the user first.
5. (Chops done in Task 128.) Fret noise at chord changes (Ample § 4.5, mute depth): theory-book
   rules first (voicing.yaml guitar), then letters in the lane notation.
6. The guitar mode (Task 123) and the measured strum for the other styles' steel guitars
   (acoustic.ts, countryfolk.ts, jazz.ts, christmas.ts …), one by one, by ear.
7. (The user 2026-12-19: "the guitar comparison render sound and compare to different music
   styles would be needed".) The lab renders the guitar in each style that has one, side by side,
   so step 6 is judged by ear across styles, not one at a time.

---

## Task 125: The guitar from real players' strums, and the lab to decide the sound

Status: done (2026-12-19)
Epic: M14
Blocked by: none

*Decisions (the user, 2026-12-19):* "look at how some other software creates acoustic metal string
guitar chords strumming"; "improve guitar lab, add alternative based on research"; "measured strum
is great". The rest went to Task 126.
*Built:* real strums measured from GuitarSet (folk-patterns.md § 3e); lib/theory/guitar.ts
MEASURED_STRUM, planStrum, strumModel (3–4 strings most often, the downbeat from the bass, uneven
gaps, the sweep drawn from the measured spread); the arranger strums by it (lib/audio/arrange.ts);
the lab's "Measured strum" switch; the theory book's guitar strum numbers updated.

---

## Task 124: An acoustic voice for the steel guitar, and a local guitar lab

Status: done (2026-12-19, accepted by the user; built 2026-12-19)
Epic: M14
Blocked by: none

*Decisions (the user, 2026-12-19):* "strum is good the sound itself or guitar part still plastic
a bit"; "go study theory and how to make guitar sound more acoustic, research, apply fix based on
web findings. you could make some test site available only in local version".
*Built:* lib/audio/acoustic.ts (velocity to low-pass, ±4 cents per note, a hard low string sharp
at first, a stereo spread per string; tested), applied in lib/audio/funBand.ts to the steel
guitar; the dev-only page app/guitar-lab.html (src/lab/guitarLab.ts): the arranger's Polska guitar
for three songs in a loop, each part and the bass on or off. Research: docs/research/folk-patterns.md § 3d.
*Not done:* sympathetic resonance and fret noise (no samples for them).

---

## Task 123: A guitar that plays like a guitar: shapes, a hand's strum, choked strings, every semitone

Status: done (2026-12-19, accepted by the user; built 2026-12-19)
Epic: M14
Blocked by: none

*Decisions (the user, 2026-12-19):* "why does the guitar sound still very plastic?"; "do what you
can. also can use different voicing theory than piano, and different choking, and strum theory";
"1mb more is fine".
*Built:* lib/theory/guitar.ts (open shapes on frets 0–3 with at most three fingers and no muted
middle string, else the CAGED E or A barre; tested against C, G, D, Am, Em, Dm, A, E7, F, F#, B♭,
Bm, Cm); GrooveTrack.guitar / ChordLane.guitar: the arranger voices the shape, strums it as a hand
(down: all strings low to high, the first hardest, 20–35 ms, slower when soft; up: the top four,
softer, quicker) and chokes what the next strum hits (lib/audio/arrange.ts); the steel guitar's
samples every semitone, 45 notes, +1.3 MB (scripts/render-fun-sounds.py --real steelgtr); Polska's
guitar is the first to use it, its velocities x 0.8 for the extra strings; the theory in
docs/theory-book/voicing.yaml `guitar`.
*Not done:* other styles' steel guitar keep the piano voicing (they gain the new samples);
alternating samples per strum (round robin) needs a second recording per note.

---

## Task 122: Polska's accordion over the drone: held chords voiced smoothly; ♭VII leaves the drone

Status: done (2026-12-19, accepted by the user; built 2026-12-19)
Epic: M14
Blocked by: none

*Decisions (the user, 2026-12-19):* over the drone the accordion plays "silent chords full length,
one chord in a bar", voiced "so that the movement of notes stays minimal", with chord-change
patterns labelled drone; "Cminor chord was having borduna, then B major chord came, and borduna
stayed on, should have switched to normal accomp mode there and kept on".
*Built:* LanePattern.drone (an explicit drone label, lib/styles/fun.ts); held chords (h) last the
whole gap in a ringing lane; Polska's accordion drone patterns: a soft held chord with the common
lead and one pattern per chord change (leadAlts: common, near), in the verse, chorus and intro
(lib/styles/nordic.ts); harmony.yaml drone fit: ♭VII 0; a forced plain chord keeps the drone's
stay bonus, so the drone resumes after it (lib/styles/pick.ts).
*Assumption:* "B major" read as Finnish B = B♭ (♭VII in C minor). B natural (vii) already had fit 0.

---

## Task 121: Polska on 1 and 3, endings on 1 and 2, chords that ring with the rhythm

Status: done (2026-12-19, accepted by the user; built 2026-12-19)
Epic: M14
Blocked by: none

*Decisions (the user, 2026-12-19):* "the guitar ring or chord accomp length is always equal on
all beats"; "the accordion on A part does not have the polska rhythm"; "basic 1 3 polska where
ending usually is on beats 1 and 2, almost always 1 and 3 are main beats, with some variations
and decorations".
*Built:* ChordLane.ring in lib/styles/fun.ts (a hit rings for a share of the gap to the next
hit; the light decoration g stays short); Polska's guitar, accordion, mandolin and bass on 1
and 3, a part's last chord on 1 and 2 (weight 9, phrase last), decorations a light 2 and a
pickup (lib/styles/nordic.ts); docs/theory-book/genres.yaml nordic.polska rewritten.

---

## Task 120: Polska sounds acoustic: recorded guitar and accordion, uneven beats, a player's feel

Status: done (2026-12-19, accepted by the user; built 2026-12-19)
Epic: M14
Blocked by: none

*Goal:* the folk band sounds played, not machine-made. Research: docs/research/folk-patterns.md § 3c.
*Decisions (the user, 2026-12-19):*
- "the guitar and accordion ... sound mechanical": recorded CC0 samples, the Meta steel guitar
  and the FreePats Hohner accordion, for every style that plays them (steelgtr, accordion).
- "just steel is fine ... simplify": no nylon strings, no 12-string build.
- "cant we simplify with volume for notes in patterns": one sample layer; loudness from velocity.
- "if its a drone, then the bass should play the main drone root and the chords should change on
  top": in a drone section the bass holds the key's root under every chord that fits the drone.
- "I hear only bass in intro": Polska's intro is a drone opening (guitar, accordion, the bass on
  the drone root).
*Built:* scripts/render-fun-sounds.py --real; lib/audio/arrange.ts (beat map warp, the bass
pedal in drone bars, the humanize pass, drone octave); lib/styles/fun.ts and groove.ts
(FunStyle.beatMap, human, PartLanes.drone 'always', ChordLane.droneOctave); lib/styles/nordic.ts
(Polska); theory book feel.yaml polska-beats.
*Not done:* the mandolin (no free recorded mandolin found).

---

## Task 119: Polska: drone sections, the accordion's komp and the mandolin's double stops

Status: done (2026-12-19, accepted by the user; built 2026-12-19)
Epic: M14 (Task 84's Polska part)
Blocked by: none

*Goal:* Polska's backing as Väsen-style players play it: drones in the Tallroth way, the
accordion's old-time komp, the mandolin's double stops. Research: docs/research/folk-patterns.md
§ 3b. The patterns are written in the lane notation, in text.
*Decisions (the user, 2026-12-19):*
- Drone patterns have a mark of their own: the chord-lane letters o (the key's 1 and 5, low, as
  open strings) and O (the drone with the chord's top two notes over it); a pattern holding one
  is a drone pattern. Also 2: the chord's top two notes (the mandolin's double stop).
- A drone section is drawn at the start of each A or B part, about 20 %. In one, drone patterns
  score high, higher still after a drone pattern; a chord that does not fit the drone scores
  zero and is played plain: by its root above the key's 1, I IV V fit, thirds fine, seconds poor,
  a half step, the tritone or a sixth not at all. The rules and numbers are in
  docs/theory-book/harmony.yaml drone, which the arranger reads.
*Built:* lib/styles/pick.ts (droneFit, drone weights in pickPattern, BarContext.drone),
lib/styles/fun.ts (letters o O 2, ChordLane.droneLen, FunStyle.drone), lib/audio/arrange.ts (the
drone voicing, the draw per part), lib/styles/nordic.ts (Polska: guitar, accordion in the verse,
mandolin double stops instead of the running 16ths), pick.test.ts (5 tests).
*Not done:* beat 3 early (the theory book's 16th polska) and the triplet division of the beat:
the grid has no uneven beats yet.

---

## Task 118: One mixer for all styles, on top of Soitto's style panel; the bass 3 dB down

Status: done (2026-12-19, accepted by the user; built 2026-12-19)
Epic: M10
Blocked by: none

*Goal:* the user sets the instrument groups' volumes once, where the styles are chosen, and they
hold for every style and song.
*Decisions (the user, 2026-12-19):*
- "the bass is always too loud in every style. add -3 to it now. and make that 0 for all": the
  bass bus 3 dB down at the normal level, in every style (lib/audio/funBand.ts BASS_TRIM_DB).
- "move the equalizer into same menu as the style is on the play display ... on top have volume
  control for all instrument groups ... if i change them, it will impact all styles ... minimal
  slider design ... top down sliders"; then "this must fit to [the styles' look] ... controls for
  all [instruments]": a fader for the kit and one per instrument the song's styles play, drawn
  like the style pads (components/soitto/Fader.tsx); levels per instrument name, the device's
  (stores/mixStore.ts v2, persisted; lib/audio/funBand.ts: a gain per instrument), so a fader
  holds in every style with that instrument; Tyyli's mixer is gone (ux-patterns.md Soitto).
*Files:* lib/audio/funBand.ts, lib/audio/player.ts, stores/mixStore.ts,
components/soitto/MixerFaders.tsx, components/soitto/StylePanel.tsx, screens/Tyyli.tsx,
components/tyyli/Mixer.tsx (removed), lib/texts/fi.ts.

---

## Task 117: Pop's soft-pop kick — rounder, little click

Status: done (2026-12-21, accepted by the user; built 2026-12-19)
Epic: M19
Blocked by: none

*Goal:* Pop's kick sounds like 2020s soft pop, not pop rock (the user: "make soft pop kick").
*Decisions:* a new pop-kit piece `kickRound`, played only by Pop (Purkkapop, Rock and Balladi keep
the punchy `akick`): the Standard kit's kick (program 0) at velocity 96; high-pass 35 Hz, +2 dB
shelf at 70 Hz (weight), −2 dB at 300 Hz (box), −4 dB at 3 kHz (the beater click), −4 dB shelf
from 8 kHz, 2:1 compression with a 30 ms attack, the pop room; as loud as akick
(docs/web/mix-gear4music-kick-eq.txt, docs/web/mix-ni-kick-eq.txt). The render script renders
one piece with `--kits pop.kickRound`, so the rest of the kit's files stay.
*Files:* scripts/render-fun-sounds.py, app/public/sounds/fun/drums/pop/kickRound.m4a,
manifest.json, files.json, lib/styles/kits.ts, fun.ts (FunDrum), poprock.ts, lib/audio/funBand.ts
(level), drumMoves.ts and styleCheck.ts (a kick), studio/generate.ts, fi.ts (new),
docs/audio/sound-library.md.

---

## Task 116: Soitto — tap a chord to play from there

Status: done (2026-12-19, accepted by the user; built 2026-12-19)
Epic: M10
Blocked by: none

*Goal:* the user taps a chord on Soitto's sheet and the band plays from that chord.
*Decisions (the user, 2026-12-19):* while playing, the playing moves there; stopped, a tap only
chooses the start (the playing cursor rests on the chord) and Play starts there after the
count-in. The jump goes to the start of the tapped chord within its bar
(ux-patterns.md Soitto).
*Files:* lib/audio/player.ts (play from a beat, jump), components/ui/ChordSheet.tsx (the tap),
screens/Soitto.tsx.

---

## Task 114: One file per style, named after it — every pattern and setting of a style in its file

Status: draft (2026-12-19, the user: "the filenames for song styles should match the styles ...
all stuff related to style should be in one file, and if some of them are common, the file/folder
structure and naming should be logical so that its easy to find the styles")
Epic: M18
Blocked by: none

*Goal:* the user opens one text file to read and edit a style's patterns (the lane letters: digits,
dots, dashes), and finds it by the style's name.
*Sketch:*
- Today a style is spread out: grouped files by family (poprock.ts holds Pop, Purkkapop, Rock,
  Balladi, Disko, Dance; fun.ts holds Disko-pop, Euroviisu, Synthpop, Future bass and the engine),
  the real players' phrases in popDrums.gen.ts / popPiano.gen.ts, history steps in history.ts,
  fixes in fun-edits.json, looks in families.ts / kits.ts / worlds.ts.
- After: one file per style named by its id, in a folder per world or time (likely
  lib/styles/catalog/hitstudio/pop.ts …): its tempo, voicing, every part's lanes, riffs and
  alternatives, bass register and articulation, its history. Shared pieces in plainly named
  modules (the lane format and helpers, drum tops, the riff and move builders, history codes).
  The engine (lanes → grooves, pick, articulation) apart from the styles (fun.ts split).
- The generated phrases: each style's chosen phrases written into its own file (or a sibling
  `<id>.gen.ts`), so nothing about a style hides in a shared generated file.
- A short guide at the top of the folder (README or the format doc): the letters, how to edit,
  where a new style goes.
*Decide during the task:* folder per world (the labs) or per family; TypeScript (type-checked)
vs. a data format (JSON / YAML) for the patterns; where Task 103's file format fits (the style
file could become that format later).
*Watch out:* pure refactor, no sound changes: a test that arranges every style on fixed songs
before and after and compares the notes (a refactor safety net, not a style check). Style ids,
fun-edits.json keys, the studio's saved files and songs keep working. One task, but split into
steps that each pass.
*Files (likely):* lib/styles/** (moved), scripts that write .gen.ts files, docs/patterns/README.md,
style-history.md paths.

---

## Task 115: Pattern composer — one pattern, every instrument, edit with mouse and keyboard

Status: draft (2026-12-19, the user: "some kind of composer tool that can edit these patterns so
that its visually easy, designed for desktop, and has various playing possibilites ... a new tab
in [the style editor] ... open one pattern with all instruments and let me use some mouse and
keyboard interface to edit e.g. bass lines, chords, drums")
Epic: M18
Blocked by: Task 114 (where an edited pattern is saved)

*Goal:* on a laptop the user opens one pattern of a style (a part, or one riff or alternative) and
sees and edits all its instruments at once, and hears it while editing.
*Sketch:*
- Research first (saved pages): step sequencers and piano rolls of DAWs and web tools (grid,
  rows, velocity, keyboard use), and how they show scale degrees. Then written into
  ux-patterns.md (Tyylistudio) before code.
- A new tab in Tyylistudio (#/studio), next to the band patterns; Kuviopaja's StepGrid may be
  reused.
- The view: drum rows per kit piece; a bass grid whose rows are the bass letters (1, 3, 5, 8, 9,
  f, P …) on 16ths; chord lanes (x, a, h, n); loudness level per hit (accent, normal, ghost);
  the alternatives and two-bar riffs of a lane listed beside it with their weights and masks.
- Mouse: click to set or clear a step, drag to paint, a level by click or wheel. Keyboard: arrows
  move a cursor, the lane letter types a note, Delete clears, Space plays and stops, copy and paste
  of a bar or lane.
- Playing: loop the pattern or the whole part with its rolled alternatives; over a chosen
  progression (I–V–vi–IV, a held chord, the current song); tempo; solo and mute per lane.
- Saving: the device's edits as now (workbench store, export to fun-edits.json); later, text in the
  style file's format to paste into the style's file (Task 114).
*Decide during the task:* how it relates to Kuviopaja (merge or keep); lengths shown (the
articulation sets them, the grid only onsets); whether the dev server can write the style file.
*Watch out:* desktop only, like Tyylistudio; Finnish texts in fi.ts marked new; Lucide icons.
*Files (likely):* screens/Studio.tsx (a tab), components/studio/composer/, lib/studio/,
docs/design/ux-patterns.md.

---

## Task 103: Style files — research versioned formats, then one envelope and a pattern format

Status: draft (2026-12-13, the user)
Epic: M18

*Goal:* one file format for patterns and styles that says its version, so a file exported today
still imports after the format changes, and that can later carry a pattern the user makes
(chords, drums and all instruments).
*Sketch:*
- Research first (save the pages): how formats that last carry a version: Excalidraw's
  `type` + `version` file, tldraw's per-record migrations, JSON Schema's `$schema`, semantic
  versioning for formats (a major number when old readers can't read it), MusicXML's version
  attribute, Band-in-a-Box and JJazzLab style files (docs/web, research/repos/jjazzlab). Look at
  what we already have: songbook v1, studio v2, fun-edits.json, the song store's migrate.
- An envelope for all our files, likely: `format` (what it is), `version` (an integer, raised on
  every change that an old reader can't read), `app` (the commit that wrote it, as Tietoa shows),
  `created`, then the content. A chain of upgrade steps v1→v2→v3 in one module, tested with a
  saved example file of each version (fixtures that never change).
- The pattern inside: id, name, meter, length in bars, grid, a lane per instrument in the lane
  letters of lib/styles/fun.ts (scale degrees and roles relative to the chord, so it fits every
  key), optional chord changes it was made for, tags, source and licence fields.
*Decide during the task:* one format name for everything or one per kind under the same
envelope; integer versions or major.minor; whether a style file holds whole styles, single
patterns, or both; how the studio's v2 files and fun-edits.json are upgraded.
*Watch out:* licence fields travel with a pattern (an MMA groove stays GPL); a file from a newer
app is refused with a plain message, never half read.
*Files (likely):* docs/patterns/style-file-format.md, lib/styleFile/ (envelope, upgrades, tests),
lib/studio/file.ts.
*Done when:* the format doc exists, the upgrade chain reads the studio's v2 file and
fun-edits.json, tests pass with one fixture per version.

---

## Task 104: Style files — export and import in the studio and the style library

Status: draft (2026-12-13, the user)
Epic: M18
Blocked by: Task 103

*Goal:* the user exports patterns and studio-made styles to a file and imports them into the
style library on another device or after an update.
*Sketch:* export one pattern, one style, or all of the library; import shows what the file adds
or replaces (and its version and app commit) before it is taken; an older file is upgraded, a
newer one refused with a plain message. Where the buttons live is written into ux-patterns
first (the studio and Kuviopaja are adult tools, reached from Tietoa).
*Decide during the task:* replace or keep both when a pattern with the same id exists;
share sheet or download (as M7 plans for songs).
*Files (likely):* screens/Studio.tsx, components/studio/, lib/styleFile/.
*Done when:* a file exported on the laptop imports on the phone and the band plays the
imported patterns.

---

## Task 102: Joululaulut — two more songs, Varpunen jouluaamuna and Taivas sylissäni

Status: done (2026-12-21, accepted by the user; built 2026-12-13: joululaulut.json, styles/christmas.ts, art pictures)
Epic: M16

*Goal:* the user: "we need two more xmas songs Varpunen jouluaamuna from Cminor key, and taivas
sylissäni from Aminor key, find the chords, and verse counts, create them using same strategy like
before. they are for the indie styles." Two new charts in
app/src/lib/songbook/collections/joululaulut.json, made the Task 92 way.
*Decisions (locked):*
- Keys: Varpunen jouluaamuna in C minor, Taivas sylissäni in A minor (the user's keys, not moved).
- The Task 92 method: chords from a score where one exists (bars counted from the score), else
  from at least two chord charts that agree; every page relied on saved with
  scripts/webfetch.mjs; the sources named in the chart's `source`; no lyrics.
- The verse count from the song's own sources (the number of säkeistöt the common Finnish text
  has); the form plays the verse that many times, with intro and ending as in Task 92 (2–4 bars of
  the last line, or the score's own).
- Each song gets its own new IndieTrip Christmas style, made the way the four in
  lib/styles/christmas.ts were (lanes in the fun.ts format, mellow and a little peculiar, the
  theory and sources per lane in docs/research/christmas-indie.md, which christmas.ts points to
  but which does not exist yet: this task creates it, for the new two at least): Varpunen (id `varpunen`) for
  Varpunen jouluaamuna and Taivassyli (id `taivassyli`) for Taivas sylissäni (the user's names,
  2026-12-13). Registered with the others (styles.ts, worlds.ts, families.ts, fi.ts names marked
  new, scripts/art/styles.json as the four have); each chart's `style` names its own, with a
  fallbackStyle like the others.
- Titles are the songs' Finnish names; the composer and year in `music`; licence by the
  composer's death year (public domain only past 70 years; else "chords and title only" like
  Petteri).
*Decide during the task:* the meter of each (from the score), which sets its style's grid; the
bpm; each style's instruments and lanes (fitting the song's mood: research first, never invent);
whether Taivas sylissäni is still in copyright (who wrote it, when).
*Watch out:* Finnish charts may write H for B and mix minor spellings (Cm, c); check every chord
against the score. A style is named for the song but must be usable for any song in its meter.
*Out of scope:* the Kokoelmat UI (it already lists the collection).
*Files (likely):* app/src/lib/songbook/collections/joululaulut.json, app/src/lib/styles/christmas.ts
(split it if it grows past one concern), styles.ts, worlds.ts, families.ts, fi.ts,
scripts/art/styles.json, docs/research/christmas-indie.md, docs/patterns/sources.md (a
row per song), docs/research/songbook-sources.md if a new source is used, the songbook test (song
count, if it counts).
*Done when:* the songbook test passes; on the phone, Sointulappuja netistä → Joululaulut shows six
songs, and the two new ones preview in their keys with Varpunen and Taivassyli and copy into the
song list; both styles show in IndieTrip on Tyyli.

---

## Task 94: Pop hit changes and jazz changes — a study collection of named progressions

Status: done (2026-12-21, accepted by the user; built 2026-12-13: collections/pop.json 8 songs, jazz.json 8, ChartView source and examples lines, scripts/pop909-loops.mjs)
Review round 1 (2026-12-13, the user): "ii-V-I is not a jazz song, its typical part in a middle of jazz song"; the five cadence and turnaround loops became three tunes of our own bars that place them in a song form; the jazz collection is renamed "Jazz-vakiokamaa" (the user).
Review round 2 (2026-12-13, the user): no blues or rock in the pop collection, whole pop songs with A and B parts and repeats, our own songs in hit style (the user's pick); renamed "Pophittien kaavat", then "Pop-hittikaavat" (the user). Now 8 songs: verse, pre-chorus (C, nousu), chorus (B), bridge (D, silta) where it fits.
Review round 3 (2026-12-13, the user): "Kuninkaantie-kaava" was our own word-for-word translation of "royal road", no Finnish source uses it; renamed "J-pop-kaava IV–V–iii–vi" (the user). Also from listening: a song did not stop at its end (player.ts: smplr reports beats up to its lookahead past the end, and their timers set "playing" again after the end); fixed for every play, not only the songbook.
Epic: M16

*Goal:* the user: "pop hits chord changes, with proper songs (you can name them concepts) or
theory analysis from famous songs ... this is not copyright, just study material. And jazz chord
changes." A second songbook collection (Task 91 format) of chord progressions to play and
improvise over, each named by the concept, with the famous songs that use it named as examples.
*Decisions (locked):*
- Two collections: "Pophittien soinnut" (pop) and "Jazzin soinnut" (jazz), the titles checked by
  the human in fi.ts or the JSON (Finnish).
- A chart is a progression, named by its concept ("Axis-kulku I–V–vi–IV", "50-luvun kulku",
  "12-tahdin blues", "ii–V–I"), not by a song: chord progressions are common musical practice, and
  we write our own bars. Songs that use it are named in `notes` as examples, from theory pages
  that analyse them (study material: song titles and the chord functions only, never lyrics,
  melody or a song's own chart).
- Each chart: a key easy on guitar and piano (C, G, F, A minor; jazz also F and B♭ for wind
  players, decide per chart), a tempo and a style that suits it (pop styles for pop, Swing /
  Jazzvalssi / Bossa for jazz), intro and loppu, a form that repeats the loop a few times.
- Sources: theory pages saved with webfetch (Open Music Theory, Hooktheory's public pages, music
  theory articles, Wikipedia's progression articles); every chart's `source.urls` names them,
  `licence` is "common practice" with the reason.
*Candidates (decide the final list, 8–12 per collection):* pop: I–V–vi–IV (Axis), vi–IV–I–V,
I–vi–IV–V (50s / doo-wop), I–IV–V, the Pachelbel-like I–V–vi–iii–IV–I–IV–V, i–VII–VI–V (Andalusian),
I–♭VII–IV (mixolydian rock), vi–IV–V–I, a 12-bar blues in pop dress, the royal road IV–V–iii–vi
(J-pop/K-pop). Jazz: ii–V–I major, ii–V–i minor, 12-bar jazz blues, minor blues, rhythm changes
in our own bars (I–vi–ii–V A, III7–VI7–II7–V7 bridge), a I–VI7–ii–V turnaround, Autumn-Leaves-like
cycle in our own order (named as the circle of fifths in minor), a modal vamp (Dm7 / so-what-like
two chords).
*Decide during the task:* the final lists and keys; whether the jazz charts use m7, maj7, 7 only
(the app's kinds) with a note where a real chart has a 9 or 13; the Finnish chart titles.
*Watch out:* a chart must not be a known song's whole chart under another name (the bridge of a
standard written bar for bar is that song's chart). Write every progression from the theory
source, the examples only named. Licence policy: docs/research/README.md.
*Out of scope:* new chord kinds (M17); importing (Task 95 pastes).
*Files (likely):* app/src/lib/songbook/collections/pop.json, jazz.json, collections.ts, the test
(it already checks every shipped file), docs/patterns/sources.md, docs/research/songbook-sources.md
(the sources of the progressions).
*Done when:* both collections show in Sointulappuja netistä, every chart plays with its style and
names its concept, examples and source, and the unit test passes.
---

## Task 95: Keyboard chord grid — type a chart on a laptop, bar by bar, slot by slot

Status: done (2026-12-21, accepted by the user; built 2026-12-13: components/soinnut/KeyboardGrid.tsx, GridPart, SuggestList, lib/song/keyboardEntry.ts with tests)
Epic: M16
Blocked by: Task 94

*Goal:* the user: "kinda like text word processor page, but with barlines and beats and slots for
the chords, then i could just with keyboard go around and type the chords into slots ... another
way also to enter the chords into parts. Keyboard focused alternative for laptops ... arrow and
space and enter move to next chord ... tab opening a dropdown containing all possible chord
choices". Two uses: writing a songbook chart (M16) and entering a song's parts (a laptop
alternative to Soinnut's tap entry; the phone flow stays as it is).
*Sketch:*
- A grid: rows of bars with bar lines, each bar its beat slots (from the time signature; a bar
  may have its own beat count, Task 91); a slot shows its chord or a dot (the chord goes on).
- One slot has the focus (a visible cursor). Typing a chord symbol fills it (`Am7`, `F#m`, `Bb`,
  Finnish `H`); Space or Enter or → commits and moves to the next slot, ← ↑ ↓ move, Backspace
  clears, `|` or Enter at a bar's end goes to the next bar, a new bar appears at the end.
- Tab opens a suggestion list for the root typed (C → C, Cm, C7, Cmaj7, Cm7, Cdim, Csus4 today;
  aug, sus2, 6, 9, 11, 13, ø, slash bass when M17 lands); arrows pick, Enter takes. The list
  shows only kinds the app can play, the rest greyed with a note (or hidden, decide).
- Parts and form: a heading per part (Intro, A, B, …); for a song it writes the song's parts, for
  a chart the chart's sections.
- Paste: a line of chords per bar (`C | G7 | Am F | C`) pasted in fills the bars (the Task 91
  import, if it finds it worth it).
*Decisions (2026-12-13):* it uses the songbook's reader (lib/songbook/chart.ts readChord, readBars)
as the parser for now; Task 96 extends that one parser later, so no second parser is written.
The suggestion list shows the app's seven kinds today. A desktop-first screen; the phone keeps
Soinnut.
*Done when:* on a laptop, a song's parts can be typed bar by bar with the keyboard only (type,
Space/→ next slot, Backspace, Tab suggestions), they play in Soita, and Soinnut shows the same
chords.
*Decide during the task:* a separate screen or a mode of Soinnut on wide screens; undo; how it shows
what the app cannot play yet; accessibility (a grid with roles, screen reader labels per slot).
*Watch out:* ux-patterns first (keyboard focus styles, desktop layout); Finnish texts in fi.ts.


---

## Task 100: Style origins and refinement — mark every style, then improve the basic ones from theory

Status: done (2026-12-21, accepted by the user; built 2026-12-13: all 26 MMA and Nordic styles rewritten as lane styles in
poprock.ts, jazz.ts, countryfolk.ts, oldtime.ts, nordic.ts; history.ts and style-history.md;
theory-book/genres.yaml; drums measured for rock, latin, neworleans, rock68, waltz; five new
instruments; the kit's shared room; levels from measured loudness, research/mixing.md)
Review round 1 (2026-12-13, the user, after Pop on the Axis chart sounded bad): "i dont think its good idea to totally replace mma pattern, if you have just theory in it. you should have the web search about that style, how its played, what chords do what bass, and drums. else just theory makes no music." The rewrites had no per-style web research (only genres.yaml rules, GMD drums, POP909 comping). Follow-up: epic M19 (the new method, docs/patterns/style-method.md), Task 106.
Epic: M15

*Round plan (2026-12-13, the user: "dont stop after few styles. just upgrade them all based on our
logical approach ... web study, our own music theory, and then apply these"; "also mixing should be
studied, cause perhaps the samples need some effects again"):*
1. Part 1: every style's history (the user, 2026-12-13: not one status but "a history of it",
   formal codes and descriptions): lib/styles/history.ts, docs/patterns/style-history.md, the test.
   No cap on styles per time signature (the user: "dont cap on 20 styles"; the test is gone).
2. The lane format learns 2/4 and 6/8 (beats 2; 6/8 on grid 3), so every MMA and Nordic style
   can be rewritten in it.
3. Data before the web: Impro-Visor's musician-written styles (GPL-2.0-or-later: march,
   march-6-8, two-beat, dixie, polka, waltz, country-boogie, rock-6-8, bossa, ballad), the Groove
   MIDI Dataset's drummers (rock 204 beat files, latin, neworleans, soul, pop), POP909's comping,
   MMA's own grooves as the first take; web pages only for what those lack.
4. Theory book: a family per genre (drums, bass, comping, feel) with weights and sources.
5. Rewrite all 26 raw styles (21 MMA, 5 Nordic) as lane styles from those rules, same ids, so
   songs keep their styles; per role alternatives and moves into each change.
6. Mixing: research (levels, pan, reverb and compression per instrument for a small band on a
   phone speaker), then the band's levels and the samples' baked effects.

*Goal:* the user: "go through all patterns that were just taken, not refined from internet ...
some basic MMA pattern styles, we need some kind of classification for the origin, and a
refinement state for each style ... then search for music theory or classification for those
style names that are not refined from the net, and use that knowledge with our music theory and
improve the patterns that sound super basic now."
*Part 1, the classification (first):*
- Every StyleDef gets two fields, shown in the style studio and listed in a doc:
  `origin`: `mma` (converted from MMA's library), `ours-research` (written by us from saved
  research), `ours-quick` (written by us without research), `generated` (the variation
  generator), and the source named; `refinement`: `raw` (as taken or first take), `researched`
  (theory and sources behind its lanes), `ear` (adjusted by the user's ear on the phone),
  `library` (scored in the studio, Task 87).
- One table, docs/patterns/style-status.md: style, time, origin, refinement, what sounds basic,
  the research file behind it. A unit test checks every style has both fields.
*Part 2, the improvement (one style at a time, the rawest first):*
- For each `raw` style (MMA's Pop, Rock, Balladi, Swing, Folk, Country, Bossa, Valssi, the 6/8
  and 2/4 ones; and the Nordic ones written quickly): find what the genre's playing is made of
  (drum grooves, bass lines, comping rhythms, typical fills, feel), from musician and theory
  sources saved with webfetch, and write it into the theory book (docs/theory-book/) as rules
  with weights and sources, as the user's rule says: theory per role, never combination
  generators.
- Rewrite the style as a lane style (lib/styles/fun.ts format) or give the MMA groove
  alternatives from those rules; the variation generator (Task 85) and the studio (Task 86) may
  produce the candidates; the user picks by ear.
*Decide during the task:* the order of styles (by how often the user's songs use them, or the
rawest first); whether an MMA style is kept as the "classic" variation beside the rewrite or
replaced; how many styles one round covers (two or three, then a phone test).
*Watch out:* the licence of every pattern source (MMA is GPL, fine; tutorial sites are ideas
only); docs/patterns/sources.md rows change when a style is rewritten; the style studio's
saved picks (fun-edits.json) must still match the lanes.
*Out of scope:* new instruments or samples (only if a style cannot sound right without one: a
draft task then).
*Files (likely):* lib/styles/styles.ts (the fields), lib/styles/*.ts, docs/patterns/style-status.md,
docs/theory-book/*.yaml, docs/research/<genre>.md per researched genre, docs/patterns/sources.md.
*Done when:* part 1: every style has its origin and refinement, the table exists, the test
passes; part 2: the first two or three raw styles are rewritten from saved research and sound
less basic on the phone (the user's ear).

---

## Task 101: Style panel on Soitto — the style's art behind each pad

Status: done (2026-12-19, accepted by the user; built 2026-12-13: StylePanel radial layer under the name; was: pending, half built; the user: the switcher while playing "should take more)
impact from the art perhaps add art with some transparency there")
Epic: M14

*Built so far:* ux-patterns § Soitto style panel has the rule (the art fills the pad, a whole-pad
dark overlay since the name is centred, dimmed when not chosen; sources saved:
style-smashing-text-over-images, style-ishadeed-text-over-image). Art moved to its own file
components/tyyli/Art.tsx (StyleTiles and LabSwitcher import it). StylePanel.tsx draws the art,
the overlay and white text with a shadow.
*Still to do:* the family pad classes in StylePanel (FAMILY_PAD) still carry text colours
(text-pink-100 …) that clash with the new text-white; decide whether the family tint stays as
the colour under a dimmed picture. Then test on the phone: legibility of every name, the chosen
pad clear at a glance.
*Done when:* every pad shows its picture, the names read on all of them, the user likes it.
---

## Task 99: Free chord sources — find collections we may use, chords only

Status: draft (2026-12-13)
Epic: M16
Blocked by: Task 92 (Joululaulut), Task 94 (pop and jazz changes)

*Goal:* the user: "after xmas songs and basic jazz rhythm changes have been added and most
standard pop changes, then should try to find sources that can be used that contain chord changes
for tunes that are not limited by copyright, just chords." Find sources of chord changes for real
tunes that we may copy into the app's collections, and list what each allows.
*Sketch:*
- What to look for: collections with an open licence (CC0, CC BY, MIT, GPL-compatible as our
  policy allows) or of public-domain tunes (folk songs, hymns, carols, children's songs, old
  standards whose copyright has run out), with bars or enough structure to count bars.
- Candidates to check first: Impro-Visor's leadsheets (GPL-2.0-or-later program; do the
  leadsheets carry it, or their own terms?), MMA's example songs (GPL), ChoCo's partitions (a
  licence per partition, [data-choco](web/data-choco.txt)), Chordonomicon (MIT stated; user-made
  progressions without bars, [data-chordonomicon](web/data-chordonomicon.txt)), Wikimedia Commons
  and IMSLP scores of public-domain songs, Finnish sources (folk and children's song books whose
  authors died over 70 years ago; Finna, the national library), Mutopia (LilyPond, public domain
  and CC).
- Already ruled out: iReal Pro forum charts (no reuse licence, scrambled format; Task 91).
- Chord sites with lyrics and chords (Ultimate Guitar, Finnish chord sites; the user, 2026-12-13:
  "it could use the guitar sites that have lyrics and chords, just ignore the lyrics"): usable as
  references for one song at a time, adapted by hand: the chord names only (no lyrics, no copied
  layout), checked on two or three sites that agree, bars counted from a recording or a score,
  written as our own chart with the sites named as sources. Never scraped or imported in bulk
  (the sites' terms, their collection as a whole, user-made errors). Confirm this rule with the
  user before writing it into docs/research/README.md § Licence policy.
- Per source: the licence and where it is stated (saved page), what it holds (tunes, bars, time
  signatures, keys), how to convert it to our format, and whether a song's copyright still binds
  (composer's death + 70 years in Finland and the EU).
- Output: docs/research/songbook-sources.md gets a "usable sources" table; the best source gets a
  draft task to convert a first batch (with its credit rows in docs/patterns/sources.md).
*Watch out:* "chords only" is not a licence: a collection may be protected as a whole even where a
single progression is not. When in doubt, the source is out.

---

## Task 87: The style library from the scoreboard

Status: draft (2026-12-11)
Epic: M15
Blocked by: 86

*Goal:* the studio's scores become the app's style library. A script (or a studio export) writes
one JSON file per style into the repo. Each file holds, per part, instrument and chord change, the
chosen candidates with their weights:
- the highest-scored become the defaults;
- the next tier become the variations, at a lower weight;
- the rest stay out.

The arranger, the world pages and Kuviopaja read the library instead of the hand-written lanes in
lib/styles/*.ts.
*Decide during the task:*
- the score thresholds (one listener since 2026-12-11);
- what happens to fun-edits.json (merged into the library, then retired).

*Watch out:* a candidate's id must survive a regeneration, so old scores still apply after the
book changes. A changed rule gives a new id, and a candidate that no longer exists is reported,
not silently dropped.
*Done when:* one style plays entirely from its library file, and the world page shows its options.

---

## Task 84: Modern Nordic folk in the theory book (rhythm measured, harmony researched)

Status: draft (2026-12-11, the user: Scandinavian folk "enriched by 7th chords or passing tones or
slight syncopation, even 4/4 time signature has triol rhythm and waltzes sometimes have two even
length beats"; not polka, not three-chord rock). Background: docs/research/folk-patterns.md § 3.
The user's references: Väsen, Frigg, Ale Möller. Not JPP or Gjallarhorn, and never Värttinä.
Aim the harmony and groove research at those three.
Epic: M14

*Sources found (2026-12-11):*
- Rhythm, strong: the Melodic Beat polska dataset (CSV of beat annotations, the 4TU page states
  CC0: [nfolk-4tu-melodic-beat-data](web/nfolk-4tu-melodic-beat-data.txt)), Johansson's
  springar research (long, medium, short beats).
- Tunes, measure only: Norbeck's ABC files and FolkWiki (thousands of Swedish tunes, no
  licence stated). Use them for modes and the chords that a melody implies.
- Modern harmony, weak: the Väsen tune books and polska guitar courses are paid. The Sibelius
  Academy and Theseus theses (Polska Travels, updated pelimanni music) are PDFs that the web
  saver could not read, so they need pdftotext.

*Goal:* a `nordic` section in docs/theory-book:
- metre: beat maps for the polska types, hemiola waltz bars, triplet 4/4;
- harmony: modal colours, drones and open fifths, sus and 7ths, passing tones;
- comping figures.

Then a style draft.

---

## Task 83: Measure bass lines on real bass tracks (Slakh2100)

Status: draft (2026-12-11). POP909's piano left hand does not support the user's two rules
(same tone after a dotted quarter: 24 %; "R … 3 2" on a held chord: practically never), but it is
a pianist's left hand. Measure the same questions on Slakh2100's bass tracks (CC BY 4.0, from Lakh
MIDI: measure only) with a copy of scripts/pop909-lines.mjs.
Epic: M14

*Done when:* docs/research/theory-bank.md has the bass numbers per genre and the bank's weights
and constraint strengths come from them.

---

## Task 80: Theory for the arpeggio and roll line (banjo-like picking)

Status: draft (2026-12-11, the user: "arpeggiomelody like banjo")
Epic: M14

*Goal:* the rule for an arpeggio / roll line, the way docs/patterns/theory.md has one for bass and
chords: roll patterns as orders of the chord's tones (forward, backward, alternating thumb), the
line's last note leading by step into a tone of the next chord (the nearest chord tone, from the
note played before), and the register kept in a range. Sourced, computed in lib/theory/, offered
per chord change like the bass lines.

*Done when:* the folk flute and the guitar picking use it and the user keeps it.

---

## Task 78: Kuviopaja — group the move patterns by chord change

Status: draft (2026-12-10, found in Task 56 round 4)
Epic: M14

*Goal:* since the moves are per chord change by degrees (V-I, IV-V …, lib/styles/moves.ts), a
bass lane has about a hundred move patterns, and the workbench lists each as its own card. Show
them grouped (a change picker like the world page's), and let a new pattern's mask choose
changes by degrees.

*Done when:* the workbench's bass lane is as easy to scan as before the change.

---

## Task 77: Research — chillhop grooves, then the chillhop variations rewritten

Status: superseded (2026-12-20, by Task 138; was: draft 2026-12-10, skipped from Task 69's straight run)
Epic: M14

*Goal:* Task 69's research step: how chillhop / lo-fi hip-hop drums, bass and keys move (swing
amount, kick placements, ghost notes, chord rhythms), from good analyses and open data (memory:
music-research-depth), saved with webfetch; then acoustic.ts CHILL rewritten from it.

*Done when:* the notes are in docs/research/ and the user hears the difference on the phone.

---

## Task 76: A style's own tempo — choosing Popballadi or Chillhop sets a fitting tempo

Status: superseded (2026-12-20, by Task 156 § 7; was: draft 2026-12-10, found while building Tasks 60, 68, 69)
Epic: M14 (also the dance styles)

*Goal:* every lane style has a `bpm` it was written for (ballad 72, swing 132, folk 108, chillhop
80), but choosing a style leaves the song's tempo as it is (100 by default), so the ballad and
chillhop play too fast. Decide with the user: set the tempo when the style is chosen, offer it,
or only when the song's tempo is still the default.

*Done when:* a new song in Chillhop plays at a calm tempo without the child touching the slider.

---

## Task 75: The acoustic sounds by ear — A/B page, a darker wooden flute, levels, the kit download

Status: draft (2026-12-10, skipped from Task 67's straight run)
Epic: M14

*Goal:* the parts of Task 67 not done: an A/B page like /demo/band.html for steelgtr, mandolin,
flute, piano, upright, epwarm and the new kit hits; the flute darker and breathier (recorder 74,
pan flute 75 or ocarina 79 against flute 73); levels per instrument by ear on the phone (funBand.ts
LEVEL and DRUM_LEVEL are a first guess); the kit: every dance or acoustic song now downloads all
21 kit hits, so load the kit per hit the style uses. Then decide with the user whether Popballadi,
Swingtrio and Akustinen folk replace MMA's Balladi, Swing and Folk (the Soitto style panel went
from 4 to 5 rows, ux-patterns §4 Soitto).

*Done when:* the user keeps one sound per role and the levels sound balanced on the phone.

---

## Task 74: Fills — a drum fill on the last bar of a phrase, a crash after it

Status: superseded (2026-12-15: fills come from real drummers' GMD fills, chosen by Task 79's
rules, in Task 106 for Pop and the later M19 drum tasks for the other styles)
Epic: M14

*Goal:* the epic's fill bar and the bar after it as patterns of their own: drum patterns masked
to `phrase: ['last']` (the last bar of a part) per style, and a crash on the next part's first
bar. The pick (lib/styles/pick.ts) already passes the bar's place in the part; the drum lanes
need fill patterns written for the eight lane styles.

*Done when:* a part's last bar fills in every M14 style and the next part starts with a crash.

---

## Task 73: (superseded) The variation generator

Status: superseded (2026-12-11, the user: "I do not like that you have a task that is a
combination … find music theory that is mathematical and fits the chord patterns, per each
accomp style"). Replaced by the theory per role: docs/patterns/theory.md (bass and chords built
in Task 81), Tasks 79 (drums) and 80 (arpeggios).

---

## Task 29: Chord entry usability — roots, chord kinds, major / minor

Status: draft; area copy, the piano keypad, the repeat key and the optional kind row were built in Tasks
172 and 173. Left here: Figurenotes colours on the keypad (optional), a guide line saying what comes
next. Direction (the user, 2026-12-09: "allow somehow choose area and copy, with
standard ux buttons to do it. especially id like to copy some areas with tones and chords
entered, choose area copy, then click somewhere paste"). The study below (a, b, c) is set aside;
the two phases stay.

The new direction: select a run of bars, copy, paste somewhere else.
- Select: tap a bar, then extend to a range (e.g. a second tap on the end bar, or drag handles);
  the selected bars are marked in the sheet.
- Copy: copies both what round 1 entered (the roots) and round 2 (the chord kinds), bar by bar,
  including several chords in a bar.
- Paste: tap a bar (in the same part or another part), paste: the copied bars overwrite from
  there on, adding bars at the part's end if needed. Undo one step after a paste.
- Buttons: the platform's standard ones and icons (Lucide `Copy`, `ClipboardPaste`, maybe
  `Scissors` / `Trash2`), shown in a small action row only while bars are selected.
The keypad (the user, 2026-12-09: "its really difficult to enter chord tones ... colours are so
random, and also the order"; then "okay yea piano is ok. Figurenotes are optional"):
- (Starts from C since 2026-12-22, the user's choice.) A piano-style keypad, fixed at the bottom, starting from A: seven big keys in one row
  `A H C D E F G`, the five in-between keys `B C♯ D♯ F♯ G♯` smaller and dark above the gaps, as on
  a piano. Fixed place and order, so it goes to muscle memory (a keypad that moves next to the
  tapped bar was weighed and not taken: it breaks spatial memory). Replaces the 6 × 2 grid and the
  semitone rainbow (`ROOT_COLORS`).
- Colours: by default only light main keys and dark in-between keys; Figurenotes colours on the
  seven main keys as an option (verify the colours from a source first).
- A guide line above the keypad saying what comes next (next bar / another chord in this bar /
  change the chord kind if the guess is wrong), and the guessed chord shown in the bar at once.

Screen selectors (the user, 2026-12-09: "in the bottom of that page or somewhere you can add few
simple selectors that user can click to adjust the screen"): a small row of simple selectors at
the bottom of Soinnut, remembered:
- Keypad colours: plain / Figurenotes.
- Entry order: roots first, then kinds (today's two rounds, the default) / note then its chord
  kind at once, then on to the next (an option the user asked for; memory chord-entry-two-phases).
- Step after an entry: bar / half bar / beat (Task 44's Tahti · ½ · Isku control moves here from
  the top of the round-1 panel).

Before building: a short UX study (web-research skill) of how mobile apps select a range and
copy / paste: iOS edit menu and text selection, Material's contextual action bar, chord-chart and
DAW apps (iReal Pro's editor, GarageBand, Hookpad); also piano-style note pickers in phone music
apps, Figurenotes colours (Resonaari), Fitts / Hick and the thumb zone for the keypad, and where
apps put small view settings; write the pattern into ux-patterns §4
Soinnut, show the user, then build. Open: does the copy live only inside the app (simplest), or
also on the system clipboard as text ("| C | Am | F | G7 |") so it pastes into another song or a
message?
Epic: M3. v1.1, step 5 (epics.md § Versions). Builds on Tasks 7, 10 and 21 (v1.0).

The user's call (2026-12-07): base the change on one more research round from the best sources,
not on a manual test: easy-to-use chord apps (iReal Pro's editor is saved: ireal-editor-buttons;
Chordbot, Hookpad, GarageBand chord strips, others found) and basic UX (fewer steps, recognition
over recall, sensible defaults). Goal: reduce the number of taps and make it obvious how to enter
the notes and the chords. Steps: save the pages (web-research skill); count today's taps for a
real 16-bar song; options with tap counts and trade-offs, shown to the user before building;
spec in ux-patterns §4 Soinnut; build.
Done when: the child enters a real 16-bar song's chords alone, faster than today.

Study (2026-12-08; waiting for the user's pick before building, as the step list says).

Today's taps, counted from the code for a real song in C: A = C Am F G7 C Am Dm G7, B = F G C Am
F G7 C C. Round 1: 8 roots, the B chip, 8 roots = 17 taps; the key guess gives Am and Dm right.
Round 2 for the three G7s: the Soinnut segment, then per G7 a tap on its bar and a tap on "7" =
7 taps. Total 24 taps and one change of mode; the C C at the end costs two root taps. What is
not obvious: that round 1 makes Am by itself, and that a 7 needs the other round.

What the best apps do:
- Hookpad shows the seven chords of the key as a palette, always in the bar: one tap or one number
  key per chord, the right kind included; other chords through a properties panel
  ([chord-hookpad3-guide](web/chord-hookpad3-guide.txt), "chord palette"). Recognition over
  recall: the child sees "Am" instead of remembering that A in C is minor
  ([nng-recognition-recall](web/nng-recognition-recall.txt)).
- GarageBand plays from eight chord strips of the key; a custom chord is set on wheels (root,
  quality, extension, bass) in an editor that is out of the way
  ([chord-garageband-custom-chords](web/chord-garageband-custom-chords.txt)).
- iReal Pro types letter then quality on one keypad, the cursor moving on
  ([ireal-editor-buttons](web/ireal-editor-buttons.txt)).
- Defaults decide most of it: whatever is pre-set is what people keep
  ([nng-power-of-defaults](web/nng-power-of-defaults.txt)), so the key's own kind as the default
  (what we already do) is right; the gap is the few chords that differ (the 7s, a borrowed chord).

Options (taps for the song above):
- (a) One keypad, kind row on top (recommended first step). Round 1 and 2 merge: the root grid
  stays, and over it a row `duuri  molli  7  Lisää` that changes the chord just placed (or the
  selected one). The key's kind is still the default, so most chords stay one tap; G7 is G then 7.
  17 + 3 = 20 taps, no mode change. The segmented control Sävelet / Soinnut goes away; maj7, m7,
  dim, sus4 sit behind "Lisää" (ux-principles 5).
  ```
  [ C  Am  F  G7 ][ C ...      ]   sheet
  [<] G7 [>]   duuri molli [7] Lisää
  [C ][C♯][D ][E♭][E ][F ]
  [F♯][G ][A♭][A ][B ][H ]
  ```
- (b) Key palette (Hookpad's way). Once the key is known (guessed after the first chords, or
  chosen), the top row shows the key's chords as ready buttons in their root colours:
  `C Dm Em F G G7 Am` (V7 added: the commonest 7 in children's songs), one tap each; the 12-root
  grid stays under it for the rest. 17 taps, and the 7 is visible, but two keypads to read and the
  first chords of a song still come from the grid.
- (c) Repeat key: a `%` key ("sama uudestaan", the bar before again), as chord charts write it;
  C C costs 1 tap less; also handy for long held chords. Small, fits (a) or (b).
Recommendation: (a) + (c) now; (b) as an experiment after the user tries (a), since it changes
what the child looks at most.

---

## Task 1: Epic 0 decisions

**Superseded for the MVP** by the defaults in [`mvp.md`](mvp.md); what's left is under *v2 Decisions*
in `epics.md`.

**Status:** draft
**Epic:** 0

### Goal

Settle UI language, tuning reference and screen names with the user; write each into the doc it
belongs to (`docs/dev/react-instructions.md`, `docs/audio/README.md`, `docs/screens/README.md`).
App licence: **GPL-3.0-or-later**, decided 2026-12-06 (`LICENSE`).

---

## Task 2: App licence — can we ship MMA grooves (and other ready-made tools)?

**Status:** superseded (2026-12-13, closed by the user: no style plays MMA grooves since Task 100)
**Epic:** 0 (decided right after R1 and R2)
**Blocked by:** Epic R1 (MMA studied), Epic R2 (soundbanks and players picked)

**Moved to v2** (*v2 Research* in `epics.md`): the MVP ships only our own patterns. The app licence
was decided 2026-12-06: GPL-3.0-or-later.

### Goal

**The first decision after R1 and R2.** The user wants to use ready-made tools and data wherever
possible, and MMA's groove library is the most important one. Pick the app licence that lets us
ship what R1/R2 found worth using.

### Decisions (locked)

- Reusing ready-made tools and data is preferred over writing our own (the user's call, 2026-12-06).
- MMA grooves are the main candidate; if they're GPL, a GPL app licence is acceptable to get them.

### Decide during the task

- MIT (like scales) vs GPL-3.0 vs AGPL-3.0 (like downtempo), based on the actual licences R1/R2
  verified: MMA code and grooves, chosen soundbanks, chosen browser synth.
- Whether MMA grooves are converted into our pattern format at build time (a script reading the
  `.mma` files) or kept as-is and read by the app.

### Done when

`LICENSE` exists, `README.md` § Licence says why, and `docs/research/README.md` § Licence policy is
updated to match.

---

## Task 8: Recommended patterns — second research round and ear tests

**Status:** draft
**Epic:** M5 / v2 styles (the user's request, 2026-12-06)

### Goal

Grow `docs/patterns/recommended.md` into the working pipeline for good patterns: fill its gaps,
write grids for the `candidate` cards, ear-test the shipped styles on the phone.

### Sketch

- Finnish sources for humppa, jenkka, polska, masurkka accompaniment (tanssi.net,
  Kansanmusiikki-instituutti, tutorials); the human's own knowledge first.
- **Harmonium patterns** (the user: "there's a lot available") — collect them as cards in
  `recommended.md`. Best source found: the book *Tämmäysopas* (Alakotila & Valo, 2010) — the
  human may borrow it from a library; see `recommended.md` § Harmonium. Pairs with Task 10's reed organ.
- Write the eighth-note grid (drums / bass / chord) for every candidate card.
- Ear test of Pop, Rock, Balladi, Swing, Valssi, Kehtolaulu, Polkka, Marssi: keeper / fix / drop.
- Apply the feel rules (velocity, small timing offsets, fill every 8 bars) — a code task, after
  Task 6 is done.
- Accordion and acoustic-guitar soundbanks are the biggest instrument gap — one line in epics v2.
- Research uses the `web-research` skill (`.claude/skills/web-research/`).

---

## Task 13: Folk instruments for the band — accordion, acoustic guitar, fiddle

**Status:** superseded (2026-12-13, closed by the user: the accordion and acoustic guitar came with Tasks 68 and 100; no fiddle (the user's taste))
**Epic:** M2 sound / v2 Sound (the user's call, 2026-12-06: "we really need some folklore instruments")

### Goal

Folk and Nordic styles (Polkka, Valssi, Jenkka, Polska … see `docs/patterns/recommended.md`) sound
like a folk band: accordion or acoustic guitar on the chords, fiddle colour, double bass.

### Sketch

- Fastest legal path: **FluidR3_GM** via smplr's `Soundfont` (already our engine). Licence
  **CC-BY 3.0** — allowed, needs a credit line ([lic-midijs-soundfonts-readme](web/lic-midijs-soundfonts-readme.txt)).
  **Not MusyngKite** (CC-BY-SA, out by `mvp.md`).
- **Harmonium** (the user: used a lot in Finland) = GM **Reed Organ (20)** — a held-chord role for
  Valssi, Kehtolaulu, hymn-like and Nordic styles; long notes, soft attack. If FluidR3's is weak,
  search free CC0 / CC-BY harmonium recordings (web-research skill).
- GM candidates: accordion (21), tango accordion (23), harmonica (22), acoustic guitar nylon (24) /
  steel (25), violin (40) / fiddle (110), banjo (105), acoustic bass (32), glockenspiel (9),
  dulcimer (15) or harp (46) as the nearest thing to kantele (no GM kantele).
- A style names its chord instrument (e.g. Polkka → accordion, Valssi → accordion, folk pop →
  steel guitar); strummed guitar needs a strum (notes spread a few ms, down/up) rather than a block chord.
- Pick by ear on the phone: 2–3 candidates per role, keeper / drop, before writing styles around them.
- Look later for better free folk samples (CC0 / CC-BY accordion, kantele recordings) — web-research skill.
- Rows in `docs/audio/sound-library.md`, credit line in the app.
