import { describe, expect, it } from 'vitest'
import { anticipate, syncopations } from './rhythm'
import { voiceChord } from './voicing'

const C = { root: 0, quality: 'maj' as const }
const G = { root: 7, quality: 'maj' as const }
const F = { root: 5, quality: 'maj' as const }
const sum = (v: number[], prev: number[]) => v.reduce((s, n, i) => s + n - prev[i], 0)

describe('voice leading into the next chord', () => {
  const prev = voiceChord(C, 'triad', null, null)
  it('up and down move the voices in that direction, the top too', () => {
    const up = voiceChord(G, 'triad', null, prev, 'up')
    const down = voiceChord(G, 'triad', null, prev, 'down')
    expect(sum(up, prev)).toBeGreaterThan(0)
    expect(up.at(-1)!).toBeGreaterThanOrEqual(prev.at(-1)!)
    expect(sum(down, prev)).toBeLessThan(0)
  })
  it('contrary moves against the bass: bass C up to F, voices down', () => {
    const v = voiceChord(F, 'triad', null, prev, 'contrary', { from: 36, to: 41 })
    expect(sum(v, prev)).toBeLessThan(0)
  })
  it('common keeps the shared note where it is (G of C into G major)', () => {
    const v = voiceChord(G, 'triad', null, prev, 'common')
    const g = prev.find((n) => n % 12 === 7)!
    expect(v).toContain(g)
  })
})

describe('syncopation by anticipation', () => {
  it('moves the note on a strong beat an 8th early and leaves the beat silent', () => {
    expect(anticipate('1.......5.......', [2])).toBe('1.....5.........')
    expect(anticipate('x...x...x...x...', [1, 2, 3])).toBe('x.x...x...x.....')
  })
  it('offers only versions that differ', () => {
    expect(syncopations('a.a.a.a.a.a.a.a.')).toEqual([])
    expect(syncopations('1.......5.......').map((s) => s.id)).toEqual(['synk3'])
  })
})
