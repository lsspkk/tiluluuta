/**
 * Degrees as the theory book writes them: Roman numerals from the major tonic (a minor key counts
 * from its relative major, as the app does), the case by the chord's quality, `b` and `#` in ASCII.
 * A change is `from-to` (V-I, vi-IV). Pure.
 */
import type { Key } from '../key'
import { pc, type BookChord } from './book'

const NUMERALS = ['I', 'bII', 'II', 'bIII', 'III', 'IV', '#IV', 'V', 'bVI', 'VI', 'bVII', 'VII']
const MINORISH = new Set(['min', 'm7', 'm6', 'm9', 'mmaj7', 'dim', 'dim7', 'm7b5'])

/** The pitch class the book's degrees count from. */
export const majorTonic = (key: Key) => pc(key.tonic + (key.mode === 'minor' ? 3 : 0))

export function degreeName(chord: BookChord, key: Key): string {
  const n = NUMERALS[pc(chord.root - majorTonic(key))]
  return MINORISH.has(chord.kind) ? n.toLowerCase() : n
}

export const changeName = (from: BookChord, to: BookChord, key: Key) => `${degreeName(from, key)}-${degreeName(to, key)}`

/**
 * A chord from a numeral: `V` in the key, `V/next` counted from the next chord's root. The kind is
 * `kind` when given, else major for an upper-case numeral and minor for a lower-case one.
 */
export function chordOfNumeral(numeral: string, key: Key, next: BookChord | null, kind?: string): BookChord {
  const [deg, rel] = numeral.split('/')
  const idx = NUMERALS.indexOf(deg.toUpperCase().replace(/^B/, 'b'))
  if (idx < 0) throw new Error(`theory book: unknown numeral '${numeral}'`)
  const from = rel === 'next' ? (next ? next.root : majorTonic(key)) : majorTonic(key)
  const upper = deg.replace(/^[b#]/, '')
  return { root: pc(from + idx), kind: kind ?? (upper === upper.toUpperCase() ? 'maj' : 'min') }
}
