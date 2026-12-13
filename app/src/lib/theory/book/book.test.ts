import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { Key } from '../key'
import { BOOK, ENDING_IDS, LEAD_IDS, type BookChord } from './book'
import { bassBar } from './bass'
import { changeName } from './degrees'
import { segmentsFor } from './harmony'
import { firstVoicing, voiceByTop } from './voice'

const C_MAJOR: Key = { tonic: 0, mode: 'major' }
const C: BookChord = { root: 0, kind: 'maj' }
const F: BookChord = { root: 5, kind: 'maj' }
const G: BookChord = { root: 7, kind: 'maj' }
const Am: BookChord = { root: 9, kind: 'min' }
/** The book's test changes: every option of one choice must differ on them. */
const TESTS: [BookChord, BookChord][] = [[C, G], [Am, F], [G, C]]
const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const nm = (n: number) => NAMES[((n % 12) + 12) % 12]

describe('the theory book', () => {
  it('book.json is up to date with docs/theory-book (run python3 scripts/theory-book.py)', () => {
    const dir = new URL('../../../../../docs/theory-book/', import.meta.url)
    const h = createHash('sha256')
    for (const f of readdirSync(dir).filter((f) => f.endsWith('.yaml')).sort()) {
      h.update(f + '\n')
      h.update(readFileSync(new URL(f, dir)))
    }
    expect(BOOK._hash).toBe(h.digest('hex'))
  })

  it('names changes by degree from the major tonic', () => {
    expect(TESTS.map(([a, b]) => changeName(a, b, C_MAJOR))).toEqual(['I-V', 'vi-IV', 'V-I'])
    expect(changeName(Am, F, { tonic: 9, mode: 'minor' })).toBe('vi-IV')
  })
})

describe('bass from the book', () => {
  it('plays the user example: C and E, then F as the scale passing tone into G', () => {
    const bar = bassBar({ rhythm: '1.......1...', roles: ['R', '3'] }, 'pass.scale', { chord: C, next: G, key: C_MAJOR, prev: null })!
    expect(bar.map((n) => nm(n.note))).toEqual(['C', 'E', 'F'])
    expect(bar.map((n) => n.step)).toEqual([0, 8, 12])
  })

  it('gives different notes for every ending on the test changes', () => {
    const play = (id: string) => JSON.stringify(TESTS.map(([a, b]) => bassBar('root.halves', id, { chord: a, next: b, key: C_MAJOR, prev: null })))
    const ids = ENDING_IDS.filter((id) => BOOK.bass.endings[id].at !== 'second-half')
    const heard = ids.map(play)
    expect(new Set(heard).size).toBe(ids.length)
  })

  it('plays no ending while the chord is held', () => {
    const bar = bassBar('root.halves', 'pass.scale', { chord: C, next: C, key: C_MAJOR, prev: null })!
    expect(bar.map((n) => nm(n.note))).toEqual(['C', 'C'])
  })

  it('ties the next root an 8th early', () => {
    const bar = bassBar('root.halves', 'next.early', { chord: C, next: G, key: C_MAJOR, prev: null })!
    expect(bar.at(-1)).toMatchObject({ step: 14, tie: true })
    expect(nm(bar.at(-1)!.note)).toBe('G')
  })

  it("the user's rule: a dotted quarter and the 8th after it are the same tone", () => {
    const line = { rhythm: '1.....1.1.......', roles: ['R', '5', 'R'] }
    const ctx = { chord: C, next: null, key: C_MAJOR, prev: null }
    expect(bassBar(line, null, ctx)!.map((n) => nm(n.note))).toEqual(['C', 'G', 'C'])
    expect(bassBar(line, null, ctx, { constraints: ['dotted-then-eighth-same'] })!.map((n) => n.note)).toEqual([40 - 4, 36, 36])
  })

  it("the user's rule: on a held chord after the root, the last two quarters are 3 and 2", () => {
    const line = { rhythm: '1.......1...1...', roles: ['R', 'R', '5'] }
    const held = bassBar(line, null, { chord: C, next: C, key: C_MAJOR, prev: null }, { constraints: ['held-chord-walk-3-2'] })!
    expect(held.map((n) => nm(n.note))).toEqual(['C', 'E', 'D'])
    const onAm = bassBar(line, null, { chord: Am, next: null, key: C_MAJOR, prev: null }, { constraints: ['held-chord-walk-3-2'] })!
    expect(onAm.map((n) => nm(n.note))).toEqual(['A', 'C', 'B'])
    const changing = bassBar(line, null, { chord: C, next: G, key: C_MAJOR, prev: null }, { constraints: ['held-chord-walk-3-2'] })!
    expect(changing.map((n) => nm(n.note))).toEqual(['C', 'C', 'G'])
  })
})

describe('voicing by the top tone', () => {
  it('puts the named tone on top', () => {
    const prev = firstVoicing(C)
    expect(nm(voiceByTop(G, 'top.R', prev).at(-1)!)).toBe('G')
    expect(nm(voiceByTop(G, 'top.3', prev).at(-1)!)).toBe('B')
    expect(nm(voiceByTop(G, 'top.5', prev).at(-1)!)).toBe('D')
  })

  it('gives different notes for every lead on the test changes', () => {
    const play = (id: string) => JSON.stringify(TESTS.map(([a, b]) => {
      const prev = firstVoicing(a)
      return voiceByTop(b, id, prev, { bass: { from: 36 + a.root, to: 36 + b.root }, prevChord: a, key: C_MAJOR })
    }))
    const heard = LEAD_IDS.map(play)
    expect(new Set(heard).size).toBe(LEAD_IDS.length)
  })

  it('the leading tone goes up to the tonic on V-I', () => {
    const prev = [55, 59, 62] // G3 B3 D4
    const v = voiceByTop(C, 'top.keep', prev, { prevChord: G, key: C_MAJOR })
    expect(v).toContain(60)
  })
})

describe('chords inside a span', () => {
  it('walks the bass down C, B, A with G/B (I-vi)', () => {
    const segs = segmentsFor('walk-down-I-vi', C, Am, C_MAJOR)!
    expect(segs.map((s) => [s.step, nm(s.chord.root), nm(s.bass)])).toEqual([[0, 'C', 'C'], [8, 'G', 'B']])
    expect(segmentsFor('walk-down-I-vi', C, F, C_MAJOR)).toBeNull()
  })

  it('walks with Cmaj7/B and with Am/G into F', () => {
    expect(segmentsFor('walk-down-maj7', C, Am, C_MAJOR)!.map((s) => nm(s.bass))).toEqual(['C', 'B'])
    expect(segmentsFor('vi-walk-to-IV', Am, F, C_MAJOR)!.map((s) => nm(s.bass))).toEqual(['A', 'G'])
  })

  it('slips E7 in before Am on the last beat, and Fm before C', () => {
    const e7 = segmentsFor('V-of-next', C, Am, C_MAJOR)!.at(-1)!
    expect([e7.step, nm(e7.chord.root), e7.chord.kind]).toEqual([12, 'E', '7'])
    const fm = segmentsFor('minor-iv', F, C, C_MAJOR)!.at(-1)!
    expect([nm(fm.chord.root), fm.chord.kind]).toEqual(['F', 'min'])
  })
})
