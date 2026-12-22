# The listening room

Status: built (2026-12-20; the workbench of Task 156 the same day). How the user listens to a music change and tells Claude what to keep:
one dev-only page, a tab per topic, and a JSON report to paste back. It replaces the guitar lab
(Tasks 124–133; `/guitar-lab.html` now redirects to `/listen.html#guitar`).

## The page

`/listen.html` on the dev server (`app/listen.html`, code in `app/src/lab/`). Never built: Vite
builds `index.html` alone.

- Layout (Task 156): on a wide screen (1100 px and up) three columns: the styles and the volume
  faders left; the
  song, versions, play, variations and controls in the middle; the how-to, the style's panel, the
  notes and the JSON right (sticky). On a phone one column in that order.
- Test me (Task 156): a style gets a pink "test me" badge, and goes first, when a task in review
  names it (in its title or status line, by id or name) and its history has a step newer than its
  last `human-ear` step. The task list is docs/todo.md, read on the dev server by
  vite.config.ts's `lab-todo` plugin (`virtual:lab-todo`, `app/src/lab/tasks.ts`).
- The style's panel (right; `app/src/lab/panel.ts`): why it waits (or when it was last heard), its
  open tasks with each one's *Test* line as "Listen for", its candidates' steps, and its history
  newest first, the steps since the last listen in pink (a step's code explained on hover).
- How to choose: three numbered steps at the top of the right column; a hint under each control.
- Tabs: one per topic. The URL's hash opens one (`/listen.html#guitar`), so a task can link
  straight to its topic. The first, Compare, is for choosing between a style's versions.
- No dropdowns (the user, 2026-12-20: "dont use drop down, pills are great, dont use full row if
  its just one switch"): every choice is a row of pills (style, song), the versions are cards, a
  switch is a small toggle chip that sits inline with the others, a slider a compact card; they
  wrap side by side on a wide screen.
- Style and song pills; tempo (the style's own, set on every style pick); Play / Stop / Next
  song (the tab's next song, playing on if playing).
- Song pills show the name before its colon ("I–V–vi–IV (D)"); the whole name on hover.
- Volume (Task 157; the user: "listening room could have that same equalizer that we have, i
  could use it and tell you the volume levels"): in the left column under the styles, a vertical
  fader per channel (the kit, each instrument of the style), 0–10 with 5 normal, the app's scale
  (lib/audio/mix.ts: 3 dB a step down, 0.8 dB a step up), heard while it plays, kept per style on
  the device (`app/src/lab/mixer.ts`). The report's `mix` lists the moved channels as level and dB;
  Claude turns them into the style's levels (laneKit.ts `withMix`: dB per instrument as velocity,
  or funBand.ts LEVEL when every style needs it); then the user sets those faders back to 5, or the
  change is heard twice. The style, the song, each
  style's version and the draw are kept on the device, so a reload keeps them (the tab is in the
  address).
- Versions (Task 137): a card per version of the style: the code's, each candidate, the MMA
  original (§ Candidates), with its one-line source. Tapping a card plays that version from the
  top, so each is heard through the same intro, A, B, A and ending. The star on a card marks the
  best version of that style (one per style, kept on the device, in the report's `best`). While
  the song plays, a tapped card takes over at the next bar line and the song goes on (the user,
  2026-12-20: "if i change version i wish the song would just play"); stopped, it starts.
- The form strip: the song's parts (intro A B A ending) as chips; the one playing lights up.
- Demo songs (the Compare tab's): short and easy to tell apart, each with an intro (2 bars), A (4),
  B (4), A again (its variations drawn anew) and an ending (2). The other test songs play A B on a
  loop without a frame.
- Variations (the user, 2026-12-20: "i like it if i can just roll variations, but how to choose
  good one then"; "what will happen ... how can i go back ... order number and star or heart"):
  #0 is the draw of the variations the app plays. "Roll new variations" keeps the version's
  grooves and draws other variations for its bars, heard from the next bar line; the status line
  says so. Each roll gets the next number (per style, version and song, kept on the device) and
  stays as a pill: tap a number to hear it again. A heart likes the draw playing (tap again to
  clear) and saves the patterns it played bar by bar into the report's `liked`.
- Notes per draw (Task 156, `app/src/lab/drawNotes.ts`): under the pills, the draw playing (its
  version, #n, song) has tag chips (groove, bass, drums, fill, chords, too busy, too thin, keep),
  a one-line note and a Combine chip. The pills mark ♥ liked, ✎ noted, ⊕ to combine. With draws
  marked, a field says what to take from each (one per style). All kept on the device, each with
  the patterns the draw played.
- How the band picks (Task 171, `#picks`): the picking rules in plain words, the switch Simple
  repeats (on is the app; off is a new draw every bar), and the bar-by-bar list open: per bar and
  lane the pattern, how it was picked (repeats, drawn, the only one that fits, always), and opened,
  the odds of each candidate and why the others were left out. The reasons come from the picker
  itself (`PickWhy` in `lib/styles/pick.ts`).
- Variations played, bar by bar: every lane that has alternatives, the pattern it played in each
  bar and its weight. Tap one to drop it (it goes into the report's `dropped`); tap again to undo.
  The song loops, arranged by the real arranger (`lib/audio/arrange.ts`) and played on the lane
  band.
- The topic's controls: toggle chips and slider cards that change a value in the code while it
  plays; a change is heard within half a second. "All tricks off / on" where the topic has tricks.
- Two settings to compare (only on a tab with controls): two slots, A and B. "save" stores the
  controls as they are now (and the version); tapping a filled slot plays it while the loop goes
  on. Reset to code puts back what the code has.
- What I heard: a free text box, kept on the device per topic.
- Copy JSON for Claude: the report below.

## The report (JSON)

```
{
 "topic": "guitar",            the tab
 "date": "2026-12-20T14:05",
 "style": "polska", "version": "code", "seed": 0, "song": "...", "bpm": 110,
 "heard": "the user's notes",
 "changed": { "dampTune.pickMs": [300, 450] },   code value → value now, only what differs
 "kept": { "A": {..., "version"}, "B": {...} },   the slots' settings and their versions, if saved
 "dropped": [{ "style", "version", "part", "lane", "id" }],   patterns tapped in the per-bar list
 "best": { "folk": "after-jet-plane" },            the starred version per style
 "liked": [{ "style", "version", "song", "seed", "verdict": "good", "picks": ["3 A bass:riff1", …] }],
 "rolled": [1, 2, 3],                                the rolls heard of this style, version and song
 "noted": [{ "style", "version", "song", "seed", "tags": ["bass"], "note", "combine", "picks" }],
 "mix": { "upright": "4 (-3.0 dB)" },               the faders moved from normal, this style
 "combine": { "draws": [ the noted draws marked Combine ], "how": "the groove of #2, the fills of #5" },
 "values": { ... }                                 the topic's code objects, whole
}
```

A control's key is the code path it changes, so `changed` says exactly which line to edit.

## What Claude does with a pasted report

1. Read `heard` first: it decides. `changed` and `kept` say what the user tried.
2. `best`: the starred version is kept (§ Candidates, Keep one); "code" means the code stays.
3. `liked`: a pattern that plays in liked draws gets more weight; one that plays only in rolls
   heard but not liked (`rolled`) may get less. Compare the liked draws' picks bar by bar, and
   say what moved.
4. `noted`: the tags and notes say what each draw got right or wrong; tie them to its `picks`
   (a "bass" tag on a draw points at its bass picks). `combine`: build a version (a candidate, §
   Candidates, or the code if the user says so) that plays the named lanes' picks of each draw
   named in `how`: those patterns get the weight, in the parts and bars `how` says; the others
   come down.
5. Values the user settled on (in `changed`, or the A or B that `heard` prefers) become the code's
   defaults at the keys' paths. Say which file and line each went to.
6. `dropped`: each pattern is taken out of that version (its weight to 0, or the alternative
   deleted from the lane's `alts`); a pattern made by a rule (moves, syncopations) is left out by
   its id in that lane. Say which lane and file.
7. A remark that needs more than a value (a new trick, a different pattern) becomes a change in
   the code or a task, as the session's rules say.
8. Note in the task's todo entry what the user heard and what was set, dated.
9. Append a `human-ear` step, dated that day, to each style the report judged (its history in the
   code and docs/patterns/style-history.md): the "test me" badge goes.

## Candidates

A candidate is another version of a style, under the same id, heard only here (Task 137; the user,
2026-12-20: "copy file and edit and rename the style, then after choosing which one to use ... throw
away the other and just leave the better version"). Every style refinement makes its versions as
candidates (style-method.md rule 0: up to three, each named after its source), heard against
"code" and, for a style that began `from-mma`, "MMA original".

- The file: `app/src/lab/candidates/<style>.<label>.ts` (label: lower case, digits and dashes,
  named after its source: `chillhop.mma-lofi.ts`, `chillhop.after-nujabes.ts`), exporting
  `candidate: Candidate` (`app/src/lab/versions.ts`): `style` (a FunStyle with the style's id),
  `step` (the history step its approach adds; a new approach gets a new code in
  `lib/styles/history.ts` and `docs/patterns/style-history.md`) and `about` (one line: its source).
  The picker finds it by itself. `pop.example.ts` shows the shape; delete it once a real one exists.
- Never in the app: no StyleId, no texts, no family; only the room's `styleOf` plays it.
- The MMA original: the style's groove of `lib/styles/mma-grooves.gen.ts` on today's band: the
  drums on the family's kit (stick and clave on the rim, ride bell on the ride, conga on the low tom,
  no cowbell), the bass and walking bass on the code version's bass (a bar MMA leaves to its walker
  walks 1 3 5 and a step into the next root), chords and arpeggios on the code version's first
  chord instrument. No pump, no build bar.
- Keep one: its parts go into the style's file (`lib/styles/<file>.ts`), its `step` is appended to
  the style's history and to `docs/patterns/style-history.md`, the candidate files of that style
  are deleted. Drop one: delete its file.

## Test songs

Short songs (Task 156, the user: "i'm getting bored with same pattern"): ten well-known
progressions, generic, each in its own key and played intro, A, B, A, ending: I–V–vi–IV (D),
vi–IV–I–V (F), I–vi–IV–V (B♭), the 12-bar blues (E), ii–V–I in an 8-bar tune (E♭), Am G F E,
i–VI–III–VII (C♯ minor), I–♭VII–IV (A), a two-chord vamp (C), waltz changes (A♭; in the style's
meter). `SHORTS` in songs.ts; the Compare tab and the topics with a song list offer them.

Every refinement is heard on both (Task 137): Quick changes (C major, A and B of 4 bars, a chord
every 2 beats or every beat, ii–V and a turnaround inside the parts) and Slow changes (A minor,
16 bars, each chord held 4 bars, so a pattern's variation over a long chord is heard). A bar in
`songs.ts` is one chord or a list spread evenly over it. A third, Chart chords (Task 97), has the
chart kinds and slash chords (C C/H Am Am/G, a 6/9, the minor ii–V with m7♭5 and 7♭9, sus2, 9,
13): a style is heard over it once the kinds are in, to catch wrong notes. A test chord's third
number is its slash bass.

Vary each loop (Task 158, the user: "listen like a minute without hearing the same thing on
clarinet twice"): a toggle chip by Play. Off (the default), every pass of the loop is the same draw,
so A / B is fair. On, each pass draws again (the seed moved by the pass number), so a short song
heard for a minute shows how much a style varies. The report's seed stays the first pass's.

## Adding a topic

A major music change (a new style, a new instrument sound, a rewritten arranger stage) gets a
topic, built in the same task:

1. `app/src/lab/topics/<id>.ts` exporting a `Topic` (`app/src/lab/topic.ts`): id, title, a
   one-line how-to, the styles and songs it offers, the lanes it plays, its controls, and
   `values()` returning the code objects it adjusts.
2. Its line in `app/src/lab/topics/index.ts`.
3. The values it adjusts live in the code as exported, mutable objects read at arrange or play
   time (as `dampTune` or `acousticOn`), so a control changes the sound without a reload.
4. A new test song goes into `app/src/lab/songs.ts`.

Smaller changes use the Band topic: any style, each instrument on or off.

## Topics

| Topic | What | Since |
| ----- | ---- | ----- |
| `band` | Any style's whole band, each instrument on or off | 2026-12-20 |
| `guitar` | The steel guitar's sound, strum and damping tricks (Polska, Polkka, Sottiisi, Jenkka, Pelimannivalssi) | Task 124, moved 2026-12-20 |
| `flute` | Akustinen folk's flute line: its phases (rest, normal, build) forced or drawn, the second voice a sixth below | Task 136 |
| `rockgtr` | Rock's guitars alone (rockgtr, rockmute, the verse's clean elgtr), with the bass and drums on or off; Compare's lessons and recorded play the old drivegtr | 2026-12-21 |
