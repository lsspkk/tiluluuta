# The mix: how loud each instrument plays

Status: built (2026-12-07, Task 9). Decides the instrument volumes from measured sample loudness
and two published mixing findings, instead of guessing. Numbers come from
`scripts/measure-samples.mjs`, which writes `app/src/lib/audio/mix.gen.ts`. Trims by ear go into
`app/src/lib/audio/mix.ts` (`TRIM_DB`), one number per instrument.

## The rules (from research, nothing invented)

1. Drums, bass and chords about equally loud. De Man et al. measured real multitrack mixes by
   professional engineers: kick −13.2, snare −16.8, other drums −12.7, bass −9.5 LU against the
   whole mix, with no significant difference between them; only the lead (vocal, −2.7 LU) was
   louder. Summed, the drums are about −9.1 LU, the same as the bass
   ([mix-deman-ismir2014-loudness](../web/mix-deman-ismir2014-loudness.txt), Table 2 and § 4.2).
   Automatic mixing research starts from the same "equal loudness" idea
   ([mix-ward-reiss-equal-loudness](../web/mix-ward-reiss-equal-loudness.txt)).
2. The bass peak sits 1.5–4 dB under the kick (Maas, via
   [mix-reverb-kick-bass](../web/mix-reverb-kick-bass.txt)). We use 1.5 dB as a ceiling only.
3. Our lead is the child's own instrument, which is not in the mix, so nothing is left lower to
   make room for it.
4. Inside a style, the balance is MMA's own: each MMA track's `Volume` (pp .25 … ff 1.6) goes
   into the note velocities with MMA's formula (`vol × (0.6 × track + 0.4 × master)`, from
   `MMA/pat.py`). The groove author chose those balances.

## The method

1. Measure one note per instrument with ffmpeg's EBU R128 meter (ITU BS.1770, the same loudness
   measure De Man used): momentary max (400 ms) and true peak, mono, at full gain. Short samples
   are padded with 1 s of silence.
2. Typical velocity per role = the median of all notes in the MMA grooves (drums: kick, snare
   and hat notes).
3. Gain at that velocity the way smplr plays it: piano and drums (v/127)²; the Smolken bass
   follows its sfz `amp_velcurve` (p layer v/54 up to 1, m layer v/120, f layer (v/127)²).
4. Notes sounding together add as power: a piano triad is +10·log10(3) = +4.8 dB; the kit's
   kick + snare + hat are summed the same way.
5. Drums are the anchor (volume 100). Bass and piano get the volume that makes them equally
   loud, then the bass is pulled down if its peak would come closer than 1.5 dB to the kick's.
6. All three move down together to leave 4 dB under smplr's maximum (127) for the mixer's
   "loud" setting.

smplr squares the volume too, so d dB = volume × 10^(d/40).

## Measured (2026-12-07)

Momentary max LUFS / true peak dBFS at full gain:

| Sample | LUFS | Peak |
| ------ | ---- | ---- |
| kick (Hydrogen GM `Kick-Med`) | −20.1 | −0.7 |
| snare | −22.9 | −2.1 |
| closed hat | −22.6 | −4.9 |
| piano MP / MF (`Mp C3`, `MF C3`) | −9.0 / −8.8 | 0.1 |
| bass p / m / f (`pizz_g1_pa`, `_ma`, `_fa`) | −32.7 / −27.1 / −17.5 | −18.3 / −12.0 / −1.9 |

The rest of the kit is in `MEASURED` in `mix.gen.ts`. The piano layers are normalised (all
about −9 LUFS), so the piano gets louder only through smplr's velocity curve. The bass samples
are recorded about 18 dB quieter than the piano.

Typical velocity: drums 74, bass 90, piano 74. One unit at gain 1: drums −26.3, bass −29.6,
piano chord −13.6 LUFS. Result: drums 85, bass 101, piano 41 (bass peak rule cut 0.4 dB; all
three moved down 2.8 dB for headroom).

## What this does not cover

- The ear test that came before the measurement (Task 4, 2026-12-06) said the opposite: piano
  inaudible at volume 85, bass far too loud at 120. The measurement now gives the piano 41. One
  likely reason: the K-weighting in BS.1770 and small phone speakers both lose the double bass's
  40–60 Hz fundamental, so the bass is heard mostly through its overtones. If the phone test
  still disagrees, set `TRIM_DB` and write the result here.
- Two real reasons, found 2026-12-07: smplr 1.3's `Smolken` misread the bass sfz and stacked
  about 12 samples per note (fixed by `lib/audio/doubleBass.ts`, see sound-library.md), which made
  the bass far too loud and hid the piano. After that fix the user's phone test still wanted
  drums 6, bass 4, piano 6 on almost every style, so `TRIM_DB` is bass −3.8 dB (the whole gap on
  the bass, so the mixer keeps its +4 dB headroom). The measurement's single-sample bass
  assumption is right now; the remaining gap fits the K-weighting reason above.
- The drum kit keeps the Hydrogen GM kit's own balance between its drums; MMA's velocities
  assume a GM kit.
- Per-style loudness differences are left as MMA wrote them (a ballad is quieter than rock).

## The child's mixer

`mix.ts` gives each instrument a level 0–10 (a slider on Tyyli, Task 20): 5 is the measured
balance, each step below is −3 dB (1 = −12 dB), each step above +0.8 dB up to the +4 dB
headroom, 0 is off.

## The studio (M20, 2026-12-22)

The band no longer goes straight to one limiter: `app/src/lib/audio/studio.ts` has buses, a room, an
echo and a master per style family. Reasons and measurements: [quality-plan.md](quality-plan.md).
