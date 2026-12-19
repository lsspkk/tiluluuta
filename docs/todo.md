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

## Task 105: Smaller download — the old sample band goes, the lane band plays everything

Status: review (built 2026-12-13: lib/audio/tapSounds.ts; band.ts, piano.ts, doubleBass.ts, mix.gen.ts, sounds.json, public/sounds/piano|bass|drums, demo/band.*, fetch-sounds.mjs, measure-samples.mjs, render-band-sounds.py removed; count-in on the kit's rim; files.json 5.64 MB)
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

Status: review (built 2026-12-15: docs/theory-book/drumming.yaml, drum-moves.yaml,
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

Status: review (built 2026-12-15; the user: "lets do the pop music focused improvement tasks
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

Status: review (built 2026-12-15; the user: "lets get improved drums for all styles ... use some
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

Status: draft (2026-12-15, found in Task 79)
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

Status: review (built 2026-12-15, with Task 106 in one session: the user, "do the pop music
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

Status: review (built 2026-12-15; the user: "A with hybrid ... web search should not focus on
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

Status: review (built 2026-12-19)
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

Status: review (built 2026-12-19)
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

Status: review (built 2026-12-19)
Epic: M14
Blocked by: none

*Decisions (the user, 2026-12-19):* yes to sliders for the damping.
*Built:* lib/theory/guitar.ts dampTune (the Task 130 numbers: pickMs 400, farMs 700, near 0.6,
nearMissed 0.8, far 0.43, farMissed 0.4, missedGaps 2, ring 1), used by the choke pass in
lib/audio/arrange.ts; six lab sliders. Not yet: by accent (a hard strum ringing longer than a light
one), GuitarSet's annotations have no strength; settle by ear.

---

## Task 131: The guitar lab changes the sound on the fly, with sliders

Status: review (built 2026-12-19)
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

Status: review (built 2026-12-19)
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

Status: review (built 2026-12-19)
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

Status: review (built 2026-12-19)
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

Status: review (built 2026-12-19)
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

Status: review (built 2026-12-19)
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

Status: review (built 2026-12-19)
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

Status: review (built 2026-12-19)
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

Status: review (built 2026-12-19)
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

Status: review (built 2026-12-19)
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

Status: review (built 2026-12-19)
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

Status: review (built 2026-12-19)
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

Status: review (built 2026-12-19)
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

Status: review (built 2026-12-19)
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

Status: review (built 2026-12-13: joululaulut.json, styles/christmas.ts, art pictures)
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

Status: review (built 2026-12-13: collections/pop.json 8 songs, jazz.json 8, ChartView source and examples lines, scripts/pop909-loops.mjs)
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

Status: review (built 2026-12-13: components/soinnut/KeyboardGrid.tsx, GridPart, SuggestList, lib/song/keyboardEntry.ts with tests)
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

Status: review (built 2026-12-13: all 26 MMA and Nordic styles rewritten as lane styles in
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

Status: review (built 2026-12-13: StylePanel radial layer under the name; was: pending, half built; the user: the switcher while playing "should take more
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

## Task 96: Chord symbols — research, a chord with kind and bass note, one parser

Status: draft (2026-12-13)
Epic: M17

*Goal:* know which chord symbols charts use and model them: a chord = root + kind + optional
bass note (slash). One parser (text → chord, chord → text) shared by the songbook import
(Task 91), the keyboard grid (Task 95) and the display.
*Sketch:* research the symbol grammar (ChordPro's chord names, iReal Pro's kinds, Finnish
practice: H and B, "m" vs "-", "maj7" vs "Δ"); decide the kinds the app offers (aug, sus2, 6, m6,
9, add9, m9, 11, 13, m7♭5, dim7, 7♭9, 7♯9?) and those a chart may only carry; the song store
migration; transposition and Finnish note naming with a bass note.

---

## Task 97: The band plays the new chords — voicings for extensions, the bass on the slash note

Status: draft (2026-12-13)
Epic: M17
Blocked by: Task 96

*Goal:* every new kind sounds right on every instrument: which tones a 9, 11 or 13 keeps in a
voicing (the theory book's voicing rules, lib/theory/voicing.ts), the arpeggio lanes cycle
through them, and the bass plays the slash note (C/E: E) with its moves and approaches aimed at
it (lib/styles/moves.ts, lib/theory/approach.ts).

---

## Task 98: Soinnut — the extra kinds behind a "more" step

Status: draft (2026-12-13)
Epic: M17
Blocked by: Task 96, Task 97

*Goal:* a child still taps a root, then a kind; the new kinds and the bass note sit one step
further ("more"), so the first round stays as simple as it is. ux-patterns first.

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

Status: draft (2026-12-10, skipped from Task 69's straight run)
Epic: M14

*Goal:* Task 69's research step: how chillhop / lo-fi hip-hop drums, bass and keys move (swing
amount, kick placements, ghost notes, chord rhythms), from good analyses and open data (memory:
music-research-depth), saved with webfetch; then acoustic.ts CHILL rewritten from it.

*Done when:* the notes are in docs/research/ and the user hears the difference on the phone.

---

## Task 76: A style's own tempo — choosing Popballadi or Chillhop sets a fitting tempo

Status: draft (2026-12-10, found while building Tasks 60, 68, 69)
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

Status: draft, new direction (the user, 2026-12-09: "allow somehow choose area and copy, with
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
- A piano-style keypad, fixed at the bottom, starting from A: seven big keys in one row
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
