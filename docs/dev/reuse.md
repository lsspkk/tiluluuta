# Reuse map — what we take from the sibling projects

**Status: plan** (2026-12-06). Which pieces of `../scales` and `../downtempo` Tiluluuta reuses,
where they live there, and what they become here. Copy, don't import across repos: each copy is
ours to change. Read the original file in full before copying it.

Both repos are expected cloned in the parent folder of `tiluluuta/` (see the README):

| Repo | GitHub | Licence |
| ---- | ------ | ------- |
| `../scales` | https://github.com/lsspkk/scales | MIT (code); its audio samples have their own licences (`NOTICE.md`) |
| `../downtempo` | https://github.com/lsspkk/downtempo | AGPL-3.0 |

Licence note: both are by the same author, so the author can relicense their own code. Even so, a
copy from downtempo into Tiluluuta is marked in the commit/task as "from downtempo (same author)"
so the origin stays traceable. Third-party pieces inside either repo (samples, saved pages) keep
their own licences.

## From scales (`../scales/app/src/`)

| Piece | Where in scales | Becomes in Tiluluuta |
| ----- | --------------- | -------------------- |
| Stack and conventions | `app/package.json`, `vite.config.ts` (`VITE_BASE_PATH`), `docs/dev/react-instructions.md` | Epic 1 scaffold; conventions already copied to `docs/dev/react-instructions.md` |
| Note naming (letters, ♯/♭ choice, Finnish names, octaves) | `lib/musicScale.ts`, `lib/noteOctave.ts` (SPN inside, Finnish/Helmholtz octave names) | `lib/theory/notes.ts`: chord roots, spelling C♯ vs D♭ by key, the names on the chord buttons |
| Chord building | `lib/audio/chords.ts` | Starting point for `lib/theory/chords.ts` (root + quality → pitches) |
| Tuning maths | `lib/audio/tuning.ts` (`A4_HZ`, `hzToMidiAndCents`, `midiToNoteName`) | `lib/audio/tuning.ts`; A4 becomes a setting (Epic 0) |
| Live pitch detection | `lib/audio/tuner.ts` (pitchy/MPM, clarity gate, smoothing, hysteresis), `hooks/useMicPitch.ts` (mic graph) | Tuner screen, **and** the listening features below |
| Offline pitch detection | `lib/audio/pitchDetect.ts` (YIN, no browser imports), `scripts/detect-pitch.mjs` | Measuring the pitch of downloaded samples (Epic 5) |
| Sample playback engine | `lib/audio/audioService.ts`, `samples.ts`, `hooks/useAudio.ts`; docs `docs/audio/architecture.md` | Ideas for the voice graph; the backing engine itself is decided in Epic R2 |
| Sample-finding workshop | `scripts/find-drones.mjs` (Freesound CLI, never-fetch-twice records, audition page), `loop-sample.mjs`, `normalize-samples.mjs`; `docs/audio/finder.md`, `workflow.md` | Model for our soundbank/sample tools in Epic R2/5 |
| Licence record keeping | `NOTICE.md`, `docs/audio/sound-library.md`, in-app *Tietoa ja lisenssit* screen | `docs/audio/sound-library.md`, `docs/patterns/sources.md`, credits screen |
| Theme tokens, sticker controls, kid look | `lib/theme.ts`, `components/ui/sticker.ts`; `docs/design/theme.md` | Our theme (Epic 1/9) — same token approach, maybe a new palette |
| Task workflow | `docs/prompts/*`, `scripts/log-task.mjs`, `archive-done-tasks.mjs` | Already copied |
| GitHub Pages deploy | `.github/workflows/deploy-to-github-pages.yml` | Already copied, `/tiluluuta/` base, builds in CI |

## From downtempo (`../downtempo/`)

| Piece | Where in downtempo | Becomes in Tiluluuta |
| ----- | ------------------ | -------------------- |
| Tap tempo | `frontends/browser/src/ui/tempo/useTempoGoal.ts` (`tap()`: reset after 2 s idle, average of last 8 taps, follows from the 4th tap), `frontends/nicegui/tap_tempo.py` | "Napauta tempo" button on the player (Epic 3): the kid taps the beat, the band takes that tempo |
| Saved-web-page habit | `scripts/webfetch.py`, `docs/web/INDEX.md`, `CLAUDE.local.md` | `scripts/webfetch.mjs` (Node port) + rules in `CLAUDE.md`; UX articles copied to `docs/web/` |
| UX principles with sources | `docs/ux.md` | `docs/design/ux-principles.md`, rewritten for a child on a phone |
| Device storage in the browser | `frontends/browser/src/core/store.ts`, `download.ts`; `docs/browser-app.md` | Soundbank download + storage (Epic 5) |
| Tempo-change engine | Signalsmith Stretch (`docs/tempo-browser.md`) | Not needed for MIDI-driven playback; maybe for the "record yourself" idea |
| "Summaries first", "get the shape right" | `CLAUDE.md` | Same rules in our `CLAUDE.md` |

## Listening features (pitch detection used for music, not just tuning)

The scales tuner hears **one note at a time** (monophonic), which is what a violin, voice,
recorder or a bass line is. That opens features beyond a tuner (Epic 8):

- **Play a note, get a chord:** the kid plays or sings a note; the app offers the chords that
  contain it (in the song's key first) as big buttons.
- **Follow the player:** while the band waits on a part, the app listens and moves to the next
  chord when it hears a note that belongs to it (needs care: latency, wrong notes).
- **Record a bass line / melody:** play it on the violin; detected notes are quantised to the
  beat grid and played back by the band's bass or lead instrument.

Watch out: the tuner's smoothing and hysteresis are tuned for steady long notes; note-onset
detection for fast lines needs its own gate. Bow noise and room echo matter. The backing track
plays through the same phone speaker the mic listens to — headphones, or ducking the band while
listening, will be needed.
