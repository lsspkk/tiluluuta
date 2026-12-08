/**
 * Chord vocabulary: 12 roots × seven kinds (duuri, molli, 7, maj7, m7, dim, sus4).
 * Pure music theory, no audio, no React.
 */
import { T } from '../texts/fi'
import type { Key } from './key'

export type Quality = 'maj' | 'min' | '7' | 'maj7' | 'm7' | 'dim' | 'sus4'

export interface Chord {
  /** Pitch class 0..11, C = 0. */
  root: number
  quality: Quality
}

/**
 * Finnish / German names: H is the note a semitone below C, B is the one below H (B♭ in English).
 * Black keys are named by the key (Task 46, the user's rule): flats in a flat key, sharps in every
 * other key. B stays B in both; in a sharp key the black key under H is A♯.
 */
export const SHARP_NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'H'] as const
export const FLAT_NAMES = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B', 'H'] as const

/** Keys whose signature has flats: major F B E♭ A♭ D♭ G♭, minor Dm Gm Cm Fm B♭m E♭m. */
const FLAT_TONICS: Record<Key['mode'], number[]> = { major: [5, 10, 3, 8, 1, 6], minor: [2, 7, 0, 5, 10, 3] }

/** True when the key's signature has flats; no key (an empty song) uses sharps. */
export function usesFlats(key?: Key | null): boolean {
  return key != null && FLAT_TONICS[key.mode].includes(key.tonic)
}

/** The 12 note names, C first, spelled for the key. */
export function rootNames(key?: Key | null): readonly string[] {
  return usesFlats(key) ? FLAT_NAMES : SHARP_NAMES
}

export function rootName(root: number, key?: Key | null): string {
  return rootNames(key)[root]
}

export const QUALITIES: { id: Quality; label: string }[] = [
  { id: 'maj', label: T.qualities.maj },
  { id: 'min', label: T.qualities.min },
  { id: '7', label: '7' },
  { id: 'maj7', label: 'maj7' },
  { id: 'm7', label: 'm7' },
  { id: 'dim', label: 'dim' },
  { id: 'sus4', label: 'sus4' },
]

const INTERVALS: Record<Quality, number[]> = {
  maj: [0, 4, 7],
  min: [0, 3, 7],
  '7': [0, 4, 7, 10],
  maj7: [0, 4, 7, 11],
  m7: [0, 3, 7, 10],
  dim: [0, 3, 6],
  sus4: [0, 5, 7],
}

const SUFFIX: Record<Quality, string> = { maj: '', min: 'm', '7': '7', maj7: 'maj7', m7: 'm7', dim: 'dim', sus4: 'sus4' }

/** "C", "Am", "G7", "Fmaj7", "Hdim", "Dsus4"; black-key roots spelled for `key`. */
export function chordSymbol(chord: Chord, key?: Key | null): string {
  return rootName(chord.root, key) + SUFFIX[chord.quality]
}

/**
 * The scale a bass line uses over a chord, as 7 steps in semitones from the root (degree 1–7).
 * Degrees 3, 5 and 7 are the chord's own notes where it has them (sus4: the 4th stands in for 3).
 */
const SCALES: Record<Quality, number[]> = {
  maj: [0, 2, 4, 5, 7, 9, 11],
  min: [0, 2, 3, 5, 7, 8, 10],
  '7': [0, 2, 4, 5, 7, 9, 10],
  maj7: [0, 2, 4, 5, 7, 9, 11],
  m7: [0, 2, 3, 5, 7, 9, 10],
  dim: [0, 2, 3, 5, 6, 8, 9],
  sus4: [0, 2, 5, 5, 7, 9, 10],
}

export function scaleOf(chord: Chord): number[] {
  return SCALES[chord.quality]
}

/**
 * Close piano voicing: every chord tone placed in G3..F#4 (MIDI 55..66), sorted.
 * Keeping all chords in one window gives smooth voice leading for free.
 */
export function pianoVoicing(chord: Chord): number[] {
  return INTERVALS[chord.quality].map((i) => 55 + ((chord.root + i - 7 + 12) % 12)).sort((a, b) => a - b)
}

/**
 * The chord in root position for an arpeggio: the root in C4..B4 (MIDI 60..71), then the chord
 * notes upward, stacked for `range` octaves (MMA's Arpeggio Range; a fraction adds part of the
 * next octave, at least two notes, as MMA does).
 */
export function arpeggioNotes(chord: Chord, range = 1): number[] {
  const base = INTERVALS[chord.quality].map((i) => 60 + chord.root + i)
  const out: number[] = []
  const whole = Math.max(1, Math.floor(range))
  for (let o = 0; o < whole; o++) out.push(...base.map((n) => n + 12 * o))
  const part = range - Math.floor(range)
  if (part > 0 && range > 1) out.push(...base.slice(0, Math.max(2, Math.floor(base.length * part))).map((n) => n + 12 * whole))
  return out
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
