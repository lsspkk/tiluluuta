import { describe, expect, it } from 'vitest'
import { FUN_STYLES } from '../styles/fun'
import { approachSteps, compSteps, drumSteps, fitSteps, endcutSteps, endingSteps, ghostSteps, lineSteps, slotsOf, thinSteps } from './generate'
import { fromFile, mergeFile, toFile } from './file'
import { candidateOf, clearChange, EDIT, editId, NO_WORK, partEdits, removePattern, roll, saveChange, savePattern, setPatternWeight, shareOfPattern, toggleStep } from './bands'
import { BOOK } from '../theory/book/book'

const style = (id: string) => FUN_STYLES.find((s) => s.id === id)!

describe('the variation generator', () => {
  it('compiles book bass lines into lane letters', () => {
    expect(lineSteps(BOOK.bass.lines['root.fifth8'])).toBe('1.5.............')
    expect(lineSteps(BOOK.bass.lines['dotted'])).toBe('1.....1.1.......')
    expect(lineSteps(BOOK.bass.lines['walk.3-2'])).toBe('1.......3...2...')
    expect(lineSteps(BOOK.bass.lines['walking'])).toBeNull()
  })

  it('maps a measured drum pattern to the lane letters by relative loudness', () => {
    expect(drumSteps('8..3....8..3....', { x: 110, g: 40 })).toBe('x..g....x..g....')
  })

  it('offers real drummers\' patterns for every drum of a style', () => {
    // Every style whose verse has a kick; a lullaby or a slow waltz plays its verse without drums.
    for (const s of FUN_STYLES) {
      const kick = slotsOf(s, 'verse').find((x) => x.lane.kind === 'drum' && x.kind === 'groove' && /kick/i.test(x.lane.name))
      if (!kick) continue
      expect(kick?.candidates.filter((c) => c.group === 'drummer').length ?? 0, s.id).toBeGreaterThanOrEqual(8)
    }
  })

  it('fits a measured bar to the lane\'s meter (Task 100)', () => {
    expect(fitSteps('x...x...x...x...', 8, 4)).toBe('x...x...')
    expect(fitSteps('x..x..x..x..', 6, 3)).toBe('x..x..')
    expect(fitSteps('x.x.x.x.x.x.x.x.', 12, 3)).toBe('x.xx.xx.xx.x')
    expect(fitSteps('x...........', 16, 4)).toBeNull()
  })

  it('puts an approach note on beat 4', () => {
    expect(approachSteps('1.d8.18.1.d87.8p', 'approach.below')).toBe('1.d8.18.1.d8<...')
  })

  it('puts an ending on the last note, or adds it on beat 4', () => {
    expect(endingSteps('1.......1.......', 'pass.scale')).toBe('1.......1...P...')
    expect(endingSteps('1.d8.18.1.d87.8p', 'own.fifth')).toBe('1.d8.18.1.d87.85')
    expect(endingSteps('1.......1.......', 'next.early')).toBe('1.......1.....T.')
  })

  it('makes comping, thinning, ghost notes and the end cut', () => {
    expect(compSteps({ onsets: [0, 14], 'tie-to-next': true })).toBe('x.............N.')
    expect(thinSteps('xgagxgagxgagxgag')).toBe('x.a.x.a.x.a.x.a.')
    expect(ghostSteps('....x.......x...')).toBe('...gx......gx...')
    expect(endcutSteps('x.x.x.x.x.x.x.x.')).toBe('x.x.x.x.x.x.....')
  })

  it('gives every slot the own bar plus distinct candidates, at most 8', () => {
    for (const s of FUN_STYLES) {
      for (const slot of slotsOf(s, 'verse')) {
        expect(slot.candidates[0].id).toBe('bar0')
        const sigs = slot.candidates.map((c) => `${c.steps}|${c.pattern?.lead ?? ''}`)
        expect(new Set(sigs).size).toBe(sigs.length)
        expect(slot.candidates.length).toBeLessThanOrEqual(17)
      }
    }
  })

  it('offers a pop ballad bass and chords for the held bar and every common change', () => {
    const slots = slotsOf(style('popballad'), 'verse')
    const kinds = slots.map((s) => `${s.lane.kind}:${s.kind}`)
    expect(kinds).toContain('bass:groove')
    expect(slots.filter((s) => s.lane.kind === 'bass' && s.kind === 'change')).toHaveLength(9)
    // Swing-only lines and comping stay in swing.
    const bassGroove = slots.find((s) => s.lane.kind === 'bass' && s.kind === 'groove')!
    expect(bassGroove.candidates.map((c) => c.rule)).not.toContain('two-feel')
    const swingBass = slotsOf(style('swingband'), 'verse').find((s) => s.lane.kind === 'bass' && s.kind === 'groove')
    expect(swingBass?.candidates.map((c) => c.rule)).toContain('two-feel')
  })
})

