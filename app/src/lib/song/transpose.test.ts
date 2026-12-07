import { describe, expect, it } from 'vitest'
import { emptyParts, keyOf, newSong, transpose, wholeBar } from './song'

describe('transpose', () => {
  const bar = (root: number, quality: 'maj' | 'min' = 'maj') => wholeBar({ root, quality }, 4)
  const song = { ...newSong(), parts: { ...emptyParts(), A: [bar(0), bar(9, 'min'), bar(5), bar(7)], B: [bar(11)] } }

  it('moves every root, keeps the kinds, wraps round the octave', () => {
    const up = transpose(song, 1)
    expect(up.parts.A.map((b) => b[0]?.root)).toEqual([1, 10, 6, 8])
    expect(up.parts.A[1][0]?.quality).toBe('min')
    expect(up.parts.B[0][0]?.root).toBe(0)
    expect(transpose(song, -1).parts.A[0][0]?.root).toBe(11)
  })

  it('moves a chosen key, keeps a guessed one guessed', () => {
    expect(transpose({ ...song, key: { tonic: 0, mode: 'major' } }, 2).key).toEqual({ tonic: 2, mode: 'major' })
    const guessed = transpose(song, 2)
    expect(guessed.key).toBeUndefined()
    expect(keyOf(guessed)?.tonic).toBe(2)
  })
})
