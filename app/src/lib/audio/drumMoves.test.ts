// The drum moves' checks (Task 109; each names its rule in docs/theory-book/drumming.yaml).
import { describe, expect, it } from 'vitest'
import { arrange, PPQ } from './arrange'
import { emptyParts, newSong, wholeBar } from '../song/song'
import type { StyleId } from '../styles/styles'
import { FUN_STYLES } from '../styles/fun'
import { lookOf } from '../styles/families'
import { pieceOf } from '../styles/kits'
import { fillFamilyOf, planFill, type Change } from './drumMoves'

const c = { root: 0, quality: 'maj' as const }
const f = { root: 5, quality: 'maj' as const }
const song = (id: StyleId) => ({
  ...newSong(),
  form: ['A', 'B', 'A', 'B'] as ('A' | 'B')[],
  parts: { ...emptyParts(), A: [wholeBar(c, 4), wholeBar(f, 4), wholeBar(c, 4), wholeBar(f, 4)], B: [wholeBar(f, 4), wholeBar(c, 4), wholeBar(f, 4), wholeBar(c, 4)] },
  styles: { frame: id, A: id, B: id },
})
const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
const four = FUN_STYLES.filter((s) => (s.time ?? '4/4') === '4/4')

describe('drum fills (drumming.yaml fills)', () => {
  it('fills only the last bar of a part (fills.where): toms sound nowhere else', () => {
    for (const s of four) {
      const meter = 4
      const a = arrange(song(s.id), { countIn: false })
      const bars = a.fun.drums.filter((n) => pieceOf(String(n.note)).startsWith('tom')).map((n) => Math.floor(Number(n.at) / (meter * PPQ)))
      // Parts end on bars 3, 7, 11; bar 14 leads into the ending bar 15.
      for (const b of bars) expect([3, 7, 11, 14], `${s.id} bar ${b}`).toContain(b)
    }
  })

  it('plays every hit inside the bar, from the fill start on, ghosts under half an accent (levels)', () => {
    const changes: Change[] = ['into-chorus', 'into-verse', 'into-ending', 'mid']
    for (const fam of ['pop', 'jazz', 'bossa', 'folk', 'chill'] as const) {
      for (let k = 0; k < 40; k++) {
        const plan = planFill({ fam, kit: fam === 'bossa' ? 'jazz' : fam, change: changes[k % 4], meter: 4, grid: 4, pieces: ['asnare', 'akick', 'lsnare'], scale: 1, rnd: seeded(k + 1) })
        if (!plan) continue
        for (const h of plan.hits) {
          expect(h.beat).toBeGreaterThanOrEqual(plan.from - 1e-6)
          expect(h.beat).toBeLessThan(4)
          expect(h.vel).toBeLessThanOrEqual(118)
        }
        expect(plan.land.every((h) => h.beat === 0 && pieceOf(h.sample) === 'acrash')).toBe(true)
        if (fam === 'bossa') expect(plan.from).toBe(3)
      }
    }
  })

  it('leaves DanceLaboratory and the styles with no snare alone', () => {
    expect(fillFamilyOf('diskopop', lookOf('diskopop'))).toBeNull()
    expect(planFill({ fam: 'chill', kit: 'chill', change: 'into-chorus', meter: 3, grid: 4, pieces: ['kickSoft'], scale: 1, rnd: () => 0 })).toBeNull()
  })

  it('moves a fill to the last beat in 3/4 and plays a triplet run in 6/8', () => {
    const waltz = planFill({ fam: 'folk', kit: 'folk', change: 'into-chorus', meter: 3, grid: 4, pieces: ['brush', 'kickSoft'], scale: 0.6, rnd: () => 0 })!
    expect(waltz.from).toBe(2)
    expect(waltz.hits.every((h) => h.beat >= 2 && h.beat < 3)).toBe(true)
    const six = planFill({ fam: 'jazz', kit: 'jazz', change: 'into-chorus', meter: 2, grid: 3, pieces: ['asnare'], scale: 1, rnd: () => 0 })!
    expect(six.hits.map((h) => h.beat)).toEqual([1, 1 + 1 / 3, 1 + 2 / 3])
  })
})
