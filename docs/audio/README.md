# Audio docs

Status: built in part (2026-12-07). How Tiluluuta makes sound. The engine is smplr (picked by ear,
Task 3); the arranger is `app/src/lib/audio/arrange.ts`, the band `band.ts`, the mix `mix.ts`.

| File (when it exists) | Contents |
| --------------------- | -------- |
| `engine-decision.md` | Epic R2's pick: which playback path, measured how, why |
| `architecture.md` | The built engine: clock and scheduling, voices, mixing, storage of banks |
| `mix.md` | How loud each instrument plays: measured sample loudness, the mixing rules from research, the child's levels |
| `sound-library.md` | Every soundbank and sample we ship or download: source, licence, credit line, size |
| `sound-library.md` § on the device | How the sound files are downloaded and kept: one Cache API entry per path, `files.json` with sha1, updates download only what changed (Task 54) |
| `listening-room.md` | The dev-only listening page `/listen.html`: a tab per topic, A / B, the JSON report Claude reads, how to add a topic |
| `fun-sounds.md` | Task 50 (plan): the fun band's sounds, rendered and processed offline by `scripts/render-fun-sounds.py` into `app/public/sounds/fun/` (GeneralUser GS, our synths, the 808 kit); demo at `app/demo/fun.html` |
| `quality-plan.md` | Epic M20: the bank measured, which sounds were chosen and why, the rooms and the master (`/sounds.html` is the readable version) |
| `rock-guitar-tone.md` | Task 161 (plan): Rock's distorted guitar from a dry guitar through our own amp in Python, double tracked |

## The idea in one screen

```
song (chords + form + style + instruments)
   │  pattern engine: style patterns × chords → note events (MIDI-like, in beats)
   ▼
note events ──▶ scheduler (Web Audio clock, look-ahead) ──▶ instrument voices ──▶ mix ──▶ speaker
                                                               ▲
                                    soundbanks downloaded once into device storage
```

MIDI (or a MIDI-like event list) is the **score**: small, easy to generate, easy to embed. The
**sound** is the open question:

| Path | Good | Worry |
| ---- | ---- | ----- |
| Browser's own synth / Web MIDI | nothing to download | no built-in GM synth in browsers; Web MIDI needs an external device |
| Plain Web Audio oscillators | tiny, instant | sounds like a toy |
| SoundFont synth in an AudioWorklet (SF2/SF3) | full GM band from one file | file size, CPU on cheap phones, quality varies by bank |
| Our own sample instruments (a few notes per instrument, pitch-shifted, per-bank download) | best quality per MB, full control | we curate every instrument; more work |

Likely outcome to test first: SoundFont path for breadth, our own sample sets for the four roles
that matter most (drums, bass, piano/guitar comping, one pad).

## Known constants (carried from scales)

- **Tuning reference**: scales uses A=442 everywhere (`A4_HZ`). For backing tracks the default is
  an Epic 0 decision; whatever it is, it lives in one constant.
- **No click at loop seams**: scales' engine has no crossfade; samples must loop cleanly.
- **A detuned recording needs a cents offset**, not just an integer root note.
- Mobile audio unlocks only after a user tap; iOS mutes Web Audio when the ring switch is on
  unless handled — test both.
