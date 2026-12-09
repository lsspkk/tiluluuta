# Research candidates

A study note, part of a market and literature review written by AI agents for Tiluluuta (see
[what this folder is](README.md#what-this-folder-is)): we looked at how others do it, then chose our own path.

**Status: plan, unverified** (2026-12-06). Written from memory at project start. **Every
licence, URL and claim below must be checked from the project's own files** (`repo-study.mjs`,
`webfetch.mjs`) before we rely on it; update the *Checked* column when you do.

## Accompaniment generators (the "band in a box" family)

| Name | What it is | Why study it | Licence (to verify) | Checked |
| ---- | ---------- | ------------ | ------------------- | ------- |
| **MMA — Musical MIDI Accompaniment** | Python CLI: a chord chart + a groove name → a MIDI file. Large library of grooves (rock, swing, bossa, waltz, polka…) with fills, intros, endings | **First study.** Its groove files are the closest thing to an open style library; it also runs on Ubuntu, so with FluidSynth it gives us a ready-made chart → MIDI → audio pipeline for reference listening | GPL (code and grooves?) | — |
| **Impro-Visor** | Java app for jazz improvisation practice; generates accompaniment from styles | Style format, how comping and walking bass are generated from chords | GPL | — |
| **JJazzLab** | Java backing-track app built on Yamaha-style files | How a modern open app models song structure, style parts (Main A/B, Fill, Intro, Ending) and variations | to check | — |
| infojunkie's iReal → MusicXML → MIDI tools | Converters that use MMA to play lead sheets | A web-adjacent pipeline around MMA; chart formats | to check | — |
| Yamaha SFF style format (docs, parsers) | The keyboard-arranger style format | The industry model of A/B variations, fills and chord-to-pattern transposition rules (NTR/NTT) | format docs only; style files themselves usually not free | — |

## Playback in the browser

| Name | What it is | Why study it | Licence (to verify) | Checked |
| ---- | ---------- | ------------ | ------------------- | ------- |
| SpessaSynth | SoundFont (SF2/SF3) + MIDI player in the browser, AudioWorklet | Full GM playback from a soundbank, on a phone? CPU and memory on mobile | Apache-2.0? | — |
| js-synthesizer | FluidSynth compiled to WASM | Same, with FluidSynth's sound | LGPL? | — |
| smplr | Small sample-instrument loader (pianos, soundfont instruments, drum machines) | Lightweight "few samples per instrument" path | MIT? | — |
| Tone.js | Web Audio framework: transport, scheduling, samplers | Look-ahead scheduling, `Tone.Sampler` pitch-shifting between sampled notes | MIT | — |
| WebAudioFont | Pre-converted GM instruments for Web Audio | Ready instrument set; check the licence carefully | GPL? | — |

## Soundbanks and samples

| Name | What | Licence (to verify) | Checked |
| ---- | ---- | ------------------- | ------- |
| FluidR3_GM | Classic full GM SoundFont (~140 MB) | MIT | — |
| GeneralUser GS | Compact GM SoundFont (~30 MB), well balanced | permissive custom licence | — |
| MuseScore General | MuseScore's GM SoundFont (SF3 version is small) | MIT | — |
| Salamander Grand Piano | Multi-sampled grand piano | CC-BY | — |
| VSCO 2 Community Edition | Orchestral samples | CC0 | — |
| Freesound | Single samples, per-sound licence; scales already has a finder for it (`../scales/scripts/find-drones.mjs`) | per sound | — |

## Pattern data

| Name | What | Licence (to verify) | Checked |
| ---- | ---- | ------------------- | ------- |
| Groove MIDI Dataset (Magenta) | Hours of real drummers' MIDI, labelled by style and tempo | CC-BY 4.0 | studied 2026-12-09 (Task 49): disco takes measured, [repos/groove-midi](repos/groove-midi.md) |
| Lakh MIDI Dataset | 170k MIDI files from the web | mixed / unknown per file — study only, never ship | — |

## UX references (ideas only, public pages)

iReal Pro, Band-in-a-Box, ChordPulse, GarageBand's Smart instruments and drummer, Chordbot.
Save their help pages with `webfetch.mjs`; take principles, not layouts.
