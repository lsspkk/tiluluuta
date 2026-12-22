import { describe, expect, it } from 'vitest'
import { secondBelow } from './sixths'

const C_MAJOR = new Set([0, 2, 4, 5, 7, 9, 11])
const A_HARMONIC = new Set([9, 11, 0, 2, 4, 5, 8])
const C = { root: 0, quality: 'maj' as const }
const E = { root: 4, quality: 'maj' as const }
const SWEET = [3, 4, 7, 8, 9]

describe('secondBelow', () => {
  it('takes a sixth on a chord tone first', () => {
    expect(secondBelow(76, C, C_MAJOR)).toBe(67) // E5 → G4
    expect(secondBelow(79, C, C_MAJOR)).toBe(76) // G5: the sixths B4 and B♭4 are no C tones; the third E5
  })
  it('never makes a second, a fourth, a tritone or a seventh with the main note', () => {
    for (let note = 60; note < 86; note++) for (const prev of [undefined, 55, 62, 67]) {
      const m = secondBelow(note, C, C_MAJOR, prev)
      expect(SWEET).toContain(note - m)
    }
  })
  it('uses the chord, not the key: over E major in A minor it plays G sharp, never G', () => {
    for (let note = 64; note < 84; note++) expect(((secondBelow(note, E, A_HARMONIC) % 12) + 12) % 12).not.toBe(7)
  })
  it('holds while the main line passes, when the held note stays sweet', () => {
    // C chord, the line steps E5 → F5 (a passing tone); the voice G4 under it: F5 − G4 = a seventh, so it moves.
    expect(secondBelow(77, C, C_MAJOR, 67)).not.toBe(67)
    // The line steps E5 → D5; the voice G4 under it: D5 − G4 = a fifth, held.
    expect(secondBelow(74, C, C_MAJOR, 67)).toBe(67)
  })
})
