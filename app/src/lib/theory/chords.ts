/**
 * Chord vocabulary for the MVP: 12 roots × three kinds (duuri, molli, 7).
 * Pure music theory, no audio, no React.
 */
import { T } from '../texts/fi'

export type Quality = 'maj' | 'min' | '7'

export interface Chord {
  /** Pitch class 0..11, C = 0. */
  root: number
  quality: Quality
}

/** Finnish / German names: H is the note a semitone below C, B is the one below H. */
export const ROOT_NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B', 'H'] as const

export const QUALITIES: { id: Quality; label: string }[] = [
  { id: 'maj', label: T.qualities.maj },
  { id: 'min', label: T.qualities.min },
  { id: '7', label: '7' },
]

const INTERVALS: Record<Quality, number[]> = {
  maj: [0, 4, 7],
  min: [0, 3, 7],
  '7': [0, 4, 7, 10],
}

/** "C", "Am", "G7". */
export function chordSymbol(chord: Chord): string {
  const suffix = chord.quality === 'min' ? 'm' : chord.quality === '7' ? '7' : ''
  return ROOT_NAMES[chord.root] + suffix
}

/** Interval in semitones from the root to the third. */
export function thirdOf(chord: Chord): number {
  return chord.quality === 'min' ? 3 : 4
}

/**
 * Close piano voicing: every chord tone placed in G3..F#4 (MIDI 55..66), sorted.
 * Keeping all chords in one window gives smooth voice leading for free.
 */
export function pianoVoicing(chord: Chord): number[] {
  return INTERVALS[chord.quality].map((i) => 55 + ((chord.root + i - 7 + 12) % 12)).sort((a, b) => a - b)
}

/** Bass root in E1..D#2 (MIDI 28..39), the lowest octave of a double bass. */
export function bassRoot(root: number): number {
  return 28 + ((root - 4 + 12) % 12)
}

/** Background and text colour per root: the same colour everywhere that root appears. */
export const ROOT_COLORS = [
  'bg-red-500 text-white',
  'bg-rose-400 text-white',
  'bg-orange-500 text-white',
  'bg-amber-400 text-ink',
  'bg-yellow-300 text-ink',
  'bg-lime-500 text-ink',
  'bg-emerald-500 text-white',
  'bg-teal-500 text-white',
  'bg-cyan-500 text-white',
  'bg-sky-500 text-white',
  'bg-indigo-500 text-white',
  'bg-purple-500 text-white',
] as const
