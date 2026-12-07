import { describe, expect, it } from 'vitest'
import { emptyParts, newSong, wholeBar } from './song'
import { previewSong } from './preview'

const bar = (root: number) => wholeBar({ root, quality: 'maj' }, 4)

describe('previewSong', () => {
  const song = { ...newSong(), parts: { ...emptyParts(), A: [bar(0), bar(5), bar(7), bar(0), bar(9)], B: [bar(2), bar(7)] } }

  it('plays the first 4 bars of A for A', () => {
    const s = previewSong(song, 'A')
    expect(s.form).toEqual(['A'])
    expect(s.parts.A).toHaveLength(4)
  })

  it('plays B as B, so the chorus variation is heard', () => {
    const s = previewSong(song, 'B')
    expect(s.form).toEqual(['B'])
    expect(s.parts.B[0][0]?.root).toBe(2)
  })

  it('borrows A when B is empty', () => {
    const s = previewSong({ ...song, parts: { ...song.parts, B: [] } }, 'B')
    expect(s.parts.B[0][0]?.root).toBe(0)
  })

  it('plays an intro then an ending for the frame', () => {
    const s = previewSong(song, 'frame')
    expect(s.form).toEqual(['intro', 'loppu'])
    expect(s.parts.intro.length).toBeGreaterThan(0)
    expect(s.parts.loppu.length).toBeGreaterThan(0)
  })
})
