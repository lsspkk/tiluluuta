/**
 * Song styles: one 4/4 bar of drums, bass and piano, written by us as plain data.
 * Positions and lengths are in beats (0 ≤ beat < 4). Swing "and" = 2/3 of a beat.
 * The arranger (lib/audio/arrange.ts) turns style × chord into notes.
 */
import { T } from '../texts/fi'

export type StyleId = 'pop' | 'rock' | 'balladi' | 'swing'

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
]

export function getStyle(id: StyleId): StyleDef {
  return STYLES.find((s) => s.id === id) ?? STYLES[0]
}

/** The held ending: one hit with a crash, everything rings for the whole bar. */
export const ENDING: Pick<StyleDef, 'drums' | 'bass' | 'piano'> = {
  drums: [
    { beat: 0, drum: 'crash', vel: 100 },
    { beat: 0, drum: 'kick', vel: 105 },
  ],
  bass: [{ beat: 0, len: 4, deg: 'R', vel: 100 }],
  piano: [{ beat: 0, len: 4, vel: 90 }],
}

/** One bar of count-in clicks before the song starts. */
export const COUNT_IN: DrumHit[] = [0, 1, 2, 3].map((beat) => ({ beat, drum: 'stick', vel: beat === 0 ? 110 : 85 }))
