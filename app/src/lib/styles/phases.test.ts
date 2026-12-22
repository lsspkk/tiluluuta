import { describe, expect, it } from 'vitest'
import { drawPhases } from './phases'

const seq = (...xs: number[]) => {
  let i = 0
  return () => xs[i++ % xs.length]
}

describe('drawPhases', () => {
  it('frame parts are normal and draw nothing', () => {
    expect(drawPhases(['frame', 'A', 'frame'], seq(0.99))).toEqual(['normal', 'normal', 'normal'])
  })
  it('a departure is followed by normal for the hold', () => {
    expect(drawPhases(['A', 'A', 'A', 'A'], seq(0.1, 0.1, 0.1, 0.1))).toEqual(['rest', 'normal', 'normal', 'rest'])
  })
  it('a build is likelier before a chorus', () => {
    expect(drawPhases(['A', 'B'], seq(0.4, 0.99))).toEqual(['build', 'normal'])
    expect(drawPhases(['A', 'A'], seq(0.4, 0.99))).toEqual(['normal', 'normal'])
  })
})
