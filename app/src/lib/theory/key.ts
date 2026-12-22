/**
 * Keys: find the song's key from its chord roots, and give each root its chord kind in that key.
 * Pure music theory, no audio, no React.
 */
import type { Quality } from './chords'

export type Mode = 'major' | 'minor'

export interface Key {
  /** Pitch class 0..11. */
  tonic: number
  mode: Mode
}

/** Kind of the chord on each scale step, by interval from the tonic. */
const DIATONIC: Record<Mode, Record<number, Quality>> = {
  // I ii iii IV V vi vii°
  major: { 0: 'maj', 2: 'min', 4: 'min', 5: 'maj', 7: 'maj', 9: 'min', 11: 'dim' },
  // i ii° III iv V (major: the dominant of harmonic minor) VI VII
  minor: { 0: 'min', 2: 'dim', 3: 'maj', 5: 'min', 7: 'maj', 8: 'maj', 10: 'maj' },
}

/** The chord kind a root gets in a key; roots outside the key are played major. */
export function qualityInKey(root: number, key: Key): Quality {
  return DIATONIC[key.mode][(root - key.tonic + 12) % 12] ?? 'maj'
}

/** The scale steps I–VII, semitones over the tonic (minor: natural, its V major as DIATONIC has it). */
const STEPS: Record<Mode, number[]> = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10] }

/** The key's own chord on scale step 1..7 (in C: 1 C, 2 Dm, 5 G). */
export function stepChord(key: Key, step: number): { root: number; quality: Quality } {
  const root = (key.tonic + STEPS[key.mode][step - 1]) % 12
  return { root, quality: qualityInKey(root, key) }
}

/**
 * Finds the key from the roots in song order. The first and last root are the strongest hints
 * (songs usually start and end on the home chord); every root that belongs to a key adds to it.
 * A tie goes to major.
 */
export function detectKey(roots: number[]): Key | null {
  if (roots.length === 0) return null
  const first = roots[0]
  const last = roots[roots.length - 1]
  let best: { key: Key; score: number } | null = null
  for (const mode of ['major', 'minor'] as Mode[]) {
    for (let tonic = 0; tonic < 12; tonic++) {
      const key = { tonic, mode }
      let score = roots.filter((r) => DIATONIC[mode][(r - tonic + 12) % 12] != null).length
      if (tonic === first) score += 3
      if (tonic === last) score += 3
      if (!best || score > best.score) best = { key, score }
    }
  }
  return best?.key ?? null
}

/** The home chord of a key. */
export function tonicChordQuality(key: Key): Quality {
  return key.mode === 'minor' ? 'min' : 'maj'
}
