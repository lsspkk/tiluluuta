/**
 * A second voice under a melodic line (Task 136, docs/theory-book/voicing.yaml sixths): two-voice
 * harmony by the old rules. Every note is a consonance with the main note: a sixth or a third
 * (the imperfect consonances, the sweet ones), a fifth when nothing else fits; never a second, a
 * fourth, a tritone or a seventh. It takes the chord's tones, and moves as little as it can from
 * its note before: when the main line passes on a non-chord tone and the old note still sounds
 * consonant, it holds (oblique motion). Pure.
 */
import type { Chord } from './chords'
import { chordPcs } from './chords'

const pc = (n: number) => ((n % 12) + 12) % 12

/** Semitones below the main note → preference (lower is better): sixths, then thirds, then the fifth. */
const CONSONANT: Record<number, number> = { 8: 0, 9: 0, 3: 1, 4: 1, 7: 2 }

/**
 * The second voice's MIDI note under `note`. `scale`: the chord's scale (pitch classes), for a
 * passing tone when no chord tone fits; `prev`: the second voice's note before, if any.
 */
export function secondBelow(note: number, chord: Chord, scale: ReadonlySet<number>, prev?: number): number {
  const tones = new Set(chordPcs(chord))
  const consonant = (m: number) => (note - m) in CONSONANT
  // The main line passes (a non-chord tone): the second voice holds if it still sounds sweet.
  if (prev !== undefined && !tones.has(pc(note)) && tones.has(pc(prev)) && consonant(prev)) return prev
  const pick = (ok: (m: number) => boolean) => {
    let best: number | undefined
    let score = Infinity
    for (const d of Object.keys(CONSONANT).map(Number)) {
      const m = note - d
      if (!ok(m)) continue
      const s = CONSONANT[d] + (prev === undefined ? 0 : Math.abs(m - prev) * 0.25)
      if (s < score) {
        best = m
        score = s
      }
    }
    return best
  }
  // Chord tones first; else a tone of the chord's scale a third or a sixth below; else the sixth.
  return pick((m) => tones.has(pc(m))) ?? pick((m) => scale.has(pc(m)) && note - m !== 7) ?? note - 9
}
