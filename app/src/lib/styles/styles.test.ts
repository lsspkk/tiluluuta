import { describe, expect, it } from 'vitest'
import { familyOf, getStyle, stylesFor, TIME_SIGS } from './styles'

describe('familyOf', () => {
  it('sorts the styles into the three pad colours', () => {
    expect(familyOf(getStyle('diskopop'))).toBe('dancepop')
    expect(familyOf(getStyle('polska', '3/4'))).toBe('nordic')
    expect(familyOf(getStyle('pop'))).toBe('band')
  })

  it('fits every time signature into at most five rows of four pads', () => {
    for (const time of TIME_SIGS) expect(stylesFor(time).length).toBeLessThanOrEqual(20)
  })
})
