# The fun band's sounds (Task 50)

Status: built, 2026-12-09: the user picked four styles from the bench; played in the app by `app/src/lib/audio/funBand.ts` (Task 51)
(`app/demo/fun.html`). Once built (Task 51), the rows move to `sound-library.md`.

In one screen: every fun sound is a finished sample, rendered and processed offline by
`scripts/render-fun-sounds.py` into `app/public/sounds/fun/` (1.96 MB, 109 files). Effects
(compression, saturation, EQ, chorus, reverb) are baked in, so the phone spends no CPU on them;
the pump stays live, because it follows the kick. Three sources: the GeneralUser GS SoundFont for
the "real" instruments Disko-pop needs (bass guitar, e-piano, muted guitar, strings, brass), our
own synths rendered offline at a quality a phone could not run live (7-voice supersaw, pluck,
synth bass, 808 bass), and Hydrogen's TR-808 kit, processed.

Why a second round: the user on the first demo (live Web Audio synths, dry 808 samples):
Disko-pop "sounds like a toy"; "use the samples in disko pop"; "this kind of samples should go
through some effects"; and on how: "use some python tools and libraries ... run the samples
through them and then save them to this project". The first round's live-synth recipe (§ 4) is
kept for reference.

## 1. The sounds

| Folder | Source | How it is made (script tables INSTRUMENTS / DRUMS) | Licence | Files, size |
| ------ | ------ | ---------------------------------------------------- | ------- | ----------- |
| bass/ | GeneralUser GS preset 33 Finger Bass | TinySoundFont, every 3rd semitone E1–G3; saturation (8 dB), low-pass 5 kHz, +3 dB at 800 Hz so a phone speaker hears it, compressor 4:1 | GeneralUser GS License v2.0 ([lic-generaluser-gs](../web/lic-generaluser-gs.txt)) | 10, mono |
| epiano/ | GU 4 Tine Electric Piano | high-pass 140 Hz, chorus, glue compressor, room | GU | 13, stereo |
| guitar/ | GU 28 Muted Guitar | high-pass 220 Hz, +3 dB high shelf, compressor, chorus | GU | 10 |
| strings/ | GU 48 Fast Strings | held 2.6 s; high-pass, shelf, compressor, hall | GU | 13 |
| brass/ | GU 61 Brass Section | short; compressor 4:1, room | GU | 11 |
| supersaw/ | ours | 7 saws (centre in tune, ±5 / ±11 / ±18 cents, free phases, spread left to right), chorus, compressor, hall | ours (GPL-3.0-or-later) | 13 |
| pluck/ | ours | 2 saws ±7 cents + an octave saw, a falling low-pass (6.5 kHz → 0.5 kHz), saturation, room | ours | 13 |
| synthbass/ | ours | saw + square sub, 12 dB low-pass with a filter envelope, saturation 10 dB, 900 Hz lift | ours | 10, mono |
| bass808/ | ours | sine with a fast pitch drop, saturated 14 dB so the phone hears its harmonics | ours | 8, mono |
| drums/ | Hydrogen h2o808 ([lic-hydrogen-drums-license](../web/lic-hydrogen-drums-license.txt)) | kick (short, long) saturated, low shelf, click lift, compressed; clap brightened + room; snare saturated + short room; crash in a hall. The closed and open hat: GeneralUser GS TR-808 kit (program 25, notes 42 and 46), high-passed at 2.5 kHz (2026-12-12, `--hats`) | GPL-2.0 (modified: stays GPL; LICENSE copied) | 8 |
| drums/{pop,jazz,folk,chill}/ | GeneralUser GS kits Power 16, Standard 0, Room 8, Jazz 32, Brush 40 (2026-12-15, `--kits`, Task 109) | one kit per world, toms on notes 50, 47, 43; each world's chain (pop punchy, jazz room and gentle, folk natural with damped cymbals, chill lo-fi); every hit matched in RMS loudness to the shared hit it replaces. Why: `docs/theory-book/drum-sound.yaml` | GeneralUser GS License v2.0 | 45 |

Every file is trimmed below −60 dB and normalised to −3 dB peak (−5 dB for the 808 bass, −6 dB for
the pluck), because AAC adds up to 4 dB of overshoot (measured). Provenance for every folder:
`app/public/sounds/fun/README.md`; GeneralUser's licence text is copied there.

GeneralUser GS licence: "You may use GeneralUser GS without restriction for your own music
creation, private or commercial ... feel free to use it in your software projects, and to modify
the SoundFont bank or its packaging". Its author cannot vouch for every sample's origin, though
none came from commercial sets; Task 3 accepted it as "may ship in apps" (`docs/todo.md`
Task 3 table). Credit line for Tietoa: "GeneralUser GS by S. Christian Collins".

