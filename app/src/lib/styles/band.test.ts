import { describe, expect, it } from 'vitest'
import { drawBand, newPickState, patternBar, type Pattern } from './pick'
import { arrange } from '../audio/arrange'
import { testSong } from '../song/testSong'
import { FUN_STYLES } from './fun'
import { withEdits } from './funEdits'
import { funStyleDef, getStyle } from './styles'

const pat = (id: string, band?: string, bandWeight?: number, weight = 5): Pattern => ({ id, beats: 4, weight, notes: [{ beat: 0, len: 1, vel: 100 }], band, bandWeight })

describe('whole-band patterns', () => {
  it('draws one band pattern by weight, a 9 always, none without bands', () => {
    expect(drawBand([{ patterns: [pat('a')] }], () => 0.5)).toBeNull()
    const tracks = [{ patterns: [pat('k1', 'k1', 2), pat('k2', 'k2', 6)] }, { patterns: [pat('x1', 'k1', 2), pat('x2', 'k2', 6)] }]
    expect(drawBand(tracks, () => 0.1)).toBe('k1')
    expect(drawBand(tracks, () => 0.9)).toBe('k2')
    expect(drawBand([{ patterns: [pat('k1', 'k1', 9), pat('k2', 'k2', 8)] }], () => 0.99)).toBe('k1')
  })

  it('lets a lane play only the drawn band pattern and the ones of no band', () => {
    const track = { role: 'bass', patterns: [pat('own', undefined, undefined, 0), pat('k1', 'k1', 5), pat('k2', 'k2', 5)] }
    const span = { start: 0, beats: 4, chord: { root: 0, quality: 'maj' as const }, move: 'up4' as const, phrase: 'middle' as const }
    const notes = (band: string) => {
      const state = newPickState()
      patternBar(track, { start: 0, meter: 4, spans: [span], phrase: 'middle', rnd: () => 0.5, band }, state)
      return state.prev.get(track)
    }
    expect(notes('k2')).toBe('k2')
    expect(notes('k1')).toBe('k1')
  })
})

describe('a lane volume (the style studio)', () => {
  it('scales the lane velocities and nothing else', () => {
    const style = FUN_STYLES.find((s) => s.id === 'synthpop')!
    const hats = (gain: number) => {
      const edited = withEdits(style, { verse: { 'drums.hat': { gain } } })
      const a = arrange(testSong('synthpop', 'A', 4, undefined, style.bpm), { countIn: false, ending: false, styleOf: (id, t) => (id === 'synthpop' ? funStyleDef(edited) : getStyle(id, t)) })
      const notes = a.fun.drums ?? []
      return { hat: notes.filter((n) => n.note === 'hat').map((n) => n.velocity), clap: notes.filter((n) => n.note === 'clap').map((n) => n.velocity) }
    }
    const plain = hats(0)
    const loud = hats(12)
    expect(plain.hat.length).toBeGreaterThan(0)
    expect(loud.hat[0]! / plain.hat[0]!).toBeCloseTo(10 ** (12 / 31), 1)
    expect(loud.clap).toEqual(plain.clap)
  })
})
