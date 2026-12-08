import { describe, expect, it } from 'vitest'
import { emptyParts, newSong, wholeBar, withTime } from '../song/song'
import { arrange, PPQ } from './arrange'

describe('6/8 (Task 37)', () => {
  const song = withTime({ ...newSong(), form: ['A'], parts: { ...emptyParts(), A: [wholeBar({ root: 0, quality: 'maj' }, 4)] } }, '6/8')

  it('has two felt beats a bar, the 6/8 default style and a slow dotted-quarter tempo', () => {
    expect(song.meter).toBe(2)
    expect(song.parts.A[0]).toHaveLength(2)
    expect(song.styles.A).toBe('tuutu68')
    expect(song.bpm).toBe(60)
  })

  it('plays eighths at thirds of a beat, after a count-in of two bars', () => {
    // Two bars: the last bar of a song plays the ending, the first one the verse.
    const a = arrange({ ...song, parts: { ...song.parts, A: [...song.parts.A, ...song.parts.A] }, styles: { frame: 'swing68', A: 'swing68', B: 'swing68' } })
    expect(a.time).toBe('6/8')
    expect(a.beatChords).toHaveLength(4)
    const start = a.countInBars * 2 * PPQ
    const offBeats = a.drums.map((n) => Number(n.at) - start).filter((t) => t > 0 && t < PPQ)
    expect(offBeats.some((t) => Math.abs(t - (2 * PPQ) / 3) <= 10)).toBe(true)
  })
})
