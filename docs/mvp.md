# MVP focus guide

Status: superseded (2026-12-20: the MVP is done, v1.0 2026-12-07; the app is in its refinement
phase, see CLAUDE.md). Kept as history. Was: built (rule) (2026-12-06), the user's call. While the
MVP was open, this file overrode every other plan doc. Read it before you plan or build any task. If a task, doc or idea pulls
away from this file, this file wins. The MVP epics are `M1`–`M6` in [`epics.md`](epics.md).

## The goal in one sentence

A child (or the user) makes a real song's backing track on a phone **in a few minutes**, and it
**sounds nice**. Two things only matter: **nice sound** and a **super simple, good-looking UI**.

## The MVP flow: the acceptance test

The MVP is done when this exact story works on a phone, start to finish:

1. Take a song of 16 bars: an **A part** (8 bars) and a **B part** (8 bars). Tap in the chords:
   root first, then the kind (duuri / molli / 7).
2. Make the frame parts with one tap each, from what's already there:
   - **Intro** = the last 4 chords of B (a one-tap "copy the end of B", length adjustable).
   - **Väli** (interlude between verses) = e.g. 2 bars (one tap: "copy the last 2 bars").
   - **Loppu** (ending) = one extra chord (the home chord, held).
3. The form becomes: `Intro · A · B · Väli · A · B · Loppu`. Built by tapping blocks in order.
4. **Save** it with a name. The name field is pre-filled with a **silly Finnish song name**
   (e.g. *"Hassu Hauki Hyppää"*, *"Luudan Lauantai"*); one tap gives another. Saved on the device.
5. Pick **three styles**: one for the frame (Intro / Väli / Loppu), one for **A**, one for **B**.
6. Press **play**. The band plays the whole form; the current chord is big on the screen.

Anything not needed for steps 1–6 is **not MVP**.

**Added by the user (2026-12-06):** a simple violin tuner (*Viritin*), reused from `../scales`.

## Strict rules

1. **Is it in the flow above?** No → write **one line** under the matching *v2* heading in
   [`epics.md`](epics.md) and move on. Don't build it, don't plan it, don't research it.
2. **Ready-made over home-made.** For sound, pick an existing library and an existing soundbank.
   Write our own code only where gluing is not enough.
3. **Defaults over questions.** Where a decision is open, pick the simplest sensible default,
   write it down in the task's *Decided myself*, and keep going. Ask the user only when the
   answer changes what gets built.
4. **One task per MVP epic is the target.** Big, whole slices that the user can test on the phone,
   not many small ones. Split only when one task would be too big to test in one sitting.
5. **No research rounds** except the time-boxed sound pick (M2). No repo studies, no pattern
   format essays. MMA, Impro-Visor and friends are v2.
6. **Docs stay small.** A task writes only the doc its *Done when* names. No new doc folders,
   no indexes for one file. The research rules in `CLAUDE.md` still apply to what we do fetch.
7. **Licences still decide.** Every shipped sound and pattern gets its row (`docs/audio/
   sound-library.md`, `docs/patterns/sources.md`) and, if the licence needs it, a credit line in
   the app. That is not optional, even in the MVP.
8. **The CLAUDE.md working rules stand**: the human verifies on the phone, the human commits,
   read before editing, one task at a time, stop at `review`.

## UI rules for the MVP

Read [`design/ux-principles.md`](design/ux-principles.md) as before; on top of that:

- **Few screens, few buttons.** The song list (*Kappaleet*), then inside a song the bottom bar
  *Soinnut* (parts and chords) · *Kappale* (name + form) · *Tyyli* (time signature + three styles)
  · *Soita* (play); plus *Viritin*. Tyyli split from Kappale on the user's call (2026-12-06).
  Fewer is better; don't add a fifth without a reason that's in the flow.
- **Big, colourful, obvious.** Each root note has its own colour everywhere it appears. Thumb-
  sized targets. Text short, in Finnish.
- **Good-looking from the first task.** Start from scales' theme; a task that adds a screen
  makes it look finished, not "styled later". Polish that is visible beats features that are not.
- **No settings screens.** Tempo is one control on Soitto. Everything else is a default.
- **Hear it on every tap**: a chord sounds when it is picked.

## Sound rules for the MVP

- **The score is MIDI-like note events** generated in the app from chords × style pattern.
- **The sound is one ready-made path**, picked in M2 by ear on a real phone from a short list:
  - **smplr** (MIT) — sampled instruments on Web Audio plus a sequencer with pattern chains;
    PD / CC0 / CC-BY sample sets. Likely the fastest path.
  - **SpessaSynth** (Apache-2.0) — SF2/SF3 SoundFont + MIDI synth in an AudioWorklet; full GM
    band from GeneralUser GS (free licence), trimmed to an SF3.
  - **Tone.js `Sampler`** (MIT) with our own permissive samples — fallback only.
  Licences checked 2026-12-06; the table and the pick procedure are in `todo.md` Task 3.
  **Picked 2026-12-06: smplr.** SpessaSynth is a v2 second engine (`epics.md` § v2 Sound).
  The app is GPL-3.0-or-later (decided 2026-12-06), so GPL sounds and code are allowed
  (GPLv2 only if "or later"). Still out: js-synthesizer, any CC-BY-SA sounds.
- **Four roles only**: drums, bass, chords (piano or guitar), and nothing else. A pad or melody
  is v2.
- **Sound files are fetched from the site** and cached by the browser. A download manager,
  OPFS, quotas and "free space" are v2.
- Must hold: no clicks, no drop-outs, starts after the first tap, works on iOS Safari and
  Android Chrome.

## Defaults taken for speed (the user may veto any)

| Question | MVP default |
| -------- | ----------- |
| UI language | Finnish only |
| Tuning | A=440, one constant |
| Chord names | Finnish: H and B (= B♭), the user's call 2026-12-06 |
| Bars and beats | 4/4, 3/4 or 2/4 per song (Task 6, the user's call), one chord per bar |
| Chord kinds | duuri, molli, 7 (maj7, m7, sus4, dim are v2) |
| Patterns | MMA grooves converted by a script, at least 3 per time signature (Task 9, the user's call 2026-12-06), plus our Nordic dances |
| App licence | Decided in M2 together with the sound pick, from the chosen library's and soundbank's licences |

## How a task is planned under this guide

`docs/prompts/next-task.md` and `finish-task.md` are used unchanged. When writing a task in
`todo.md` for an M epic: *Goal* names which step(s) of the MVP flow it makes work; *Out of scope*
points at the v2 heading; *Done when* is a thing the user does on the phone.
