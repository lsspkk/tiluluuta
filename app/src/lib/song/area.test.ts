import { describe, expect, it } from 'vitest'
import type { Chord } from '../theory/chords'
import type { Bar } from './song'
import { barsText, copyArea, pasteAt, removeArea, repeatBar, tapArea } from './area'
import { readPasted } from './keyboardEntry'

const c = (root: number, quality: Chord['quality'] = 'maj', bass?: number): Chord => (bass == null ? { root, quality } : { root, quality, bass })
const bars: Bar[] = [[c(0), null, c(5), null], [null, null, null, null], [c(9, 'm7'), null, null, c(7, '7')], [c(10), null, null, c(11, 'dim')]]
const area = (anchor: number, to: number) => ({ anchor, to, open: false })

describe('area', () => {
  it('taps mark, extend, start again and clear', () => {
    const one = tapArea(null, 3)
    expect(one).toEqual({ anchor: 3, to: 3, open: true })
    const range = tapArea(one, 1)
    expect(range).toEqual({ anchor: 3, to: 1, open: false })
    expect(tapArea(range, 2)).toEqual({ anchor: 2, to: 2, open: true })
    expect(tapArea(one, 3)).toBeNull()
  })
  it('copies either way round, and a held first chord comes along', () => {
    expect(copyArea(bars, area(2, 1))).toEqual([[c(5), null, null, null], bars[2]])
    expect(copyArea(bars, area(3, 9))).toEqual([bars[3]])
    expect(copyArea(bars, area(4, 4))).toEqual([])
  })
  it('pastes over and past the end, in another meter, and leaves the source alone', () => {
    const before = JSON.stringify(bars)
    expect(pasteAt(bars, 3, [bars[0], bars[2]], 4)).toEqual([...bars.slice(0, 3), bars[0], bars[2]])
    expect(pasteAt([], 0, [bars[2]], 3)).toEqual([[c(9, 'm7'), null, null]])
    expect(pasteAt([], 5, [[c(0), null]], 4)).toEqual([[c(0), null, null, null]])
    expect(JSON.stringify(bars)).toBe(before)
  })
  it('removes and repeats', () => {
    expect(removeArea(bars, area(2, 1))).toEqual([bars[0], bars[3]])
    expect(repeatBar(bars, 4, 4)).toEqual([...bars, bars[3]])
    expect(repeatBar(bars, 0, 4)).toBeNull()
  })
  it('its text pastes back the same in the keyboard grid, with a slash bass and flats', () => {
    const all: Bar[] = [...bars, [c(3, 'm7b5', 10), null, null, c(1, '7b9')]]
    for (const key of [null, { tonic: 5, mode: 'major' as const }]) expect(readPasted(barsText(all, key), 4)).toEqual(all)
  })
})
