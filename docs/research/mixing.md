# Mixing the lane band: levels, space and effects (Task 100)

Status: research, applied 2026-12-13. Not authoritative: the band's levels live in
`app/src/lib/audio/funBand.ts` (LEVEL, DRUM_LEVEL), the samples' effects in
`scripts/render-fun-sounds.py`. The user (2026-12-13): "also mixing should be studied, cause
perhaps the samples need some effects again."

## 1. What the sources say

- Space: one shared space glues a band; engineers set up a short, a medium and a long reverb
  (about 0.7 s, 1.2 s and 5 s) and send each instrument to the one its job needs
  ([mix-musicradar-3-reverb](../web/mix-musicradar-3-reverb.txt)). Depth comes from one room at
  three planes: near (mostly early reflections, no pre-delay, high cut at 10 kHz), mid and far
  ([mix-sos-depth-field](../web/mix-sos-depth-field.txt)).
- Per instrument: little or no reverb on the bass and the kick, their low end turns to mud; more
  on the snare; a small room or hall on the piano; short reverbs on fast songs, longer on slow
  ones ([mix-yamaha-reverb-delay-2](../web/mix-yamaha-reverb-delay-2.txt)). Reverb returns are
  high-passed somewhere from 100 to 300 Hz.
- Kick and bass: the bass peaks 1.5–4 dB under the kick
  ([mix-reverb-kick-bass](../web/mix-reverb-kick-bass.txt)).
- Balance first: a static mix sets each part's level before any effect
  ([mix-avid-static-mix](../web/mix-avid-static-mix.txt)); judge balance by level-matched
  comparison, the ear adapts in minutes ([mix-masteringthemix-balance](../web/mix-masteringthemix-balance.txt)).
- Loudness is not peak level: equal-loudness balance needs a loudness measure
  ([mix-ward-reiss-equal-loudness](../web/mix-ward-reiss-equal-loudness.txt)).

## 2. How our band already follows it

Effects are baked into the samples offline (docs/audio/fun-sounds.md: the phone spends no CPU on
them). The melodic instruments share one short room (`ROOM`, room size 0.35) or, for the far
plane, one hall (`HALL`: strings, flute, supersaw, crash); the bass instruments (bass, upright,
tuba, synth basses) are dry. That is the three-reverb approach with two of the three.

The gap: the acoustic kit's kick, soft kick, hats and pedal hat were bone dry while everything
around them had a room, so the drums sat outside the band's space. Since Task 100 they get the
near plane of the same short room (`ambience()` in the script): the dry hit plus a room fed only
from above 400 Hz (kicks) or 2 kHz (hats), high cut at 10 kHz, so the low end stays dry.

## 3. Levels from measured loudness

Measured on each sample's middle note (the loudest 50 ms window of the first half second, after
the AAC encode), plus the band's level in dB. The reference is the piano: −7.9 dB × 0.5 = −14 dB.

| Instrument | Sample | Was | Now | Why |
| ---------- | ------ | --- | --- | --- |
| accordion (new) | −10.2 | 0.4 (−18 dB) | 0.6 (−14.6) | a comping instrument as loud as the piano |
| clarinet (new) | −5.4 | 0.4 (−13 dB) | 0.3 (−15.9) | the held top note a little under the comping |
| nylon (new) | −8.7 | 0.5 | 0.5 (−14.7) | as the piano |
| drivegtr (new) | −9.1 | 0.38 (−17.5) | 0.6 (−13.5) | the rock guitar leads its band |
| tuba (new) | −14.8 | 0.85 (−16.2) | 1.6 (−10.7) | the double bass is −9.0; the tuba swells, so a little under it |
| glock, glockhall | −16.3 | 0.3 (−26.8) | 0.8 (−18) | were 13 dB under the piano, near inaudible |
| warmpad | −17.9 | 0.35 (−27) | 0.79 (−20) | a pad sits under the comping, not 13 dB under it |

The kit pieces that got the room were re-measured and their levels moved by the change, so the
drum balance stays: akick +3.0 dB (0.9 → 0.64), kickSoft +2.7 (0.85 → 0.62), ahat −1.6
(0.45 → 0.54), ahatOpen +1.6 (0.4 → 0.33), hatPedal +2.2 (0.45 → 0.35).

These are first balances from numbers; the ear on the phone decides (history code `human-ear`).

## 4. Not done, for later

- A medium reverb (about 1.2 s) for the snare in ballads, as the three-reverb approach does.
- Panning: the samples are centred stereo; a small band spreads guitar and piano apart. The
  player has no panner per instrument yet (one StereoPannerNode per lane would cost little).
- The kick–bass peak rule checked per style with the velocities each style plays.