## 2. The tools

- TinySoundFont (Python package `tinysoundfont`, MIT) renders each SF2 note with the bank's own
  envelopes, filters and layers (GeneralUser relies on them). Installed without its `pyaudio`
  dependency, which only plays live; setup in the script's header.
- Spotify's pedalboard (GPL-3.0) for every effect; numpy for our synths; ffmpeg for AAC.
- Everything runs in `sample-crate/.venv` and writes only `app/public/sounds/fun/`. The result is
  the same on every run (fixed random seed).

## 3. Why these recipes

- Effects: saturation gives an 808 "a familiar tone when overdriven"
  ([fx-musicradar-drum-saturation](../web/fx-musicradar-drum-saturation.txt)) and adds "harmonic
  richness, warmth, and subtle compression" on drums ([fx-izotope-drum-bus](../web/fx-izotope-drum-bus.txt));
  a 909 Eurodance kick is short and the clap gets a wide reverb
  ([fun-attack-eurodisco](../web/fun-attack-eurodisco.txt)); 808 reverb kept low
  ([fx-sage-mix-drums](../web/fx-sage-mix-drums.txt)). Phones don't play the lowest octave
  ([syn-musicradar-bassline](../web/syn-musicradar-bassline.txt)): every bass gets harmonics
  (saturation) and a lift around 800–900 Hz.
- Disko-pop on samples: "the classic disco sound always sounds best played using a sample of a
  real bass" ([pat-musicradar-program-bassline](../web/pat-musicradar-program-bassline.txt)).
- Supersaw: "seven sawtooth waves stacked", detuned only until the saws can be heard apart
  ([syn-perfectcircuit-supersaw](../web/syn-perfectcircuit-supersaw.txt)). Offline it costs
  nothing, so all seven are there (round 1 had three, live).
- Pluck: filter and amp decay together ([syn-avid-trance-plucks](../web/syn-avid-trance-plucks.txt)).
- Synth bass: saw + sub an octave down, quick filter envelope
  ([syn-sos-usable-synth-bass](../web/syn-sos-usable-synth-bass.txt),
  [syn-musicradar-easy-bass](../web/syn-musicradar-easy-bass.txt)).
- 808 bass for the Jersey-club style: "a pitched 808 bass" ([pat-ni-jersey-club](../web/pat-ni-jersey-club.txt)).

## 4. Checked and not taken (both rounds)

| Candidate | Why not |
| --------- | ------- |
| smpldsnds `drum-machines` TR-808 (Michael Fischer, 1994) | "ABSOLUTELY FREE" but no licence ([lic-smpldsnds-tr808-txt](../web/lic-smpldsnds-tr808-txt.txt)) |
| smpldsnds LM-2, MFB-512, others | the same unproven "public domain" claim |
| smplr DrumAbuse | no licence |
| FluidR3_GM via smplr Soundfont | 2.4–3.9 MB per instrument, thin |
| jRhodes3d e-piano | samples CC BY-NC ([lic-jrhodes3d](../web/lic-jrhodes3d.txt)) |
| sfzinstruments CC0 synths / pads ([lic-sfzinstruments-synths](../web/lic-sfzinstruments-synths.txt)) | organ / bagpipe synths; the CC0 pad sets are 160–265 MB of atmospheric pads |
| Round 1: live Web Audio synth (3 saws, live filters) | "sounds like a toy" (the user); offline rendering is better and cheaper on the phone |

## 5. Fitting it into the app (for Task 51)

- One smplr `Sampler` per folder (the files are named by MIDI note; smplr pitch-shifts to the
  notes between, at most ±1 semitone), the drums one Sampler like today's kit. The demo's own
  little sampler shows the levels (`LEVEL`, `DRUM_LEVEL` in `app/demo/fun.ts`).
- The pump stays live: a gain on the music bus (bass and chords), dipped on each kick.
- The files join the sound manifest and the device store of Task 54 (per-file updates), so a
  re-render downloads only the files that changed.
- A style loads only its own folders: Disko-pop needs bass, guitar, e-piano, strings, brass and
  the drums (about 1 MB); Euroviisu supersaw, pluck, synth bass, drums; K-pop club 808 bass,
  e-piano, pluck, supersaw, drums.

## 6. What the user decides (Done when)

Listen to `/demo/fun.html` on the phone: three styles, verse, chorus, whole song. Yes / no per
style and per sound; a "no" names what is wrong (the sound, the groove, the mix), and the script
makes a new round in minutes.
