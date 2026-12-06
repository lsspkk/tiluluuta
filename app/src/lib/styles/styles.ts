/**
 * Song styles: one bar of drums, bass and piano, written by us as plain data. Each style belongs
 * to one time signature (`meter` = quarter-note beats per bar: 4/4, 3/4 or 2/4).
 * Positions and lengths are in beats (0 ≤ beat < meter). Swing "and" = 2/3 of a beat.
 * The arranger (lib/audio/arrange.ts) turns style × chord into notes.
 */
import { T } from '../texts/fi'
import { NORDIC } from './nordic'

/** Beats per bar; the beat is a quarter note. */
export type Meter = 2 | 3 | 4

export const METERS: Meter[] = [4, 3, 2]

export type StyleId =
  | 'pop' | 'rock' | 'balladi' | 'swing' | 'valssi' | 'kehtolaulu' | 'polkka' | 'marssi'
  | 'pelimannivalssi' | 'hidasvalssi' | 'polska' | 'sottiisi' | 'jenkka' // lib/styles/nordic.ts

export type DrumName = 'kick' | 'snare' | 'stick' | 'hat' | 'hatOpen' | 'hatPedal' | 'ride' | 'crash'

/** Bass note degree: root, fifth, octave, third, or a chromatic step into the next chord's root. */
export type BassDegree = 'R' | '5' | '8' | '3' | 'approach'

export interface DrumHit {
  beat: number
  drum: DrumName
  vel: number
}

export interface BassNote {
  beat: number
  len: number
  deg: BassDegree
  vel: number
}

export interface PianoHit {
  beat: number
  len: number
  vel: number
  /** Only the top `top` notes of the voicing (a lighter touch); all notes when omitted. */
  top?: number
}

export interface StyleDef {
  id: StyleId
  meter: Meter
  name: string
  /** One short line for the child, in Finnish. */
  hint: string
  drums: DrumHit[]
  bass: BassNote[]
  piano: PianoHit[]
}

const SWUNG = 2 / 3 // swung "and"

const eighths = (drum: DrumName, strong: number, weak: number): DrumHit[] =>
  [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].map((beat) => ({ beat, drum, vel: beat % 1 === 0 ? strong : weak }))

