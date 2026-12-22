import { describe, expect, it } from 'vitest'
import { fitBar, FULL_SIZE, splitSymbol } from './fitBar'

const s = (root: string, kind = '') => splitSymbol(root + kind, root)
/** A bar on a 360 px phone, about. */
const BAR = 82

describe('fitBar', () => {
  it('one or two short chords keep the full size and even beats', () => {
    for (const bar of [[s('C'), null, null, null], [s('A', 'm'), null, s('G', '7'), null]]) {
      const fit = fitBar(bar, BAR)
      expect(fit).toMatchObject({ size: FULL_SIZE, stretch: 100, stacked: false })
      expect(new Set(fit.beats).size).toBe(1)
    }
  })
  it('a long chord takes room from the empty beats before its letters shrink', () => {
    const fit = fitBar([s('C'), null, s('F', 'maj7'), null], BAR)
    expect(fit.size).toBeGreaterThanOrEqual(17)
    expect(fit.beats[2]).toBeGreaterThan(fit.beats[0])
  })
  it('a chord on every beat puts the kind under the root', () => {
    const fit = fitBar([s('F♯', 'm7'), s('H', '7'), s('E', 'm7'), s('A', '7')], BAR)
    expect(fit.stacked).toBe(true)
    expect(fit.size).toBeGreaterThanOrEqual(11)
  })
  it('the beats always fill the bar', () => {
    for (const bar of [[null, s('C'), null, s('G', 'm7♭5')], [s('F♯', 'm(maj7)/C♯'), s('H', '7sus4'), null], [null, null]])
      expect(fitBar(bar, BAR).beats.reduce((a, b) => a + b, 0)).toBeCloseTo(BAR)
  })
})

describe('splitSymbol', () => {
  it('m, dim and aug stay on the line, the rest is raised, the bass note comes down again', () => {
    const parts = (root: string, rest: string) => Object.values(splitSymbol(root + rest, root)).join(' | ')
    expect(['', 'm', '7', 'maj7', 'm7♭5', 'm(maj7)', 'dim7', '6/9', 'sus4', 'm7/C♯'].map((k) => parts('F♯', k))).toEqual([
      'F♯ |  |  | ', 'F♯ | m |  | ', 'F♯ |  | 7 | ', 'F♯ |  | maj7 | ', 'F♯ | m | 7♭5 | ', 'F♯ | m | (maj7) | ',
      'F♯ | dim | 7 | ', 'F♯ |  | 6/9 | ', 'F♯ |  | sus4 | ', 'F♯ | m | 7 | /C♯',
    ])
  })
})
