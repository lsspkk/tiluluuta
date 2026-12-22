import { describe, expect, it } from 'vitest'
import { readBars, readChord, readKey } from './chart'
import type { Chart } from './songbook'
import { appTime, checkCollection, chartBars, toSong } from './songbook'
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
  it('reads the chart kinds, and keeps a slash bass marked as played simpler (Task 96)', () => {
    expect(readChord('C6')).toEqual({ chord: { root: 0, quality: '6' }, exact: true })
    expect(readChord('Am7b5')).toEqual({ chord: { root: 9, quality: 'm7b5' }, exact: true })
    expect(readChord('C/E')).toEqual({ chord: { root: 0, quality: 'maj', bass: 4 }, exact: false })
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

describe('the shipped collections', () => {
  it('Joululaulut is there with its fifteen songs', () => {
    expect(COLLECTIONS.map((c) => c.id)).toContain('joululaulut')
    expect(COLLECTIONS.find((c) => c.id === 'joululaulut')?.songs).toHaveLength(15)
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
