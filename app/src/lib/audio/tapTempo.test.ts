import { describe, expect, it } from 'vitest'
import { createTapTempo } from './tapTempo'

describe('tap tempo', () => {
  it('reports from the 4th tap, the average of the intervals', () => {
    const t = createTapTempo()
    expect(t.tap(0)).toBeNull()
    expect(t.tap(500)).toBeNull()
    expect(t.tap(1000)).toBeNull()
    expect(t.tap(1500)).toBe(120)
    expect(t.count()).toBe(4)
  })

  it('starts over after 2 s of silence', () => {
    const t = createTapTempo()
    ;[0, 600, 1200, 1800].forEach((ms) => t.tap(ms))
    expect(t.tap(5000)).toBeNull()
    expect(t.count()).toBe(1)
  })
})
