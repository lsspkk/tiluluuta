import { describe, expect, it } from 'vitest'
import { scoreSteps, smallChanges } from './score'
import { featuresOf, shapeOfSteps } from './features'

describe('features', () => {
  it('measure density, off-beats and the push', () => {
    const f = featuresOf('bass', shapeOfSteps('1.....1.....1.p.', 4, true))
    expect(f.density).toBe(1)
    expect(f.off8).toBe(0.5)
    expect(f.push).toBe(1)
    expect(f.root).toBe(1)
  })
})

describe('scores', () => {
  it('a bass with nothing on the chord change scores lower than one with the root there', () => {
    const on = scoreSteps('pop', { kind: 'bass' }, '1.......5.......')!
    const off = scoreSteps('pop', { kind: 'bass' }, '..1.....5.......')!
    expect(on.score).toBeGreaterThan(off.score)
    expect(off.rules.map((r) => r.id)).toContain('bass-no-downbeat')
  })
  it('stay within 0–9', () => {
    const s = scoreSteps('tanssi', { kind: 'chords' }, 'xxxxxxxxxxxxxxxx')!
    expect(s.score).toBeGreaterThanOrEqual(0)
    expect(s.score).toBeLessThanOrEqual(9)
  })
})

describe('smallChanges', () => {
  it('keep the length and the first hit, each one change with its rule', () => {
    const all = smallChanges('1.......5.......', 'bass')
    expect(all.map((f) => f.rule)).toEqual(['shift', 'push', 'pass'])
    for (const f of all) {
      expect(f.steps).toHaveLength(16)
      expect(f.steps[0]).toBe('1')
    }
    expect(all.find((f) => f.rule === 'pass')!.steps).toBe('1.......5.....P.')
  })
  it('never vary drums', () => {
    expect(smallChanges('x...x...x...x...', 'drum')).toEqual([])
  })
})
