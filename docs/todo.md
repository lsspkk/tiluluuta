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
