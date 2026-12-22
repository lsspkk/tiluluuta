# The studio sound: what was measured, what was chosen, why

Status: built (2026-12-22, Tasks 148, 149, 151, 152, 153, 155; waits for the user's review). Decides
which recordings and synths the band plays and how it is mixed. The version for reading, with a play
button per sound: `/sounds.html` on the dev server (`app/sounds.html`).

The user (2026-12-22): choose by reviews, not by ear tests ("i do not have time to test all
samples"); K-pop, Eurovision and similar first, Scandinavian and folk second, the rest third; mixer,
master and effects matter as much as samples; Python tools adjust the samples.

## What was wrong (measured, `scripts/sound-inventory.py`)

- Every drum of every kit, and every note, had one strength and one take.
- The supersaw had 60 harmonics, so C3 stopped at 8 kHz, and a low-pass at 7 kHz on top.
- Everything went dry into one limiter: side level −15 to −24 dB under the mid on the dance and pop
  styles, and Future bass peaked 2 dB over full scale.

The first bank as measured, 2026-12-22:

| Name | Samples | Length s | Side / mid | Top kHz | MB | MB decoded |
| --- | --- | --- | --- | --- | --- | --- |
| accordion | 17 notes 47-79, every 2 | 3.1 | -10 dB | 6.5 | 0.65 | 18.3 |
| bass | 10 notes 28-55, every 3 | 1.3 | mono | 0.7 | 0.14 | 2.2 |
| bass808 | 8 notes 28-49, every 3 | 1.6 | mono | 0.5 | 0.14 | 2.3 |
| brass | 11 notes 48-78, every 3 | 1.0 | -13 dB | 8.3 | 0.12 | 4.0 |
| celesta | 13 notes 60-96, every 3 | 1.8 | -16 dB | 1.5 | 0.25 | 8.3 |
| clarinet | 11 notes 50-89, every 4 | 4.0 | -8 dB | 3.3 | 0.55 | 15.6 |
| discobass | 10 notes 28-55, every 3 | 1.3 | mono | 0.8 | 0.14 | 2.2 |
| drivegtr | 11 notes 40-70, every 3 | 0.9 | -18 dB | 5.0 | 0.11 | 3.3 |
| elgtr | 37 notes 48-84, every 1 | 4.3 | -16 dB | 3.9 | 1.91 | 54.1 |
| epiano | 13 notes 48-84, every 3 | 1.5 | -21 dB | 0.7 | 0.25 | 6.8 |
| epwarm | 13 notes 48-84, every 3 | 1.7 | -22 dB | 0.6 | 0.29 | 7.8 |
| flute | 12 notes 60-93, every 3 | 1.4 | -13 dB | 2.4 | 0.18 | 6.0 |
| glock | 11 notes 67-97, every 3 | 1.6 | -13 dB | 6.2 | 0.19 | 6.1 |
| glockhall | 11 notes 67-97, every 3 | 2.1 | -5 dB | 6.9 | 0.26 | 8.7 |
| guitar | 10 notes 48-75, every 3 | 0.4 | -38 dB | 4.5 | 0.05 | 1.4 |
| junopad | 15 notes 40-82, every 3 | 3.4 | -19 dB | 4.6 | 0.64 | 18.1 |
| mandolin | 11 notes 55-85, every 3 | 0.4 | -19 dB | 6.1 | 0.06 | 1.6 |
| nylon | 13 notes 40-76, every 3 | 1.4 | -19 dB | 4.2 | 0.23 | 6.3 |
| piano | 18 notes 36-87, every 3 | 2.0 | -16 dB | 2.7 | 0.46 | 12.9 |
| pluck | 13 notes 48-84, every 3 | 1.1 | -11 dB | 11.1 | 0.15 | 5.1 |
| rockbass | 10 notes 28-55, every 3 | 1.5 | mono | 4.9 | 0.17 | 2.8 |
| rockcrunch | 12 notes 40-51, every 1 | 2.7 | -0 dB | 3.5 | 0.41 | 11.5 |
| rockgtr | 12 notes 40-51, every 1 | 2.7 | -0 dB | 4.6 | 0.41 | 11.5 |
| rockmute | 12 notes 40-51, every 1 | 0.5 | -0 dB | 3.9 | 0.08 | 2.1 |
| steelgtr | 45 notes 40-84, every 1 | 3.5 | -26 dB | 4.9 | 1.93 | 54.6 |
| strings | 13 notes 48-84, every 3 | 3.2 | -12 dB | 4.8 | 0.44 | 14.7 |
| supersaw | 13 notes 48-84, every 3 | 3.1 | -6 dB | 9.9 | 0.51 | 14.3 |
| synthbass | 10 notes 28-55, every 3 | 0.9 | mono | 1.5 | 0.10 | 1.6 |
| tuba | 10 notes 28-55, every 3 | 1.1 | mono | 1.4 | 0.12 | 1.9 |
| upright | 10 notes 28-55, every 3 | 1.5 | mono | 0.5 | 0.17 | 2.7 |
| voxpad | 13 notes 48-84, every 3 | 3.3 | -15 dB | 2.9 | 0.54 | 15.2 |
| warmpad | 15 notes 40-82, every 3 | 3.4 | -16 dB | 1.9 | 0.64 | 18.1 |
| kit chill | 10 pieces, 1 layer, 1 take | 0.6 | -19 dB | 6.0 | 0.10 | 2.3 |
| kit folk | 11 pieces, 1 layer, 1 take | 0.7 | -14 dB | 7.7 | 0.11 | 2.7 |
| kit jazz | 12 pieces, 1 layer, 1 take | 0.7 | -12 dB | 10.1 | 0.15 | 3.9 |
| kit pop | 13 pieces, 1 layer, 1 take | 0.8 | -15 dB | 11.3 | 0.15 | 3.8 |
| kit shared | 23 pieces, 1 layer, 1 take | 0.6 | -17 dB | 15.2 | 0.23 | 5.2 |

## What was chosen

| Sound | Source | For | Why |
| ----- | ------ | --- | --- |
| supersaw, pluck, synthbass, bass808, kick, clap | our synths, new | group 1 | full top, true stereo, a sub under a driven saw |
| pop and chill kits, snare, hats, crash, all brushes | Big Rusty Drums, CC0 | 1, 3 | most strengths and takes (kick 14 x 4, snare 10 x 4) |
| folk and jazz kits, pop's ride | Virtuosity Drums, CC0 | 2, 3 | a small kit in a real room, six microphones |
| strings, brass, flute | VSCO 2 CE, CC0 | 1, 2 | recorded sections; the old ones were General MIDI |
| piano | Salamander, CC BY 3.0 | all | KVR users rate it ([overview](../web/snd-kvr-piano-overview.txt), [shootout](../web/snd-kvr-piano-shootout.txt)) |
| upright | Smolken's double bass, CC0 | 2, 3 | two strengths, two takes, the finger noise |
| steel and nylon guitar, accordion, pads, amped guitars | kept | | recorded already, or made for a style by the user's ear |

No review compared the drum sets we may ship; what was recorded decided those. Not chosen, and why:
the table on `/sounds.html`.

## The mix and the master

`app/src/lib/audio/studio.ts`, one room per style family; numbers in `ROOMS`. From the engineers:
the kick straight to the master and the rest ducked, lows cut from every channel, the bass driven
for small speakers, shared hall and timed echo
([BTS, Sound On Sound](../web/mix-sos-bts-fake-love.txt)); master: subsonic cut, 250 Hz dip, air,
2:1 glue with a 30 ms attack, mono lows, clipper before limiter
([Violet](../web/master-violet-edm.txt), [Sage](../web/master-sage-edm-chain.txt)); folk polite
([SOS](../web/snd-sos-mix-eastern-folk.txt)). Not taken: their −6 to −9 LUFS. The app has no loudness
race to win, and the headroom keeps the drums' punch.

Measured on 20 styles rendered offline through the app's own player: −13 to −17 LUFS, the ballad
−19 and the lullaby −20; no peak over −3 dBFS. The dance and pop masters take 1 to 3 dB off the low
end, for the bass-boosted speaker.

## Can a phone carry it?

`fitStudio()` mixes two seconds of 32 voices once per device and keeps the result; under 5 times
real time the reverb and the echo are left out. The development computer: 17 times. No phone has been
measured. Only the kit a song plays is decoded, which keeps layered drums out of memory otherwise.
