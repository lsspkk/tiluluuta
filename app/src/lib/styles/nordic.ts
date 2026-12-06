/**
 * Nordic dance patterns: Valssi (folk), Polska, Schottis / Jenkka.
 * Written by us from docs/patterns/recommended.md § Cards — Nordic dance patterns (our own writing,
 * GPL-3.0-or-later). Beats are quarter notes from the bar start; `len` in beats.
 * Short `len` = staccato, long = held (the human: long vs staccato matters, chords and bass).
 *
 * Listed in STYLES (styles.ts); traditional Finnish names in fi.ts.
 */
import { T } from '../texts/fi'
import type { Meter, SimpleBar } from './groove'
import type { StyleId } from './styles'

/** One bar of our own pattern plus its suggested tempo range (BPM, not used by the app yet). */
export interface PatternDef {
  id: StyleId
  name: string
  hint: string
  meter: Meter
  bpm: [number, number]
  bar: SimpleBar
}

export const NORDIC: PatternDef[] = [
  {
    // Bass held on 1, short soft chords on 2 and 3. (Card: alternate R / 5 per bar — needs
    // two-bar patterns; until then the root only.)
    id: 'pelimannivalssi',
    name: T.styles.pelimannivalssi,
    hint: T.styles.pelimannivalssiHint,
    meter: 3,
    bpm: [84, 100],
    bar: {
      drums: [
        { beat: 1, drum: 'hatPedal', vel: 35 },
        { beat: 2, drum: 'hatPedal', vel: 35 },
      ],
      bass: [{ beat: 0, len: 1.6, deg: 'R', vel: 95 }],
      piano: [
        { beat: 1, len: 0.35, vel: 58, top: 3 },
        { beat: 2, len: 0.35, vel: 52, top: 3 },
      ],
    },
  },
  {
    // Calm part: one long chord through the bar (harmonium-like), bass held.
    id: 'hidasvalssi',
    name: T.styles.hidasvalssi,
    hint: T.styles.hidasvalssiHint,
    meter: 3,
    bpm: [72, 92],
    bar: {
      drums: [],
      bass: [{ beat: 0, len: 2.8, deg: 'R', vel: 85 }],
      piano: [{ beat: 0, len: 2.9, vel: 62 }],
    },
  },
  {
    // Not a waltz: 1 and 3 lifted, 2 light; root held, short fifth on 3.
    id: 'polska',
    name: T.styles.polska,
    hint: T.styles.polskaHint,
    meter: 3,
    bpm: [100, 120],
    bar: {
      drums: [
        { beat: 0, drum: 'kick', vel: 70 },
        { beat: 2, drum: 'kick', vel: 60 },
      ],
      bass: [
        { beat: 0, len: 1.6, deg: 'R', vel: 100 },
        { beat: 2, len: 0.4, deg: '5', vel: 85 },
      ],
      piano: [
        { beat: 0, len: 0.45, vel: 85 },
        { beat: 1, len: 0.3, vel: 55, top: 2 },
        { beat: 2, len: 0.95, vel: 80 },
      ],
    },
  },
  {
    // Bouncy, staccato; bass R on 1, 5 on 3; chords on 2 and 4 with a soft pickup before 4.
    id: 'sottiisi',
    name: T.styles.sottiisi,
    hint: T.styles.sottiisiHint,
    meter: 4,
    bpm: [140, 155],
    bar: {
      drums: [
        { beat: 0, drum: 'kick', vel: 90 },
        { beat: 2, drum: 'kick', vel: 65 },
        { beat: 1, drum: 'stick', vel: 55 },
        { beat: 3, drum: 'stick', vel: 55 },
      ],
      bass: [
        { beat: 0, len: 0.45, deg: 'R', vel: 100 },
        { beat: 2, len: 0.45, deg: '5', vel: 88 },
      ],
      piano: [
        { beat: 1, len: 0.3, vel: 80 },
        { beat: 2.5, len: 0.2, vel: 50, top: 2 },
        { beat: 3, len: 0.3, vel: 78 },
      ],
    },
  },
  {
    // Jenkka = Finnish schottische: same shape, faster, crisper (shorter notes, no pickup).
    id: 'jenkka',
    name: T.styles.jenkka,
    hint: T.styles.jenkkaHint,
    meter: 4,
    bpm: [155, 170],
    bar: {
      drums: [
        { beat: 0, drum: 'kick', vel: 92 },
        { beat: 2, drum: 'kick', vel: 70 },
        { beat: 1, drum: 'stick', vel: 60 },
        { beat: 3, drum: 'stick', vel: 60 },
      ],
      bass: [
        { beat: 0, len: 0.35, deg: 'R', vel: 100 },
        { beat: 2, len: 0.35, deg: '5', vel: 90 },
      ],
      piano: [
        { beat: 1, len: 0.25, vel: 82 },
        { beat: 3, len: 0.25, vel: 80 },
      ],
    },
  },
]
