import { describe, expect, it } from 'vitest'
import { arrange, PPQ } from '../audio/arrange'
import { emptyParts, newSong, wholeBar } from '../song/song'
import type { StyleId } from './styles'
import { FUN_STYLES } from './fun'
import { funStyleDef, getStyle } from './styles'
import { withEdits } from './funEdits'
import { shownWorlds } from './worlds'

const c = { root: 0, quality: 'maj' as const }
const f = { root: 5, quality: 'maj' as const }
const songIn = (id: StyleId) => ({
  ...newSong(),
  form: ['A', 'B', 'A'] as ('A' | 'B')[],
  parts: { ...emptyParts(), A: [wholeBar(c, 4), wholeBar(f, 4), wholeBar(c, 4), wholeBar(f, 4)], B: [wholeBar(f, 4), wholeBar(c, 4)] },
  styles: { frame: id, A: id, B: id },
})

describe('the acoustic bands of M14', () => {
  const ids: StyleId[] = ['popballad', 'swingband', 'folkband', 'chillhop']

  it('are 4/4 styles outside the Dancepop group, each with its instruments', () => {
    const needs: Record<string, string[]> = {
      popballad: ['piano', 'upright', 'drums'],
      swingband: ['piano', 'upright', 'drums'],
      folkband: ['steelgtr', 'mandolin', 'flute', 'upright', 'drums'],
      chillhop: ['epwarm', 'upright', 'drums'],
    }
    for (const id of ids) {
      const style = getStyle(id)
      expect(style.id).toBe(id)
      expect(style.group).toBeUndefined()
      const a = arrange(songIn(id), { countIn: false })
      for (const inst of needs[id]) expect(a.fun[inst]?.length, `${id} ${inst}`).toBeGreaterThan(0)
    }
  })

  it('opens every style world', () => {
    expect(shownWorlds().map((w) => w.id)).toEqual(['dancelab', 'hitstudio', 'vintage', 'etno', 'indie'])
  })

  it('swings the off-beat 8ths of the swing trio', () => {
    const a = arrange(songIn('swingband'), { countIn: false })
    // Off-beats but the fills' first triplet (Task 109: a swing fill plays 8ths and triplets).
    const offs = a.fun.drums.map((n) => Number(n.at) % PPQ).filter((t) => t > 0 && Math.abs(t - PPQ / 3) > 1)
    expect(offs.length).toBeGreaterThan(0)
    for (const t of offs) expect(Math.abs(t - 0.64 * PPQ)).toBeLessThanOrEqual(1)
  })

  it('walks the swing bass into the next root by a half step or a scale step', () => {
    const a = arrange(songIn('swingband'), { countIn: false })
    // Bar 0 (C) leads into bar 1 (F): its last bass note sits a step from an F.
    const last = a.fun.upright.filter((n) => Number(n.at) < 4 * PPQ).sort((x, y) => Number(x.at) - Number(y.at)).at(-1)!
    const pc = Number(last.note) % 12
    expect([4, 6, 3, 7]).toContain(pc)
  })

  it('plays song part C from its own variation once it is set apart from A', () => {
    const base = FUN_STYLES.find((st) => st.id === 'chillhop')!
    const quiet = withEdits(base, { c: { 'drums.lkick': { bars: ['................'], weight: 9, alts: [] } } })
    const song = { ...songIn('chillhop'), form: ['A', 'C'] as ('A' | 'C')[], parts: { ...emptyParts(), A: [wholeBar(c, 4)], C: [wholeBar(c, 4), wholeBar(f, 4)] } }
    const a = arrange(song, { countIn: false, ending: false, styleOf: (id, time) => (id === 'chillhop' ? funStyleDef(quiet) : getStyle(id, time)) })
    const kicks = a.fun.drums.filter((n) => n.note === 'chill.lkick').map((n) => Number(n.at) / (4 * PPQ))
    expect(kicks.some((bar) => bar < 1)).toBe(true)
    expect(kicks.some((bar) => bar >= 1)).toBe(false)
  })
})

describe('the bass line into a change, from the note played before', () => {
  it('plays C, E, then F into G (I → V in C): the scale passing tone', async () => {
    const { lineAlts } = await import('./moves')
    const g = { root: 7, quality: 'maj' as const }
    const base = FUN_STYLES.find((st) => st.id === 'popballad')!
    // Only "3 → scale" into I → V is on: weight 9 wins where it fits.
    const line = lineAlts('1.......#...?...', ['3'], { P: 9, H: 0 }).filter((a) => a.id === 'P3@I-V')
    const style = withEdits(base, { verse: { bass: { alts: line, weight: 0 } } })
    const song = { ...newSong(), key: { tonic: 0, mode: 'major' as const }, form: ['A'] as 'A'[], parts: { ...emptyParts(), A: [wholeBar(c, 4), wholeBar(g, 4)] }, styles: { frame: 'popballad' as const, A: 'popballad' as const, B: 'popballad' as const } }
    const a = arrange(song, { countIn: false, ending: false, styleOf: (id, time) => (id === 'popballad' ? funStyleDef(style) : getStyle(id, time)) })
    const bar0 = a.fun.upright.filter((n) => Number(n.at) < 4 * PPQ).map((n) => Number(n.note) % 12)
    expect(bar0).toEqual([0, 4, 5])
  })
})
