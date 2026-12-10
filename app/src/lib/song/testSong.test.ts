import { describe, expect, it } from 'vitest'
import { testSong } from './testSong'

describe('testSong (the workbench loop)', () => {
  it('plays C then F for a 4-beat pattern with no mask', () => {
    const s = testSong('diskopop', 'A', 4, undefined, 116)
    expect(s.form).toEqual(['A'])
    expect(s.parts.A.map((b) => b[0])).toEqual([{ root: 0, quality: 'maj' }, { root: 5, quality: 'maj' }])
  })

  it('fits a 2-beat pattern for a step up into one bar, the next chord in its kind in C', () => {
    const s = testSong('diskopop', 'B', 2, { next: ['up2'] }, 116)
    expect(s.parts.B).toHaveLength(1)
    expect(s.parts.B[0]).toEqual([{ root: 0, quality: 'maj' }, null, { root: 2, quality: 'min' }, null])
  })
})
