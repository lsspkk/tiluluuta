import { describe, expect, it } from 'vitest'
import { layerOf, nextTake } from './layers'
import { drumSendOf, roomNoise, ROOMS, softClip } from './studio'

describe('layers (Task 151)', () => {
  it('a soft note plays the soft layer, a hard one the loud layer', () => {
    const three = ['soft', 'medium', 'loud']
    expect([0.2, 0.37, 0.5, 0.75, 0.76, 1].map((v) => layerOf(three, v))).toEqual(['soft', 'soft', 'medium', 'medium', 'loud', 'loud'])
    expect(layerOf(['only'], 0.1)).toBe('only')
  })
  it('takes play in turn', () => {
    expect([1, 2, 3, 4].map(() => nextTake('test', ['a', 'b', 'c']))).toEqual(['a', 'b', 'c', 'a'])
  })
})

describe('the studio (Tasks 153, 155)', () => {
  it('the clipper leaves silence silent and never passes its ceiling', () => {
    const curve = softClip(0.5)
    expect(curve[512]).toBeCloseTo(0)
    expect(Math.max(...curve)).toBeLessThanOrEqual(1)
  })
  it('the room is silent before it speaks, dies away, and its sides differ', () => {
    const [l, r] = [0, 1].map((s) => roomNoise(0.5, 0.02, 8000, 8000, s))
    const energy = (a: Float32Array) => a.reduce((sum, v) => sum + v * v, 0)
    expect(energy(l.subarray(0, 160))).toBe(0)
    expect(energy(l.subarray(160, 1000))).toBeGreaterThan(100 * energy(l.subarray(3000)))
    expect(l[500]).not.toBe(r[500])
  })
  it('no kick goes to the reverb', () => {
    expect(['kick', 'akick', 'kickSoft', 'lkick'].map((p) => drumSendOf(ROOMS.tanssi, p))).toEqual([0, 0, 0, 0])
  })
})
