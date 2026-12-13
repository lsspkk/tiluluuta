import { describe, expect, it } from 'vitest'
import { emptyParts, newSong, wholeBar, withTime } from '../song/song'
import { arrange, COUNT_IN_HIT, FUN_DRUMS, PPQ } from './arrange'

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
    // Since Task 100 the 6/8 styles are lane styles: their drums play on the band's kit lane.
    const offBeats = (a.fun[FUN_DRUMS] ?? []).map((n) => Number(n.at) - start).filter((t) => t > 0 && t < PPQ)
    expect(offBeats.some((t) => Math.abs(t - (2 * PPQ) / 3) <= 10)).toBe(true)
  })
})

describe('the dance band (Tasks 51–53)', () => {
  const am = { root: 9, quality: 'min' as const }
  const f = { root: 5, quality: 'maj' as const }
  const bars = (n: number) => Array.from({ length: n }, (_, i) => wholeBar(i % 2 ? f : am, 4))
  const song = {
    ...newSong(),
    form: ['A', 'B', 'A'] as ('A' | 'B')[],
    parts: { ...emptyParts(), A: bars(2), B: bars(2) },
    styles: { frame: 'diskopop' as const, A: 'diskopop' as const, B: 'diskopop' as const },
  }
  const a = arrange(song, { countIn: false })
  const barTicks = 4 * PPQ
  const inBar = (notes: { at: string | number }[], bar: number) => notes.filter((n) => Number(n.at) >= bar * barTicks && Number(n.at) < (bar + 1) * barTicks)

  it('plays on its own lanes', () => {
    expect(Object.keys(a.fun).sort()).toEqual(['bass', 'brass', 'drums', 'epiano', 'guitar', 'pump', 'strings'])
  })

  it('pumps on the kicks (not in the held ending)', () => {
    const kicks = new Set(a.fun.drums.filter((n) => n.note === 'kick').map((n) => Number(n.at)))
    expect(a.fun.pump.length).toBeGreaterThan(8)
    expect(a.fun.pump.every((n) => kicks.has(Number(n.at)))).toBe(true)
  })

  it('builds up in the last bar before the chorus, not before a verse or at the end', () => {
    // Bar 1: A's last bar, next is B → the build (a snare roll, no kick). Bar 3: B's last bar → a chorus bar.
    expect(inBar(a.fun.drums, 1).filter((n) => n.note === 'kick')).toHaveLength(0)
    expect(inBar(a.fun.drums, 1).filter((n) => n.note === 'snare').length).toBeGreaterThanOrEqual(8)
    expect(inBar(a.fun.drums, 3).filter((n) => n.note === 'kick')).toHaveLength(4)
  })

  it('pushes the next chord in a 16th early', () => {
    // The e-piano's last hit before an F bar plays F (A C E F → contains F = 5), a 16th early; per
    // change it may also stay on Am (the move endings, lib/styles/moves.ts), so look at every Am bar.
    const push = a.fun.epiano.filter((n) => [1, 3, 5, 7, 9].some((bar) => Number(n.at) === bar * barTicks - PPQ / 4))
    expect(push.length).toBeGreaterThan(0)
    expect(push.some((n) => Number(n.note) % 12 === 5)).toBe(true)
  })
})

describe('every style plays (Task 100)', () => {
  it('arranges a song with a chorus in each style and its time signature, with drums or bass and chords', async () => {
    const { STYLES } = await import('../styles/styles')
    const c = { root: 0, quality: 'maj' as const }
    const g = { root: 7, quality: '7' as const }
    for (const s of STYLES) {
      const base = withTime(newSong(), s.time)
      const bars = [c, g, c, g].map((ch) => wholeBar(ch, base.meter))
      const song = { ...base, form: ['A', 'B', 'A'] as ('A' | 'B')[], parts: { ...emptyParts(), A: bars, B: bars }, styles: { frame: s.id, A: s.id, B: s.id } }
      const a = arrange(song)
      const lanes = Object.entries(a.fun).filter(([name]) => name !== 'pump')
      const notes = lanes.reduce((n, [, l]) => n + l.length, 0)
      expect(notes, s.id).toBeGreaterThan(20)
      expect(lanes.length, s.id).toBeGreaterThanOrEqual(2)
    }
  })
})

describe('the count-in on the lane kit (Task 105)', () => {
  it('clicks the rim on every beat of the count-in, louder on the one, and only with a count-in', () => {
    const song = { ...newSong(), form: ['A'] as 'A'[], parts: { ...emptyParts(), A: [wholeBar({ root: 0, quality: 'maj' }, 4)] } }
    const a = arrange(song)
    expect(a.countIn.map((n) => Number(n.at))).toEqual([0, 1, 2, 3].map((b) => b * PPQ))
    expect(a.countIn.every((n) => n.note === COUNT_IN_HIT)).toBe(true)
    expect(Number(a.countIn[0].velocity)).toBeGreaterThan(Number(a.countIn[1].velocity))
    expect(arrange(song, { countIn: false }).countIn).toHaveLength(0)
  })
})
