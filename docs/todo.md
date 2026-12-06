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

## Task 14: UX review 1 — make every screen follow the pattern book

**Status:** pending (review written; no code changed yet)
**Epic:** M6 (the user's request, 2026-12-06)

The review is in `docs/design/ux-review.md` (13 findings, each tied to a rule in
`docs/design/ux-patterns.md`). Work in this order, one sub-task at a time. For each: first
update `ux-patterns.md` §4 if the behaviour changes, then code, then stop at `review`.

1. **14a — Player** [**review**: focus mode while playing, loading line, both sheets h-11/text-lg; the two sheet components are still separate files] (findings 1, 3, 2): one shared sheet component; while playing, hide the
   header and tabs so the transport row replaces the tab bar; a loading line before the first
   play. Covers Task 11.
2. **14b — Soinnut fit** (5, 6, 4): measure at 360 × 640; 44 px tap targets; stay within the
   chrome budget; no disabled tabs, explain empty parts instead.
3. **14c — Settings screens** (8, 9): Kappale, Tyyli, Viritin restyled per §3.
4. **14d — Repeats** (13): spec in §4, then build (= Task 12).
5. **14e — Large-text pass and leftovers** (12, 7, 10, 11).

## Task 11: Playing a song is impossible — find out why and fix

**Status:** pending
**Epic:** M5 (the user's test, 2026-12-06)

The user: "playing the song was impossible." No details yet. Start by asking what happened:
no sound, wrong timing, the screen, the controls? Then fix. Probably mixes with Task 9 (loud
bass, invented styles) and with the latest Soitto layout (tempo row, sheet only, no now/next).

## Task 12: Repeats — a simple way to repeat bars or a part

**Status:** draft
**Epic:** M4 (the user's test, 2026-12-06)

A song the user entered had repeats, and there was no simple way to enter them. Sketch: a
"repeat ×2" toggle on a part, or repeat signs around a run of bars in Soinnut, shown as |: :| in
both sheets; the arranger plays the bars twice. 1st/2nd endings are v2 (see epics.md).

## Task 10: Chord editor — bar zoom, chord stepping, more chord kinds

**Status:** done
**Epic:** M2 (the user's test, 2026-12-06)

- Round 1: tapping a bar opens it big in one row above the keypad (`BarZoom`). Tap a beat, then a
  note; with no beat picked, a note fills the whole bar and moves on.
- Bug fixed: once the key was set, new roots were always major (G in F major stayed G). A new
  chord now takes its kind from the key (`qualityInKey`).
- Round 2: ‹ › step through the chords (tap on the sheet selects too); a grid of kinds sets the
  selected chord. Kinds: duuri, molli, 7, maj7, m7, dim, sus4. vii° (major) and ii° (minor) are
  now `dim` in the key table.
- Changing the key in round 2 still re-derives every chord's kind (custom kinds are reset).

## Task 9: Real styles from MMA grooves, and a measured mix

**Status:** pending
**Epic:** M3 (found in the user's test, 2026-12-06)

### Goal

The user's test: too few styles (two each in 3/4 and 2/4), the styles sound invented (they were:
written by Claude, not taken from a library), the bass is far too loud, and the balance is
unplanned. Replace the styles with grooves converted from MMA and set the mix from measurements.

### Found so far (2026-12-06)

- **MMA** is cloned (`research/repos/mma`). Code and grooves are **GPL-2.0-or-later**
  (`mma.py` header: "either version 2 … or any later version"), so they can ship under our
  GPL-3.0-or-later. Credit: MMA by Bob van der Poel, a row per groove in
  `docs/patterns/sources.md`, and a line on the Tietoa screen.
- **Groove files:** `lib/stdlib/*.mma`. Shared named patterns are in `includes/stdpats.mma` (and
  `stdpats34.mma`). The syntax is:
  - Drum `beat dur vol`, Chord `beat len vol`, Bass `beat len degree vol` (degree 1–7, with
    `+`/`-` for octave), Walk `beat len vol`. Beats are 1-based.
  - `Shift n` moves a pattern, `* N` spreads N copies across the bar (each length ÷ N), and
    `z` is silence.
  - Lengths are note values (`4` = quarter, `8`, `2`, `1`, dotted, `+` sums).
  - `SeqSize` sets 1–4 bars per groove, and each `Sequence` lists one pattern per bar (`/`
    repeats the previous one).
  - `DefGroove` saves the groove; `Groove X` copies it.
- **Per-track MMA settings:**
  - `Volume` names map to factors in `MMA/volume.py`: pp .25, p .40, mp .70, m 1.0, mf 1.10,
    f 1.30, ff 1.60.
  - `Articulate` is the note length in %.
  - Humanising: `RVolume` (± % velocity), `RTime` (± ticks), `RSkip` (% notes dropped).
  - `Accent` and `SwingMode On` (swung eighths) also appear.
- **Candidates by beats per bar:**
  - 4/4: `8beat` (pop), `basicrock`/`60srock` (rock), `popballad` (balladi), `easyswing` (swing),
    `folk`, `countryswing`, `bossanova`, `lullaby`.
  - 3/4: `waltz`, `arpeggiowaltz` (kehtolaulu), `countrywaltz`, `jazzwaltz`, `frenchwaltz`.
  - 2/4: `polka` and `march` are written in 4/4 at double tempo, so split each bar into two 2/4
    bars; also `dixiemarch`, and `68march` (Time 2, a 6/8 feel).
- **Gain math in smplr** (`dist/index.mjs`): instrument `volume` and note `velocity` are both
  squared, gain = (v/127)². Bass volume 120 against piano 85 alone gives about +6 dB, and the
  bass notes also play at velocity 100. That's the loud bass.
- **Samples to measure:**
  - Piano: `https://smpldsnds.github.io/sfzinstruments-splendid-grand-piano/samples/`, with
    layers PPP 1–40, PP 41–67, MP 68–84, MF 85–100, … (names like "Mp G2").
  - Bass: the pizz sfz is `d_smolken_rubner_bass_pizz.sfz`, with layers p (vel <75) and
    m/f (75–120), `amp_velcurve`, and samples like `pizz\pizz_a2_m*.wav`.
  - Drums: the Hydrogen GM kit `*-Med.m4a` files (see `band.ts`). `ffmpeg` is installed;
    `sox` isn't.
- **Measured (2026-12-06):** ffmpeg `ebur128` momentary max, mono, at full gain:
  - kick −20.1, snare −22.9, side stick −25.9, closed hat −22.6 LUFS;
  - bass `pizz_g1_ma` −27.1, `pizz_g1_pa` −32.7 LUFS;
  - piano `Mp G2` −9.5, `MF G2` −9.6 LUFS. The piano layers are normalised, so loudness comes
    only from smplr's velocity curve.
  - RMS of the first 300 ms: kick −14.4, snare −21.2, hat −24.5, bass(m) −24.8, piano −8.5 dB.
  - smplr honours the sfz `amp_velcurve_N` (the bass has `amp_velcurve_54=1` on p and `_120=1`
    on m), so bass velocity barely changes its gain: turn the bass down with `volume`, not
    velocity.
- **MMA velocity formula** (`MMA/pat.py` `adjustVolume`):
  `v = pattern vol × (0.6 × track Volume + 0.4 × master Volume)`, plus `Accent`, then
  `RVolume` adds a random ±%, and `RSkip` drops notes.
- **Mix plan:** calibrate kick (the whole kit, which keeps its own GM balance), one piano note
  and one bass note to equal loudness at velocity 90, then let MMA's track `Volume`s set the
  balance. Keep one small `MIX` trim table (dB per instrument, 0 by default) in
  `lib/audio/mix.ts`, so the user can say "bass −3".

### Decisions (locked)

- **Style data comes from MMA** (transcribed or converted, each cited by file and groove name).
  No styles we invented ourselves.
- **At least 3 styles per time signature.**
- **Mix method:** first loudness-normalise each instrument from measured samples (RMS of the
  first ~250 ms at its typical velocity, measured with ffmpeg). On top of that, apply the MMA
  track `Volume` factors. Record the numbers in `docs/audio/`.

### Decide during the task

- A small converter script (`scripts/mma-groove.mjs`, built-ins only, generated JSON with
  provenance) vs. hand transcription. Prefer the converter if the subset stays small.
- **Track mapping:**
  - Pick one Chord track as the piano (prefer `Chord` or a piano voice); skip the others.
  - Bass and Walk both go to the bass, since they take turns.
  - Drum tracks map to our 8 drums by GM tone (Slap → stick?).
  - Arpeggio, Sus and Solo tracks are skipped.
- **Style format** becomes multi-bar (`bars[]`, chosen by bar number in the part % length).
  Each track carries its humanising, applied with a fixed seed so a song sounds the same every
  time.
- **Bass degrees** become scale degrees plus an octave, with a simple walk for `Walk` tracks
  (R 3 5 approach).

### Watch out

- Keep the existing style ids, since their texts are approved. New styles need texts marked
  `new`.
- MMA tones our kit lacks (toms, tambourine, claps): drop them or map them, and note which.
- Recheck the Smolken licence page ([lic-smpldsnds-org](../web/lic-smpldsnds-org.txt)) when
  crediting.

### Files (likely)

`scripts/mma-groove.mjs`, `app/src/lib/styles/` (styles.ts, generated grooves),
`app/src/lib/audio/arrange.ts`, `app/src/lib/audio/band.ts`, `docs/patterns/sources.md`,
`docs/audio/` (mix numbers), `docs/research/repos/mma.md`, `app/src/lib/texts/fi.ts`.

### Done when

- Every time signature offers at least 3 styles, all from MMA, each cited.
- The bass sits under the drums and piano; no instrument stands out at the default tempo.
- The mix numbers and how they were measured are written down.
- The user agrees on a phone that it sounds like a band.

---

## Task 4: First version — make a song, play it at your tempo, tune the violin

**Status:** review
**Epic:** M1–M5 in one slice (the user asked for a working first version in 1.5 hours, 2026-12-06)

### Goal

The whole MVP flow (`mvp.md` steps 1–6) works on the phone in a first, rough form, plus a violin
tuner (the user's request; reused from `../scales`). Speed over polish; tests skipped.

### Decisions (locked)

- Engine: **smplr** (user's pick). Sounds: Splendid Grand Piano (PD) for chords, Smolken double
  bass pizzicato (royalty-free) for bass, Hydrogen GM acoustic kit (GPLv2+, allowed since the app
  is GPL-3.0-or-later) through smplr's `Sampler`. Fetched from smplr's hosting for now.
- Scheduler: smplr's `Sequencer`, one long track per instrument, built from chords × style.
- Screens: Laulut (list, new, tuner), Soinnut (parts + chords), Kappale (form, three styles, name),
  Soitto (play, tempo), Viritin (tuner). State-based navigation, no router.
- Four styles written by us as code data: Pop, Rock, Balladi, Swing. Loppu plays one held ending.
- One bar of count-in clicks before the song (helps a player come in).
- Tuner: A = 440, the scales `Tuner` class (pitchy MPM) with its calm defaults, kid text.

### Out of scope

Mirroring samples to our own site, reverb, fills, loop playback, chord kinds beyond duuri / molli
/ 7, tests. New finds go to `epics.md` v2 or a new task.

### Files (likely)

`app/src/lib/theory/`, `lib/song/`, `lib/styles/`, `lib/audio/`, `stores/`, `screens/`,
`components/ui/`, `hooks/useMicPitch.ts`.

### Done when

On the phone: make a new song, tap A and B chords (each tap sounds), fill Intro / Väli / Loppu
with one tap each, keep the default form, pick three styles, press Soita and hear the band with
the current chord big on screen, change the tempo; open Viritin and tune the violin.

---

## Task 7: Fast chord entry in two rounds, chord sheet while playing, Finnish note names

**Status:** review
**Epic:** M3 + M5 (the user's call after testing Task 4, 2026-12-06)

### Goal

Entering a song is fast: round 1 *Sävelet* is only note names, each tap fills a whole bar and
moves on; a second tap on a bar opens its beats for mid-bar changes. Round 2 *Soinnut* finds the
key from the first and last roots and gives every chord its kind (in minor the dominant is major);
the key can be changed, a chord tapped to cycle duuri / molli / 7. Soitto shows a fake-book chord
sheet, 4 bars per row, following the music. Note names are Finnish (H, B). Song names are
adjective + noun from sourced word lists.

### Decisions (locked)

- A bar is one slot per beat: the chord starting there or null (keeps sounding). Saved songs
  migrate (store version 1).
- Until round 2 sets the key, chord kinds follow the key detected from the A and B roots after
  every tap. Changing the key re-applies all kinds.
- Held bass and piano notes split where a chord changes mid-bar.
- Bottom bar Soinnut · Kappale · Tyyli · Soita (Tyyli = meter + styles, split from Kappale).
  Headers: page name big on the left, song name under it, "‹ Kappaleet" on the right.
- Word sources: fi.wikipedia Leivonnainen, Kakku, Makeinen, Leipä, Lelu, lists of Finnish mammals
  and birds (`docs/web/fi-*.txt`). Adjectives written by Claude, checked by the human.

### Done when

On the phone: tap 8 roots into A in 8 taps, split one bar, open round 2 and see the right key and
kinds, play and follow the chord sheet; old songs still open and play.

---

## Task 6: Time signatures 4/4, 3/4 and 2/4

**Status:** review
**Epic:** M5 (the user's call after Task 4, 2026-12-06: 4/4 only is not enough)

### Goal

A song has a time signature (4/4, 3/4 or 2/4), picked on Kappale. Styles exist per time
signature, the count-in, the ending, the beat dots and the player follow it.

### Decisions (locked)

- `Song.meter` = beats per bar (2, 3, 4), quarter-note beat. Old saved songs have none: read as 4.
- Styles carry their meter; Kappale shows only the styles of the song's meter. Changing the meter
  resets the three styles to that meter's defaults.
- New styles: 3/4 Valssi, Kehtolaulu; 2/4 Polkka, Marssi. Written by us.
- Count-in: one bar, two bars in 2/4 (so there are always at least 3 clicks to come in on).
- New UI texts go to `fi.ts` marked `new` for the human to check.

### Out of scope

6/8 and other compound meters, changing the meter inside a song (v2).

### Done when

On the phone: switch a song to 3/4, pick Valssi, play: the drummer counts 3, the band plays a
waltz, three beat dots. Same with 2/4 and Polkka. A 4/4 song saved before this still plays.

---

## Task 5: Serve the samples from our own site

**Status:** draft
**Epic:** M2 (found in Task 4)

### Goal

The band loads from `smpldsnds.github.io` today; smplr warns that host rate-limits. Copy only the
samples we use (piano layers we need, Smolken pizz, the 8 Hydrogen `-Med` files) into
`app/public/sounds/`, point smplr's `baseUrl` / our `Sampler` URLs there, and check each set's
licence in its own repo (`docs/audio/sound-library.md` says which are still unverified).

### Done when

The app plays with the network tab showing no requests to `smpldsnds.github.io`.

---

## Task 3: Sound pick — choose the tool and the sounds (research, time-boxed)

**Status:** pending
**Epic:** M2 (first half). Runs before M1: needs no `app/`.

**Mostly settled by Task 4:** the user picked smplr by ear; Task 4 chose the sets (see
`docs/audio/sound-library.md`). Left: write `docs/audio/engine-decision.md` from that.

### Goal

Pick **one** way to play our generated notes on a phone, and the sounds for the four MVP roles
(drums, bass, piano, guitar), so that M2's build task starts from a settled choice. Read
[`mvp.md`](mvp.md) § Sound rules first. Time box: one sitting, then one listening session for the user.

### Licences already checked (2026-12-06, from the projects' own files)

| Candidate | Licence | Source | What it gives |
| --------- | ------- | ------ | ------------- |
| **smplr** (library) | MIT | [lic-smplr-readme](web/lic-smplr-readme.txt) § License | Sampled instruments on Web Audio + a `Sequencer` with pattern chains (intro / verse / chorus), `CacheStorage`, `notesToLoad` |
| smplr: Splendid Grand Piano | Public Domain | [lic-smpldsnds-org](web/lic-smpldsnds-org.txt) | Steinway, 4 velocity layers |
| smplr: drum-machines | Public domain | [lic-smpldsnds-drum-machines](web/lic-smpldsnds-drum-machines.txt) | TR-808 etc. (electronic only) |
| smplr: Smolken double bass | "Royalty-free for all commercial and non-commercial use" | [lic-smpldsnds-org](web/lic-smpldsnds-org.txt) | Upright bass, pizz |
| smplr: VCSL, Sonic Pi, retrodrums, Jlearman Rhodes | CC0 | [lic-smpldsnds-org](web/lic-smpldsnds-org.txt) | Mallets, misc., drums, e-piano |
| smplr: Hydrogen drum samples | GPLv2+ | [lic-smpldsnds-org](web/lic-smpldsnds-org.txt) | Acoustic kits — **only if the app goes GPL** |
| smplr `Soundfont`: FluidR3_GM kit | CC-BY 3.0 | [lic-midijs-soundfonts-readme](web/lic-midijs-soundfonts-readme.txt) | Full GM set (guitar, electric bass…) — credit needed |
| smplr `Soundfont`: MusyngKite kit (smplr's **default**) | CC-BY-SA 3.0 | [lic-midijs-soundfonts-readme](web/lic-midijs-soundfonts-readme.txt) | Better GM sound — separate download, ShareAlike |
| **SpessaSynth** (`spessasynth_lib`) | Apache-2.0 | [lic-spessasynth-license](web/lic-spessasynth-license.txt), [readme](web/lic-spessasynth-readme.txt) | Full SF2/SF3 + MIDI synth in an AudioWorklet |
| GeneralUser GS soundfont | Own licence: free use, may be modified and shipped in software | [lic-generaluser-gs](web/lic-generaluser-gs.txt) | 261 presets, 13 kits, ~30 MB (SpessaSynth bundles it compressed) |
| **Tone.js** | MIT | [lic-tonejs-license](web/lic-tonejs-license.txt) | Transport, `Sampler` — fallback, we bring the samples |
| WebAudioFont | **GPL-3.0** | [lic-webaudiofont-license](web/lic-webaudiofont-license.txt) | Out, unless the app goes GPL |
| js-synthesizer | BSD-3 + libfluidsynth **LGPL-2.1** | [lic-js-synthesizer-readme](web/lic-js-synthesizer-readme.txt) | Out: heavier than SpessaSynth for the same job |

Not yet verified from their own repos: the per-set licences shown only on the smpldsnds org page
(check each set's repo before shipping it), and the licence of the original FluidR3_GM bank.

### Decisions (locked)

- Two finalists: **smplr** (with PD / CC0 / CC-BY sets) and **SpessaSynth** (with GeneralUser GS,
  trimmed to the instruments we use and saved as SF3). Tone.js only if both fail by ear.
- No CC-BY-SA or GPL sound in the MVP; MIT / Apache / PD / CC0 / CC-BY only.
- The sound files will be served from our own site (smplr's GitHub Pages hosting rate-limits).

### Steps

1. Desk check of both finalists from their docs (save pages with `webfetch.mjs`): API fit for
   "chords × pattern → note events" in 4/4, scheduling, iOS Safari / Android support, AudioWorklet
   needs, download size for drums + bass + piano + guitar.
2. Find the best-sounding allowed option per role in each finalist (e.g. smplr: Splendid piano,
   FluidR3 guitar and electric bass, which drum kit sounds like a real kit? — the PD sets are
   electronic; acoustic drums are the weak spot to solve).
3. **The user listens on the phone** — links and sample previews are in
   [`audio/listen.html`](audio/listen.html) — to the projects' own demos
   (https://danigb.github.io/smplr/ and https://spessasus.github.io/SpessaSynth/ with a MIDI file
   of a simple pop groove). Only if the demos don't settle it: a single standalone HTML page that
   plays the same 8 bars through both.
4. Write the pick.

### Decide during the task

- Acoustic drum source for the MVP (a CC0 / CC-BY kit, GeneralUser GS's kit via SpessaSynth, …).
- Whether the M2 scheduler is smplr's `Sequencer` or our own clock.

### Out of scope

Building anything in `app/`, the scheduler, the styles. Download manager and storage (v2).

### Done when

`docs/audio/engine-decision.md` says: the tool, the bank or sample set per role with licence and
size, what the user heard and preferred, the app licence this allows, and what M2's build task
should do. `docs/audio/sound-library.md` has a row per chosen set.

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

**Status:** draft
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

**Status:** draft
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

---

## Task 14: Nordic styles in the app — Valssi (folk), Polska, Schottis, Jenkka

**Status:** review
**Epic:** M5 styles (the user's call, 2026-12-06)
**Blocked by:** Task 11 (playback fix) and Task 9 (style rework) — both touch `styles.ts` / `arrange.ts`

### Goal

The child can pick Polska, Schottis, Jenkka and a folk Valssi on Tyyli and hear them.

### Decisions (locked)

- Pattern data is ready in `app/src/lib/styles/nordic.ts` (`NORDIC`, not wired in), written from
  `docs/patterns/recommended.md` § Cards — Nordic dance patterns. Our own writing, no licence issue.
- Wire in: add ids to `StyleId`, names + one-line hints to `fi.ts` (marked `new`), list them in
  `STYLES` (3/4: valssiFolk, polska; 4/4: schottis, jenkka). If Task 9 changed the style format,
  convert the data to it.
- `valssiCalm` (one long chord) is for the frame / calm parts.

### Decide during the task

- Replace the existing Valssi with `valssiFolk`, or keep both.
- Two-bar patterns (Valssi bass R / 5 on alternate bars) if the arranger supports it after Task 9.
- Suggested tempo (`bpm`) as the default tempo when the style is picked — only if trivial.

### Done when

On the phone: pick each new style, play a song, hear held vs staccato chords and bass as the cards
describe. Ear test result (keeper / fix / drop) written into each card in `recommended.md`;
row in `docs/patterns/sources.md`.