export const STYLES: StyleDef[] = [
  {
    id: 'pop',
    meter: 4,
    name: T.styles.pop,
    hint: T.styles.popHint,
    drums: [
      ...eighths('hat', 70, 45),
      { beat: 0, drum: 'kick', vel: 100 },
      { beat: 2, drum: 'kick', vel: 95 },
      { beat: 2.5, drum: 'kick', vel: 70 },
      { beat: 1, drum: 'snare', vel: 95 },
      { beat: 3, drum: 'snare', vel: 95 },
    ],
    bass: [
      { beat: 0, len: 1.4, deg: 'R', vel: 100 },
      { beat: 1.5, len: 0.4, deg: 'R', vel: 80 },
      { beat: 2, len: 1, deg: '5', vel: 90 },
      { beat: 3, len: 0.9, deg: '8', vel: 85 },
    ],
    piano: [
      { beat: 0, len: 1.4, vel: 80 },
      { beat: 1.5, len: 1, vel: 65, top: 2 },
      { beat: 2.5, len: 1.4, vel: 72 },
    ],
  },
  {
    id: 'rock',
    meter: 4,
    name: T.styles.rock,
    hint: T.styles.rockHint,
    drums: [
      ...eighths('hat', 90, 70),
      { beat: 0, drum: 'kick', vel: 115 },
      { beat: 0.5, drum: 'kick', vel: 90 },
      { beat: 2, drum: 'kick', vel: 115 },
      { beat: 2.5, drum: 'kick', vel: 90 },
      { beat: 1, drum: 'snare', vel: 120 },
      { beat: 3, drum: 'snare', vel: 120 },
    ],
    bass: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].map((beat) => ({ beat, len: 0.45, deg: 'R' as const, vel: beat % 1 ? 85 : 105 })),
    piano: [
      { beat: 0, len: 0.9, vel: 95 },
      { beat: 1.5, len: 0.4, vel: 80 },
      { beat: 2, len: 0.9, vel: 90 },
      { beat: 3.5, len: 0.4, vel: 80 },
    ],
  },
  {
    id: 'balladi',
    meter: 4,
    name: T.styles.balladi,
    hint: T.styles.balladiHint,
    drums: [
      { beat: 0, drum: 'kick', vel: 75 },
      { beat: 2.5, drum: 'kick', vel: 55 },
      { beat: 1, drum: 'stick', vel: 70 },
      { beat: 3, drum: 'stick', vel: 70 },
      { beat: 0, drum: 'hat', vel: 40 },
      { beat: 1, drum: 'hat', vel: 35 },
      { beat: 2, drum: 'hat', vel: 40 },
      { beat: 3, drum: 'hat', vel: 35 },
    ],
    bass: [
      { beat: 0, len: 1.9, deg: 'R', vel: 85 },
      { beat: 2, len: 1.9, deg: '5', vel: 75 },
    ],
    piano: [
      { beat: 0, len: 3.9, vel: 70 },
      { beat: 2, len: 1.9, vel: 50, top: 2 },
    ],
  },
  {
    id: 'swing',
    meter: 4,
    name: T.styles.swing,
    hint: T.styles.swingHint,
    drums: [
      { beat: 0, drum: 'ride', vel: 80 },
      { beat: 1, drum: 'ride', vel: 85 },
      { beat: 1 + SWUNG, drum: 'ride', vel: 60 },
      { beat: 2, drum: 'ride', vel: 80 },
      { beat: 3, drum: 'ride', vel: 85 },
      { beat: 3 + SWUNG, drum: 'ride', vel: 60 },
      { beat: 1, drum: 'hatPedal', vel: 70 },
      { beat: 3, drum: 'hatPedal', vel: 70 },
      { beat: 0, drum: 'kick', vel: 45 },
      { beat: 2, drum: 'kick', vel: 40 },
    ],
    bass: [
      { beat: 0, len: 0.9, deg: 'R', vel: 95 },
      { beat: 1, len: 0.9, deg: '3', vel: 85 },
      { beat: 2, len: 0.9, deg: '5', vel: 90 },
      { beat: 3, len: 0.9, deg: 'approach', vel: 85 },
    ],
    piano: [
      { beat: 0, len: 0.6, vel: 75 },
      { beat: 1 + SWUNG, len: 0.4, vel: 68 },
      { beat: 3, len: 0.5, vel: 60, top: 2 },
    ],
  },
  {
    id: 'valssi',
    meter: 3,
    name: T.styles.valssi,
    hint: T.styles.valssiHint,
    drums: [
      { beat: 0, drum: 'kick', vel: 90 },
      { beat: 1, drum: 'hat', vel: 60 },
      { beat: 2, drum: 'hat', vel: 55 },
      { beat: 1, drum: 'stick', vel: 50 },
      { beat: 2, drum: 'stick', vel: 45 },
    ],
    bass: [{ beat: 0, len: 0.9, deg: 'R', vel: 100 }],
    piano: [
      { beat: 1, len: 0.8, vel: 70 },
      { beat: 2, len: 0.8, vel: 65 },
    ],
  },
  {
    id: 'kehtolaulu',
    meter: 3,
    name: T.styles.kehtolaulu,
    hint: T.styles.kehtolauluHint,
    drums: [{ beat: 0, drum: 'hat', vel: 30 }],
    bass: [{ beat: 0, len: 2.9, deg: 'R', vel: 75 }],
    piano: [
      { beat: 0, len: 2.9, vel: 60 },
      { beat: 1, len: 0.9, vel: 45, top: 1 },
      { beat: 2, len: 0.9, vel: 45, top: 2 },
    ],
  },
  {
    id: 'polkka',
    meter: 2,
    name: T.styles.polkka,
    hint: T.styles.polkkaHint,
    drums: [
      { beat: 0, drum: 'kick', vel: 100 },
      { beat: 1, drum: 'kick', vel: 90 },
      { beat: 0.5, drum: 'snare', vel: 75 },
      { beat: 1.5, drum: 'snare', vel: 75 },
      { beat: 0.5, drum: 'hat', vel: 60 },
      { beat: 1.5, drum: 'hat', vel: 60 },
    ],
    bass: [
      { beat: 0, len: 0.45, deg: 'R', vel: 100 },
      { beat: 1, len: 0.45, deg: '5', vel: 90 },
    ],
    piano: [
      { beat: 0.5, len: 0.35, vel: 75 },
      { beat: 1.5, len: 0.35, vel: 75 },
    ],
  },
  {
    id: 'marssi',
    meter: 2,
    name: T.styles.marssi,
    hint: T.styles.marssiHint,
    drums: [
      { beat: 0, drum: 'kick', vel: 105 },
      { beat: 1, drum: 'kick', vel: 95 },
      { beat: 0, drum: 'snare', vel: 70 },
      { beat: 0.5, drum: 'snare', vel: 85 },
      { beat: 1.5, drum: 'snare', vel: 85 },
      { beat: 1.75, drum: 'snare', vel: 60 },
    ],
    bass: [
      { beat: 0, len: 0.8, deg: 'R', vel: 100 },
      { beat: 1, len: 0.8, deg: '5', vel: 90 },
    ],
    piano: [
      { beat: 0, len: 0.45, vel: 85 },
      { beat: 1, len: 0.45, vel: 80 },
    ],
  },
  ...NORDIC,
]

/** The styles of one time signature, in display order. */
export function stylesFor(meter: Meter): StyleDef[] {
  return STYLES.filter((s) => s.meter === meter)
}

/** The style with this id if it fits the meter, else the meter's first style. */
export function getStyle(id: StyleId, meter: Meter = 4): StyleDef {
  return STYLES.find((s) => s.id === id && s.meter === meter) ?? stylesFor(meter)[0]
}

/** Starting styles for a song in this meter: frame, A, B. */
export function defaultStyles(meter: Meter): { frame: StyleId; A: StyleId; B: StyleId } {
  if (meter === 3) return { frame: 'kehtolaulu', A: 'valssi', B: 'valssi' }
  if (meter === 2) return { frame: 'marssi', A: 'polkka', B: 'polkka' }
  return { frame: 'balladi', A: 'pop', B: 'pop' }
}

/** The held ending: one hit with a crash, everything rings for the whole bar. */
export function ending(meter: Meter): Pick<StyleDef, 'drums' | 'bass' | 'piano'> {
  return {
    drums: [
      { beat: 0, drum: 'crash', vel: 100 },
      { beat: 0, drum: 'kick', vel: 105 },
    ],
    bass: [{ beat: 0, len: meter, deg: 'R', vel: 100 }],
    piano: [{ beat: 0, len: meter, vel: 90 }],
  }
}

/** Count-in length in bars: two in 2/4, so there are always at least three clicks. */
export function countInBars(meter: Meter): number {
  return meter === 2 ? 2 : 1
}

/** The drummer's count-in clicks; `beat` counts from the start of the first count-in bar. */
export function countIn(meter: Meter): DrumHit[] {
  const beats = meter * countInBars(meter)
  return Array.from({ length: beats }, (_, beat) => ({ beat, drum: 'stick', vel: beat % meter === 0 ? 110 : 85 }))
}
