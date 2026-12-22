import { describe, expect, it } from 'vitest'
import { readSymbol, transposeChord, writeSymbol } from './symbols'
import { chordPcs } from './chords'
import { KINDS, type Kind } from './kinds'

describe('readSymbol', () => {
  it('reads the spellings charts use for one kind', () => {
    for (const s of ['Cmaj7', 'CM7', 'CΔ', 'CΔ7', 'Cma7', 'CMaj7']) expect(readSymbol(s).quality).toBe('maj7')
    for (const s of ['Cm7', 'Cmi7', 'Cmin7', 'C-7']) expect(readSymbol(s).quality).toBe('m7')
    for (const s of ['Cm7b5', 'Cm7♭5', 'Cø', 'Cø7', 'C-7b5', 'Cmin7(b5)']) expect(readSymbol(s).quality).toBe('m7b5')
    for (const s of ['Cdim7', 'Co7', 'C°7']) expect(readSymbol(s).quality).toBe('dim7')
    for (const s of ['Cdim', 'Co', 'C°']) expect(readSymbol(s).quality).toBe('dim')
    for (const s of ['Caug', 'C+']) expect(readSymbol(s).quality).toBe('aug')
    for (const s of ['CmMaj7', 'Cm(maj7)', 'C-Δ7', 'CmM7']) expect(readSymbol(s).quality).toBe('mMaj7')
    for (const s of ['C6/9', 'C69']) expect(readSymbol(s).quality).toBe('69')
    for (const s of ['C7(b9)', 'C7b9', 'C7♭9']) expect(readSymbol(s).quality).toBe('7b9')
    expect(readSymbol('Csus').quality).toBe('sus4')
    expect(readSymbol('C2').quality).toBe('sus2')
    expect(readSymbol('C7sus4').quality).toBe('7sus4')
  })
  it('reads roots with accidentals and the Finnish H and B', () => {
    expect(readSymbol('F#m')).toEqual({ root: 6, quality: 'min' })
    expect(readSymbol('E♭maj7')).toEqual({ root: 3, quality: 'maj7' })
    expect(readSymbol('H7')).toEqual({ root: 11, quality: '7' })
    expect(readSymbol('B')).toEqual({ root: 10, quality: 'maj' })
    expect(readSymbol('B', 'english')).toEqual({ root: 11, quality: 'maj' })
    expect(readSymbol('Bb', 'english')).toEqual({ root: 10, quality: 'maj' })
    expect(() => readSymbol('B', 'refuse')).toThrow()
  })
  it('reads a slash bass, not a 6/9', () => {
    expect(readSymbol('C/E')).toEqual({ root: 0, quality: 'maj', bass: 4 })
    expect(readSymbol('Am/G')).toEqual({ root: 9, quality: 'min', bass: 7 })
    expect(readSymbol('G/H')).toEqual({ root: 7, quality: 'maj', bass: 11 })
    expect(readSymbol('C6/9')).toEqual({ root: 0, quality: '69' })
    expect(readSymbol('C6/9/E')).toEqual({ root: 0, quality: '69', bass: 4 })
    expect(readSymbol('C/C')).toEqual({ root: 0, quality: 'maj' })
    expect(() => readSymbol('Cxyz')).toThrow()
  })
})

describe('writeSymbol', () => {
  it('writes every kind so that it reads back the same', () => {
    for (const kind of Object.keys(KINDS) as Kind[]) {
      for (const root of [0, 3, 10, 11]) {
        const chord = { root, quality: kind }
        expect(readSymbol(writeSymbol(chord, { tonic: 5, mode: 'major' }))).toEqual(chord)
        expect(readSymbol(writeSymbol({ ...chord, bass: (root + 4) % 12 }))).toEqual({ ...chord, bass: (root + 4) % 12 })
      }
    }
  })
  it('spells for the key', () => {
    expect(writeSymbol({ root: 10, quality: 'maj7' }, { tonic: 5, mode: 'major' })).toBe('Bmaj7')
    expect(writeSymbol({ root: 6, quality: 'm7b5' })).toBe('F♯m7♭5')
    expect(writeSymbol({ root: 0, quality: 'maj', bass: 4 })).toBe('C/E')
  })
})

describe('transposeChord', () => {
  it('moves the root and the bass together', () => {
    expect(transposeChord({ root: 0, quality: '69', bass: 4 }, 2)).toEqual({ root: 2, quality: '69', bass: 6 })
    expect(transposeChord({ root: 11, quality: 'm7' }, 3)).toEqual({ root: 2, quality: 'm7' })
  })
  it('gives the kinds their tones', () => {
    expect(chordPcs({ root: 0, quality: '13' })).toEqual([0, 2, 4, 7, 9, 10])
    expect(chordPcs({ root: 2, quality: 'm7b5' })).toEqual([2, 5, 8, 0])
  })
})

describe('simpler kinds', () => {
  it('reads a kind the app lacks as its nearest', () => {
    expect(readSymbol('Amadd9')).toEqual({ root: 9, quality: 'min' })
    expect(readSymbol('G11')).toEqual({ root: 7, quality: '7sus4' })
  })
})
