# Epics

Status: plan (2026-12-06, rewritten for the MVP). The big blocks of work. Two tracks:

- MVP (M1–M6) — done in order, as fast as possible, under the strict rules of
  [`mvp.md`](mvp.md). Read `mvp.md` first. One task per epic is the target.
- v2 — everything else, grouped by topic. Not planned, not built until the MVP is done.
  Anything cut from the MVP lands here as one line.

Each epic is broken into tasks in [`todo.md`](todo.md) only when it is next.

The MVP acceptance test is the flow in [`mvp.md`](mvp.md): a 16-bar A + B song, Intro / Väli /
Loppu made from it in a tap, saved with a silly Finnish name, three styles, play.

---

# MVP

## Versions (the user's plan, 2026-12-07)

- v1.0: done (2026-12-07). Everything built up to Task 25 and Task 5, accepted after the user's
  tests.
- v1.1: make the app easier to use; this is the purpose of the app. In this order:
  1. Task 27(b): the style sample on Tyyli plays the part being chosen (bug fix).
  2. Task 30: change the style on the player without leaving the sheet.
  3. Task 22(a): transpose the whole song with −1 / +1 in the key panel.
  4. Task 28 with Task 12 and alternative endings: the song structure on Kappale (study, mock-ups,
     then build).
  5. Task 29: chord entry with fewer taps and obvious steps, from a research round on the best
     sources (easy-to-use chord apps, basic UX), not from a manual test.
  Progress (2026-12-08): steps 1–4 built, in review, plus Task 34 (parts C, D, Väli 2, so
  different endings are their own parts). 2nd endings (Task 12) and changes to chord entry
  (Task 29) are on hold by the user's call: the two-phase entry stays.
- Next, from the user's phone test (2026-12-08), before v1.2: Task 37 (6/8 with real 6/8 styles,
  asap), the bugs Tasks 39 (sounds reload on play), 40 (loading far from play), 42 (Soita shows one
  part), 45 (crackling sound), 46 (sharps or flats by key), then Task 38 (piano patterns too simple), 41 (style panel as a
  pad grid), 44 (how far a note moves the cursor), 43 (the "minor sus4" chord, the user to say
  which one).
- v1.2: the fun release (reworked with the user, 2026-12-08): the child wants to play along to
  good-sounding modern (2020s) Euro dance / dance-pop hits. In this order:
  1. Task 47: a faster sound download (two piano layers, fewer bass takes), before anything adds
     instruments.
  2. Task 48: research what makes those hits sound the way they do (tempo, drums, bass, chords,
     sounds, energy across the song), from good analyses.
  3. Tasks 49 and 50: hunt for openly licensed patterns, then sounds, for the styles Task 48 picks.
  4. Task 26: build one or two dance-pop styles with an electronic band.
  5. Task 31: the fancy "where are we" marker, researched first, the child picks its look.
  Not wanted (the user, 2026-12-08): the practice loop and ready example songs (were Tasks 33, 32).