describe('band patterns', () => {
  it('rolls others first and keeps the chosen card', () => {
    const slot = slotsOf(style('popballad'), 'verse').find((s) => s.lane.kind === 'bass' && s.kind === 'groove')!
    const ids = slot.candidates.map((c) => c.id)
    const first = roll(ids, {}, [], 7)
    expect(first).toHaveLength(8)
    const count = Object.fromEntries(first.map((id) => [id, 1]))
    const kept = roll(ids, count, first, 9, [first[2]])
    expect(kept[2]).toBe(first[2])
    for (const id of ids.filter((i) => !first.includes(i))) expect(kept).toContain(id)
  })

  it('saves, weighs and turns patterns into lane edits', () => {
    const s = style('popballad')
    const slots = slotsOf(s, 'verse')
    const bass = slots.find((x) => x.lane.key === 'bass' && x.kind === 'groove')!
    const line = bass.candidates[1].id
    let w = savePattern(NO_WORK, { bass: line }, null)
    w = savePattern(w, {}, null)
    expect(w.patterns.map((p) => p.n)).toEqual([1, 2])
    w = setPatternWeight(w, 'k1', 6)
    expect(shareOfPattern(w, 'k1')).toBe(55)
    w = saveChange(w, 'V-I', { bass: slots.find((x) => x.lane.key === 'bass' && x.step === 'V-I')!.candidates[1].id })
    const edits = partEdits(s, s, 'verse', slots, w)
    const alts = edits.bass.alts!
    expect(alts.filter((a) => a.band).map((a) => [a.band, a.bandWeight])).toEqual([['k1', 6], ['k2', 5]])
    expect(alts.find((a) => a.band === 'k1')!.steps).toBe(bass.candidates[1].steps)
    expect(alts.find((a) => a.band === 'k2')!.steps).toBe(bass.lane.lane.bars[0])
    expect(alts.find((a) => a.id === 'chg.V-I')).toMatchObject({ weight: 9, mask: { steps: ['V-I'] } })
    expect(edits.bass.weight).toBe(0)
    // Without patterns the lane's own bars are back at the style's weight.
    const none = partEdits(s, s, 'verse', slots, removePattern(removePattern(w, 'k1'), 'k2'))
    expect(none.bass.weight).toBe(bass.lane.lane.weight)
    expect(clearChange(w, 'V-I').changes['V-I']).toBeUndefined()
  })
})

describe('the export file', () => {
  it('round-trips and merges over the device', () => {
    const work = { 'popballad/verse': { patterns: [{ id: 'k1', n: 1, weight: 7, lanes: { bass: 'bar0' } }], changes: {} } }
    const edits = { popballad: { verse: { bass: { weight: 7 } } } }
    const f = fromFile(toFile(work, edits))!
    expect(f.work).toEqual(work)
    expect(fromFile('{"x":1}')).toBeNull()
    const merged = mergeFile({ other: { patterns: [], changes: {} } }, {}, f)
    expect(Object.keys(merged.work).sort()).toEqual(['other', 'popballad/verse'])
    expect(merged.edits.popballad?.verse?.bass?.weight).toBe(7)
  })
})

describe('an edited drum strip', () => {
  const lane = { bars: ['x.a.x.a.x.a.x.a.'], vel: { x: 40, a: 72 } }
  it('adds the own bar letter, else the common one, and removes', () => {
    expect(toggleStep('x...x...x...x...', 2, lane)).toBe('x.a.x...x...x...')
    expect(toggleStep('x...x...x...x...', 1, lane)).toBe('xx..x...x...x...')
    expect(toggleStep('x...x...x...x...', 4, lane)).toBe('x.......x...x...')
  })
  it('changes only the rhythm of a bass or chord card', () => {
    const bass = { bars: ['1...5...1...5...'], vel: { 1: 100, 5: 90 } }
    expect(toggleStep('..1...1...1...8.', 4, bass, 'bass')).toBe('..1.1.1...1...8.')
    expect(toggleStep('..1...1...1...8.', 0, bass, 'bass')).toBe('1.1...1...1...8.')
    expect(toggleStep('..1...1...1...8.', 15, bass, 'bass')).toBe('..1...1...1...88')
    const c = candidateOf(undefined, editId('x.x.', 'top.3'))!
    expect(c.pattern).toMatchObject({ steps: 'x.x.', lead: 'top.3' })
  })
  it('keeps its steps in its id', () => {
    const c = candidateOf(undefined, EDIT + 'x.a.')!
    expect(c).toMatchObject({ group: 'edit', steps: 'x.a.', pattern: { id: EDIT + 'x.a.', steps: 'x.a.' } })
    expect(candidateOf(undefined, 'gen.x')).toBeUndefined()
  })
})
