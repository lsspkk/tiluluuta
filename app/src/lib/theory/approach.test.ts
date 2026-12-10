import { describe, expect, it } from 'vitest'
import { approachNote } from './approach'

const C = { root: 0, quality: 'maj' as const }
const Am = { root: 9, quality: 'min' as const }
const inC = { tonic: 0, mode: 'major' as const }

describe('approachNote (tonal Scale.approaches)', () => {
  it('gives the half steps, the scale steps and the dominant around the target', () => {
    // Target C2 = MIDI 36, over C major.
    expect(approachNote('below', 36, C, inC)).toBe(35)
    expect(approachNote('above', 36, C, inC)).toBe(37)
    expect(approachNote('scaleBelow', 36, C, inC)).toBe(35)
    expect(approachNote('scaleAbove', 36, C, inC)).toBe(38)
    expect(approachNote('dominantAbove', 36, C, inC)).toBe(43)
  })

  it('takes the scale step from the chord scale in the key', () => {
    // Am in C: A aeolian; the scale step below A1 (33) is G (31).
    expect(approachNote('scaleBelow', 33, Am, inC)).toBe(31)
    expect(approachNote('scaleBelow', 33, Am, null)).toBe(31)
  })
})
