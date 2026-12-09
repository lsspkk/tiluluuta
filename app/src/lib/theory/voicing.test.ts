import { describe, expect, it } from 'vitest'
import type { Chord } from './chords'
import { colourIntervals, voiceChord } from './voicing'

const C = { tonic: 0, mode: 'major' as const }
const Am = { tonic: 9, mode: 'minor' as const }
const ch = (root: number, quality: Chord['quality'] = 'maj'): Chord => ({ root, quality })

describe('style colours come from the key (Task 53)', () => {
  it('seventh: Am7, Fmaj7, G7 in C', () => {
    expect(colourIntervals(ch(9, 'min'), 'seventh', C)).toEqual([0, 3, 7, 10])
    expect(colourIntervals(ch(5), 'seventh', C)).toEqual([0, 4, 7, 11])
    expect(colourIntervals(ch(7), 'seventh', C)).toEqual([0, 4, 7, 10])
  })

  it('ninth is rootless, and leaves out a ♭9 (Em in C has no F♯)', () => {
    expect(colourIntervals(ch(9, 'min'), 'ninth', Am)).toEqual([3, 7, 10, 14]) // C E G B
    expect(colourIntervals(ch(4, 'min'), 'ninth', C)).toEqual([3, 7, 10]) // G B D
  })

  it('the child’s own 7th stays; dim and sus4 stay as entered', () => {
    expect(colourIntervals(ch(7, '7'), 'seventh', C)).toEqual([0, 4, 7, 10])
    expect(colourIntervals(ch(2, 'sus4'), 'ninth', C)).toEqual([0, 5, 7])
  })
})

describe('voice leading', () => {
  it('moves each chord to the nearest inversion', () => {
    const a = voiceChord(ch(9, 'min'), 'triad', C, null)
    const f = voiceChord(ch(5), 'triad', C, a)
    // Am (A C E) to F: C and A stay, E steps to F.
    const moved = f.reduce((s, n, i) => s + Math.abs(n - a[i]), 0)
    expect(moved).toBeLessThanOrEqual(2)
  })

  it('wide spreads root and fifth low, colours an octave up', () => {
    const v = voiceChord(ch(9, 'min'), 'wide', Am, null)
    expect(v[0]).toBe(57) // A3
    expect(v).toContain(64) // E4
    expect(v.at(-1)! - v[0]).toBeGreaterThanOrEqual(19)
  })
})