- v1.3: the theory release (the user, 2026-12-09): an MVP of a machine-readable music theory
  database (chord tones, approach and passing notes, voicings, variations per part) that makes
  the band's patterns vary and fit the next chord, used in a new screen for about 5 styles.
  Styles and screen decided 2026-12-10 (M14). Builds on Task 55 (the pattern library)
  and the idea in `research/backing-programs/comparison.md` § agent-created, chord-aware variants.
  Then the style worlds (M11) use it. Epic M14 (refined 2026-12-10), in this order: Task 59
  (research: three styles and the theory), Task 55 (the library and the arranger's pick), Task 61
  (the pattern workbench), Task 56 (the style world page: listen and choose), Task 60 (the
  variations for the three styles), then Task 67 (folk sounds: guitar, mandolin, wooden flute),
  Task 68 (the folk style) and Task 69 (chillhop).

## Priorities (the user, 2026-12-07)

The app's weak points now, in the user's words: the song structure (Task 28, with repeats and
endings, Task 12), the pop styles the child loves (Tasks 24, 26), entering chords (Task 29), and
playing: choosing a style without leaving the sheet (Task 30) and a fancy position indicator the
child can choose (Task 31). Most built work still waits in `review` for the phone test.

## Where we are (2026-12-06): big picture

The MVP flow exists end to end, but the user's phone tests show it isn't usable yet. Before new
features, close these, in order:

1. Playing works (Task 11): done 2026-12-07 — the play button was hidden; fixed in Task 14a.
2. Sound is good (Task 9): real MMA grooves, at least 3 per time signature, and a measured
   mix.
3. Entering a real song is easy (Task 10 done). Test with a real song, not a 4-bar toy.
   Repeats (Task 12) come later, after a UX study.
4. UX done properly (the user's call, 2026-12-07): research and real guidelines first (Task 18),
   then shared components and one icon style (Tasks 19 and 17), then navigation, the style
   picker and repeats (Tasks 16, 15, 12) on top of them.
5. Every screen fits a phone with large text (ux-principles 13–14), checked screen by screen.
6. Clean up the task list: Tasks 4, 6, 7 and 10 wait in `review`; Tasks 1–3 and 5 are stale
   drafts. Mark each done or drop it, so `todo.md` shows only the real open work.

## M1 — App skeleton, theme and deploy

- `app/` scaffold copied from scales' setup ([dev/reuse.md](dev/reuse.md)): React 19, Vite,
  TypeScript, Tailwind 4, Zustand with persist, lucide icons; phone-first shell (~390 px centred).
- The theme from scales, adapted: one colour per root note, big sticker-like buttons. Looks
  finished from day one.
- The four MVP screens as empty routes with navigation: *Laulut*, *Soinnut*, *Kappale*, *Soitto*.
- GitHub Pages deploy works end to end (`/tiluluuta/` base path).

## M2 — Sound pick (time-boxed) and the playback core

The only research in the MVP. Pick by ear, then build on it. Two tasks:

- Research (todo Task 3, runs before M1): licences are checked; finalists smplr and
  SpessaSynth. Desk check of fit and size, best allowed sound per role, the user listens to the
  projects' demos on the phone, pick written to `docs/audio/engine-decision.md`.
- Build: the core on the winner: Web Audio clock with look-ahead scheduling, note events in beats,
  play / stop / tempo, audio unlock on first tap.
- Licence: decided 2026-12-06, GPL-3.0-or-later (`LICENSE`), so the GPL sounds are allowed.
- Listening 2026-12-06: the user preferred the smplr demo. smplr is the MVP engine; SpessaSynth
  goes to *v2 Sound*.
- Output: `docs/audio/engine-decision.md`, `docs/audio/sound-library.md` rows.

## M3 — Chords (Soinnut)

Flow step 1.

- Parts A and B, each a bar grid (4 bars a row, 8 bars by default, add/remove a bar).
- Tap a bar, tap a root (12 coloured buttons), tap a kind (duuri / molli / 7). The chord sounds.
- The root's colour fills the bar.

## M4 — Song form and saving (Kappale, Laulut)

Flow steps 2–4.

- One-tap frame parts: Intro = last N bars of B (default 4), Väli = last N bars
  (default 2), Loppu = one held home chord. Each can be edited like A and B.
- The form as a row of big letter blocks, built by tapping: default
  `Intro · A · B · Väli · A · B · Loppu`; tap a block to remove it.
- Save with a name; the name is pre-filled with a silly Finnish song name, one tap for another.
- *Laulut*: list of saved songs on the device, new / open / delete.

## M5 — Styles and the band plays (Soitto)

Flow steps 5–6.

- 3–4 small styles written by us as code data (e.g. Pop, Rock, Balladi, Swing): drums, bass,
  chord comping patterns per style; chords × pattern → note events.
- Three style slots on Kappale: frame (Intro / Väli / Loppu), A, B. Picture cards, preview on tap.
- *Soitto*: play / stop, tempo, count-in, the whole form in order; the current chord and part big,
  the next chord small.
- Rows in `docs/patterns/sources.md` for every style.

## M6 — MVP polish on the phone

- Run the MVP flow on the user's phone (and the 9-year-old's); fix what confuses or sounds bad.
- No clicks, no drop-outs, iOS ring switch handled, screen stays on while playing.
- Credit lines for sounds that need them (a small *Tietoa* view).

## M8 — Style variations: one style per song, with energy per part (the user's request, 2026-12-07)

Backing-track programs give each style variations, so the intro, verse and chorus differ in
energy. Band-in-a-Box styles have an "a" substyle (laid back, the verse) and a "b" substyle (the
chorus), plus 2-bar endings ([style-biab-substyles](web/style-biab-substyles.txt)). MMA files
carry the same: a base groove, livelier variations (`…Plus`, `…1`), `…Intro` and `…End`.

- One tap picks the style for the whole song; the tap plays it (a preview when stopped).
- A plays the verse, B the chorus, Intro and Väli the intro groove, Loppu the ending groove.
- Per-part styles stay one level down ("Osat erikseen").
- Started with Task 23. Later: fills before a part changes (MMA `…Fill`), a "more energy" choice
  per part, variations for our own Nordic dances.

## M9 — Eurovision and K-pop: synths and a bigger band (the user's request, 2026-12-07; next after M8)

The child loves Eurovision and K-pop. Piano, double bass and an acoustic kit can't make that
sound: it is built on synthesizers (pads, plucks, leads, synth bass), electronic drums and claps,
and four or five parts at once. This epic brings those styles with good-quality patterns and
nice instruments. Task 26 holds the open questions.

- Design first, with the user, in chat: which sounds matter most, where they come from (smplr's
  other instruments, SoundFont banks, our own samples, Web Audio synthesis), licence and download
  size; where good patterns come from (MMA has few of these genres). Research saved with the
  web-research skill. Then break it into tasks and build.
- The band grows past three roles: the groove format, the arranger, the player and the mixer
  take a fourth and fifth instrument. Pulls in two v2 lines: "a fourth role (pad, melody)" and
  "more banks".
- One or two styles that sound like the real thing beat many thin ones.
- Every new sample and pattern gets its row in `docs/audio/sound-library.md` or
  `docs/patterns/sources.md`; new instruments go through `scripts/measure-samples.mjs`.

## M7 — Export and import songs (the user's request, 2026-12-07)

Songs live only in one browser on one device today, so a song can't be moved to a new phone,
backed up, or shared with a friend or teacher. Files are built, in review (Task 174, 2026-12-22): ChordPro
text instead of the JSON sketched below ([song-file-format.md](patterns/song-file-format.md)). The link is
Task 175, a draft.

- Export one song or all songs as a small file (JSON with a format version, `.tiluluuta.json`),
  through the phone's share sheet where it exists (Web Share API with files), else a download.
- Import from a file: the songs are added (a song already there is kept, the copy gets a new id
  and name suffix); a file from a newer app version or a broken file gives a child-friendly message.
- Share as a link: the song packed into the URL fragment (compressed), so opening the link imports
  it. No server, nothing leaves the device unless the user shares it.
- Saved songs keep migrating through the song store's `version` (as Task 7 did).
- To study first: Web Share API support on iOS Safari and Android Chrome, file pickers on phones,
  URL length limits for the link form. Save the pages with the web-research skill.

---

## M10 — Back navigation and links: every screen has a URL (the user's request, 2026-12-08)

The phone's back gesture (iPhone edge swipe, Android back) must go back one step inside the app,
not out of it. Today the screen is only state in `navStore`, so the browser has no history and
back leaves the app. Every screen gets its own address and the main areas become links, as in
the sibling `../scales` (React Router v7, `HashRouter`, `#/…` addresses, which GitHub Pages serves
without any server setup). Bonus: a song's link can be reloaded or saved to the home screen and
opens the same screen. Tasks: Task 36 (built as a small history layer in navStore; React Router
only if real links are ever needed).

---

## M11 — Style worlds: DanceLaboratory, EtnoJourney, IndieTrip, HitStudio, VintageWorld (the user's request, 2026-12-09)

The fun band bench (`app/demo/fun.html`) is no longer "fun"; it is a DanceLaboratory. The styles
are grouped into worlds, each a page of its own with its own look and feel. The child visits a
world, listens, stars the styles they like, and tunes each with a few controls; the starred
styles are what the song's style choice offers. Not built: an epic, broken into tasks when the
user picks it.

The user's words: "these would contain a group of styles, that they can star, and that have
memory ... not really [a customizable rhythm section], a list, and then few controls for each is
good enough."

- Worlds (names in English, written as one word, as the user gave them):
  - DanceLaboratory: Disko-pop, Euroviisu, the K-pop club grooves (the demo families).
  - EtnoJourney: folk where the fiddle leads: Scandinavian (Swedish and Norwegian polska, Finnish
    pelimanni), Irish (reels, jigs, polkas), bluegrass and old-time. The band backs a fiddle (or
    the child playing one): guitar, bass, banjo or mandolin chop, piano or accordion, bodhrán and
    light percussion. New metres come with it (6/8 and 9/8 jigs, the 3/4 polska; Task 37).
    Research: Task 57, `docs/research/folk-patterns.md` (was epic M12, merged 2026-12-09).
  - IndieTrip: now chillhop (the user, 2026-12-10: not stomp-clap indie folk; "acoustic guitar,
    warm epiano, round bass, soft drums, calm and easy"). The world's name may change with it.
  - HitStudio: today's pop, ballad, rock.
  - VintageWorld: swing, dixie, waltzes, marches, bossa (the MMA styles the app has now).
  The worlds and which style belongs where are a decision for the user.
- Each world is a page with its own address (`#/dancelab`, `#/etnojourney` …), added to the
  existing hash history in `stores/navStore.ts` (Task 36), so back and reload work on GitHub Pages.
- A world page is a list of its styles. Each row has play, a star, and a few controls (variant
  previous / next, tempo, maybe the voicing or the energy). Info texts sit behind info buttons.
  Stars and settings are remembered on the device.
- The song's style choice (Tyyli) shows the starred styles first, and links to the worlds.
- Choosing a style is fun (the user, 2026-12-09). Each world looks like its own record label or
  producer's studio: its own colour scheme and feel, and the child can customise things in it.
  What can be customised is open. Within `docs/design/`: research and `ux-patterns.md` first, as
  always.
- Under the hood: the pattern library (Task 55) is the data every world reads.
- Sound size: quality sounds make the bank grow. Machine music forgives some edge (short samples,
  few velocity layers, lower bitrate, sparser note maps), so each world gets a size budget and the
  page shows what it costs to download. Acoustic worlds (EtnoJourney, IndieTrip) need more care.
- Tasks so far: Task 55 (the pattern library), Task 56 (the first world page, DanceLaboratory).

## M12 — merged into M11 (the user, 2026-12-09)

The fiddle-led folk styles are the EtnoJourney world of M11. Task 57's research
(`docs/research/folk-patterns.md`) is its source; its tasks carry Epic: M11.

## M14 — Theory and variations (v1.3, the user, 2026-12-09; refined 2026-12-10)

Status: plan. Tasks in this order: 70, 71, 72 (research: ready-made libraries, generators, datasets) → 59 → 55 → 61 → 56 → 60, then 67 → 68 → 69.
All in review 2026-12-10 (straight run: the four styles by hand in `lib/styles/acoustic.ts`);
the skipped parts are Tasks 73 (generator), 74 (fills), 75 (sounds by ear), 76 (style tempo),
77 (chillhop research). Task 67 (sounds)
may run any time before 68 and 69. The style worlds of M11 come with it: one world page (Task 56),
each world opened with its first M14 style.

Purpose (checked 2026-12-10): the band sounds mechanical because each part repeats one groove,
bar after bar, whatever the chords do. A real band varies a repeated part, plays differently
over a chord that lasts half a bar than over one that lasts two bars, leads into the next chord,
and fills at the end of a phrase. M14 gives a style several patterns per part and per
instrument, each tagged with where it fits, and lets the arranger pick one per bar or per chord
from the song itself. The theory is only what that choice and the generator need; it is not a
theory course.

What already exists, so it is not built again: chord-relative patterns (MMA degrees, the dance
lanes as strings in `lib/styles/fun.ts`; the demo families moved into the app in Tasks 52–53),
the bass's approach note (`A`) and the pushed next root (`p`), the walking bass, voice leading
for the dance band's chords (`voiceChord`), the build bar before a chorus, humanize. Task 55's
old step (a), "move the demo families into the app", is done.

The concept, from the programs that do this (Band-in-a-Box StyleMaker,
[style-biab-substyles](../web/style-biab-substyles.txt); JJazzLab's alternate phrases,
[pat-jjazz-extended-guide](../web/pat-jjazz-extended-guide.txt)):
- A style holds, per part and instrument, a list of patterns with a weight. Bass and chord
  patterns come per chord length (1, 2, 4, 8 beats): the arranger looks at how long the chord
  lasts and takes a pattern made for that length. Drums go a bar at a time.
- Masks say when a pattern may play: the part, the chord's kind, the interval to the next chord
  (up a fourth, down a step, the last chord), the bar's place in the phrase (first, last of 4 or
  8, the bar after a fill). A pattern without masks may play anywhere.
- Among the patterns that fit, a weighted, seeded random pick (the same song plays the same way),
  never the same variation twice in a row when there is another. A fill bar and the bar after it
  (a crash) are patterns of their own.
- Notes stay chord-relative, so a pattern works in every key.
- Scores filter, the ear decides: the generator (Task 60) checks candidates against the theory
  and the style (the instruments together), and the user keeps or drops each one in the pattern
  workbench (Task 61).

Styles: first Disko-pop, pop ballad and swing (the user, 2026-12-10), on the bands the app has.
Then a folk style in the bluegrass spirit without fiddle or banjo (the user: "we have fiddle in
the melody. i don't like fiddle on backing track. nor banjo. mandolin or guitar will have to do.
could also have wood irish flute, some mellow flute sound arpeggios"): guitar boom-chuck, mandolin
chop, double bass, a mellow wooden flute playing arpeggios (Tasks 67, 68;
`research/folk-patterns.md` § 2). The fifth: chillhop (the user, 2026-12-10: "acoustic guitar,
warm epiano, round bass, soft drums, calm and easy"; Task 69). Not wanted: stomp-clap indie folk,
fiddle or banjo on the backing track.

One style per world, so every world opens with M14:

| World (M11) | Its first style |
| ----------- | --------------- |
| DanceLaboratory | Disko-pop |
| HitStudio | pop ballad |
| VintageWorld | swing |
| EtnoJourney | the folk style (Task 68) |
| IndieTrip (name open) | chillhop (Task 69) |

The world page is where the choices are made (the user, 2026-12-10: "choose some alternatives for
the chord changes, listening few options and selecting those that are used by default, and
perhaps offered as variations"): for each part and for the chord-change moves, listen to the
options and mark each one default, variation or off. That is the pattern's weight, kept on the
device (default = high, variation = low, off = 0), so the arranger's pick (Task 55) follows the
choice. One page with a theme per world (name, colours, look), not five designs.

The pattern workbench (Task 61) is a tool for the user, in the app, not a demo page (the user,
2026-12-10: "tool to adjust and work the patterns"): see the variations per part with their tags,
loop one over a chord change it fits, edit its steps, tags and weight, export the result into the
library. Making and editing is the workbench's job; choosing (default, variation, off) is the
world page's (Task 56), for the child and the user alike.

The style worlds (M11) read the same library.

## M15 — Style studio: generate many variations, score them, build the style library (the user, 2026-12-11)

Status: superseded as the way to build styles by M19 (2026-12-13: the user does not score by ear; styles are rebuilt from real playing, patterns/style-method.md). The studio and Kuviopaja stay as tools. The plan as it was: Tasks in this order:
1. The knowledge: 82 (the theory book in TypeScript), then the research that fills the book:
   84 (modern Nordic folk), 79 (drums), 80 (arpeggio line), 83 (bass tracks measured).
2. 85: the variation generator.
3. 86: the scoring studio on a desktop.
4. 87: the style library made from the scores.

The user: "desktop version of the rhythm pattern builder, cause the mobile one is too clumsy … you
generate lot of them, and then i just score them, and from this scoreboard … json … files, that
will form the actual patterns. i have plan to let my kid be involved in this phase … the tool would
be used to build the actual style library for the whole app. we still can have the labs for each
genre there."

Purpose: the band's patterns stop being written one by one by hand. They are generated from the
theory book (docs/theory-book/), and two listeners (the user and the child) pick the good ones by
ear. The style library the app ships is the result of that scoring.

How it works:
1. **Research fills the book.** Every rule is written as data with a weight and a source.
2. **The generator** combines the book's rules per style, part, instrument and chord change into
   candidates. Hundreds per style, each a playable pattern with a stable id that names the rules
   behind it. It drops candidates that sound the same as another on the test changes, or that
   break the style's constraints.
3. **The studio** is a desktop page made for long listening sessions. A queue of candidates, each
   looped in context (the whole band, or the instrument alone), scored with one key or click.
   It is easy enough for a child, and every listener has their own scores.
4. **The scoreboard becomes the library.** It is JSON files in the repo, one per style. The
   top-scored candidates become the defaults, the next tier the variations; weights follow the
   scores.

What stays: the world pages ("labs", Task 56) still let a child choose among the library's
options on the phone, and Kuviopaja (Task 61) stays for editing one pattern by hand. Not in it:
writing patterns by hand in lib/styles/*.ts, except while the library is being built.

---

## M16 — Songbook from the internet: chord collections to copy into your songs (the user, 2026-12-13)

Status: plan. MVP tasks first, in this order: 91 (research and the format), 92 (Joululaulut, the
first collection), 93 (the collections on the song list), 94 (pop and jazz change templates for
improvising). Then 95: the keyboard chord grid, a laptop way to type a chart (for the songbook and
for a song's parts); its chord list grows with M17. After the first collections: 99, find free sources of chord changes for
real tunes (open licence or public domain, chords only). Later tasks are added by the agents who work on this epic (below).

The user: "on the song list page, there should be button for chord collections, that has songs
that user can pick/copy into their songlist ... public chord changes, taken from the internet ...
Joululaulut for now. on that page it should say Sointulappuja netistä ... the songs get the
original name and are copied so that user can change the chords without affecting the original
template ... pop, and basic jazz chord change templates, for improvisation ... a songbook made from
internet knowledge, that the app can use."

Purpose: a child (or a teacher) starts from a real song instead of an empty one. The app ships
read-only collections of chord charts. A tap copies one into the song list as an ordinary song,
which can then be changed freely; the collection stays as it was.

How it works:
1. A songbook file format of our own (Task 91): plain data with clear bars, a time signature per
   song and per bar when it changes, beats per bar that may differ in one bar, parts and form,
   key, tempo, and where each chart came from (source, licence, who adapted it). It maps onto the
   song model (lib/song/song.ts: parts of bars, one chord slot per beat) and keeps what the app
   cannot play yet (an odd bar, a meter change) so nothing is lost when the app learns it.
2. Collections are files in the repo (one per collection), written or converted by an agent from
   public sources: a chart is adapted by hand (bars counted from a score or a recording), never
   scraped in bulk.
3. The song list gets a "collections" entry: a page "Sointulappuja netistä" with the collections,
   each a list of songs to preview (hear it with its style) and copy.
4. Improvisation templates (Task 94): common pop progressions and basic jazz changes (blues,
   ii–V–I, rhythm changes as an idea, not a copy of a tune) as a collection of their own.

The first collection is Joululaulut: the four Christmas songs the IndieTrip styles were made for
(Task 92): Jouluyö (Silent Night), Porokyyti (Rudolph), Sylvian joululaulu and Maa on niin kaunis.
Each chart names the style to play it with.

A reactive epic: the agent working on a task may add up to two draft tasks to this epic for what
its research shows is needed next (another collection, a converter, a format field), each with
its reason and source, in docs/todo.md, and list them in its review message. The user decides
which become pending.

Licences (docs/research/README.md § Licence policy): chord progressions alone are generally not
protected, but a site's text, tab layout and lyrics are. We store the chords, the bar structure,
the title and the source link; never lyrics or a site's own tab text. Public-domain songs first;
for a song still in copyright (Rudolph, 1949) only its chords and title, with the source named.

---

## M17 — Richer chords: jazz kinds and a bass note per chord (the user, 2026-12-13)

Status: plan (tasks 96–98 planned to pending 2026-12-20; the extras get a third round on Soinnut, Task 98). The app's chord kinds today: maj, min, 7, maj7, m7, dim,
sus4 (lib/theory/chords.ts `Quality`). The songbook (M16) and the keyboard editor (Task 95) will
meet charts with more: aug, sus2, 6, m6, 9, add9, m9, 11, 13, m7♭5 (ø), dim7, 7♭9, 7♯9 and slash
chords (C/E, Am/G). The user: "tab opening a dropdown containing all possible chord choices maj
min 7 maj7 dim aug, sus4 sus2 even jazz chords, 13 11 ... that deserves its own epic ... jazz /
complicated chords and different bass notation per chord".

How it works:
1. Research and model (Task 96): the chord-symbol grammar (what charts write, Finnish H/B), a
   chord as root + kind + optional bass note, which kinds the app offers a child and which only a
   chart may carry; one parser shared by the songbook import, the keyboard editor and the picker.
2. The band plays them (Task 97): voicings for the new kinds (which tones a 13 keeps, the theory
   book's voicing rules), and the bass plays the slash note, including the bass lanes' moves and
   approaches (lib/styles/moves.ts) aimed at it.
3. The picker (Task 98): Soinnut gets the extra kinds behind a "more" step, so the two-round
   entry stays simple for a child (memory: chord entry is roots then kinds).

Saved songs keep migrating (the song store's `version`). Replaces the v2 Chords line "More
kinds: … behind a Lisää button".

---

## M18 — Style files: versioned import and export of patterns and styles (the user, 2026-12-13)

Status: plan (tasks 103–104 are drafts). The user: "versioned import export so that i can import
export patterns and custom created style studio patterns into music style library. need typical
format for such situations where version number matters, and the point would be to also support
later situations, where user can create patterns, adding chords and drums and all instruments for
a pattern."

Today each kind of data has its own file and its own rules: the songbook (`tiluluuta-songbook`
v1, docs/patterns/songbook-format.md), the style studio's export (`tiluluuta-styles` v2,
lib/studio/file.ts, which refuses every other version, so an old file is lost after a change),
the style edits (fun-edits.json), the song store (zustand `version` with a migrate), and M7's
planned song files. Nothing says how one moves to the next version.

How it works:
1. The format (Task 103): research how lasting file formats carry a version (a format name and a
   version number in the file, a step-by-step upgrade from each old version to the next, readers
   that keep fields they don't know, a clear refusal for a file from a newer app), then write one
   envelope for all our files and the pattern format inside it: a pattern of one bar or a few,
   with lanes per instrument (chords, bass, drums, arpeggio, lead) in the lane letters we already
   use, so it fits every key. The studio's v2 files and fun-edits.json upgrade into it.
2. Import and export (Task 104): the style studio and the style library export and import
   pattern files; a file is checked, upgraded, and merged, and what it adds or replaces is shown
   before it is taken.
3. Later (not planned yet): the user makes patterns, chords, drums and every instrument in one
   pattern, in an editor that writes the same format; M7's song files use the same envelope.

---

## M19 — Styles from real playing: rebuild every style by the new method (the user, 2026-12-13)

Status: plan. The method: [patterns/style-method.md](patterns/style-method.md), refined by every
task of this epic. Why: [research/backing-process-review.md](research/backing-process-review.md).
Tasks: 106 (Pop drums from real drummers, and the checks), 107 (Pop comping from POP909), 108 (Pop
bass), then the other styles one by one, the ones the songbook charts use first.

The user: "this should be the way we rebuild styles, and this must be well documented, and doc
refined when the epic is being done. Also it must be mentioned somewhere, that next time we try to
improve styles, this will be a new method that is going to be used." Earlier the same day: Pop
"sound so bad"; MMA "was super boring and bad sounding"; "just theory makes no music"; "i want
totally automated process".

Purpose: styles that sound like a band, made without listening tests. Phrases real musicians
played (Groove MIDI drummers, POP909 pianists) are picked per style, held through a musical phrase
with their own timing and loudness, fitted to our chords by the theory we have, and judged by
automated checks measured against the same data.

How it works:
1. Per style, web research gives a spec of what the style must and must not have
   (docs/research/styles/<style>.yaml).
2. Scripts cut the open data into phrase libraries per role and genre.
3. The arranger picks per musical phrase the phrase that fits the chords and follows the last one,
   fills at phrase ends, a lift into the chorus.
4. A vitest per style checks the spec, consistency, chord fit, form and feel against the data.

Rules for this epic's tasks: each task updates style-method.md with what it learned (its § 8
Changes gets a line); a style keeps its id, so songs keep their style; every phrase source gets
its row in sources.md and its credit. Replaces M15's way (generate candidates, score by ear) and
Task 100's theory rewrites; M14's theory stays as the fitting layer.

---

## M20 — Studio sound: the best licensed samples, a mix and a master per style (the user, 2026-12-20)

Status: built, in review (2026-12-22): Tasks 148, 149, 151, 152, 153, 155; 154 merged into them; 150
decided (the 20 MB download stays). What was chosen: [audio/quality-plan.md](audio/quality-plan.md). Order of the
styles (the user, 2026-12-22): K-pop and Eurovision, then Scandinavian and folk, then the rest.

The user: "this app is turning into so great, that we must really use best quality of the sounds
we have licences to. we could do like 20mb or 30mb soundbank thats loaded to the device. we could
and should use mastering and effects etc technique with echo and whole band for different styles
... the playback must be smooth, the audio engine must be able to support these good quality
samples and perhaps some effects or simple volume etc."

Why now: the patterns got good, the sounds did not keep up. Today's bank is 9 MB of m4a: one
velocity layer, every 3rd semitone, mostly GeneralUser GS presets rendered with their effects
baked in for a phone's speaker (docs/audio/fun-sounds.md), and one limiter on the master bus. The
user listens on a bass-boosted Bluetooth speaker.

The order:
1. Measure and decide (148, 149): what we have, the best sounds our licences allow, what a
   phone's memory and CPU can carry. A 30 MB download of m4a decodes to several hundred MB of
   float PCM, so the bank is loaded per style world, not all at once.
2. The bank (150, 151, 152): download per world with progress; velocity layers and round robins
   for the drums first (the biggest gain), then piano, bass, guitar, the synths re-rendered.
3. The mix (153, 154): buses per role, one shared reverb and an echo per style; a small insert
   chain per instrument, the guitar's way (Tasks 124–133) made general.
4. The master per style (155), compared old against new in the listening room.

Rules for this epic's tasks: every sample's licence by docs/research/README.md § Licence policy
and a row in sound-library.md; the user's ear decides in the listening room, no loudness scores;
smoothness is measured on the user's phone (no click, no drop-out over a 10-minute loop) before a
task goes to review; an effect that costs too much is baked into the samples instead. Builds on
M13's bench idea (render ahead stays the fallback if live effects are too heavy).

---

## M13 — Engine bench: how the app plays sound on a phone (the user, 2026-12-09; later, not yet)

smplr was picked by ear from demos (Task 3, closed 2026-12-07); the full comparison never
happened. It matters more now: the worlds (M11) bring many instruments, and the phone tests hit
engine trouble (crackling, Task 45; slow loading on Firefox, Task 54). Not broken into tasks:
the user says when.

The plan (the user liked it, 2026-12-09): measure, don't pick from docs again.

- One bench page plays the same 16 bars of one style through each engine:
  - smplr (today: samples on Web Audio, scheduled from the main thread).
  - Our own thin player: the same idea, about 200 lines we own (voices, releases, recovery).
  - Render ahead: each part rendered with `OfflineAudioContext` into one buffer and played
    back; almost no CPU while playing, effects for free; a style or tempo change re-renders a
    part or a few bars ahead.
  - SpessaSynth (Apache-2.0, SF2/SF3 in an AudioWorklet, GeneralUser GS), if its download fits.
  - Tone.js and WASM synths (FluidSynth, Csound, Elementary) only on paper: main thread, size
    or licence rule them out unless something changes.
- On the user's phones (Firefox Android at least, an iPhone if one is around) the page measures
  load time, memory, crackling over a 10-minute loop, and how fast a style change is heard.
- The user and the child listen and pick; the result goes to `docs/audio/engine-decision.md`.
- The arranger already makes nearly engine-neutral note events, so an engine is a small module
  behind one interface. Claude's bet: render ahead, maybe beside a live player for instant
  previews.
- Starting points: the licence table in the archived Task 3 (`completed-tasks.md`), the saved
  pages `docs/web/lic-*` and `demo-*`.

---

# v2

Topics, not ordered. Each becomes one or more epics when the MVP is done. Add one line here for
anything cut from the MVP.

## v2 Decisions

- Finnish H / B naming, or a setting. UI in English too (Paraglide, like downtempo).
- Tuning reference setting (A=440 / 442).

## v2 Research

- **Epic candidate: agent-created full-band backing library** — research the web and accompaniment programs; produce initial machine-readable theory and genre rules and variations for a few styles; audition and select candidates on a test page for the app; expand the research, rules and listening rounds until each style has several voicing/pattern variations for Intro, A and B ([research and idea](research/backing-programs/comparison.md#idea-agent-created-chord-aware-variants)).
- Research toolkit: try `repo-study.mjs` on a first repo, add cross-clone search and style-file
  summaries.
- Study the band-in-a-box family ([research/candidates.md](research/candidates.md)): MMA,
  Impro-Visor, JJazzLab — style representation, A/B variations, fills, endings, licences.
- Our own pattern format proposal (`docs/patterns/format.md`).
- MMA groove licence → can the app ship them (the old todo Task 2).

## v2 Chords

- Two chords per bar; 6/8 and other compound meters; changing meter inside a song (4/4, 3/4, 2/4 shipped in Task 6).
- More kinds: maj7, m7, sus4, dim, aug, 6, 9 — behind a "Lisää" button. Now planned as M17 (richer chords and slash bass).
- Long-press to copy a bar; copy a whole row; undo.
- Transpose the whole song; Roman-numeral view; chord-shape helper (guitar, ukulele, piano, kantele).
- "Surprise me": a random but musical progression.

## v2 Song form
- 1st and 2nd endings (volta brackets) for repeats; the MVP has plain repeats only (Task 12).

- Drag blocks, repeat counts, a C part, custom part names.
- Electronic sounds for modern pop (K-pop, Eurovision): a synth soundbank (pad, pluck, synth
  bass) and an 808/909 kit, with a GPL/CC0 source; Disko/Dance/Purkkapop (Task 24) use them.
- Fills at part ends (MMA `…Fill` grooves). Intros, endings and verse/chorus variations: epic M8.

## v2 Sound

- Soundbanks downloaded on first use into device storage (Cache API / OPFS), progress,
  "works offline", free space, `navigator.storage.persist()`
  ([web/mdn-storage-quotas.txt](web/mdn-storage-quotas.txt), [web/mdn-opfs.txt](web/mdn-opfs.txt)).
- Mixer: per-instrument volume, reverb.
- Better or more banks; own curated sample sets for the main roles.
- Reverb on the band (smplr `Reverb`), a guitar for the chords role (FluidR3 CC-BY).
- Engine study: now epic M13 (the engine bench).
- Livelier old band (the user, 2026-12-10: later, after Task 65): the acoustic kit's soft / medium
  / hard Hydrogen layers instead of the medium one, smplr Sequencer `humanize` (timing and
  velocity), the accents and ghost notes the MMA converter flattened. Better old patterns
  themselves come with M14 (the pattern library, the variations).
- Several engines side by side: the arranger already makes nearly engine-neutral note events (`arrange.ts`
  only borrows smplr's `SequencerNote` type), so
  an engine is a small playback module behind one interface, and a soundbank (or the user)
  picks it. This can also mean entirely different ways of making sound (sampler, SoundFont/MIDI
  synth, a synth built on Web Audio). The first candidate is SpessaSynth (Apache-2.0,
  SF2/SF3 + GeneralUser GS). The user liked it, but smplr won for the MVP (2026-12-06).

## v2 Styles and instruments (Tyyli, Soittimet)

- Many more styles; MMA grooves if licence allows; Finnish folk: polkka, jenkka, masurkka,
  humppa, valssi; Marssi, Bossa, Blues.
- *Soittimet* screen: per role (rummut, basso, komppi, lisä) an instrument picture, on/off,
  simple / busy. A fourth role (pad, melody).
- Hear a style before picking it (one bar preview on tap).

## v2 Keep and share

- Copy a song. (Ready example songs: not wanted, the user 2026-12-08.)
- Export MIDI or audio. (Song files and links moved to epic M7.)

## v2 Practice helpers

Reuses scales' pitch detection and downtempo's tap tempo ([dev/reuse.md](dev/reuse.md)).

- Tempo trainer (start slow, speed up each round). (Tap tempo and the tuner shipped in Task 4.)
- (Loop a part while practising: not wanted, the user 2026-12-08.)
- Play a note, get a chord; record a bass line or melody by playing it; follow the player.
- Big music-stand view while playing.
- Melody line tapped by the kid; record yourself over the track.

## v2 Polish

- PWA: install to home screen, offline with downloaded banks.
- Mascot, animations, sounds (cf. scales' pelican).
