import { describe, expect, it } from 'vitest'
import { competing, endingOf, laneOptions, moveAlts, moveOfStep, shareOf, STEP_VIEWS } from './moves'
import { chordSpans, degreeOf, pickPattern } from './pick'

describe('moves per chord change, by degrees', () => {
  const alts = moveAlts('1.......5...?...', { 1: 3, A: 1, D: { up4: 4 } })

  it('offers the user\'s changes, common and rare', () => {
    const steps = STEP_VIEWS.map((v) => v.step)
    for (const s of ['IV-V', 'V-I', 'ii-vi', 'vi-IV']) expect(steps).toContain(s)
    expect(STEP_VIEWS.find((v) => v.step === 'V-I')!.label).toBe('V → I')
    expect(STEP_VIEWS.some((v) => !v.common)).toBe(true)
  })

  it('makes one pattern per change and ending, masked to that change', () => {
    expect(alts).toHaveLength(STEP_VIEWS.length * 3)
    const d = alts.find((a) => a.id === 'D@V-I')!
    expect(d.steps).toBe('1.......5...D...')
    expect(d.mask).toEqual({ steps: ['V-I'] })
    // V-I is up a fourth: the per-interval weight applies; I-V is up a fifth: the default 1.
    expect(moveOfStep('V-I')).toBe('up4')
    expect(d.weight).toBe(4)
    expect(alts.find((a) => a.id === 'D@I-V')!.weight).toBe(1)
    expect(endingOf('D@V-I')).toBe('D')
    expect(endingOf('two')).toBeUndefined()
  })

  it('names chord changes by degrees in the key, a minor key from its relative major', () => {
    expect(degreeOf(7, { tonic: 0, mode: 'major' })).toBe('V')
    expect(degreeOf(9, { tonic: 9, mode: 'minor' })).toBe('vi')
    const G = { root: 7, quality: 'maj' as const }
    const C = { root: 0, quality: 'maj' as const }
    const spans = chordSpans([G, G, C, C], 0, 4, { tonic: 0, mode: 'major' })
    expect(spans[0].step).toBe('V-I')
    expect(spans[1].step).toBeUndefined()
  })

  it('shares by weight among the options that fit the same change and length', () => {
    const options = laneOptions({ bars: ['1.......5.......'], vel: { 1: 100 }, weight: 4, alts: [...alts, { id: 'two', steps: '1.......', weight: 5 }] })
    const vi = competing(options, 4, 'V-I')
    expect(vi.map((o) => o.id)).toEqual(['own', '1@V-I', 'A@V-I', 'D@V-I'])
    // 4 + 3 + 1 + 4 = 12
    expect(vi.map((o) => shareOf(o, vi))).toEqual([33, 25, 8, 33])
    expect(competing(options, 4).map((o) => o.id)).toEqual(['own'])
    expect(competing(options, 2).map((o) => o.id)).toEqual(['two'])
  })

  it('is what the arranger draws from: a change picks only its own endings', () => {
    const patterns = alts.map((a) => ({ id: a.id, beats: 4, weight: a.weight, mask: a.mask, notes: [] }))
    const span = { beats: 4, chord: { root: 5, quality: 'maj' as const }, move: 'up2' as const, phrase: 'middle' as const, step: 'IV-V' }
    for (let i = 0; i < 20; i++) expect(pickPattern(patterns, span, () => i / 20)!.id).toMatch(/@IV-V$/)
  })
})
