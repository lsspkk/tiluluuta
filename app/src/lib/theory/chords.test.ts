import { describe, expect, it } from 'vitest'
import { chordSymbol, rootName, usesFlats } from './chords'

describe('note names follow the key (Task 46)', () => {
  it('G major uses sharps: F♯ and D♯, never E♭', () => {
    const g = { tonic: 7, mode: 'major' as const }
    expect(rootName(6, g)).toBe('F♯')
    expect(rootName(3, g)).toBe('D♯')
    expect(chordSymbol({ root: 10, quality: 'maj' }, g)).toBe('A♯')
  })

  it('F major and D minor use flats, with Finnish B', () => {
    const f = { tonic: 5, mode: 'major' as const }
    expect(rootName(10, f)).toBe('B')
    expect(rootName(3, f)).toBe('E♭')
    expect(usesFlats({ tonic: 2, mode: 'minor' })).toBe(true)
  })

  it('C major, A minor and no key use sharps; H is always H', () => {
    expect(usesFlats({ tonic: 0, mode: 'major' })).toBe(false)
    expect(usesFlats({ tonic: 9, mode: 'minor' })).toBe(false)
    expect(rootName(1)).toBe('C♯')
    expect(rootName(11, { tonic: 5, mode: 'major' })).toBe('H')
  })
})
