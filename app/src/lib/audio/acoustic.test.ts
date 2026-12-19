import { describe, expect, it } from 'vitest'
import { ACOUSTIC, voiceOf } from './acoustic'

const g = ACOUSTIC.steelgtr

describe('acoustic voice (Task 124)', () => {
  it('is darker the softer the note, open at the recorded strength', () => {
    const soft = voiceOf(g, 57, 0.25, 0.5).cutoff!
    const mid = voiceOf(g, 57, 0.45, 0.5).cutoff!
    expect(soft).toBeLessThan(mid)
    expect(voiceOf(g, 57, 0.6, 0.5).cutoff).toBeNull()
  })

  it('detunes a few cents at random, and a hard low string starts sharp', () => {
    expect(Math.abs(voiceOf(g, 57, 0.5, 0).restCents)).toBeLessThanOrEqual(g.cents)
    const hardLow = voiceOf(g, 40, 0.9, 0.5)
    expect(hardLow.startCents).toBeGreaterThan(hardLow.restCents)
    const hardHigh = voiceOf(g, 64, 0.9, 0.5)
    expect(hardHigh.startCents).toBe(hardHigh.restCents)
  })

  it('spreads low strings left and high right, within the width', () => {
    expect(voiceOf(g, 40, 0.5, 0.5).pan).toBeLessThan(0)
    expect(voiceOf(g, 64, 0.5, 0.5).pan).toBeGreaterThan(0)
    expect(Math.abs(voiceOf(g, 84, 0.5, 0.5).pan)).toBeLessThanOrEqual(g.width)
  })
})
