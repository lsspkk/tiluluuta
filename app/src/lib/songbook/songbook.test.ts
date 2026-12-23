import { describe, expect, it } from 'vitest'
import { readBars, readChord, readKey } from './chart'
import type { Chart } from './songbook'
import { appTime, breakOptions, checkCollection, chartBars, ownBreak, toSong, withBreak } from './songbook'
import { COLLECTIONS, SHIPPED } from './collections'
import { freeName, meterOf } from '../song/song'

describe('readChord', () => {
  it('reads roots in Finnish spelling and the kinds', () => {
    expect(readChord('H').chord).toEqual({ root: 11, quality: 'maj' })
    expect(readChord('Bb').chord).toEqual({ root: 10, quality: 'maj' })
    expect(readChord('F#m').chord).toEqual({ root: 6, quality: 'min' })
    expect(readChord('D#dim').chord).toEqual({ root: 3, quality: 'dim' })
    expect(readChord('Ebmaj7').chord).toEqual({ root: 3, quality: 'maj7' })
  })
  it('reads the chart kinds, a slash bass too', () => {
    expect(readChord('C6')).toEqual({ chord: { root: 0, quality: '6' }, exact: true })
    expect(readChord('Am7b5')).toEqual({ chord: { root: 9, quality: 'm7b5' }, exact: true })
    expect(readChord('C/E')).toEqual({ chord: { root: 0, quality: 'maj', bass: 4 }, exact: true })
  })
  it('refuses a bare B and unknown kinds', () => {
    expect(() => readChord('B')).toThrow()
    expect(() => readChord('Cxyz')).toThrow()
  })
  it('reads a key from its home chord', () => {
    expect(readKey('Am')).toEqual({ tonic: 9, mode: 'minor' })
    expect(readKey('D')).toEqual({ tonic: 2, mode: 'major' })
  })
})

describe('readBars', () => {
  it('reads beats, holds, a repeated bar and an odd bar', () => {
    const { bars } = readBars('| C . G7 . | % | (2/4) F . |')
    expect(bars).toHaveLength(3)
    expect(bars[0].slots).toEqual([{ root: 0, quality: 'maj' }, null, { root: 7, quality: '7' }, null])
    expect(bars[1].slots).toEqual(bars[0].slots)
    expect(bars[2]).toEqual({ slots: [{ root: 5, quality: 'maj' }, null], time: '2/4' })
  })
})

describe('the copy', () => {
  const chart: Chart = {
    id: 't', title: 'Testi', time: '12/8', key: 'Am', bpm: 60, style: 'sylvia',
    parts: { A: { bars: 'Am . . . | (6/8) E7 .' } }, form: ['A', 'A'],
    source: { licence: 'public domain', reason: '', urls: ['x'], method: 'score', adaptedBy: '' },
  }
  it('plays 12/8 as 4/4 and fits an odd bar', () => {
    expect(appTime('12/8')).toBe('4/4')
    const { parts, fitted } = chartBars(chart, 4)
    expect(fitted).toBe(true)
    expect(parts.A[1]).toEqual([{ root: 4, quality: '7' }, null, null, null])
    const song = toSong(chart)
    expect(song.time).toBe('4/4')
    expect(song.styles).toEqual({ frame: 'sylvia', A: 'sylvia', B: 'sylvia' })
    expect(song.key).toEqual({ tonic: 9, mode: 'minor' })
    expect(song.form).toEqual(['A', 'A'])
  })
  it('numbers a name that is taken', () => {
    expect(freeName('Jouluyö', [])).toBe('Jouluyö')
    expect(freeName('Jouluyö', ['Jouluyö', 'Jouluyö 2'])).toBe('Jouluyö 3')
  })
})

describe('bars between the verses (Task 177)', () => {
  const chart: Chart = {
    id: 't', title: 'Testi', time: '4/4', key: 'C', bpm: 100, style: 'pop',
    parts: { intro: { bars: 'C . . .' }, A: { bars: 'C . . .' }, B: { bars: 'F . . .' }, loppu: { bars: 'C . . .' } },
    breaks: { 1: 'G9 . . .', 2: 'F . . . | G13 . . .', 4: 'C . . . | F . . . | C . . . | G13 . . .' },
    form: ['intro', 'A', 'B', 'A', 'B', 'loppu'],
    source: { licence: 'public domain', reason: '', urls: ['x'], method: 'score', adaptedBy: '' },
  }
  const own: Chart = { ...chart, parts: { ...chart.parts, vali: { bars: 'C . . . | G . . .' } }, breaks: { 1: 'G9 . . .' }, form: ['A', 'vali', 'A', 'vali', 'loppu'] }
  it('puts the break between verses only, not before the first or the ending', () => {
    expect(breakOptions(chart)).toEqual([0, 1, 2, 4])
    expect(withBreak(chart, 0)).toBe(chart)
    for (const n of [1, 2, 4]) {
      const song = toSong(withBreak(chart, n))
      expect(song.form).toEqual(['intro', 'A', 'B', 'vali', 'A', 'B', 'loppu'])
      expect(song.parts.vali).toHaveLength(n)
    }
    expect(withBreak({ ...chart, form: ['A', 'A', 'A'] }, 1).form).toEqual(['A', 'vali', 'A', 'vali', 'A'])
  })
  it("offers the chart's own interlude, and takes it out for the others", () => {
    expect(ownBreak(own)).toBe(2)
    expect(breakOptions(own)).toEqual([0, 1, 2])
    expect(withBreak(own, 2)).toBe(own)
    expect(withBreak(own, 0).form).toEqual(['A', 'A', 'loppu'])
    expect(toSong(withBreak(own, 0)).parts.vali).toEqual([])
    expect(withBreak(own, 1).form).toEqual(['A', 'vali', 'A', 'loppu'])
  })
  it('gives no choice without breaks', () => expect(breakOptions({ ...chart, breaks: undefined })).toEqual([]))
})

describe('the shipped collections', () => {
  it('Joululaulut is there with its sixteen songs', () => {
    expect(COLLECTIONS.map((c) => c.id)).toContain('joululaulut')
    expect(COLLECTIONS.find((c) => c.id === 'joululaulut')?.songs).toHaveLength(16)
  })
  for (const c of SHIPPED) {
    it(`${c.id} passes the format check`, () => expect(checkCollection(c)).toEqual([]))
    for (const chart of c.songs) {
      it(`${c.id}/${chart.id} becomes a song with whole bars`, () => {
        const song = toSong(chart)
        const beats = meterOf(song)
        for (const part of song.form) {
          expect(song.parts[part].length).toBeGreaterThan(0)
          for (const bar of song.parts[part]) expect(bar).toHaveLength(beats)
          expect(song.parts[part][0][0]).not.toBeNull()
        }
        expect(chartBars(chart, beats).fitted).toBe(false)
        expect(song.styles.A).toBe(chart.style)
      })
    }
  }
})
