import { describe, expect, it } from 'vitest'
import { playedTones, toneIntervals, KINDS, type Kind } from './kinds'
import { guitarVoicing } from './guitar'
import { colourIntervals } from './voicing'

const pcs = (notes: number[]) => new Set(notes.map((n) => n % 12))

describe('playedTones (Task 97)', () => {
  it('drops the 5th, then the root, from chords of five or more tones', () => {
    expect(playedTones(toneIntervals('13'))).toEqual([2, 4, 9, 10])
    expect(playedTones(toneIntervals('9'))).toEqual([0, 2, 4, 10])
    expect(playedTones(toneIntervals('m7b5'))).toEqual([0, 3, 6, 10])
  })
  it('gives every kind at most four tones in a voicing, its 3rd (or sus) and colour kept', () => {
    for (const kind of Object.keys(KINDS) as Kind[]) {
      const tones = colourIntervals({ root: 0, quality: kind }, 'triad', null)
      expect(tones.length).toBeLessThanOrEqual(4)
      const third = toneIntervals(kind).find((i) => i >= 2 && i <= 5)
      expect(tones).toContain(third)
    }
  })
})

describe('guitar shapes of the chart kinds (Task 97)', () => {
  it('play the colour tone the base shape lacks', () => {
    expect(pcs(guitarVoicing({ root: 0, quality: '9' }))).toContain(2)
    expect(pcs(guitarVoicing({ root: 7, quality: '6' }))).toContain(4)
    expect(pcs(guitarVoicing({ root: 9, quality: 'm7b5' }))).toContain(3)
  })
})
