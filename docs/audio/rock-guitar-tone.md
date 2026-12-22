# Rock guitar tone: our own amp in Python

Status: built (2026-12-21, Task 161; scripts/render-fun-sounds.py --rock, rockgtr and rockmute, 0.54 MB; voicing `powerkey`). Decides how Rock's distorted guitar is made, after the user:
"rock is a disaster, because of uninteresting poor quality of electric guitar", "dont select
something at random, do research. you can also use python effects or amplifier simulation and
mastering", "and then how to make midi rock sound good".

Why the old one fails: drivegtr is GeneralUser GS program 29, one note at a time, 0.6 s, its own
canned distortion. Each string is distorted alone, so a power chord never grinds the way a chord
through one amp does; and nothing of what makes a recorded rock guitar big (two takes, a cabinet,
filtering) is there.

## What the sources say

- An amp is four stages: preamp (gain, the distortion), tone stack (bass, mid, treble), power amp,
  cabinet ([gtr-arxiv-ddsp-amp](../web/gtr-arxiv-ddsp-amp.txt): several cascaded gain blocks,
  "pregain" before each nonlinear stage; trained on dry, unprocessed guitar).
- EQ, a waveshaper, a compressor and a cabinet can rival amp sims, but a bare waveshaper "will sound
  pretty bad": cut the lows before clipping (they turn to mud), then bring bass and highs back, cut
  some mids ([gtr-kvr-need-amp-sims](../web/gtr-kvr-need-amp-sims.txt)). The cabinet shapes the
  tone most; a cabinet IR is a static filter, so EQ resonances can stand in for one (no CC0 cabinet
  IR found). Oversample the clipping, or it aliases.
- Mix: high-pass from 80 Hz (up to 200), low-pass 6–10 kHz against fizz, mud under 300 Hz, box 300 Hz
  to 2 kHz, bite 2–4 kHz; a compressor up to 6 dB for sustained chords, slow attack and fast release
  for chugs; several light distortion stages, not one heavy one ([gtr-mtm-mix-distorted](../web/gtr-mtm-mix-distorted.txt)).
- Double tracking: the same part played twice, hard left and right, is the rock guitar wall
  ([gtr-neuraldsp-mix-electric](../web/gtr-neuraldsp-mix-electric.txt), [gtr-reverb-double-track](../web/gtr-reverb-double-track.txt));
  a fake double with a 60–100 ms stereo delay if only one take.
- MIDI guitar that sounds real: two layers through the same amp; harder notes brighter and more
  distorted; a little noise; one note harder, the next softer; not random velocity
  ([gtr-musicradar-11-software-guitar](../web/gtr-musicradar-11-software-guitar.txt), [gtr-pluginalliance-virtual-real](../web/gtr-pluginalliance-virtual-real.txt)).
- The band: the bass owns the low end, kick weight 70–100 Hz, snare 1–3 kHz, guitars must not mask
  the snare ([rock-izotope-6-tips-rock-roll](../web/rock-izotope-6-tips-rock-roll.txt)).

## Plan

1. Source: a dry (DI) electric guitar, as amp models are built on: FreePats FSBS Electric Guitar
   Direct, the unprocessed variant FreePats offer "if you want to use your own amplifier", CC0
   (docs/web/snd-freepats-clean-electric-guitar.txt). The jazz variant we have is already amped and
   has reverb and chorus baked in, which distortion would smear.
2. Power chords rendered whole (root, fifth, octave mixed dry, then one amp), one sample per root;
   a new voicing kind `single` plays only the root key, so the sample is the chord.
3. The amp in render-fun-sounds.py: high-pass 120 Hz and a mid push at 720 Hz (the screamer
   before the amp), three gain stages of tanh with 4× oversampling, a tone stack (low shelf,
   mid cut, high shelf), a cabinet as EQ (high-pass 80 Hz, a bump near 110 Hz, presence near 3 kHz,
   two low-passes at 5.5 kHz), a compressor, a short room.
4. Double tracked: two renders from different source samples and a few cents apart, one hard left,
   one hard right, baked into the stereo sample.
5. Two articulations: rockgtr (open, ringing) and rockmute (palm-muted: the DI low-passed and cut
   short before the amp), for the verse chug.
6. Listening room: a topic with the old drivegtr against rockgtr and rockmute.

## Built (2026-12-21)

As planned, with these choices: the normal-velocity layer of the bridge pickup; two takes from the
pack's round-robin recordings, -4 and +5 cents, 8 and 11 ms between strings, hard left and right;
preamp tanh(9x + 0.15) (asymmetric), then tanh(2.2x), then a soft clip, at 4x the sample rate,
low-passed between stages; tone stack +2 dB at 120 Hz, -2.5 dB at 500 Hz, +1.5 dB from 3.2 kHz; the
cabinet: high-pass 80 Hz, +3 dB at 110 Hz, +3 dB at 2.4 kHz, two low-passes at 5.5 kHz, -4 dB at
4.2 kHz; a compressor at -16 dB, 3:1. The palm mute: the DI low-passed at 1.1 kHz and decaying in
90 ms, a little less drive. 12 roots E2–Eb3, 2.8 s open and 0.48 s muted. Level 0.5 and 0.45, release
0.12 and 0.05 (funBand.ts): first guesses for the ear.

## Round 2 (2026-12-21): crunch and bass

The user: "still same thing also bass line sounds cheap". rockcrunch: the same chords at drive 2.5,
for the verse, so the parts differ in gain and rhythm, not in instrument. rockbass: Karoryfer
Growlybass (CC0), a Squier Jazz bass recorded direct for amp simulation, the forte layer; the lows
under 220 Hz clean, a parallel band from 220 Hz through tanh(4x) and a 4.5 kHz low-pass at 0.45, a
bump at 800 Hz and a 4:1 compressor (the bass keeps its low end clean, the grit in the mids:
rock-izotope-6-tips-rock-roll). The pack names notes an octave up; checked by pitch (E1 41 Hz).
