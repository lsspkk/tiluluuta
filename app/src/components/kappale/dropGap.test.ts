import { describe, expect, it } from 'vitest'
import { dropGap } from './dropGap'

const box = (left: number, top: number) => ({ left, top, right: left + 50, bottom: top + 50 })
// Two rows: blocks 0, 1 on the first, block 2 on the second.
const boxes = [box(0, 0), box(60, 0), box(0, 60)]
const area = { left: 0, top: 0, right: 200, bottom: 120 }

describe('dropGap', () => {
  it('lands before or after the nearest block', () => {
    expect(dropGap(boxes, area, 10, 20)).toBe(0)
    expect(dropGap(boxes, area, 40, 20)).toBe(1)
    expect(dropGap(boxes, area, 100, 20)).toBe(2)
    expect(dropGap(boxes, area, 45, 80)).toBe(3)
  })
  it('prefers the block on the same row', () => {
    expect(dropGap(boxes, area, 150, 70)).toBe(3)
  })
  it('does nothing outside the form', () => {
    expect(dropGap(boxes, area, 10, 300)).toBeNull()
  })
  it('an empty form takes the block as its first', () => {
    expect(dropGap([], area, 10, 10)).toBe(0)
  })
})
