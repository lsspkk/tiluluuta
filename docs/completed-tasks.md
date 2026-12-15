# Completed Tasks

Full specs of finished tasks (tasks 1–93), moved here from `todo.md` by `node scripts/archive-done-tasks.mjs`.

---

## Task 3: Sound pick — choose the tool and the sounds (research, time-boxed)

**Status:** done (closed without the full comparison, the user's call 2026-12-07)
**Epic:** M2 (first half). Runs before M1: needs no `app/`.

**Closed:** the user picked smplr by ear from the demos; Task 4 chose the sets (see
`docs/audio/sound-library.md`). The thorough comparison of engines below was **never done**. It
moved to `epics.md` § v2 Sound (*Engine study*), and the licence table here is its starting point.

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

## Task 4: First version — make a song, play it at your tempo, tune the violin

**Status:** done (v1.0, the user's test 2026-12-07)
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

## Task 5: Serve the samples from our own site

**Status:** done (v1.0, the user's test 2026-12-07) (built 2026-12-07: `scripts/fetch-sounds.mjs` copies the notes we play (`app/src/lib/audio/sounds.json`: piano 48–84 all layers, bass 24–67, 17 drum files), m4a only, into `app/public/sounds/` (17 MB, with LICENSE files and a README); band.ts and doubleBass.ts load from there with smplr `notesToLoad`, fallback nearest. Licences checked in each repo: piano PD, bass CC0 1.0, drums GPL-2.0. Provenance: `app/public/sounds/README.md` and `FILES.md`, linked from the main README. The samples are kept on the device in the Cache API (`lib/audio/sampleCache.ts`), downloaded once.)
**Epic:** M2 (found in Task 4)

### Goal

The band loads from `smpldsnds.github.io` today; smplr warns that host rate-limits. Copy only the
samples we use (piano layers we need, Smolken pizz, the 8 Hydrogen `-Med` files) into
`app/public/sounds/`, point smplr's `baseUrl` / our `Sampler` URLs there, and check each set's
licence in its own repo (`docs/audio/sound-library.md` says which are still unverified).

### Done when

The app plays with the network tab showing no requests to `smpldsnds.github.io`.

---

## Task 6: Time signatures 4/4, 3/4 and 2/4

**Status:** done (v1.0, the user's test 2026-12-07)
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

## Task 7: Fast chord entry in two rounds, chord sheet while playing, Finnish note names

**Status:** done (v1.0, the user's test 2026-12-07)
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

## Task 11: Playing a song is impossible — find out why and fix

**Status:** done
**Epic:** M5 (the user's test, 2026-12-06)

The user: "playing the song was impossible." Cause (the user, 2026-12-07): the play button was
not visible at all. Fixed with Task 14a's player layout (transport row replaces the tab bar).

## Task 12: Repeats — a simple way to repeat bars or a part

Status: draft, on hold (the user, 2026-12-08: wait; different endings are entered as C and D (confirmed again 2026-12-09: "task 12 can indeed wait")
parts or Väli 2 for now, Task 34)
**Epic:** M4 (the user's test, 2026-12-06)

**Later (the user's call, 2026-12-07):** the repeat UI can't be done well without a proper UX
study first — how other apps (iReal Pro, notation and chord-chart apps) let you enter repeats,
saved with the web-research skill, options with trade-offs, the user picks. Not before the
higher-priority MVP work.

A song the user entered had repeats, and there was no simple way to enter them. Sketch: a
"repeat ×2" toggle on a part, or repeat signs around a run of bars in Soinnut, shown as |: :| in
both sheets; the arranger plays the bars twice. 1st/2nd endings are v2 (see epics.md).

Options for the user to pick (study 2026-12-07; sources: [ireal-editor-buttons](web/ireal-editor-buttons.txt)
— iReal Pro's editor puts the open / close repeat barlines and the 1st / 2nd / 3rd endings on the
bottom row of its keypad, and a repeat count is a text "3x"; its player goes back to the start of
the form by itself, so a whole-form repeat needs no sign):

- Already possible: a whole part twice is `A A` in the form (Kappale). The gap is a repeat inside
  a part, as in sheet music `|: 4 bars :|`, and a form that is hard to read when long.
- (a) Part ×2: a `1× / 2×` segmented control on the part chip row of Soinnut; the part plays
  twice wherever it is in the form; the sheet shows `|:` `:|` around it and Kappale shows
  "A ×2". One tap, no new symbols to learn; can't repeat half a part.
- (b) Repeat signs on bars (the iReal Pro way): two icon buttons in the round-1 zoom row, "repeat
  starts here" and "repeat ends here" (Lucide `Repeat` family), on the selected bar. Matches the
  sheet music the child copies from; two taps on two bars and a new idea to learn; a lone open
  sign needs a rule (ignored, or repeats to the part's end).
- (c) Write it out: a quick fill "copy bars 1–4 to 5–8" (like the existing Wand2 fills). No new
  model at all; the child edits the copy twice if it changes.
- Recommendation: (a) now, it covers the common case with one control and no arranger risk;
  (b) when 1st / 2nd endings come (v2), because endings need the bar-level signs anyway.

Alternative endings (the user, 2026-12-07: "common in melodies; they could speed up song writing
here too"). A part often repeats with only its last bars changed (1st / 2nd ending, volta).
Sketch of a model that fits ours: a part may have a second ending, the last N bars (1–4) entered
again on Soinnut as "Loppu 2" of that part; the 1st time the part comes in the form it plays its
own last bars, the 2nd time the alternative, then alternating. The child enters the shared bars
once. The sheet shows the volta brackets "1." and "2." over the alternatives. Entry on Soinnut
(it's bars), and the form on Kappale (Task 28) shows "A" and "A (2.)" so the child sees which pass
plays which ending. epics.md lists endings as v2; the user decides whether they come now, with
Task 12 and Task 28, since repeats, endings and the form are one design.

Decision needed (2026-12-08, after Task 28 was built). With Task 28, repeating a whole part is
done: select A, tap Tuplaa, and the form reads A A (Task 12's option (a) is no longer needed).
What is left is a repeat inside a part and the 2nd ending. Options, smallest first:
- (1) Nothing more now. A song like `|: 4 bars :|` is entered as two parts (A = the 4 bars,
  copied in the form). Cost: none. Weakness: the parts A and B no longer match the sheet music's
  A and B, and a 1st / 2nd ending needs a whole extra part.
- (2) 2nd ending as a part option (recommended). A part may have a second ending: its last 1–4
  bars entered again on Soinnut under a chip "A 2." (next to A). On Kappale, a block's toolbar
  gets a "2. loppu" toggle; such a block shows as "A 2." and plays the second ending in place of
  the last bars. The sheet shows "1." and "2." brackets over those bars. Model: `parts` keeps
  `Bar[]`; a new `Song.endings: Partial<Record<PartId, Bar[]>>`; the form's blocks become
  `{ part, ending2?: true }` (a store migration, version 2). Covers the common melody case
  (`|: A :|` with two endings) with the shared bars entered once.
- (3) Repeat signs on bars (iReal Pro's way, the earlier option (b)): open / close repeat buttons
  in Soinnut's zoom row, the arranger unrolls them, endings as bar brackets. The most like sheet
  music, but two new symbols to learn and a bigger arranger change.
Recommendation: (2); the user decides whether it comes in v1.1 or later.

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

**Status:** done (v1.0, the user's test 2026-12-07) (built 2026-12-07)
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

### Built (2026-12-07)

- `scripts/mma-groove.mjs` converts 14 MMA base grooves into `app/src/lib/styles/mma-grooves.gen.ts`
  (7 in 4/4, 4 in 3/4, 3 in 2/4). New ids: folk, country, bossa, kantrivalssi, jazzvalssi, dixie.
- Groove format `lib/styles/groove.ts`: 1–8 bars, tracks with roles drums / bass / walk / piano /
  arp, MMA humanising applied in the arranger with a fixed seed. Our Nordic dances use the same
  format through `fromSimple`.
- Kit grows from 8 to 17 drums (toms, clap, cowbell, ride bell, shaker, clave, conga), all from the
  same Hydrogen sets.
- Mix: the simple measured method in `docs/audio/mix.md` (the user's call 2026-12-07, no stem
  renderer). `scripts/measure-samples.mjs` → `lib/audio/mix.gen.ts`; trims in `lib/audio/mix.ts`.
- Tietoa credits MMA.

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

## Task 14: Nordic styles in the app — Valssi (folk), Polska, Schottis, Jenkka

**Status:** done (v1.0, the user's test 2026-12-07)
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

---

## Task 16: Optimise the navigation — one clear place to move between screens

**Status:** done (v1.0, the user's test 2026-12-07) (built 2026-12-07: header shows the song name, the bottom bar is the only navigation, Lucide icon over label with an active pill; ux-patterns N1–N6)
**Epic:** M6 (the user's request, 2026-12-07)

**Problem (not a solution):** the song screens have two navigation systems at once. The top-left
page title (Soinnut, Kappale, Tyyli, Soitto) repeats the selected tab in the bottom bar, so the
same information is shown twice, and the header's "‹ Kappaleet" back button is a third way to
move. Kappaleet (the list) and Tietoa (about) are also destinations. The whole structure needs
to be optimised for a 9-year-old on a phone.

*To decide in the task, with the user:* what the destinations are and in what order (Kappaleet,
Soinnut, Kappale, Tyyli, Soita, maybe Tietoa and Viritin), which of them need to be one tap away,
whether the bottom bar alone is enough (perhaps icons only, perhaps icon plus a short label),
what the header is for once the bar shows where you are, and how the player's distraction-free
mode fits. Start from `ux-patterns.md` §1 (Apple tab bar and toolbar rules) and the saved
pages, offer a few options with trade-offs, let the user pick, then update §2–§4 and build. No
design is decided yet. It touches every screen, so it may change what Task 14b/14c built.

---

## Task 17: One icon style — Lucide everywhere, no emoji or hand-drawn icons

**Status:** done (v1.0, the user's test 2026-12-07) (2026-12-07: icon table in ux-patterns §3; every emoji and symbol icon replaced; `TunerGaugeIcon.tsx` deleted)
**Epic:** M6 (the user's request, 2026-12-07)

Best done together with Task 19 (components), after Task 18 (UX research), so each screen is
changed once.

### Goal

Every icon in the app comes from one modern library with one look (same stroke width, same
size grid, one colour: the text colour). Today the icons are a mix: emoji (🗑️ 🥁 🎹 🎤 🎲 🎉 ✨
🧩), text symbols (ⓘ ↩ ⌫ ▶ ■ ‹ › « »), and a hand-made SVG (`TunerGaugeIcon`, copied from
Boxicons). The user: "not funny coloured random icons".

### Decisions (locked)

- Library: Lucide (`lucide-react`). Why: about 1,600 icons in one consistent outline style
  (24 px grid, 2 px stroke), one React component per icon so only the used ones are bundled,
  actively maintained, ISC licence (permissive, fine for our GPL-3.0-or-later app). `../scales`
  already uses it, and epic M1 named it.
- Every emoji and symbol used as an icon is replaced, including the tuner gauge (Lucide `Gauge`)
  and the TunerGaugeIcon file is deleted. ♯ and ♭ in chord names are music text, not icons: they stay.
- Icons take the current text colour (`currentColor`). The root note colours stay on the keypad
  and the sheet, never on icons.
- An icon keeps its short visible word where it has one now (ux-principles 4). Icon-only buttons
  keep their `aria-label`.

### Decide during the task

- The icon for each place, as a table in `ux-patterns.md` §3 (for example: delete `Trash2`, about
  `Info`, undo `Undo2`, clear `Delete`, play `Play`, stop `Square`, steps `ChevronLeft` /
  `ChevronsLeft`, tuner `Gauge`, mic `Mic`, random name `Dices`, tabs `Music`, `ListMusic`,
  `Drum`, `Play`). Shown to the user before coding.
- One icon size per component (for example 20 px in `h-11` buttons, 24 px in the tab bar).

### Watch out

- Read the Lucide licence in its repo and save the page with `webfetch.mjs`. The Tietoa screen
  lists no software libraries (the user's call, 2026-12-07), so no credit line there; ISC asks
  that its notice is kept with copies: check how the built bundle keeps it (as for the other
  MIT libraries).
- `lucide-react` is already installed (2026-12-07), and its first icon is `Info` in the song
  list header.

### Files (likely)

`app/package.json`, `components/ui/SongNav.tsx`, `ScreenHeader.tsx`, `screens/*.tsx`,
`components/soinnut/*`, `components/ui/TunerGaugeIcon.tsx` (deleted), `docs/design/ux-patterns.md`
§3, `app/src/lib/texts/fi.ts`.

### Done when

On the phone: no emoji or symbol icons left on any screen, every icon has the same line style
and colour, and the tab bar and buttons still fit with the largest text size.

---

## Task 18: UX research — proper guidelines before more UI work

**Status:** done (v1.0, the user's test 2026-12-07) (2026-12-07: `ux-patterns.md` rewritten from Apple HIG buttons / segmented controls / icons, Material 3 navigation bar and buttons, NN/g navigation and children; every rule cites its page. The user asked to build on it right away, so Tasks 15–17, 19 were built on it in the same session.)
**Epic:** M6 (the user's request, 2026-12-07)

### Problem (not a solution)

The UI so far was designed by agents without real research, and the user finds the result
horrible: two navigation systems at once, a style list shown three times, a delete prompt that
broke the standard, emoji and hand-drawn icons, buttons styled one by one. `ux-principles.md` and
`ux-patterns.md` exist, but they were written quickly from a few pages, and the code doesn't
follow them consistently.

### Goal

A researched, trustworthy set of guidelines that every later UI task follows. It covers:

- Phone app basics from the established design systems: Apple HIG and Material 3. That means
  navigation, buttons and their hierarchy, dialogs and confirmations, lists, forms, icons,
  typography, spacing, colour, and large text.
- Designing for children of about 9: reading level, tap accuracy, what they understand without
  words, and where they get lost. Sources: NN/g's research on children, plus published
  guidelines for kids' apps.
- Music apps a child might know or that do our job well (iReal Pro, GarageBand, Chordbot, …):
  what they show on one screen and how they enter chords and play.

### Steps

1. Research with the web-research skill. Save every page relied on to `docs/web/`.
2. Rewrite `ux-principles.md` and `ux-patterns.md` from the research. Each rule cites its
   source, with no rules made up by us. Keep both files short, and write them without bold.
3. Audit every current screen against the new rules: a short list of what breaks which rule.
   It replaces `ux-review.md`.
4. The user reads the guidelines and agrees to them before any UI task builds on them.

### Done when

The user has read the new guidelines and the audit, and says they are a good base.

### Blocks

Task 19 (component library). It should also come before Tasks 12 (repeats), 15 (style picker),
16 (navigation) and 14e (large-text pass), so they build on these rules.

---

## Task 19: A small library of common UI components

**Status:** done (v1.0, the user's test 2026-12-07) (2026-12-07: `Button`, `IconButton`, `SegmentedControl` in `components/ui/`, used by every screen; ux-patterns §3)
**Epic:** M6 (the user's request, 2026-12-07)
**Blocked by:** Task 18 (the guidelines decide what the components look like)

### Problem (not a solution)

`app/src/components/ui/` has almost no shared pieces: the header, the tab bar, the chord sheet,
the tuner dial, and `ConfirmDialog` (added 2026-12-07). Every screen writes its own buttons and
chips with copied Tailwind classes, so sizes and styles drift.

### Sketch (decide after Task 18)

- A few components that match the guidelines' size table: Button (main / secondary / danger),
  IconButton (with a Lucide icon, see Task 17), Chip, ConfirmDialog, and whatever else the
  guidelines name.
- Every screen moves to them. No screen keeps its own one-off button classes.
- Probably done together with Task 17 (icons), so each screen is touched once.

### Done when

Every button, chip and dialog in the app comes from `components/ui/`, and they look the same on
every screen on the phone.

---

## Task 20: Mixer — the child sets each instrument off / quiet / normal / loud

**Status:** done (v1.0, the user's test 2026-12-07) (built 2026-12-07)
**Epic:** M5 (the user's request, 2026-12-07)

Per song, `song.mix` holds a level 0–10 per instrument (drums, bass, piano), 5 = normal. Levels
are dB on top of the measured volumes (`lib/audio/mix.ts`: 3 dB a step below 5, 0.8 dB above, 0 =
off). UI: three sliders with the number and a tick mark at normal, `components/tyyli/Mixer.tsx`, at
the end of Tyyli (ux-patterns §4; sliders were the user's call after first seeing segments). Applied when play starts and at once on a change.
Done when: on the phone, turning the bass off or the drums quiet while playing changes the sound.

---

## Task 21: Faster chord entry — the key and chord kinds visible from the first tap

**Status:** done (v1.0, the user's test 2026-12-07) (built 2026-12-07)
**Epic:** M3 (the user's request, 2026-12-07)

The user: entering chords must be much simpler and faster than in other apps; identify the key
from the first and last chord and suggest major / minor before round 2; an optional way to choose
the key. Built: round 1 shows full chord symbols (the kinds the guessed key gives) and the key
panel, marked "(arvattu)" until chosen; choosing fixes the key for new chords too.
Done when: tapping roots C A F G shows C Am F G at once, the panel says "C-duuri (arvattu)", and
choosing A-molli turns C into C, A into Am, and so on.

---

## Task 22: Transpose the song, and a key change for a part — in the key panel

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review for (a) (built 2026-12-08, v1.1 step 3: `transpose(song, steps)` in song.ts, the
row "Siirrä koko kappaletta  −1 +1" in the open key panel, the new home chord sounds; unit test
`transpose.test.ts`; ux-patterns §4 Soinnut). The per-part key is still a draft.
Epic: M3 (the user's request, 2026-12-07)

Problem: a song can modulate (B in another key, or the last chorus a step up); chord kinds then
come from the wrong key. Sketch: a part may have its own key (`Song.partKeys`), found from its own
first and last roots when it differs clearly from the song's, shown on the key panel as "B-osa:
D-duuri"; later a key from a given bar on. Study how iReal Pro and chord-chart apps show it first.

Note (2026-12-07): the key only decides which kind a new chord gets (`qualityInKey`) and the
round-1 symbols; a chord the child set by hand in round 2 keeps its kind. So the cheapest fix is
a per-part key (`Song.partKeys`, the same key panel with a part name on it), and changing it
re-derives only that part's chords. A key from a given bar on can wait until a song needs it.

The user's call (2026-12-07): key change and transpose belong in the key panel (Sävellaji), the
same group of actions. Two different things to keep apart there:
- Today a tap on a note in the open panel says "this song IS in that key": the chords stay where
  they are and only their kinds are re-derived (fixing the guess).
- Transpose says "MOVE the song to another key": every chord moves by the same step, the key
  moves with it, the kinds stay. (A practice need too: a key that suits the violin or the voice.)
Options for the panel:
- (a) A stepper row under the note grid: "Siirrä" with −1 and +1 (a semitone each), the new key
  shown in the panel's title as it changes, the new home chord heard on each tap (ux-principles 1).
  Clear and safe: the note grid keeps its one meaning.
- (b) A segmented control on top of the panel: "Sävellaji · Siirrä"; in Siirrä the note grid
  moves the song to the tapped key. One grid, fewer buttons, but the same tap does two different
  things depending on a mode the child must notice.
- Per-part key (B in another key, the sketch above) as a third row: "Oma sävellaji tälle osalle",
  shown only when a part is selected; it can follow after transpose.
Recommendation: (a) for transpose first (whole song), then the per-part key.

---

## Task 23: One style per song, with intro / verse / chorus / ending variations

**Status:** done (v1.0, the user's test 2026-12-07) (built 2026-12-07)
**Epic:** M8 (the user's request, 2026-12-07)

- `scripts/mma-groove.mjs` now takes four grooves per MMA file: verse (base), chorus (the
  livelier variation), intro, ending. A file without an intro gets the verse with the drums at half
  volume (the user's call); without an ending, our held chord (only Kehtolaulu).
- Arranger: A → verse, B → chorus, Intro and Väli → intro, Loppu → ending. Intro and ending
  grooves are aligned to the end of their part (a 2-bar Väli plays the intro's lead-in bars; the
  song's last bar plays the ending's last bar).
- Tyyli: the style list is on the screen; one tap sets the whole song and plays a short preview
  (4 bars of A without a count-in, or C F G7 C), or switches on the next beat while playing.
  "Osat erikseen" opens the per-part rows (Task 15's picker). New songs get one style.
Done when: on the phone, picking Pop plays it at once; the song's A sounds calmer than B, the
intro and ending sound like an intro and an ending.

---

## Task 24: Disko, Dance and Purkkapop styles

**Status:** done (v1.0, the user's test 2026-12-07) (built 2026-12-07)
**Epic:** M8 (the user's request: modern pop, Eurovision, K-pop)

- Three MMA stdlib grooves with verse / chorus / intro / ending: Disko (`boneym`, BoneyM →
  BoneyMPlus), Dance (`trance`, Trance → Trance1), Purkkapop (`bubblerock`, BubbleRock →
  BubbleRockPlus). Their synth and guitar tracks play on our piano and bass.
- Not used: MMA's `casio/` and `zoom/` sets (copied from commercial keyboards; licence policy).
- Gap: a K-pop or Eurovision sound needs synths (pads, plucks, synth bass) and an electronic kit.
  New line in epics.md v2.
Done when: the three styles play on the phone and sound like dance music, not a lounge band.

---

## Task 25: Redesign the player (Soitto) controls

**Status:** done (v1.0, the user's test 2026-12-07) (built 2026-12-07: transport row Tyyli · tempo · play, all h-14; the tempo button opens a tempo panel with a tempo slider 40–200 (ticks every 25, the current Italian tempo word big in handwriting above it; replaced Hidas / Keski / Nopea on the user's call) and −10 −1 [Napauta] +1 +10; ux-patterns §4 Soitto. Options weighed: tempo as its own row always shown (more chrome), a modal sheet (hides the sheet while playing), the panel (picked: nonmodal, shown only when wanted).)

*Round 3 (2026-12-09):* the demo is now a bench (`app/demo/fun.html`: engine.ts plus one file per
family in `families/`, info behind (i) buttons, stars and the last selection kept in localStorage).
K-pop club has ten grooves to pick two from (`fun-patterns.md` § 7), voicing kinds and voice
leading, softer chop ends. Disko-pop: rhythmic hits skip each sample's slow attack (strings 95 ms,
brass 25 ms), the guitar pushes into the next chord with the e-piano and brass.
Epic: M6 (the user's request, 2026-12-07)

Problem (not a solution): the transport row does too much in one line: tempo −10 / −1, the tempo
number with tap tempo, +1 / +10, a Tyyli button and play/stop. A quick fix on 2026-12-07 stacked
the tempo steps in pairs to make room for Tyyli (while playing the tabs hide, so the child had no
way to change the style). The user finds the button heights on that row horrible and wants the
whole thing redesigned; maybe the tempo gets its own row.

To decide in the task, with the user: what the child needs while the band plays (play/stop,
tempo, the style, the tabs?) and how often; whether tempo is its own row, a sheet that opens from
the tempo number, or named presets (hidas / keski / nopea, ux-principles 11); how the
distraction-free mode (N3, N4) fits; the chrome budget at 360 × 640 (ux-patterns §2). Look at
how iReal Pro and other practice players lay out tempo and transport, save pages with the
web-research skill, offer a few options with sketches and trade-offs, let the user pick, then
spec it in `ux-patterns.md` §4 Soitto and build.

Done when: every control on the player is one height family from §3, nothing wraps with the
largest phone text, and the child can change tempo and style while playing without hunting.

---

## Task 26: Fun release — one or two modern dance-pop styles with an electronic band

Status: done (2026-12-13: Tasks 51, 52 and 53 are done; closed by the user)
Epic: M9 (v1.2). Blocked by: Tasks 51, 52, 53.

Goal: the child picks a dance-pop style and it sounds like the hits they love: an electronic kit,
a synth bass, chord stabs and a pad, the "pump", and real energy changes between verse and chorus.

The plan, from the research (docs/research/fun-dance-pop.md, docs/research/fun-patterns.md,
docs/audio/fun-sounds.md):
0. Task 54 first: the per-file sound store the fun files join.
1. Task 51, the fun band: the rendered samples (sounds/fun/), the pump; a style says which band
   and instruments it uses.
2. Task 52, the Disko-pop style: the round-2 grooves (fun-patterns.md § 6).
3. Task 53, the build bar, Euroviisu and K-pop club.

Done when: the child plays along to a dance-pop style and says it sounds like the real thing.


*The user's pick (2026-12-09):* four styles go into the app's style list now, in a new group
"Dancepop": Disko-pop (the Chic bass variant, `app/demo/families/disko.ts`), Euroviisu (half-time
to four, `euro.ts`), Synth-pop four and Future bass stabs (`kpop.ts`). Built as in the demo:
the voicing kinds, voice leading, onset skip and soft chop ends from `app/demo/engine.ts`. The
other K-pop grooves wait for the style worlds (M11).

---

## Task 27: Listen on Tyyli — play / stop, each part's style, each variation

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review for (b) (built 2026-12-08, v1.1 step 1: `lib/song/preview.ts` `previewSong(song, slot)`,
`preview(song, slot)` in player.ts; Tyyli's per-part lists pass their slot; ux-patterns §4 Tyyli;
unit test `preview.test.ts`). (a) is covered by Task 30's style panel on the player; (c) not built.
Epic: M8

Problem (the user): on Tyyli it is not clear where to play or stop the song; when choosing the
style of A, B or the intro, there is no way to hear that part; and no way to hear a style's
variations (intro, verse, chorus, ending).

What the code does today (2026-12-07):
- Tapping a style in the main list plays a 4-bar preview: the first 4 bars of A (or C F G7 C) in
  the verse variation, the last bar as the ending. While the song plays, the tap switches the
  style on the next beat instead. There is no visible play or stop on Tyyli; the preview stops by
  itself, a full song only from the Soita tab.
- In the per-part picker (Osat erikseen), picking a style for B or for the intro / väli / loppu
  also previews A's first 4 bars in the verse variation: the child never hears B's chords, the
  chorus, or the intro.
- A style's four variations can only be heard by playing a whole song.

Options:
- (a) Play / stop on Tyyli: the same round play/stop button as Soitto, fixed above the tab bar
  (it plays the whole song; the band keeps playing when the child leaves). Shows that Tyyli can
  play, and gives a stop for the preview.
- (b) The preview plays the part being chosen: B's first 4 bars in the chorus variation; the frame
  row plays the intro's bars in the intro variation, then the ending. A small fix to `preview()`.
- (c) Variation chips on the chosen style: Intro · Säkeistö · Kertosäe · Loppu as a row of chips
  under the checked style; a tap plays that variation for 4 bars over the song's chords (or
  C F G7 C). Lets the child hear what A, B and the frame will sound like before choosing.
- Recommendation: (b) first, it is a bug in what the child hears; then (a); (c) if the user wants
  to compare variations, since (b) already plays each part's own variation.

Done when: on the phone, choosing a style for B plays B in the chorus variation, and the child
can stop or start the band on Tyyli without hunting.

---

## Task 28: Kappale as the place to build the song's structure

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (built 2026-12-08, v1.1 step 4; reworked the same day on the user's review).
The form is a grid of equal squares, 4 per row, styled as a pad controller (dark panel, lit pads
in the part colours, unlit pads fill the last row, the selected pad glows white; pads with
chords breathe a soft glow of their own colour, still with reduced motion). Tap selects;
Tuplaa (duplicate after it), Poista, Soita (play from this block) act on the selected pad. Drag a
pad to move it, drag a +Part button into the grid to insert it there (pointer events,
`components/kappale/useFormDrag.ts`, geometry in `dropGap.ts` with a unit test); a tap on +Part
adds after the selected pad. Empty parts are dim pads (the "Tyhjät osat ohitetaan" note is gone),
no move arrows, no "Perusmuoto" button; the name on top with no label, an icon-only dice button,
and the header says "Kappale".
`lib/song/form.ts` (moveBlockTo, insertBlockAt, copy, remove, length; unit tests);
`play(song, fromForm)` in player.ts. Spec and sources: ux-patterns §4 Kappale (GarageBand's song
sections and arrangement markers, Apple HIG drag and drop and lists, NN/g drag and drop; the
square pads are the user's call). Not built: a C part, custom part names (v2 lines exist).
Repeats inside a part and 2nd endings wait for the user's pick, see Task 12.
The user's call, 2026-12-07: "the Kappale screen is not so good; it should focus on how easily the
song structure can be entered".
Epic: M4

What the screen has today: the name field with a dice button on top; the form as a row of
coloured blocks that can only grow at the end (+Intro, +A, +B, +Väli, +Loppu), "remove last" and
"standard form" buttons; a note when a part in the form has no chords.

Problems seen in the code (to check with the user on the phone):
- A block in the middle can't be removed, moved or replaced: a mistake early in the form means
  removing everything after it.
- The blocks are not tappable: they don't play, don't show their bars, don't open the part.
- The name takes the top of the screen, though it is set once; the structure is the work here.
- Only five fixed parts (Intro, A, B, Väli, Loppu): no C part (a bridge), no second intro.
- How long each part is (bars) is not visible, so the length of the song isn't either.

Questions for the study (save pages with the web-research skill): how song-structure editors on a
phone do it: GarageBand's song sections, Band-in-a-Box / iReal Pro form, Chordbot and Hookpad
sections, DAW arrangement tracks for beginners; drag to reorder vs. select + move buttons for a
9-year-old (drag is hard for children: nng-kids-physical); a timeline vs. a wrapped row.

Alternative endings (1st / 2nd) are part of the same design: see Task 12's note.

Where repeats belong (to decide with Task 12): a repeat of a whole part is structure, so it fits
here ("A ×2" as one block with a count, or two A blocks shown as one); a repeat of some bars
inside a part (|: 4 bars :|) is chord entry and stays on Soinnut. Task 12's option (a) "part ×2"
would then move to this screen.

Sketch of a direction (not decided): tap a block to select it; a small toolbar for the selected
block: ← → (move), ×2 (repeat), Trash (remove), and "Soita tästä" (play from here); new blocks are
inserted after the selected one, not only at the end; the name moves to a smaller row or the
header.

Done when: the user can build `Intro · A · B · Väli · A · B · Loppu`, fix a wrong block in the
middle and repeat a part, on the phone, without help.

---

## Task 30: Change the style while playing, without leaving the sheet

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (built 2026-12-08, v1.1 step 2: the player's Tyyli button opens a style panel in
place of going to Tyyli: the chosen style's hint in handwriting over a sideways row of style chips
(`components/soitto/StylePanel.tsx`); one panel open at a time (tempo or style); a tap restyles on
the next beat, or plays the 4-bar preview when stopped. Previews are now marked in the player
state (`Playback.preview`): the sheet ignores them, and a second tap during a preview restarts it
instead of stopping. ux-patterns §4 Soitto. The user, 2026-12-07: "style selection is too clumsy;
the kid won't want to click away from the song notes")
Epic: M6. Related: Task 27 (listening on Tyyli), Task 25 (the tempo panel this would copy).

Today the player's Tyyli button opens the Tyyli screen: the sheet disappears while the child
chooses. Idea that reuses Task 25's pattern: the Tyyli button opens a style panel in place, above
the transport row, like the tempo panel: the time signature's styles as a short scrollable row
or list of chips, the current one checked; a tap switches the band on the next beat (restyle) and
the sheet stays in view. Open questions: chips vs. a list (style names are long: "Pelimannivalssi");
whether per-part styles belong here or only on Tyyli; whether tempo and style panels can be open
together (probably one at a time).
Done when: while the band plays, the child changes the style in two taps and never loses sight
of the chords.

---

## Task 31: Fancy "where are we" marker on the player, chosen by the child

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (built 2026-12-09 after research, ux-patterns §4 Soitto "Where-are-we marker":
three looks, Pallo (a ball lands on each beat and arcs to the next in one beat, driven by the
player's beat callbacks; still with Reduce Motion), Valot (beat lights under the playing bar), Väri
(the tint only); a Sparkles button in the transport row cycles them, remembered on the device
(stores/markerStore.ts). The user's open question (where to pick the look) taken by the
recommendation: a button on the player.) Was: draft (the user, 2026-12-07: "kids like fancy indicators of where the song is at; perhaps
the child can choose a style for that indicator"; 2026-12-08: "i want fancy marker", v1.2)
Epic: M6 (v1.2, the fun release)

Goal: while the band plays, the child sees where the song is in a way they enjoy watching, and can
pick the look; it stays readable from a music stand while they play an instrument.

Research first (memory: research before styling; no invented effects): how karaoke apps,
rhythm games, music-learning apps for children (e.g. a bouncing ball over the lyrics, a cursor
sweeping the bar, beat lights on a groovebox) show the playing position; what animation guidance
says about motion that follows a beat (Apple HIG motion, NN/g on animation, reduced motion); save
the pages and write the findings into ux-patterns §4 Soitto before any code.

Ideas to test against the research: a ball hopping from beat to beat over the chord symbols; a
light sweeping through the bar in time; the beat dots of the bar lighting up; the current bar
glowing in the part's colour; a small animal or the app's broom (an image of our own, not an
emoji: memory no-emoji-icons) walking along. Two or three looks, not ten.

Decisions (locked): timing comes from the player's position (beat callbacks), not a free-running
CSS animation, so the picture is on the beat; the chord symbols stay readable; reduced motion
gives a still highlight.
To decide with the user after the research: where the child picks the look (a small button on the
player that cycles the looks, or the style panel), since docs/mvp.md has no settings screen.

Done when: the child picks a marker look and wants to watch it while playing along.

---

## Task 34: Parts C, D and Väli 2 — different endings as their own parts

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (built 2026-12-08, the user's call: "wait [with 2nd endings], but I hope these
support C and D parts then, so different endings can be used, or Väli 1, Väli 2")
Epic: M4

- `PartId` has C, D and vali2 (shown "Väli 2"); Soinnut's part chips, Kappale's add row (two
  rows of four) and the form take them. A song with a 2nd ending is entered as A and C (the same
  bars, the last ones changed), or Väli and Väli 2.
- Sound: C plays in A's style and variation (verse), D in B's (chorus), Väli 2 like Väli (the
  frame style's intro variation): `styleSlotOf(part)` in song.ts, used by the arranger. Tyyli's
  per-part rows say "A- ja C-osa", "B- ja D-osa".
- Saved songs: store version 2 adds the empty new parts (migration in songStore.ts).
- Decided myself: C like A and D like B, so A/C and B/D pair up as first/second versions; Väli 2
  gets the same quick fill as Väli. Colours: C emerald, D violet, Väli 2 stone.
Done when: the child enters a song whose A repeats with a different ending (A, then C) and a
second different interlude, and it plays.

---

## Task 35: Chord sheet look — rehearsal marks, short bar lines, chord symbols, scrolling ahead

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (built 2026-12-08, the user's review: "the chord chart looks very plain; bar lines
are too long compared to the chords; the parts' symbols don't look as good as the song
structure"; and "scroll so I can always see two coming rows")
Epic: M6

- Shared look (`components/ui/sheetLook.ts`, `ChordSymbol.tsx`, `PartBadge.tsx`) used by the
  player's ChordSheet and Soinnut's EditSheet: bar lines short (about a chord's height) and light,
  the tap area still 44 px; chords as before (one size, one line); parts as small flat pads in a
  left gutter, like iReal Pro's rehearsal marks, that look a little glassy and still (a thin light border and a gentle gradient, from NN/g and
  Apple's materials guidance; a glow and a timed shine were tried and turned down), instead of
  a label line over the row. (First try had raised kinds and root-colour lines under the chords;
  the user turned both down.)
- Player: the playing row scrolls to second from the top, so the rows coming next fill the rest.
- Rows are bands (h-8, faint grey, every other a little darker, light gaps between; zebra
  striping, low contrast), bar lines the band's height; on Soinnut the beat tap areas reach into
  the gaps (44 px).
- ux-patterns §3 (Sheet bar, Chord symbol, Part badge) and §4 Soitto.
Done when: the user finds the sheet good-looking, and while playing a long song two rows ahead
are always in view.

---

## Task 36: Router — back by swiping, screens as links

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (built 2026-12-08 as option A, the user's pick: no router library. `navStore.go()`
writes the address with pushState / replaceState and a popstate listener sets the screen and the
open song from it; Tyyli's part list is a sub-view (`openSub` / `closeSub`) with its own history
step. Decisions taken by the recommendations below (the user didn't pick): (1) replace for tabs,
(2) keep playing. ux-patterns N7. Option B, React Router as in scales, stays possible later.)
The user, 2026-12-08: "the app should support back navigation by swiping, perhaps main areas
should be links".
Epic: M10

How it works today: `stores/navStore.ts` holds the screen; `go(screen)` swaps it; the song open is
`currentId` in songStore. Nothing touches the browser history, so back leaves the app.

Proposal (the sibling `../scales` stack, read its `main.tsx` and `App.tsx` before copying):
- React Router v7 with `HashRouter`. Addresses: `#/` song list, `#/viritin`, `#/tietoa`,
  `#/laulu/<id>/soinnut`, `…/kappale`, `…/tyyli`, `…/soita`; Tyyli's per-part picker as
  `…/tyyli/A` (so back closes it, as the ChevronLeft does).
- The bottom bar's tabs and the song list rows become links (`NavLink`, the active pill from
  `isActive`); `go()` callers move to `useNavigate`. The open song comes from the address, so
  `currentId` is set from the route.
- The band keeps playing across screens (the player lives outside React), as now.
- Lazy screens stay lazy (react-instructions §5).

To decide (the user):
- (1) Tabs inside a song: push or replace? Push: back steps through the tabs you visited
  (Soita → Tyyli → Soinnut → list). Replace: back from any tab goes to the song list in one
  step. Recommendation: replace, so back always means "up one level" and a child never swipes
  back through ten tab visits.
- (2) Back while the band plays on Soita: stop the band, or keep it playing on the screen you go
  back to? Recommendation: keep playing (as tab switches do now); the Stop button is there.
- (3) An address with a song id that no longer exists (deleted, other phone): go to the song
  list. (Default, no question unless the user wants otherwise.)

Done when: on an iPhone and an Android phone, the back swipe from a song's tab returns to the
song list, from Tyyli's part picker returns to Tyyli, and from the song list leaves the app;
reloading a song's page opens the same song and tab.

---

## Task 37: 6/8 time signature, with real 6/8 styles (asap)

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (built 2026-12-08: TimeSig 4/4 3/4 2/4 6/8 (groove.ts); 6/8 = two felt beats (dotted quarters) a bar, so bars, sheet, count-in (2 bars × 2 clicks) and sequencer use meter 2 and grooves put eighths at 1/3 and 2/3. Song.time + timeOf/withTime (song.ts; moving into 6/8 sets the tempo to 60, out of it to 100). Four MMA 6/8 styles: Tuutulaulu (arpeggio68), Swing (68swing), Blues (blues68), Marssi (68march); ballad68 left out (two 6/8 bars per MMA bar). sources.md rows; arrange.test.ts). Was draft (the user, 2026-12-08: "need it asap, and some patterns for it")
Epic: M5

Today `Meter` is 2 | 3 | 4 beats of a quarter note (lib/styles/groove.ts), one chord slot per beat.
6/8 is two dotted-quarter beats of three eighths each, so it is not "6 beats of 4/4".
To decide in the task: the model. Recommended: a meter is a time signature (`'4/4' | '3/4' |
'2/4' | '6/8'`) with beats per bar (6/8: 2 felt beats, 6 eighths) and chord slots per bar (6/8:
2 slots, one per dotted beat, so a chord fills half a bar); the arranger and sequencer count in
eighths for 6/8 (smplr Sequencer `timeSignature` and PPQ ticks), the count-in clicks the two
dotted beats (or six eighths when slow), the sheet shows 2 beat columns per bar. Old songs keep
their meter (migration: number → string).
Patterns: MMA has 6/8 grooves in lib/stdlib: `68march`, `68swing`, `arpeggio68`, `ballad68`,
`blues68` (licence GPL-2.0-or-later, as the other MMA grooves: docs/patterns/sources.md rows).
Add them to `scripts/mma-groove.mjs` PICKS (verse / chorus / intro / ending as the file offers),
check MMA's `Time 6` handling in the converter. Plus our own Nordic one if easy (a 6/8 "jig"-like
folk dance is not Nordic; skip unless the user asks).
Tyyli: the time signature control gets a fourth segment `6/8` with a hint ("keinuva kuusi", the
user writes the Finnish).
Done when: the child sets 6/8 on Tyyli, enters a song (e.g. a lullaby in 6/8), picks one of at
least three 6/8 styles, and it plays and the sheet reads right.

---

## Task 38: Style quality — the piano plays only on beats or plays "funny" notes

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (built 2026-12-08, first round: the converter prints per style which MMA tracks it kept and left out. Arpeggios now follow MMA: the chord in root position from the root up through Range octaves in Direction (up / down / both / random), at the track's Octave (was: our close voicing from its 5th, an octave up: the likely "funny notes"). A second comping track (CHORD-GUITAR, -PIANO, -BANJO, -CLEAN2, PLECTRUM) is merged into the piano on the beats the first leaves free, 0.8 velocity, an octave up only if MMA sets it higher: pop, rock, swing, jazzvalssi, polkka, marssi (chorus), dixie get it. Still not kept: Voicing modes, SeqRnd, pads, brass, distorted guitar). Was draft (the user's test, 2026-12-08: "some of the patterns are too simplistic, the piano
plays just on beats, or plays funny notes. I thought you chose a great pattern library")
Epic: M8

Why it happens (found 2026-12-08): the library is good (MMA's stdlib, Bob van der Poel's grooves),
but our converter (`scripts/mma-groove.mjs`) keeps a small subset of each groove:
- Only ONE chord track per style becomes the piano (first of CHORD, CHORD-PIANO, PLECTRUM, …);
  MMA styles layer several (a chord track on the beats plus an arpeggio, a plectrum strum, a
  sustained pad). With only the on-beat one left, the piano "plays just on beats".
- Not kept: Voicing, Octave, Range, Direction, Scale and Solo tracks. All piano chords use our
  one close voicing (G3–F#4, `pianoVoicing`), so inversions jump and nothing changes register;
  the arpeggio role plays that voicing an octave up, which can sound like odd notes.
- Our sampled band is piano, double bass and drums: an MMA guitar or organ part played on piano
  can sound wrong.
Steps: per style, list the MMA tracks and what we keep (a small report from the converter);
listen for each style what is missing; then the fixes with the best sound per effort: merge
more chord tracks into the piano role, honour Octave / Voicing (MMA's voicing modes), keep
Direction for arpeggios, drop tracks that don't suit a piano. Compare a few styles against MMA's
own MIDI output (the clone in research/repos is data: read, don't run).
Done when: the user hears pop, ballad, swing and waltz on the phone and finds the piano musical.

---

## Task 39: Bug — the sounds load again on every play

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (built 2026-12-08: "loading" only while the band is not yet decoded (isBandReady in band.ts); the wake lock is no longer waited for, which made every play flash "loading"). Was draft (the user's test, 2026-12-08: "the sounds are not cached; always when I click play
they load the sounds")
Epic: M2

What the code does: samples are fetched through the Cache API (`lib/audio/sampleCache.ts`) and
decoded once per page load (`getBand()` keeps one band). `play()` always sets the status
"loading" and waits for `getBand().ready` before the count-in, which is instant once loaded.
Things to check on the phone, in order:
- The dev server over the LAN is plain http: the Cache API exists only on https and localhost,
  so there the files come only from the HTTP cache (sampleCache.ts says so). Test on the deployed
  https site too.
- Decoding after every app start is unavoidable (Cache API stores files, not decoded audio), but
  it must happen once per start, not per play: log how long `ready` takes on the second play.
- Whether something drops the band: an AudioContext closed or recreated, a page reload (HMR in
  dev), iOS evicting the page.
- The play button shows a percentage while "loading": if it flashes "0%" on every play, the UI
  says "loading" even when nothing loads; then show loading only when `ready` isn't settled.
Done when: the second play of a session starts with the count-in at once, on the deployed site.

---

## Task 40: Bug — "loading" is shown far from the play button

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (built 2026-12-08: while loading, the tempo button shows the percentage, "Ladataan soittimia" and a thin progress bar; the play button spins a LoaderCircle; the line over the sheet is gone. ux-patterns §4 Soitto). Was draft (the user's test, 2026-12-08: "it has Ladataan ääniä but it's not shown next to the
play button, so it's impossible to use")
Epic: M6

Today: the play button shows the percentage inside it, and "Ladataan soittimia…" is a line at
the top of the sheet, far from the thumb. Fix: the loading state next to the play button (B7:
progress in the button; for example the tempo button's place shows "Ladataan… 40 %" with a thin
progress bar while loading), and the line over the sheet goes away. Spec in ux-patterns §4 Soitto.
Depends on Task 39 (loading should happen only when it really loads).
Done when: on a first play the child sees right by the play button that the band is loading.

---

## Task 41: Style panel on the player — two or three rows of near-square buttons with light effects

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (built 2026-12-08: the style chips became a pad grid on a dark panel, the Kappale pad family: pads h-14 w-24, 2 rows (3 for 4/4 with its 12 styles), filling columns and scrolling sideways like GarageBand Live Loops cells; the chosen one lit (primary, white ring and glow), the rest unlit. Sources: pad-garageband-live-loops-cells, style-apple-hig-toggles. ux-patterns §4 Soitto). Was draft (the user's test, 2026-12-08: "the rhythm switcher on play mode is just one row;
make it two or three rows of fancy buttons that look cool but still integrate to the app style;
almost squares, with light effects")
Epic: M6. Related: Task 30 (built the panel), Task 28 (the Kappale pads' look).

Research first (memory: research before styling): how pad / preset grids look on phone music
apps (e.g. groovebox preset pads, launchpad-style grids) and how many fit in the panel's height
without hiding the sheet (ux-patterns §2 chrome budget). Likely: a grid of near-square tiles
(3–4 per row, 2–3 rows, scrolling if more), the same pad family as Kappale (rounded, part of the
dark-panel look or light tiles with the app colours), the chosen style lit, the name in the tile.
Done when: the child changes the style while playing from a grid that looks good and leaves the
chords in view.

---

## Task 42: Bug — Soita shows one part, not the whole song

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (built 2026-12-08: the player always arranges the whole song; Kappale "Soita" starts at the block's first bar after a count-in, so the sheet shows the whole form with the playing bar marked). Was draft (the user's test, 2026-12-08: "if I set up the chords and switch to play, the
playing screen shows one part, not the full structure. Moving to the play tab should always reset
the song")
Epic: M6

Soita shows `arrangement` from the player while it plays, else `arrange(song)`. Suspects to
reproduce: a preview still playing (Tyyli, the style panel), a play started from a Kappale pad
("Soita" = from that block on, so the sheet shows only the rest), the player's `formStart`
surviving, or a form where only one part has chords (the others are skipped). Fix: opening the
Soita tab while nothing plays shows the whole song from the top (scrolled to the start, formStart
reset); while a play-from-block plays, the sheet still shows the whole song with the playing bar
marked (arrangement of the whole form, started at that block's bar).
Done when: after entering chords, the Soita tab always shows the whole structure.

---

## Task 43: A new chord kind — "minor sus4" (what exactly?)

Status: done (2026-12-09: the user, "sus4 is fine"; sus4 is already one of the seven chord kinds in chords.ts, behind "Lisää", so nothing to build)
Epic: M3

Question for the user: a sus4 chord has no third, so a "minor sus4" sounds the same as sus4 (the
third is what makes major or minor). Which chord is in the song? Likely candidates: `m7sus4` (=
7sus4: root, 4th, 5th, minor 7th), `m(add4)` / `madd11` (a minor chord with the 4th added),
`sus2`. Tell the symbol as written in the song book; then it is a row in `QUALITIES` (chords.ts),
its intervals, a bass scale, the round-2 grid button.
Done when: the chord from the user's song can be entered and sounds right.

---

## Task 44: Roots round — choose how far the cursor moves after a note (bar, half bar, beat)

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (built 2026-12-08: a segmented control Tahti · ½ · Isku as the first row of the round-1 panel (½ only in 4/4); ½ and Isku put a note on the cursor's beat, clear the beats it covers and move on by that step, into the next bar. A knob was weighed and not taken (HIG segmented control; GarageBand Time Snap and Logic step rate are short fixed lists). ux-patterns §4 Soinnut). Was draft (the user's test, 2026-12-08: "if I click one tone, it switches to the next bar;
there should be a switch, or some funny turnable switch, that decides where to stop: once per
bar, half bar, or all beats")
Epic: M3. Keeps the two phases (memory: chord-entry-two-phases).

Today: a note fills the whole bar and moves to the next bar; to put two chords in a bar the child
first taps a beat in the zoom. Proposal: a step control on the roots keypad with three positions
`Tahti · ½ · Isku` (bar, half bar, beat): a note fills from the cursor to the next step and the
cursor moves by that step. The user's idea is a turnable knob; research first how step / grid
size is chosen in phone sequencers and drum machines (memory: research before styling), then
spec in ux-patterns §4 Soinnut. In 3/4 "half bar" is not even: decide (1 + 2 beats, or hide ½).
Done when: the child enters a song with two chords per bar in one tap per chord.

---

## Task 45: Bug — the sound starts crackling on the phone after a while

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (built 2026-12-08: voice caps per instrument (smplr maxVoices: piano 32, bass 8, drums 24); resetBand() closes the AudioContext and loads the band afresh, run on return from the background (context not running, or away over 5 min while stopped) and by a quiet "Korjaa ääni" text button under the sheet when stopped. ux-patterns §4 Soitto). Was draft (the user's test, 2026-12-08: "I played tunes on the phone, the audio started
cracking; there should be a reset engine or something like that. I closed the browser and went
back to the app, it played normally")
Epic: M2

Likely causes to check: the AudioContext overloaded (too many voices: long piano decays
overlapping, every restyle scheduling a new Sequencer while old notes still ring), the context
left in a bad state after the phone sleeps or switches audio route, or memory pressure. Steps:
count live voices while playing (smplr), look at `restyle()` and `stop()` releasing everything;
read smplr's notes on iOS; then (a) cut what causes the load, and (b) a recovery: when the band
stops or the app comes back from the background, close and recreate the AudioContext and reattach
the band (samples stay decoded? if not, re-decode from the Cache API), possibly a quiet "Korjaa
ääni" button in Soita if detection isn't reliable.
Done when: a long session on the phone (20 minutes, many plays and style changes) stays clean,
or one tap brings the sound back without closing the browser.

---

## Task 46: Bug — note names follow the key: sharps in sharp keys, flats in flat keys

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (built 2026-12-08: SHARP_NAMES / FLAT_NAMES, usesFlats(key), rootName(root, key), chordSymbol(chord, key) in chords.ts, every screen passes keyOf(song); chords.test.ts). Was draft (the user's test, 2026-12-08: "if the key has sharps the tones should be with
sharps; can't use E flat if the key is G major. No need to be perfect: if the key signature has
flats, use flats in note names; if it has no flats, or sharps, use sharps (default)")
Epic: M3

Today: one fixed list of names, `ROOT_NAMES` in lib/theory/chords.ts: C C♯ D E♭ E F F♯ G A♭ A B H
(B = B♭ in Finnish naming, H = B natural), so G major shows E♭ where D♯ belongs.
The rule (the user's): flat keys use flats, every other key uses sharps.
- Flat keys: major F, B (= B♭), E♭, A♭, D♭, G♭; minor Dm, Gm, Cm, Fm, B♭m, E♭m.
- Sharp names: C C♯ D D♯ E F F♯ G G♯ A A♯ H. Flat names: C D♭ D E♭ E F G♭ G A♭ A B H.
  (Finnish B stays B♭; in sharp keys the black key between A and H is A♯.)
- A guessed key counts too; with no key yet (an empty song), sharps.
Where names show: the keypad, the key panel, the chord sheets, the song list's first chords,
the tuner (keep its own naming). `chordSymbol(chord, key)` / `rootName(root, key)` in chords.ts,
the screens pass the song's key. A small unit test for the rule.
Done when: a song in G major shows F♯ and D♯, a song in F major shows B and E♭, on every screen.

---

## Task 47: Faster sound download — fewer piano layers, one bass take per dynamic

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (built 2026-12-08: 17 MB / 245 files → 5.1 MB / 78 files. Piano: our own
`lib/audio/piano.ts` (smplr Instrument, preset from sounds.json) replaces smplr's
SplendidGrandPiano: layers Mp (vel 1–84, 1–40 through smplr's 1 kHz PPP low-pass) and MF/Mf
(85–127); the note grid thinned to 14 notes per layer, no note shifted more than 1 semitone
(the grid was every 1–2 semitones, not minor thirds). Bass: take 1 of each dynamic p / m / f
(doubleBass.ts drops seq_position > takes). fetch-sounds.mjs writes piano.samples and deletes
sample files the set no longer names; measure-samples.mjs fixed for the variants groove format
and re-run: volumes unchanged (85 / 101 / 41), the Splendid layers are normalised to the same
loudness. sounds.test.ts checks every file and the ±1 shift. Was pending (the user, 2026-12-08: "the sound downloading is very slow; the different volume
versions of piano sounds are just waste of data; one soft and one normal loud sample will do")
Epic: M2, v1.2 (first: every new instrument of the fun release adds to the same download)

Goal: the band loads in a fraction of today's time on a phone, and sounds the same to the ear.

Today (measured 2026-12-08, app/public/sounds): 245 files, 17 MB (sounds.json `bytes`).
- piano/ 11 MB, 100 files: Splendid Grand in four or five velocity layers (PP 25, Mp 25, MF 17,
  Mf 8, FF 25 files), notes every minor third (smplr pitch-shifts between them), MIDI 48–84.
- bass/ 5.9 MB, 123 files: Smolken pizzicato, two dynamics (m, f) × up to five round-robin takes.
- drums/ 260 kB, 17 files.

Decisions (locked):
- Piano: two layers, one soft and one loud (the user). Which two, and the velocity split between
  them, are decided by ear and by smplr's layer mapping (Mp + FF likely; PP is very quiet).
- The cut happens in `scripts/fetch-sounds.mjs` / sounds.json (what is copied), not by deleting
  files by hand, so FILES.md and README.md stay true. The sounds version changes, so the old
  Cache API store is dropped (sampleCache.ts already does that).

Decide during the task:
- Bass: one take per dynamic (or two) instead of four or five: round-robin matters little under a
  band; check by ear on a repeated note.
- The piano note grid: keep every minor third (pitch-shift at most ±1 semitone).
- Loading order and concurrency: piano and bass first (a chord tap needs them), drums after;
  whether smplr loads files in parallel or one by one (read smplr's loader), and whether
  decoding or the network is the slow part on the phone (log both once).

Watch out: smplr's SplendidGrandPiano chooses layers by its own velocity map: a missing layer
must fall back to the nearest one, not go silent (test soft and loud chords). The mix is measured
per instrument (`scripts/measure-samples.mjs`, mix.gen.ts): measure again after the cut.
`docs/audio/sound-library.md` rows and `app/public/sounds/README.md` say which layers we ship.

Files (likely): scripts/fetch-sounds.mjs, app/src/lib/audio/sounds.json, band.ts, doubleBass.ts,
app/public/sounds/*, docs/audio/sound-library.md, docs/audio/mix.md.

Done when: the band's download is under 6 MB, the first play on a phone with an empty cache starts
clearly sooner, and the user hears no difference in a soft and a loud song.

---

## Task 48: Research — what makes a 2020s Euro dance / dance-pop hit sound like one

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (written 2026-12-08: docs/research/fun-dance-pop.md, 9 reference songs, two families
(disco-pop 110–125, Euro dance 126–155) on one band, step grids, sound ranking, energy map,
recommendation: shared fun band + "Disko-pop" first, "Euroviisu" next. Reworked mid-way on the
user's note to favour producers' pattern analysis over culture texts; note-level transcriptions
of hits are paid / image-only, so the grids are genre rules written as our own). Was pending (the user, 2026-12-08: "my kid would really want to play along good sounding euro
disco modern 2020 year dance hits, the most popular songs; do real research for the fun release")
Epic: M9 (v1.2, the fun release). Research only: no code in app/.

Goal: a short, sourced description of the music the child wants, precise enough to write grooves
and choose sounds from: what the band must play for a child to say "that's like the real thing".

Steps:
1. Which songs: the most popular dance-pop / Euro dance / Eurovision songs of 2020–2025 (charts,
   Eurovision results and streaming lists; Finnish and international). Pick 8–12 representative
   ones; name them only as references (no audio, no lyrics, no melodies are copied).
2. Analyses of that music from good sources (music-production articles, musicology, producers'
   breakdowns, Eurovision song analyses, "how to make a … beat" guides from reputable sites):
   - tempo range (BPM) per sub-style: nu-disco, Euro dance, dance-pop, K-pop dance, house-pop;
   - drum patterns: four-on-the-floor kick, clap or snare on 2 and 4, off-beat open hats, 16th
     closed hats, fills and risers before a chorus;
   - bass: octave-jumping disco bass, off-beat house bass, sustained synth bass, side-chain pumping;
   - chords and rhythm: common progressions (i–VI–III–VII and friends), stabs vs pads vs plucks,
     arpeggiated synths;
   - song form and energy: intro, verse, pre-chorus, drop / chorus, breakdown; how energy builds
     (what instruments enter), and what that means for our parts (Intro, A, B, C, D, Väli, Loppu).
   - the sounds: which instruments carry the style (synth bass, supersaw lead, pluck, pad, piano
     house chords, string stabs, 808 / 909 kits, claps) and which one or two matter most.
3. Save every page relied on (web-research skill), cite each claim.

Out of scope: copying any song's melody, lyrics or recording; choosing sources of patterns or
samples (Tasks 49, 50).

Files: docs/research/fun-dance-pop.md (new), docs/research/README.md row.

Done when: the doc lists the reference songs, a table of sub-styles (BPM, drums, bass, chords,
sounds), the energy map onto our parts, and a ranked list "what to build first" for 1–2 styles,
each point cited. The user reads it and agrees which style comes first.

---

## Task 49: Research — openly licensed dance-pop patterns (drums, bass, chord rhythms)

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review, round 2 (2026-12-09: § 6 replaces the § 3 grids after the user's test: syncopated lines taken from how named hits move: Chic / Dynamite / Around the World for Disko-pop, Tattoo for Euroviisu, Jersey club (Super Shy) for a new K-pop club style). Round 1: written 2026-12-09: docs/research/fun-patterns.md. No open library fits (MMA has only boneym / trance, already shipped; datasets are NC or drums only), so both fun styles are ours, written as 2-bar grids per verse / chorus / intro / ending plus a build bar; velocities and ghost notes measured from the Groove MIDI Dataset disco takes (CC BY 4.0, scripts/gmd-grid.mjs). Notes: repos/groove-midi.md, repos/free-midi-chords.md). Was pending (the user, 2026-12-08: "hunt for good patterns that are open source")
Epic: M9 (v1.2). Blocked by: Task 48 (it says what the patterns must do). Research only.

Goal: good-sounding grooves for the styles Task 48 picks, from sources we may ship (GPL-3.0-or-
later app: licence policy in docs/research/README.md), or a decision to write our own.

Where to look (each with its licence checked from the source itself):
- MMA's stdlib beyond what we use: `trance`, `boneym` are in; check `disco`, `house`-like and
  `pop` grooves for usable drum and bass parts (GPL-2.0-or-later, already allowed).
- Open MIDI groove and pattern libraries: drum-pattern collections (e.g. CC0 / CC-BY MIDI packs,
  the Groove MIDI Dataset (CC-BY 4.0), open "drum patterns" books and repos), open bass-line and
  chord-progression sets, Hookpad / Hooktheory data (likely not open: check), Band-in-a-Box-like
  open projects, Impro-Visor styles, open-source trackers' demo songs.
- Our own writing from the analyses (Task 48): a four-on-the-floor groove is common knowledge, not
  a copyrighted work; record in sources.md what we wrote and from which description.
For each candidate: what it has (drums / bass / chords, sections, fills), format and how it fits
`lib/styles/groove.ts` (roles, bars, variations verse / chorus / intro / ending), licence, and how
it sounds (render a few in the browser preview once Task 26 has instruments, or listen to the
source's own audio).

Clones go through `node scripts/repo-study.mjs` (never run anything inside them); pages through
the web-research skill. Notes per repo in docs/research/repos/<name>.md.

Done when: docs/research/fun-patterns.md names, per chosen style, the verse / chorus / intro /
ending patterns and their source and licence (or "ours, written from …"), with a recommendation.

---

## Task 50: Research — open sounds for the fun band: electronic kit, synth bass, pads, plucks, lead

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review, round 2 (2026-12-09, on the user's test: "Disko-pop verse sounds like a toy", "use the samples", "run the samples through effects with python tools and save them to this project", "far from 2020 Eurovision / K-pop"): scripts/render-fun-sounds.py renders app/public/sounds/fun/ (1.96 MB): GeneralUser GS bass, e-piano, muted guitar, strings, brass; our offline 7-voice supersaw, pluck, synth bass, 808 bass; the processed 808 kit; effects baked in. Demo /demo/fun.html plays three styles with grooves from named songs (fun-patterns.md § 6): Disko-pop 116, Euroviisu 150, K-pop club 140. Round 1: review (written 2026-12-09: docs/audio/fun-sounds.md. Kit: Hydrogen h2o808 (GPL-2.0, already credited, ~70 kB); the drum-machines TR-808 is "absolutely free" with no licence, so not taken. Bass, pad, stab, reverb and the pump: our own Web Audio synth, 0 kB. Demo, dev server only: /demo/fun.html (app/demo/, not in the build): both styles, verse / chorus / whole song with a build bar, mute per instrument, pump on/off, short/long kick). Was pending (the user, 2026-12-08: "and then hunt for sounds")
Epic: M9 (v1.2). Blocked by: Task 48 (which sounds matter most). Research only, plus small sound
tests in the browser if a candidate needs hearing.

Goal: for each sound Task 48 ranks as important, a source that sounds modern, is licensed for our
GPL-3.0-or-later app (no CC-BY-SA, no "free for personal use", no unclear licence), and is small
enough after Task 47's diet (target: the whole fun band under ~3 MB extra, loaded only when a fun
style is chosen).

Candidates to compare (from Task 26's groundwork, plus new ones):

  - Electronic kit: smplr `DrumMachine` sets (TR-808, LM-2, Casio-RZ1, MFB-512 and six more) from
    smpldsnds `drum-machines`, "a collection of public domain samples"
    ([lic-smpldsnds-drum-machines](web/lic-smpldsnds-drum-machines.txt)). Same engine and host as
    today, a few hundred kB per kit, and Task 5's `fetch-sounds.mjs` can copy one. The TR-808 is the
    classic clap / kick of dance pop.
  - Not usable: smplr `DrumAbuse` (the Synthabuse collection): its smpldsnds repos carry no licence.
  - Synth sounds, two legal paths:
    - FluidR3_GM through smplr `Soundfont` (CC-BY 3.0, credit line;
      [lic-midijs-soundfonts-readme](web/lic-midijs-soundfonts-readme.txt)): Synth Bass 1, Pad 2
      warm, Lead 2 sawtooth, Synth Strings 1 are 2.4–3.9 MB each as the prerendered ogg .js files
      (all 88 notes; our own trimmed copy would be smaller). Sound quality: FluidR3 is a 2000s GM
      bank, its synths are thin next to modern K-pop.
    - Our own Web Audio synth (oscillators + filter + envelope), wrapped in the same
      `start({ note, time, duration, velocity })` face smplr's `Sequencer` tracks use: zero download,
      no licence question, and pads, plucks, supersaw leads and synth bass are exactly what
      subtractive synthesis makes, so "sounds like the real thing" is reachable. Costs our own code
      and CPU care on old phones. A plain sine / saw is not enough; it needs detune, filter envelope
      and a little reverb (smplr has a `Reverb` effect).
  - Recommendation for the chat: the TR-808 kit plus our own small synth (bass, pad, pluck) for one
    strong style first (K-pop / Eurovision dance pop, four-on-the-floor), then judge by ear on the
    phone. Patterns: MMA has `trance`, `boneym` (already used in Task 24) but nothing K-pop; write our
    own from studied references.
- New to check: CC0 / public-domain synth one-shots and multisampled synths (freesound CC0 packs,
  sfzinstruments, open SoundFonts with a clear licence, Surge XT / Vital factory presets rendered
  as samples (check the preset licence), open 909 kits).
- Our own Web Audio synth: what a good supersaw, pluck, pad and synth bass need (detune, filter
  envelope, chorus, reverb, side-chain pumping by a gain envelope on the kick), CPU on an old
  phone, and whether smplr's Sequencer can drive it (it needs only `start({ note, time, duration,
  velocity })` and `stop()`).

Done when: docs/audio/fun-sounds.md recommends, per sound, one source with licence, size and a
short listening note, and the user has heard a 4-bar demo of the recommended kit and synth (a
throwaway page or the Tyyli preview) and said yes.

---

## Task 51: The fun band — the rendered fun samples, three new roles, and the pump

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (built 2026-12-09: lib/audio/funBand.ts, our own small sampler on smplr's
instrument face, the bench's sound path: nearest sample pitched, minimum length and a straight
fade, rhythmic notes skip the sample's slow attack (held chords, note id "h…", keep it), open-hat
choke, 48-voice cap, a limiter; the pump is the `pump` lane of Arrangement.fun. Loads only the
instruments a song uses (play / preview wait for them; a restyle loads them in the background).
Mixer rows drive both bands (levelGain). app/demo/ kept: the user uses the bench (M11).) Was: pending (planned 2026-12-09 from Task 50; the user says yes to the demo first)
Epic: M9 (v1.2). Blocked by: Task 50 (the user's yes on /demo/fun.html, round 2), Task 54 (the
fun files join the per-file sound store).

Goal: a style can play on a second band, the fun one, built from the rendered samples in
app/public/sounds/fun/ (docs/audio/fun-sounds.md), ducked by the kick.

Decisions (locked):
- Sounds as docs/audio/fun-sounds.md § 1: the files `scripts/render-fun-sounds.py` writes into
  app/public/sounds/fun/ (manifest.json), each folder one smplr `Sampler` (named by MIDI note),
  the fun drums one Sampler. No live synth (round 1 sounded like a toy).
- A new module `lib/audio/funBand.ts` (loading per folder, the pump), with smplr's instrument face
  so the Sequencer drives it like the piano.
- `StyleDef.band: 'acoustic' | 'fun'` (default acoustic) and per style the instruments it uses
  (e.g. Disko-pop: bass, guitar, epiano, strings, brass). The arranger writes a fun style's notes
  to its own tracks (per instrument, plus `pump`); a song may mix both bands across its parts,
  so both can be loaded at once; a style loads only its own folders.
- The pump is a Sequencer track too: a pseudo-instrument whose `start({ time, velocity })` dips the
  gain of the synth bus (depth = velocity / 127), notes on the fun kick's ticks. So it follows live
  tempo changes, which a precomputed automation would not.
- Groove tracks name their instrument (`inst?: string`, a fun folder); chord tracks may push to
  the next chord (`next: true` on a note) and hold for the bar; bass degrees gain `7` and dead
  notes (fun-patterns.md § 6, "What changes"). A groove gives the pump depth per variant
  (`Groove.pump?: number`, 0..1).
- The mixer keeps its three rows (docs/mvp.md: simple UI): drums = both kits, bass = every bass,
  piano ("soinnut") = every chord instrument.
- The fun band loads only when a song uses a fun style (band.ts: loading per band); its samples are
  in the same sounds.json version and Cache API store.
- No style is switched yet: Task 52 brings the first fun style, so this task is heard through a
  test in arrange.test.ts and a fun groove fixture, then by ear in Task 52.

Decide during the task: levels against the kick (start from the demo's LEVEL table, then
measure-samples.mjs on the fun folder); where the pump sits in smplr's graph (a GainNode between
the fun Samplers' outputs and the destination).

Watch out: Task 45's crackling: maxVoices per Sampler; resetBand() must rebuild the fun band.
sound-library.md rows (GeneralUser GS, ours, Hydrogen processed); Tietoa credit "GeneralUser GS by
S. Christian Collins".

Out of scope: new styles (Tasks 52, 53), the build bar, any new mixer row or UI.

Files (likely): app/src/lib/audio/funBand.ts (new), band.ts, player.ts, arrange.ts, mix.ts,
lib/styles/groove.ts, styles.ts, sounds.ts, docs/audio/sound-library.md, docs/audio/fun-sounds.md
(status built), the Tietoa credits, delete app/demo/.

Done when: a test song with a fun groove arranges onto the fun tracks, the band loads only the
folders it needs, the mixer's three levels and the pump work, an acoustic style in the same song
still plays the acoustic band, and the phone doesn't crackle after ten minutes.

---

## Task 52: Disko-pop style — the round-2 grooves on the fun band

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (built 2026-12-09: lib/styles/fun.ts writes the bench's lanes as strings and
converts them to grooves; Diskopop as the user picked it, the guitar push included; voicings and
voice leading in lib/theory/voicing.ts (tests); styles grouped under "Dancepop" first on Tyyli and
the style panel, ux-patterns §4 Tyyli.) Was: pending (planned 2026-12-09 from Tasks 48 and 49)
Epic: M9 (v1.2). Blocked by: Task 51.

Goal: a "Disko-pop" style (116 BPM in the demo) that sounds like 2020s disco pop (Dua Lipa,
Dynamite): the syncopated Chic-school bass, muted-guitar 16ths, chords pushed a 16th early,
strings and horn stabs in the chorus.

Decisions (locked):
- Patterns exactly as the demo's DISKO (app/demo/fun.ts; fun-patterns.md § 6), as the user heard them,
  2-bar grooves written in the full groove form in a new `lib/styles/fun.ts` (like nordic.ts,
  but `Groove` objects, not `SimpleBar`). Origin "ours"; velocities from the GMD disco statistics.
- 4/4 only. Default tempo when the style is picked stays the song's (styles don't set tempo today).
- Credit: docs/patterns/sources.md row "ours, written from Task 48's sources; velocities measured
  from the Groove MIDI Dataset (Google, CC BY 4.0)", and that dataset on Tietoa's style credits.
- Name and hint in fi.ts, marked new (the user checks the Finnish).

Decide during the task: where Disko-pop sits in the style grid (next to Disko and Dance).

Watch out: the bass notes are short (len 0.22, dead notes 0.06): the arranger must not stretch
them (addHeld cuts at changes, it must not lengthen). The pushed `p` / `n` notes belong to the
next chord even though they start in this bar.

Out of scope: the build bar and Euroviisu (Task 53).

Files (likely): app/src/lib/styles/fun.ts (new), styles.ts, lib/texts/fi.ts, docs/patterns/sources.md,
Tietoa screen credits, arrange.test.ts (a fun groove arranges to the fun tracks).

Done when: the child picks Disko-pop on Tyyli, the verse and chorus sound clearly different, and
it sounds like the demo (or better).

---

## Task 53: The build bar before a chorus, and the Euroviisu and K-pop club styles

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (built 2026-12-09: Variants.build, played on the last bar of a part when the
next part is B (also from a Väli), never from B or into Loppu; Euroviisu, Synthpop, Future bass
from the bench; arrange.test.ts covers lanes, pump, build and the push.) Was: pending (planned 2026-12-09 from Tasks 48 and 49)
Epic: M9 (v1.2). Blocked by: Task 52.

Goal: the last bar before a chorus-type part builds up (snare roll, kick and bass out), and two
more fun styles: "Euroviisu" (150 BPM, Tattoo's half-time verse into a pumping four-on-the-floor
chorus) and "K-pop club" (140 BPM, the Jersey-club 5-kick figure with an 808 bass).

Decisions (locked):
- `Variants.build?: Groove` (one bar). The arranger plays it on the last bar of a part when the
  next part in the form plays the chorus variant (B, and C / D if they use the B slot), only for
  styles that have one. The song's last part and Loppu never get it.
- The build groove as fun-patterns.md § 3 "Build bar": snare quarters → 8ths → 16ths rising
  60 → 110, claps on the last four 16ths, kick, bass and hats out, pad holds, pump 0.
- Euroviisu and K-pop club patterns exactly as the demo's EURO and KPOP (fun-patterns.md § 6), in
  fun.ts. Names and hints in fi.ts (the user checks the Finnish).
- Both fun styles get the build bar; MMA styles don't (their own fills stay as they are).

Decide during the task: whether a 1-bar part before B (a short Väli) plays the build instead of
its intro bar (likely yes: the build is the more useful lead-in).

Watch out: the player marks the playing bar; a build bar is an ordinary bar of its part, so the
sheet needs nothing new. ux-patterns has nothing to change (no UI).

Out of scope: risers and filter sweeps (a later idea, ideas.md), K-pop beat switches.

Files (likely): lib/styles/groove.ts, fun.ts, lib/audio/arrange.ts, arrange.test.ts (a build bar
lands before B and not before A or the end), styles.ts, fi.ts, docs/patterns/sources.md.

Done when: in a song A → B, A's last bar rolls into B with a crash; Euroviisu and K-pop club
sound as they did in the demo.


*The user's pick (2026-12-09):* four styles go into the app's style list now, in a new group
"Dancepop": Disko-pop (the Chic bass variant, `app/demo/families/disko.ts`), Euroviisu (half-time
to four, `euro.ts`), Synth-pop four and Future bass stabs (`kpop.ts`). Built as in the demo:
the voicing kinds, voice leading, onset skip and soft chop ends from `app/demo/engine.ts`. The
other K-pop grooves wait for the style worlds (M11).

---

## Task 54: Sounds stay on the device — per-file updates, a storage permission, download at app start (top priority)

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (built 2026-12-09: lib/audio/sampleCache.ts rewritten as a per-file store,
`tiluluuta-sounds`, keyed by path, each copy with its sha1; app/public/sounds/files.json from
scripts/sound-files.mjs (187 files, 7.0 MB, run by both sound scripts); the sync starts 300 ms
after the app opens on any screen, piano / bass / drums first, four at a time, deletes unlisted
files last; the band decodes at app start too, the open song's dance instruments when it opens.
Header: SoundStatus (AudioLines, a progress ring, the panel with %, activity, counts, MB, the
band's load time, and "Pidä äänet laitteella" calling persist() from the tap). Decided: Cache API
(not OPFS); the dev server stays http, so the store is tested on GitHub Pages (the panel says
"vain https" on the LAN); the player's own loading text (Task 40) stays until the user decides.
planSync and pathOf have tests.) Was: pending (the user, 2026-12-09: "super important, next": on Firefox mobile "the sound cache
is not working, it's terribly slow to always load the samples when you click play"; "the app
should ask a permission and save the sounds into browser hard drive that can be reserved for one
application"; "label them, path/path/filename is ok"; "update that sound bank so that next load
will only load those samples that are new"; "when the app starts and it has new sounds, start
downloading them right away, do not wait until play is clicked")
Epic: M2 (sound engine), before every M9 task (the fun band adds files to the same store).

Goal: after the first visit, pressing play never waits for the network; a new sound set downloads
only the files that changed, in the background, from the moment the app opens.

Today (read 2026-12-09, `lib/audio/sampleCache.ts`): one Cache API store named after the whole
set's version (`tiluluuta-sounds-<version>`), so any change to any file throws every file away
and the whole band downloads again. `navigator.storage.persist()` is called without a user gesture,
so Firefox never shows its prompt and the store stays "best effort" (evictable). The Cache API
exists only in a secure context: on the dev server over the LAN (`http://192.168…`) there is no
cache at all, only the HTTP cache, which may be why the phone test is always slow. Loading starts
only when a song screen opens (App.tsx), not on the song list.

Decisions (locked):
- Files are stored by their path under `sounds/` ("piano/C4v8.m4a", "fun/drums/kick.m4a"): one
  entry per file, the key the path, never the set version (the user's naming).
- A manifest with one row per file: path, size and a content hash (sha1 of the bytes), written
  by `scripts/fetch-sounds.mjs` (and the fun render script) into sounds.json. On start the app
  compares it with what the store holds: fetches only new or changed files, deletes files the
  manifest no longer names. A changed file has a new hash, so a stale copy is never kept.
- Downloading starts when the app opens (any screen), in the background after the first paint,
  piano and bass first; decoding still happens when a band is first needed.
- A sound-status button in the top bar (the user, 2026-12-09: "note icon or similar in top navbar
  that can be clicked and would open dropdown dialog telling the percent and what's happening,
  statistics, how many sounds"): a Lucide note icon (e.g. `Music` / `AudioLines`) that shows
  progress while files download (a ring or a small percentage), and opens a dropdown with: the
  percentage and what is happening now ("downloading piano 12 / 28", "up to date"), the number of
  sounds stored / in the set, MB used (`navigator.storage.estimate()`), whether the storage is
  kept (persisted), and the button that asks `navigator.storage.persist()` from that tap
  (Firefox shows its prompt only on a user gesture; Chrome decides by itself). It replaces the
  player's own loading text of Task 40 only if the user agrees at review (decide during the task).

Decide during the task:
- Cache API (keyed by URL path) or OPFS (real files under a folder per path). Cache API is
  enough for "path/path/filename" and already works with smplr's `storage`; OPFS only if Firefox
  Android shows a real gap. Research both (MDN, web.dev storage pages, saved with web-research).
- How the dev server gets a secure context on the phone (vite `server.https` with
  @vitejs/plugin-basic-ssl, or test the cache on the GitHub Pages build only); say which in the
  handoff, since the user tests there.
- The dropdown's look and behaviour: research first (Apple HIG popovers / pull-down menus, Material
  menus and progress indicators, saved with web-research), write it into ux-patterns.md, then code.
- Whether "loading" on play also comes from decoding (78 files every app start): measure on
  Firefox Android once (time to fetch from the store vs decodeAudioData), report the numbers.

Watch out: Safari / iOS evicts after 7 days without use unless installed; a failed download must
never be stored (keep today's 200-only rule); a half-finished background download resumes on the
next start; the store must not double in size during an update (delete stale files after the new
ones are in). Firefox private mode has no persistent storage.

Out of scope: offline app shell (service worker for the code), the fun band's files (they join
the same manifest when Task 51 ships them).

Files (likely): app/src/lib/audio/sampleCache.ts (rewrite: manifest diff), sounds.ts, sounds.json,
band.ts, App.tsx, scripts/fetch-sounds.mjs, the Tietoa screen, lib/texts/fi.ts,
docs/design/ux-patterns.md, docs/audio/sound-library.md (storage paragraph), a vitest for the
manifest diff (new / changed / removed paths).

Done when: on Firefox Android (https), the second app start plays at once with the network off;
changing one sample and redeploying downloads that one file only (seen in the network panel);
the app opens and the download progresses before play is pressed; the persist permission was
asked on a tap and granted; the note icon shows the progress and its dropdown the numbers.

---

## Task 55: The pattern library and the arranger's pick — patterns per chord length, masks, weights

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (built 2026-12-10: lib/styles/pick.ts (chordSpans, moveTo, pickPattern, placePattern,
patternBar), GrooveTrack.patterns, lane alts in fun.ts (LanePattern: steps, weight, mask), arrange.ts
picks per span / bar for tracks with patterns; lib/theory/approach.ts on tonal (@tonaljs/scale,
chord, note added) with bass letters A < > v ^ D; tests pick.test.ts, approach.test.ts. No style has
alternatives yet, so every style plays as before. Tonal voicings not switched on: that changes the
dance band's chords, left for Task 60 by ear.) Was pending (refined 2026-12-10; was "the pattern and theory library")
Epic: M14 (v1.3). The style worlds (M11) read the same library.
Blocked by: Task 59, Task 70, Task 71 (all three written 2026-12-10, at review)

*Goal:* a style can hold several patterns per part and instrument, each with masks and a weight,
and the arranger picks one per chord (bass, chords) or per bar (drums) from the song. Every
style the app has keeps sounding as today until it gets more patterns.

*Decisions (locked):*
- The model of epics.md M14 (Band-in-a-Box's, see theory-variations.md § 1): bass and chord
  patterns per chord length 1, 2, 4, 8 beats, drums per bar; masks for part, chord kind,
  interval to the next chord, place in the phrase (first bar, last bar of 4 / 8, after a fill);
  weight 1–9 (9 = always when it fits); a seeded weighted pick, never the same pattern twice in
  a row when another fits. Fill bars and the bar after a fill are patterns.
- One format for both bands: the lane strings of `fun.ts` extended with what Task 59 § 6 lists.
  Today's grooves (MMA, nordic, fun) load as one unmasked pattern per part and instrument, so
  nothing changes by ear until Task 60 adds patterns. `arrange.test.ts` stays green.
- Shape: the pick is its own module (`lib/styles/pick.ts` or similar, plain functions: the
  context of a chord span or bar in, a pattern out); the chord-length split and the phrase count
  in a small module of their own; `arrange.ts` (319 lines) calls them and does not grow.
  Theory from tonal (Task 70, theory-libraries.md § 2): `@tonaljs/voicing` (`Voicing.sequence`),
  `@tonaljs/chord`, `@tonaljs/scale` (`Scale.approaches`) as dependencies, behind a small face in
  `lib/theory/` so the rest of the app doesn't import tonal directly; our `voiceChord`,
  `pianoVoicing` and the half-step `bassNote('A')` retire. Pop styles keep their sound: the
  voicing template is chosen so today's chords stay close (compare by ear).
- Bass notes by role (Impro-Visor's letters B, C, S, A, N, =, degrees; accompaniment-generators.md
  § 2); `A` carries a kind (below, above, scaleAbove, dominantAbove...) and its weights
  (theory-variations.md § 5). Chord lanes stay rhythm only; tonal voices them.
- Unit tests: lane parsing, mask matching, the pick (deterministic by seed, no repeats, weight 9),
  chord-length splitting (a 4/4 bar with two chords is two 2-beat spans).

*Decide during the task:* the data's home (TypeScript files per style, or JSON the workbench can
export straight into); what happens when no pattern fits a span (the 4-beat one cut, or the
1-beat one repeated); phrase length (4 bars, or the part's own length).

*Watch out:* the sequencer's lookahead and the player's per-beat cost
(`docs/dev/player-performance.md`): the pick happens in `arrange()`, once per play, never per
beat. A style change while playing re-arranges as today.

*Out of scope:* new patterns (Task 60), the workbench (Task 61), new sounds.

*Done when:* the tests pass, every style sounds as before on the phone, and a test style with two
masked bass patterns plays the right one before a chord a fourth up.

---

## Task 56: The style world page — listen to the options and choose default, variation or off

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review, round 6 (2026-12-11, the user: "super simple way to export the preferred
selections … a button that copies json"): "Kopioi valinnat" at the bottom of the world page copies
exportFunEdits (the fun-edits.json text) through lib/util/clipboard.ts (old copy command on http).
Round 5 (2026-12-10, the user: "simply have A/B/C/D names … then secondary tab
row beneath to choose Soittotyyli, Yleiset vaihdot and Harvinaiset vaihdot"): the part control is
A / B / C / D; lane styles keep song parts C and D's own variations (FunStyle parts c, d, copies of
verse and chorus until edited; Variants.partC / partD; the arranger plays them for C and D); a
second SegmentedControl Soittotyyli / Yleiset vaihdot / Harvinaiset vaihdot shows one at a time.
Round 4 (the user: "now there's too little visible … why not use
sliders", "instruments all visible then harmonizations", "common and rare … you do not have IV-V
or V-I or II-VI or VI-IV"): one page per style: every instrument's options as rows with a 0–9
slider and the share beside it (OptionSlider.tsx; NN/g: sliders fit an approximate value), then
Vaihdot. Moves are now chord changes by degrees in the song's key (pick.ts Step, degreeOf,
Mask.steps, Span.step; moves.ts STEP_VIEWS: 9 common, 9 rarer), each with its own endings and
weights (`<letter>@<step>`). Kuviopaja now lists about 100 move patterns in a bass lane (Task 78).
Round 3 (the user: "still that screen is so big"): ux-patterns §4
Style worlds round 3 written first (sources saved: ui-babich-list-vs-grid, ui-m3-tabs-usage); one
style, one view, one instrument at a time: Säkeistö / Kertosäe and Soittimet / Vaihdot side by
side, style chips (DanceLaboratory), move chips in Vaihdot, instrument chips, then the options as
half-row cells (components/worlds/OptionCell.tsx: tap the top to loop, lit while playing, share %,
−/+ weight under it); OptionRow.tsx removed.
Round 2 (2026-12-10, on the user's test: "labels take too much space", the moves
per chord change "totally lacking", Usein / Joskus / Ei to be "mathematical priority numbers …
numeric percentage"): ux-patterns §4 Style worlds rewritten first; OptionRow is a dense row with a
0–9 weight stepper and the share in % (lib/styles/moves.ts shareOf: weight over the options
competing at the same spot and length, the arranger's draw); a Vaihdot block with move chips
I → IV, I → V, I → vi, I → ii, I → iii, I → ♭VII, each with its own endings (moveAlts: per change
and ending letter, id `<letter>@<move>`), now in all eight lane styles' bass and one chord lane.
Round 1: review (built 2026-12-10: components/worlds/WorldPage.tsx and OptionRow.tsx, opened from
Tyyli as its sub-view #/laulu/<id>/tyyli/dancelab (a tonal FlaskConical button per shown world
under the style list, 4/4 only); lib/styles/worlds.ts (worlds as data, shown once a style has
options); lib/audio/patternLoop.ts (shared with Kuviopaja); the choice Usein / Joskus / Ei = weight
5 / 2 / 0 in the device edits (workbenchStore.setLaneEdit). Disko-pop got its first options for
it: four bass figures and a clap bar from Impro-Visor funk-disco.sty, two bass moves into the next
chord (end on the fifth / the root) from the POP909 measure. Stars on styles not built.) Was draft
(reworked 2026-12-10 with the user; was "DanceLaboratory — the first style world
page"; pending when Task 61 is in review)
Epic: M14 (v1.3), the first part of M11
Blocked by: Task 55, Task 61

*Goal:* one world page that every style world uses, with a theme per world (name, colours, look):
DanceLaboratory, HitStudio, VintageWorld, EtnoJourney and IndieTrip (table in epics.md M14). A
world lists its styles; a style opens to its parts (intro, verse, chorus, ending) and its
chord-change moves (into the next chord, by chord length). Each option plays at a tap, looped over
chords it fits; the child or the user marks it default, variation or off (the user, 2026-12-10:
"listening few options and selecting those that are used by default, and perhaps offered as
variations"). The choice is the pattern's weight on this device, so songs play it at once. Stars
on styles; Tyyli shows starred styles first and links to the worlds.

*Decisions (locked):* choosing only, no editing (that is the workbench, Task 61); one page
component, themes as data; each world appears when its first style has variations (DanceLaboratory
first, with Disko-pop); its own address (`#/…`, navStore). `ux-patterns.md` first, research before
styling (memory), Finnish texts through `fi.ts`.

*Decide during the task:* how a world is reached (Tyyli, the song list); how a chord-change move
is shown to a child without theory words (two chord pads and an arrow, coloured by root); how the
three states look; the worlds' themes.

*Done when:* on the phone, the child opens DanceLaboratory, hears Disko-pop's verse options and two
moves into the next chord, marks one default and one off, and a song then plays the choice.

---

## Task 57: Research — folk patterns where the fiddle leads (Scandinavian, Irish, bluegrass, indie folk)

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review
Epic: M11 (EtnoJourney; was M12, merged 2026-12-09)

*Goal:* the same depth as the dance-pop research: how the band backs a fiddle in each tradition
(drums or none, bass, guitar / piano / banjo / mandolin rhythm, the metre and its lilt), from music
theory writing, open-source apps and pattern sources, with licences. Output:
`docs/research/folk-patterns.md`.

*Done when:* each tradition has backing grids we could put in the demo engine, cited; the
open-source sources are listed with what we may take; the engine features they need are named.

*Status (built):* `docs/research/folk-patterns.md`, 17 pages saved (`docs/web/folk-*`). Bluegrass
and polska are well sourced; stomp-clap folk has form and sounds but no grid source; Irish is weak
(only paid courses give grids). The Session data has no licence: research only. Recommendation:
bluegrass and stomp-clap folk first as demo families. Test: read § 2–5, say which traditions to
hear first.

---

## Task 58: The app works offline and installs to the home screen (vite-plugin-pwa)

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (built 2026-12-09: VitePWA in vite.config.ts, autoUpdate, script-defer register,
off in dev; precache js/css/html/svg/png/woff2, sounds/ ignored and denied for navigation;
manifest with start_url and scope = the base path; icons in app/public/icons/ rendered from
favicon.svg and maskable.svg with ImageMagick; apple-touch-icon and apple-mobile-web-app-title in
index.html. No "toimii ilman verkkoa" text in the sound panel. The human runs `npm install`.)
Was: pending (the user, 2026-12-09: "i wonder if the app can work fully offline?", then "vite
plugin pwa sounds great")
Epic: M2 (sound engine and the app on the device). Builds on Task 54 (the sounds already stay).

Goal: once opened on https, the app opens and plays with no network at all, like an installed
app, and can be added to the home screen with its own icon and name.

Decisions (locked):
- vite-plugin-pwa (Workbox under the hood) as a dev dependency, configured in vite.config.ts; no
  hand-written service worker.
- The service worker precaches the app shell only (index.html, the JS and CSS chunks, fonts,
  favicon / icons). It never touches `sounds/`: those stay in Task 54's per-file store
  (`tiluluuta-sounds`), so there are not two copies and the sound panel's numbers stay true.
- Updates: `registerType: 'autoUpdate'`, the new version takes over on the next app start (no
  prompt for the child).
- A web app manifest: name and short name "Tiluluuta", the theme colours from index.css, icons
  made from favicon.svg (192 and 512 px PNG, plus a maskable one), `display: standalone`,
  `start_url` and `scope` under the GitHub Pages base path. Hash routes (`#/…`, Task 36) need no
  extra fallback.

Decide during the task: whether the sound panel also shows "Sovellus toimii ilman verkkoa" once
the service worker is active (a new text, the user checks the Finnish); the icon artwork (made
from favicon.svg, no emoji).

Watch out: the dev server keeps the service worker off (devOptions disabled), so it is tested on
GitHub Pages only, like the sound store; the base path `/tiluluuta/` in the manifest and the
worker's scope; iOS Safari reads the apple-touch-icon and needs the home-screen install for
lasting storage.

Out of scope: push notifications, background sync, sharing files to the app (M7).

Files (likely): app/package.json (dev dependency, the human runs `npm install`), app/vite.config.ts,
app/index.html (theme-color, apple-touch-icon), app/public/ icons, docs/dev/deployment.md (an
offline paragraph), docs/audio/sound-library.md (the shell vs the sounds).

Done when: on GitHub Pages, after one visit, the phone in flight mode opens the app, opens a song
and plays it; "Add to home screen" shows the Tiluluuta icon and opens without the browser bar;
after a new deploy, the second start runs the new version.

---

## Task 59: Research — the accompaniment knowledge base for three styles, rebuilt from sources

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review, round 2 written 2026-12-10 (docs/research/theory-variations.md rebuilt from Tasks
70–72: each pattern from Impro-Visor / JJSwing / the GMD / POP909 with its weight or measured
share; § 7 lists what is still open, each as a search). Was pending, round 2 (the user, 2026-12-10, on round 1: "no gaps ... I dont want you to invent.
there is ready made solutions out there, study them ... recreate your voicing and rhytmic accomp
knowledge base"). Round 1 (docs/research/theory-variations.md, 2026-12-10) is a draft: its
§§ 2–4 grids are partly ours.
Epic: M14 (v1.3, the theory release)
Blocked by: Task 70, Task 71, Task 72

*Goal:* the musical content for Tasks 55 and 60, written as data-ready rules and grids, cited.
For each of Disko-pop, pop ballad and swing: how drums, bass and chords play the verse, chorus,
intro and ending; how a band varies a part that repeats (which instrument changes, how much, how
often); what bass and chords do over a chord that lasts 1, 2, 4 or 8 beats; how they move into
the next chord (approach notes, walk-ups, anticipations, pushes) by the interval to it (up a
fourth, up a fifth, a step, to minor, the last chord); fills and the bar after a fill. Plus the
shared theory, simplified: chord tones, scale and chromatic approach notes and when each is safe
(strong beat or weak), voicings per kind (triad, seventh, shell, wide), ranges per instrument,
smooth voice movement, what clashes between bass and chords.

*Decisions (locked):*
- Output `docs/research/theory-variations.md`: § 1 the selection model as others do it (Band-in-a-Box
  masks and weights, JJazzLab alternate phrases, Impro-Visor; saved pages exist, see epics.md
  M14), § 2–4 one per style, § 5 the theory as tables (a rule, where it applies, hard or rule of
  thumb, source), § 6 what Task 55 must hold (the list of masks and fields).
- Each style written as lane grids in the `fun.ts` string notation (one character per 16th,
  bass degrees, chord letters), so Task 60 can type them in; new letters proposed where the
  notation lacks one (e.g. a chromatic approach from below / above).
- Memory "music-research-depth": producers' and teachers' pattern-level analysis (step grids,
  bass notes against the chords, voicings), not culture texts or song statistics. A few
  reference songs per style at most. Pages saved with the web-research skill.
- Start from what we have: `research/fun-patterns.md` § 6 (Disko-pop), MMA's `swing` and
  `balladi` grooves (`research/repos/mma.md`), `research/backing-programs/comparison.md`
  § agent-created, chord-aware variants.
- Licence per source (research README § Licence policy): rules and ideas are free to use,
  copied phrases are not.

*Decide during the task:* how many variations a style needs per part to stop sounding mechanical
(start from the user's idea: about 5 verse, 5 chorus, 2 intro, 2 ending, per instrument or per
band); which rules are hard (never break) and which are preferences (score).

*Out of scope:* the folk style (Task 68), the fifth style, code.

*Round 2:* every voicing, bass move, comping rhythm and drum pattern comes from Tasks 70–72 (a
library's dictionary, a generator's algorithm, a dataset's measurement) or from a cited lesson;
nothing written from memory. Where no source exists, the gap is a search task, not a guess.

*Done when:* the three styles each have parts, variation ideas, chord-length and next-chord
moves, fills, as grids with sources; § 5 and § 6 are tables Task 55 can turn into types.

---

## Task 60: The variations for Disko-pop, pop ballad and swing — generated, scored, picked by ear

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (built 2026-12-10 by hand, no generator: lib/styles/acoustic.ts, two new styles
beside MMA's: "Popballadi" (72 bpm: piano arpeggios in the verse, block chords and the 3-3-2 in
the chorus, held double bass, rim click / snare, strings in the chorus) and "Swingtrio" (132 bpm,
swung 8ths at 0.64: ride, pedal hat on 2 and 4, feathered kick, a walking double bass with seven
walks into the next root, rootless ninth comping with six rhythms). Each lane that varies has
alternatives for 4 and 2 beats, moves masked to a change of root. They play on the dance band's
sampler with new rendered sounds (Task 67's render). Opens HitStudio and VintageWorld. Tests:
lib/styles/acoustic.test.ts. Skipped: the generator and scores (Task 73), fills (Task 74), the
counts per part (2–7 alternatives a lane, not 5 + 5 + 2 + 2).) Was pending. Started 2026-12-10 with Task 56: Disko-pop has sourced
bass and clap alternatives and two moves (fun.ts DISKO_BASS_ALTS, DISKO_BASS_MOVES,
DISKO_CLAP_ALTS). Still to do: pop ballad and swing (they need lane-format grooves on the
acoustic band: the arranger's fun path plays only the dance band), fills, the generator.
Epic: M14 (v1.3)
Blocked by: Task 55, Task 61

*Goal:* each of the three styles gets its patterns: about 5 verse, 5 chorus, 2 intro, 2 ending
(Task 59 may change the counts), plus fills, with masks for chord length and next chord. Claude
writes them with a small generator that makes candidates from Task 59's grids and rules (changed
rhythms, anticipations, approach notes, register, density), scores each against the theory and
the style with the band's parts checked together (bass against kick, bass against chords,
voice movement, density per part's energy), and keeps the best few. The user listens in the
workbench and keeps or drops each.

*Decisions (locked):* the generator runs offline (a Node script in `scripts/`, or `lib/` code
with tests) and writes the library's data; the app only picks at play time (Task 55). Scores
filter, the ear decides (comparison.md § agent-created variants). Pop ballad and swing are new
versions beside MMA's `balladi` and `swing` until the user prefers them; then they replace them.
Rows in `docs/patterns/sources.md`.

*Decide during the task:* how much the generator mutates versus writes from the grids; the score
weights; how the report shows each candidate's score and why.

*Done when:* the three styles play their variations in songs; in the workbench the user has kept
at least the minimum per part; a song with repeated verses sounds varied but still like one band.

---

## Task 61: The pattern workbench — see, loop, edit and export a style's patterns

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (built 2026-12-10: screens/Paja.tsx at #/paja, a quiet link at the bottom of Tietoa;
components/paja (Chip, PatternCard, MaskChips, StepGrid); stores/workbenchStore.ts (device edits,
applied to the dance styles at app start via setFunEdits); lib/styles/funEdits.ts, fun-edits.json
(the repo's edits, applied in styles.ts); lib/song/testSong.ts (the loop's chords from the mask);
player.loop(); arrange options ending / styleOf; lib/audio/laneFilter.ts (solo / mute);
ux-patterns §4 Kuviopaja written first.) Was pending (refined 2026-12-10 with the user: "not demo, tool to adjust and work the
patterns")
Epic: M14 (v1.3)
Blocked by: Task 55

*Goal:* a tool in the app for the user (not the child, not a demo page) to work the patterns:
pick a style, a part and an instrument; see its patterns with their masks and weights; tap one
to hear it loop with the band over a chord change it fits (the tool chooses the chords from the
masks: "up a fourth, 2 beats" plays e.g. C → F, two beats each); edit the steps on a grid
(16ths per bar, velocity letters), the masks and the weight; mute and solo the instruments;
keep the edits on the device; export them as the library's data so they go into the repo.

*Decisions (locked):*
- A real screen with its own address (`#/…`, navStore as Task 36), lazy-loaded, reached from a
  quiet link (Tietoa, or a hidden gesture): not in the bottom navigation.
- It plays through the app's own arranger and bands, so what is heard is what a song plays.
- Export: copy to the clipboard or download a file in the exact format Task 55 reads; no server.
- `ux-patterns.md` gets a short section for it first. It may be denser than a child's screen
  (the user is the reader), but keeps the app's components and touch sizes; it works on the
  phone, where the sound is judged.

*Decide during the task:* the entry point; how the step grid looks on a phone (one instrument at
a time, a bar per row); whether the tool can also play a whole test song with the pick (to hear
the variation choice, not only one pattern); the language of its labels (texts still go through
`fi.ts`).

*Out of scope:* new patterns (Task 60); a child's view (later, M11); undo history beyond "reset
this pattern".

*Done when:* on the phone, the user opens Disko-pop's verse bass, hears its pattern loop over a
fitting change, edits a step and a mask, hears the change at once, and exports a file that,
put into the repo, makes the app play the edit.

---

## Task 62: Soitto plays without clicks — a light player view, a 12-row sheet window

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (built 2026-12-09: player.ts position as a transient value (subscribePosition), lookahead 500 ms / 25 ms; SheetRow static and memoized; PlayCursor: one tint, one SVG ball (WAAPI hop), one light, moved by transform; ChordSheet window of ≤ 12 rows via a CSS-variable transform; CountIn its own component; old ball keyframes removed.) Was: pending (the user, 2026-12-09: "when playing, the engine or page view is not optimised …
the sound clicks and breaks"; "3 verses, like 20 rows visible at once, that's just too much
information. There should be 12 rows max … 6 new rows visible below the cursor"; "do web research
and find a simple optimized efficient way … perhaps the cursor could be simply some svg. Really
need to save cpu for audio")
Epic: M6

*Decisions (locked):* the rules in `docs/dev/player-performance.md` (research 2026-12-09):
Sequencer lookahead 500 ms, interval 25 ms; the beat position is a transient value outside React
(the player's own subscribe for position, no screen re-render per beat); the sheet renders only
when the song or style changes; one cursor over the sheet (bar tint, SVG ball, beat light) moved
with transform and the Web Animations API; the window glides with a transform, not
scrollIntoView. The window: `ux-patterns.md` § Soitto.

*Done when:* on the phone, a whole song with three verses plays with no clicks, also with the
ball; the sheet shows at most 12 rows, 6 ahead of the playing row; the three marker looks still
work.

---

## Task 63: The style panel on Soitto fits the screen — small square pads, no scroll, no hint line

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (built 2026-12-10: StylePanel.tsx a 4-column grid of h-12 pads, small capitals, tinted by family (familyOf in styles.ts: dancepop pink, nordic green, band blue), the chosen one full colour with the white ring; no hint line, no scroll; ux-patterns §4 Soitto rewritten first, sources saved: style-nng-glanceable-fonts, style-stanford-all-caps, pad-ableton-push2-colors.) Was pending (the user, 2026-12-10: "the style switcher while playing is kinda horrible … it
wastes lot of space and can not fit to the screen. also the selected rhythm special font
description is just useless confusing extra. i suggest slight colouring to make difference in
the buttons, small text in capital and almost square buttons, no scroll, more rows")
Epic: M6. Replaces Task 41's pad grid on Soitto.

*Goal:* every style of the time signature fits in the panel at once, no sideways scroll: almost
square pads, the style name in small capitals, more rows as needed; a slight colour per pad (or
per group: dance band, other) so they are told apart; the chosen one clearly marked. The hint
line in the handwriting font goes.

*Decisions (locked):* the user's list above. ux-patterns §4 Soitto (Style panel) is rewritten
first; research the pattern for a dense pad grid before styling (memory: research before
styling).

*Decide during the task:* the colours (from the theme, low contrast between unchosen pads), how
the chosen pad shows (fill, ring), how many columns fit a phone.

*Done when:* on the phone, opening Tyyli on Soitto shows every style at once with the sheet still
partly in view; a tap changes the style on the next beat as before.

---

## Task 64: Soitto keeps its header and bottom bar while playing

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (built 2026-12-10: revealed / focus removed from Soitto.tsx; ux-patterns §4 Soitto and N4.) Was pending (the user, 2026-12-10: "the nav change, hiding main nav or bottom nav also is not
worth it")
Epic: M6

*Goal:* the header and the song tabs stay on screen while the band plays; no tap-to-reveal. The
sheet window (Task 62) measures what is left.

*Files (likely):* `app/src/screens/Soitto.tsx` (`revealed`, `focus`), ux-patterns §4 Soitto
first.

---

## Task 65: The old band sounds better — processed samples and a master compressor, with an A/B page

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (built 2026-12-10: scripts/render-band-sounds.py processes the 76 files from sample-crate/band-raw/ (the originals, kept on the first run), each loudness-matched to its original; A/B set in app/demo/band-sounds/ (git-ignored), page /demo/band.html with A/B, master on/off and solo switches live; `--apply` writes over app/public/sounds and updates files.json. lib/audio/masterBus.ts: one compressor / limiter, now used by band.ts and funBand.ts.) Was pending (the user, 2026-12-10, picked suggestions 1 and 2: "the patterns we created sound
lot better than the old patterns … the sound quality is just not there. my guess is that the
effects or some mastering, slight reverb or such makes difference")
Epic: M2

*Goal:* the piano, the double bass and the acoustic kit (Hydrogen GMRockKit) go through the same
kind of offline processing as the dance band (`docs/audio/fun-sounds.md`), and the old band
plays through a master bus like the dance band's.

*Decisions (locked):*
- Effects are baked into the files offline (Python, pedalboard, as `scripts/render-fun-sounds.py`),
  no live effects but one: the phone's CPU stays for the sound (`docs/dev/player-performance.md`).
- Drums: light saturation, compression, a short room. Bass: compression, a lift around 800 Hz
  for a phone speaker. Piano: high-pass the mud, light compression, a little room (short: a long
  tail on every note smears quick chord changes).
- Live: one master compressor / limiter for the old band, as funBand.ts has (cheap).
- An A/B page (like `app/demo/fun.html`) plays the same bars raw and processed, so the user picks
  by ear on the phone before the processed files replace the old ones.

*Watch out:* the Task 54 store updates only the changed files (sha1 in files.json), so the new
files download once; the measured mix (`docs/audio/mix.md`, measure-samples.mjs) is redone for
the processed files; the download size stays near today's.

*Out of scope:* velocity layers, humanize, new patterns (later: epics.md § v2 Sound, M14).

---

## Task 66: Bug — on Firefox mobile the sounds start downloading only when play is tapped

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (built 2026-12-10: cause found in Firefox bug 1656847, docs/web/audio-firefox-decode-suspended.txt: decodeAudioData on a suspended AudioContext stays pending until the context runs, and the app opens with it suspended (no tap yet). context.ts now sends every decode (smplr and the dance band) to an OfflineAudioContext of the same sample rate; the first tap anywhere also resumes the context (unlockOnFirstTap, App.tsx).) Was pending (the user, 2026-12-10: "i again opened the web page on mobile firefox. and it
started downloading the samples only when i clicked on the play song round button. Thats too
late. When i open the page, samples should be downloaded.")
Epic: M2

*Goal:* opening the app on any screen starts the sound download and the band's decoding at
once; a play after that starts without "Ladataan soittimia", unless the files really are still
on their way.

*Today (Task 54):* App.tsx starts `startSoundSync()` and `getBand()` 300 ms after the first
paint; a song with dance styles decodes its instruments when it opens. So something on the phone
stops it. Find out what before fixing: does the sync run at all on Firefox Android (a thrown
error, the Cache API, the service worker of Task 58 serving an old app version)? Is what the
child sees on play the download or the decoding (`loadFun` of the dance instruments, the band's
own decode)? Does Firefox hold back work in a tab until the first tap (the AudioContext can't
start before a tap: decoding needs a context; check whether `getBand()` waits for one)?

*Done when:* on Firefox Android, open the app, wait on the song list until the sound icon's
ring is full, open a song, play: it starts at once.

---

## Task 67: Folk backing sounds — steel guitar, mandolin chop, a mellow wooden flute

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (built 2026-12-10: scripts/render-fun-sounds.py --acoustic renders, without
touching the dance band's files, steelgtr (preset 25), mandolin (GeneralUser has one: bank 16
preset 25), flute (73, low-passed at 5 kHz with a hall: a first take at "wooden"), plus piano,
upright, epwarm and 13 kit hits for the other M14 styles; +1.5 MB, fun/ now 3.46 MB. Strums:
ChordLane.strum spreads the notes (down on the beat, up off it, a little softer), so the
guitar plays from single notes. Skipped: the A/B page, a darker wooden flute, levels by ear:
Task 75.) Was draft (planned 2026-12-10 from the user's words: "i don't like fiddle on backing track.
nor banjo. mandolin or guitar will have to do. could also have wood irish flute, some mellow
flute sound arpeggios or something")
Epic: M14 (for Task 68); also M11 EtnoJourney. Narrows Task 13 for this style (accordion and
harmonium stay in Task 13).

*Goal:* three rendered instruments for the folk style, made the way the dance band's were
(`scripts/render-fun-sounds.py`, GeneralUser GS through TinySoundFont, effects baked in with
pedalboard): a steel-string guitar for boom-chuck strums (strum = notes spread a few ms, down and
up), a mandolin for short muted chops, a wooden flute for soft arpeggios (dark, breathy, short
room). An A/B page like `/demo/band.html` to pick by ear.

*Decide during the task:* which GeneralUser presets (steel guitar 25; mandolin, if GeneralUser
has one in its GS variation banks, else a bright steel guitar high up; flute 73, recorder 74 or
pan flute 75 made darker for the wooden flute); the size budget (M11); whether the strum is
rendered as whole chords or played from single notes.

*Out of scope:* fiddle and banjo (the user), the patterns (Task 68).

*Done when:* the user keeps one sound per role on the phone; files in `app/public/sounds/`
with `files.json`, rows in `docs/audio/sound-library.md`.

---

## Task 68: The folk style — guitar boom-chuck, mandolin chop, bass, flute arpeggios, with variations

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (built 2026-12-10: lib/styles/acoustic.ts FOLK, "Akustinen folk", 108 bpm, 4/4
only: double bass on 1 and 3 (root, fifth; walk-up and octave alternatives), strummed steel guitar
off the beat (boom-chuck, chuck-only and 8ths alternatives), mandolin chop on 2 and 4, brushes
and a soft kick; the flute's arpeggios only in the chorus and the intro. Opens EtnoJourney.
Skipped: the generator (Task 73), a 2/4 version.) Was draft (planned 2026-12-10)
Epic: M14 (v1.3); joins the EtnoJourney world later (M11)
Blocked by: Task 60, Task 67

*Goal:* the fourth M14 style, in the bluegrass and old-time spirit without fiddle or banjo
(the fiddle is the child's melody): `research/folk-patterns.md` § 2 for the guitar and mandolin
grids, bass on 1 and 3 with walk-ups into the next chord, the flute's arpeggios as a soft
counter-line; variations per part made with Task 60's generator and kept in the workbench.

*Decide during the task:* tempo range; whether the flute plays only in the chorus; 4/4 only or a
2/4 version.

*Done when:* the user keeps the style on the phone, played with a fiddle tune over it.

---

## Task 69: Chillhop — acoustic guitar, warm e-piano, round bass, soft drums

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (built 2026-12-10 in a straight run, the user: "complete the last tasks of the
epic in straightforward manner": lib/styles/acoustic.ts CHILL, 80 bpm, swung 16ths (swing16 0.6),
the lo-fi kit (lkick, lsnare, lhat: darker, taped renders), a warm e-piano render (epwarm: tine
EP through a low-pass, light saturation and chorus) in ninths, the double bass as the round bass,
the steel guitar picking chord notes (mostly silent in the verse, more in the chorus). Opens
IndieTrip. Skipped: the groove research (Task 77) and the generator (Task 73).) Was draft
(planned 2026-12-10 from the user's words: "chillhop. it should have acoustic
guitar warm epiano i think, round bass, yea soft drums calm and easy")
Epic: M14 (v1.3), the fifth style; opens the IndieTrip world (name open)
Blocked by: Task 60; Task 67 for the guitar

*Goal:* a calm chillhop style with variations like the other four: a slow, lazily swung beat
(soft kick, brushed or rim-shot snare, quiet hats), warm e-piano chords (sevenths and ninths), a
round, soft bass, an acoustic guitar picking or strumming lightly. Research its grooves the way
Task 59 does (memory: music-research-depth), make the variations with Task 60's generator, keep
them in the workbench.

*Decide during the task:* the sounds: the dance band's e-piano as it is or a warmer render; the
round bass (a softer render of the finger bass, or the double bass); soft drums (the processed
acoustic kit of Task 65 played softly, or a lo-fi render with tape-like filtering); the guitar from
Task 67; the tempo range and how much swing.

*Done when:* the user keeps the style on the phone, calm and easy to play along to.

---

## Task 70: Research — ready-made theory and voicing libraries (tonal, Strudel voicings, music21, Open Music Theory)

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (written 2026-12-10: docs/research/theory-libraries.md, repos/tonal.md, repos/strudel.md.
Recommendation: tonal (MIT) as a dependency: Voicing.sequence with templates, Scale.approaches,
Chord.fitNote replace voicing.ts, pianoVoicing and the half-step approach. Strudel: AGPL, iReal
scraped voicings, not used. music21: Python, offline only.) Was pending (the user, 2026-12-10: "no
gaps ... I dont want you to invent. there is ready made solutions out there, study them. then
implement")
Epic: M14 (v1.3); before Task 55

*Goal:* find how existing open code and open textbooks represent chords, scales, voicings and
voice leading, so our theory layer is taken from them, not invented. Study at least: tonal.js
(`@tonaljs/chord`, `@tonaljs/voicing`, `@tonaljs/voice-leading`, its voicing dictionaries),
Strudel's `voicing()` (its iReal-derived dictionaries: ireal, lefthand, triads, guidetones, and its
voice-leading choice), music21 (chord and voicing objects), the Open Music Theory textbook
(chord tones, non-chord tones and approach notes, voice leading rules, as citable text).

*Decisions (locked):* clones only through `scripts/repo-study.mjs` (data, never run); pages through
the web-research skill; notes in `docs/research/repos/<name>.md`; licence verdict per source (MIT
code may become a dependency; GPL/AGPL code is studied, its data copied only if the licence
allows, research README § Licence policy).

*Done when:* `docs/research/theory-libraries.md` compares them (data format, voicing algorithm,
voice-leading rule, licence) and recommends what we adopt: a dependency (e.g. tonal), data to copy
(e.g. a voicing dictionary), or an algorithm to port, with the exact files.

---

## Task 71: Research — open accompaniment generators: how they make chord-aware bass, comping and drums

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (written 2026-12-10: docs/research/accompaniment-generators.md, repos/jjazzlab.md,
repos/improvisor.md. Recommendation: patterns per chord length with weights and Impro-Visor's bass
role letters (B, C, S, A, N); chords as rhythm, voiced by tonal; JJSwing's recorded walking bass
and drum phrase databases (LGPL) ported for swing; Impro-Visor style files portable (GPL).)
Was pending (the user, 2026-12-10)
Epic: M14 (v1.3); before Task 55

*Goal:* read the code and docs of the open programs that already generate accompaniment from a
chord chart, and write down how each one represents a pattern, adapts it to the chord and its
length, leads into the next chord, varies repeats and places fills. At least: MMA (its voicing
modes, walking bass, `SeqRnd`, `RSkip`, `DupRoot`, fills; already cloned), JJazzLab (its
own swing / bossa generator "JJSwing", phrase adaptation to chord symbols), Impro-Visor (style
grammar: bass rules with approach notes, chord voicing, drum patterns), Accompy (saved pages), and
one machine-learning one if open (Magenta's accompaniment or drum models).

*Decisions (locked):* the same rules as Task 70 (repo-study, licences, notes per repo).

*Done when:* `docs/research/accompaniment-generators.md` gives, per program, its pattern data
format, its chord-adaptation algorithm (with file and function names), its variation and fill
mechanism, its licence; and recommends the data format and algorithms Task 55 takes over.

---

## Task 72: Research — open datasets of real accompaniment, measured for the three styles

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (written 2026-12-10: docs/research/accompaniment-data.md, repos/pop909.md, scripts
pop909-measure.mjs and jjswing-bass-measure.mjs, gmd-grid.mjs --triplets. POP909 (MIT) measured:
pop piano left hand root / fifth, no chromatic approach, the next root early 11–15%; right hand
broken chords. JJSwing walking lines: approach by half step ~31%, whole step above 14%, dominant
10%. GMD pop/soft gives the ballad groove; GMD jazz/swing is too busy to use.) Was pending (the
user, 2026-12-10)
Epic: M14 (v1.3); before Task 60

*Goal:* instead of writing grooves by hand, measure them from real playing, as Task 49 did with
the Groove MIDI Dataset: find open datasets with chord-annotated accompaniment (candidates: POP909
pop piano arrangements, Groove MIDI for drums, the Lakh / Slakh MIDI sets, iReal-style chart
corpora, jazz bass or comping transcriptions such as the Weimar Jazz Database or FiloBass), check
each licence, and measure what Task 60 needs: bass note choice per beat against the chord and the
next chord (root, chord tone, approach), comping rhythms per style, drum patterns and fill
placement per section.

*Decisions (locked):* licence first (research README); a dataset we may not ship from may still be
measured for statistics; scripts in `scripts/` (built-ins, or the sample-crate Python venv),
downloads in `sample-crate/` (git-ignored).

*Done when:* `docs/research/accompaniment-data.md` lists the datasets with licences and gives
measured tables per style (Disko-pop, pop ballad, swing) that Task 60 can turn into patterns.

---

## Task 81: Theory per role — bass passing notes from the last note, chord voice-leading leads, syncopation

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (built 2026-12-11 on the user's test of the world page: "not enough variation",
"chord voicing … so that the chords change variations can be chosen that do not have similar
direction of movement in the inner voices", "they must be calculated from the last note played
… C to G … C and E … F", "sometimes syncopated"): docs/patterns/theory.md. lib/theory/passing.ts
(P scale / H half step between the last note and the next root), voicing.ts Lead (near, common,
contrary, up, down; parallel fifths and octaves avoided), rhythm.ts (anticipation: synk3, synk;
T and N tie the next chord over the change). moves.ts lineAlts and leadAlts per chord change;
all eight lane styles use them (the old fixed approach endings A < > v ^ D left the move sets).
funEdits mergeAlts: the device's saved weights keep, the style's new options appear. Tests:
passing.test.ts, leading.test.ts, acoustic.test.ts.
Epic: M14

*Done when:* the user hears the passing lines, the voice-leading directions and the syncopations
on the world page and keeps the style defaults.

---

## Task 82: The theory book in TypeScript — loader, types and the rules as functions

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (built 2026-12-11: lib/theory/book/; the book itself: docs/theory-book/*.yaml)
Epic: M15

*Goal:* the app reads docs/theory-book/ (YAML, the source of truth) at build time, as typed data.
Small plain functions apply its rules:
- a role resolves to a note in context (the chord, the next chord, the key, the note before,
  the register);
- a bass line plus an ending makes a bar's notes;
- a voicing is chosen by its top tone;
- the book's constraints check a line.

These are what the generator (Task 85) combines. The existing passing.ts, voicing.ts and rhythm.ts
answer to the book's ids.
*Decisions (locked):*
- YAML stays the source; nothing is hand-copied into TS.
- Every option of one choice must give different notes on the test changes (C → G, Am → F,
  G → C); a test checks it.

*Decide during the task:* the YAML import (a Vite plugin with the `yaml` package, so tests and the
app read the same files).
*Done when:* unit tests show, on the test changes, the distinct notes of every bass ending, every
top-tone lead, the inversion walk-downs and the user's two bass rules. The app is unchanged.

---

## Task 85: The variation generator — the first, most common rules of the theory book

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (2026-12-11)
Epic: M15

*Goal:* for a style and part, candidates per slot (one instrument; the held bar, one common chord
change, or the last bar of a phrase), compiled from the theory book into the lane letters and
masks the arranger already plays. The first set only (variation-studio.md § 2):
- bass: the book's lines for the held bar; the endings own.root, own.fifth, next.early,
  pass.scale, pass.half into each common change; the end-of-phrase cut;
- chords: the comping rhythms; the top-tone leads top.keep, top.3, top.5 into each change (the
  arranger now voices a `top.*` lead with the book's voiceByTop);
- drums: thinning, ghost notes (where the lane has them), the end-of-phrase cut (new rule
  `endcut` in rhythm.yaml).
- measured (2026-12-12, the user: "need like 8 for each"): per drum the 12 most common bars of
  real drummers (drums.yaml from the Groove MIDI Dataset); per chord lane the 12 most common
  right-hand piano rhythms for the style's tempo (comping.yaml from POP909), struck chords on
  block lanes, broken chords on arpeggio lanes; on each change all six top-tone leads and the
  anticipation; bass approach notes on beat 4 (lib/theory/approach.ts).
*Decisions (locked):* the existing lane format (no new note format); generated on the device;
at most 16 candidates plus the lane's own bar per slot, eight shown per roll; identical ones dropped; a line tagged for
a style (two-feel for swing) only in that style, first.
*Files:* `app/src/lib/studio/generate.ts` (+ test), `lib/audio/arrange.ts`,
`lib/theory/book/voice.ts`, `lib/theory/voicing.ts` (AnyLead), `docs/theory-book/rhythm.yaml`.
*Later (own tasks, Task 88 onwards):* inversions and passing chords, suspensions and line
clichés, pedal points, the bass step turning into the root, walking bass, drum fills, arpeggio
shapes, swing curves, the Nordic metres (Task 84).

---

## Task 86: Style studio — build each part's band patterns on a desktop

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (2026-12-12)
Epic: M15

*Goal:* a desktop page (`#/studio`, outside the child's navigation, like Kuviopaja) where the
user builds the style library: per part (intro, A, B, C, D) a few band patterns, each one way to
play for every instrument, with how often each plays; optionally a pattern for one chord change.
Research: [variation-studio.md](research/variation-studio.md); layout: ux-patterns §4 Tyylistudio.
*Decisions (locked):*
- Band patterns, not per-instrument favourites (the user's call 2026-12-12): the arranger draws
  one band pattern per 4-bar phrase and every lane plays its part of it (`lib/styles/pick.ts`
  drawBand, `LanePattern.band`); a chord-change pattern has weight 9 on its change.
- Left: how-to, part, the patterns with play / edit / delete and the lab's 0–9 slider with share;
  middle: the selection, eight cards per instrument with ▶, S and Valitse, a dice per instrument;
  right: chord changes (define, clear).
- Every change is saved into this device's styles at once (no "use" button). Export / Import of
  one JSON (`lib/studio/file.ts`): the work plus the edits in the fun-edits.json format, whose
  lane letters are degrees and roles, so they fit every key. MIDI only later, as a listening
  export.
- Edit loads a pattern into the middle (my default; the user didn't choose).
*Files:* `app/src/screens/Studio.tsx`, `app/src/components/studio/`, `app/src/stores/studioStore.ts`,
`app/src/lib/studio/bands.ts`, `app/src/lib/studio/file.ts`, `lib/styles/pick.ts`, `lib/styles/fun.ts`,
`lib/audio/arrange.ts`, `lib/audio/patternLoop.ts`, route in `stores/navStore.ts` and `App.tsx`,
the link in Tietoa.
*Done when:* the user can build two or three patterns for a part of one style in a sitting, hear
them alternate in a song, and export the file.

---

## Task 90: Style choosing on one screen, with genre art

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: pending (2026-12-12)
Epic: M14

*Goal:* the user: "redesign the ux of style selection, its impossible to use, too long page, too
much extra page. and the lab buttons, they do not represent visually, graphically at all
different music styles ... search for free images, jpg png and svg ... impressive styles, with
lots of colours and strange vibe feelings related to each musical genre ... keep some UX and
visual usability according to current design rules".
Research: [style-picker.md](research/style-picker.md).
*Decisions (mine, for review):*
- The 4/4 styles (20) are split into families shown as a row of chips (Tanssi, Pop, Jazz,
  Folk, Chill); a family shows its styles as a 2-column grid of picture tiles, so one family
  fits about one screen (NN/g: an image grid shows about 4 items per screen, so 20 tiles would
  be five screens). The other time signatures (3–7 styles) show one grid without chips.
- Each tile: a photo in the family's two colours (duotone, made offline), the name in big bold
  white over a dark fade; the chosen tile has a thick ring and a check badge.
- A family's lab is a wide art banner over its grid, not a row of plain flask buttons.
- Per-part styles and the mixer go behind two quiet rows at the bottom, closed by default.
- Pictures: CC0 or public domain only, from sources that check licences (Wikimedia Commons,
  StockSnap, rawpixel public domain) found through Openverse; each one credited in
  `docs/design/art-sources.md`; small webp files in `app/public/art/`.
*Done when:* choosing a style takes one screen on a 360 px phone, each family looks different,
and every picture has its licence row.

---

## Task 91: Songbook research — where chord charts come from, and our songbook format

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (built 2026-12-13: docs/research/songbook-sources.md, docs/patterns/songbook-format.md; reader in app/src/lib/songbook/chart.ts)
Epic: M16

*Goal:* know where an agent can find chord changes for a song, how to turn them into bars, and
write the songbook format the app will read. Two research parts in one task, then one spec:
1. Sources and formats: where public chord charts live, what formats they use, what each
   gives (bars? time signature? sections?), and what we may take.
2. The format spec: our songbook format, written out in full with examples, and how a chart maps
   onto a song in the song list (the copy of Task 93).

*Already found (2026-12-13, saved in docs/web/):*
- ChordPro: chords inline over lyrics (no bars), but its `{start_of_grid}` section is a chord
  grid with one cell per beat, bar lines, repeats and voltas, and `{time: 3/4}` is a directive
  ([fmt-chordpro-grid](web/fmt-chordpro-grid.txt), [fmt-chordpro-cheatsheet](web/fmt-chordpro-cheatsheet.txt)).
  The closest public text format to ours.
- iReal Pro: charts in bars, rows of 16 cells, time signatures and sections; the `irealb://` URL
  is scrambled, but open parsers read it ([fmt-ireal-renderer](web/fmt-ireal-renderer.txt),
  [fmt-pyrealparser](web/fmt-pyrealparser.txt)). Users share playlists of standards on the
  iReal Pro forums (Jazz 1350 → 1400 → 1460): free to download into the app, but community-made
  charts of mostly copyrighted tunes with no reuse licence found, and the format is scrambled on
  purpose. Under our licence policy: not a source for our collections (a person may check a chord
  against one, nothing is copied). Checked 2026-12-13; read the forum's copyright thread if this
  is ever reconsidered.
- Datasets: ChoCo, 18 harmonic sources in JAMS (JSON) with timing, jazz (JAAH) and pop partitions,
  each with its own licence ([data-choco](web/data-choco.txt)); Chordonomicon, 666k user-made
  progressions in CSV, MIT stated, no bar timing ([data-chordonomicon](web/data-chordonomicon.txt)).
- Impro-Visor (GPL-2.0-or-later, already cloned in research/repos/improvisor, notes in
  docs/research/repos/improvisor.md): about 3,600 leadsheets (`.ls`, a plain-text format: meter,
  key, tempo, sections, one bar per `|`, chords per bar). `leadsheets/changes/` holds 73 changes
  for improvising (12-bar blues, minor blues, I Got Rhythm, Autumn Leaves, Blue Bossa …),
  `leadsheets/imaginary-book/` 2,600 songs incl. Christmas ones (Jingle Bells, Deck the Hall,
  Frosty, Let It Snow …; no Silent Night or Rudolph found). The format is close to what we need,
  and the changes are a ready source for Task 94. Check: whether the leadsheets carry the GPL
  of the program or their own terms, and that most "imaginary book" songs are in copyright (their
  chords as facts, the title, the source named).
- MMA (GPL, cloned in research/repos/mma): 72 example song files (`egs/`) with chords per bar.
- Tab sites (Ultimate Guitar and the like): chords over lyrics, no bar lines; their text and
  layout are theirs. Bar lengths can only be recovered from a score, a recording or a grid.
- Scores of public-domain songs: Sylvian joululaulu (nuotit.info, 12/8, saved as
  [xmas-nuotit-sylvian](web/xmas-nuotit-sylvian.txt)), Maa on niin kaunis (the Norwegian
  hymnal's score, 4/4).

*Decisions (locked):*
- Our own format, a JSON file per collection in the repo (suggested `app/src/lib/songbook/`
  or `app/public/songbook/`, decide during the task), with a format version.
- Bars are explicit. A bar's chords are written per beat (one slot per beat, as `Bar` in
  lib/song/song.ts), in a compact text a person can read and write, e.g. `"C . . . | G7 . C ."`
  (`.` = the chord before goes on), decide the exact syntax during the task.
- The format must hold, even where the app cannot play it yet: a time signature per song; a
  different time signature or a different number of beats in one bar; a 12/8 song; parts with
  names, the form (order of parts, repeats); key; tempo; the style to play it with (a StyleId
  or a fallback); per chart: original title, language, source URL(s), licence or the public
  domain reason, who adapted it and how (from a score, by ear), notes.
- No lyrics, no copied tab text.
*Decide during the task:*
- How the copy maps parts: our parts are intro, A, B, C, D, väli, väli 2, loppu; a chart's
  verse/chorus/bridge go where? What happens to an odd bar or a meter change today (kept in the
  collection, flattened or skipped in the copy, with a note)?
- Chord symbols: which spellings we accept (H/B in Finnish charts, slash chords, sus, add9,
  dim, ø) and how they map to lib/theory/chords.ts; what the copy does with a chord we lack.
- Import from text: can a ChordPro grid or a plain "chords per bar" line be pasted in and read?
  Can a tab (chords over lyrics) be used at all? Probably only with the user counting bars;
  write what would be needed, and add a draft task if it is worth it.
- Is ChordPro's grid itself good enough to be our format (`.cho` files), or our JSON with a
  ChordPro-grid-like bar string inside?
*Watch out:* licences (docs/research/README.md § Licence policy); a chart site's terms may forbid
copying even where chords are facts. Save every page relied on (web-research skill).
*Out of scope:* the UI (Task 93); writing the collections (Tasks 92, 94).
*Files (likely):* docs/research/songbook-sources.md (part 1), docs/patterns/songbook-format.md
(the spec, part 2, with a worked example), docs/patterns/README.md (index row).
*Done when:* both docs exist, the format has a version and a full example (a 4/4 song with two
parts and a repeat, a 3/4 song, a bar of different length), the mapping to the song list's copy
is written, and the review lists any draft tasks added to M16.

---

## Task 92: Joululaulut — the first collection, the four Christmas songs

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (built 2026-12-13: app/src/lib/songbook/collections/joululaulut.json, songbook.test.ts)
Epic: M16
Blocked by: Task 91 (the format)

*Goal:* a collection file "Joululaulut" with the four songs the IndieTrip Christmas styles were
made for, in the Task 91 format, each with the style it plays best with:
- Jouluyö — Silent Night (Gruber 1818, public domain), 3/4 (often 6/8), style `jouluyo`.
- Porokyyti — Rudolph the Red-Nosed Reindeer (Johnny Marks 1949, in copyright: chords and title
  only), 4/4, style `porokyyti`.
- Sylvian joululaulu (Collan 1855, public domain), 12/8, style `sylvia`. The score is saved
  ([xmas-nuotit-sylvian](web/xmas-nuotit-sylvian.txt); the PDF: nuotit.info/nuotit/Sylvian_joululaulu.pdf).
- Maa on niin kaunis (Silesian tune 1842, public domain), 4/4, style `maakaunis`. A score:
  kirken.no "Deilig er jorden" (the Norwegian hymnal, 4/4).
*Decisions (locked):* chords from scores where one exists (bars counted from the score), else
from at least two chord charts that agree, the sources named per song; the common key (C or G
for children, decide); no lyrics.
*Decide during the task:* the key for each (a child's singing range; the chart may say the
original key); intro and ending bars (from the score, or 2–4 bars of the last line); whether
Sylvian's 12/8 is written as 4 beats a bar (the app's 4/4 with the style's triplet grid) — note
it in the chart.
*Watch out:* Sylvian's song in Finnish charts may use H for B; check every chord against the
score. Titles are the songs' own Finnish names: "Jouluyö, juhlayö" (Silent Night), "Petteri
Punakuono" (Rudolph), "Sylvian joululaulu", "Maa on niin kaunis"; the original title is kept as
an alternative title. The style names (Jouluyö, Porokyyti) are not song titles.
*Out of scope:* the UI (Task 93).
*Files (likely):* the collection file (where Task 91 puts it), docs/patterns/sources.md (a row
per song with its source).
*Done when:* the file validates against the format (a unit test reads it and turns every song
into a song-list song), and each song, copied by hand into a song, plays with its style.

---

## Task 93: Collections on the song list — "Sointulappuja netistä", preview and copy

Status: done (2026-12-13, accepted in the user's review of all open tasks). Was: review (built 2026-12-13: screens/Kokoelmat.tsx, components/kokoelmat/, songStore.addSong, #/kokoelmat)
Epic: M16
Blocked by: Task 91, Task 92

*Goal:* on the song list (Laulut), an entry to the collections. It opens a page titled
"Sointulappuja netistä" (the user's words; the text goes to fi.ts marked new) that lists the
collections (Joululaulut first and only for now). A collection shows its songs; each song can be
previewed (its chords as the song sheet, and heard with its style) and copied into the song list.
*Decisions (locked):*
- A copy gets the chart's original name and is an ordinary song with its own id: changing its
  chords never changes the collection (the collection is read-only data in the app).
- Copying a song twice gives two songs (the second with a number after the name, as the import
  of M7 plans).
- The page follows ux-patterns: write the layout into docs/design/ux-patterns.md first; Lucide
  icons only (e.g. a book or library icon for the entry); the screen has a URL (M10).
- Each chart shows where it came from (source and licence line, small), and the page says the
  charts are taken from public sources on the internet.
*Decide during the task:* where the entry sits on Laulut (a button beside "new song", a row at
the end of the list); the preview: the player's sheet read-only, or a small sheet with a play
button; what the copy does with what the app cannot play yet (Task 91's mapping).
*Watch out:* the song store's migration (`version`) if the song gets a new field (e.g. where it
was copied from).
*Out of scope:* importing from a file or a pasted text (a later task if Task 91 finds it worth it).
*Files (likely):* app/src/screens/Laulut.tsx, a new screen (Songbook / Kokoelmat), the songbook
loader in app/src/lib/songbook/, the store action that adds a copy, fi.ts, docs/design/ux-patterns.md.
*Done when:* on the phone, Laulut → Sointulappuja netistä → Joululaulut → a song can be heard and
copied; the copy appears in the song list with the original name and plays; changing it leaves
the collection unchanged.
