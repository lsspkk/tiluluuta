import { describe, expect, it } from 'vitest'
import { familyOf, getStyle, STYLES } from './styles'
import { HISTORY_CODES, isValidHistory } from './history'

describe('familyOf', () => {
  it('sorts the styles into the three pad colours', () => {
    expect(familyOf(getStyle('diskopop'))).toBe('dancepop')
    expect(familyOf(getStyle('polska', '3/4'))).toBe('nordic')
    expect(familyOf(getStyle('pop'))).toBe('band')
  })
})

describe('a style\'s history (Task 100)', () => {
  it('starts every style with how it began, then only work, each step with a known code and a date', () => {
    for (const s of STYLES) {
      expect(isValidHistory(s.history), s.id).toBe(true)
      for (const step of s.history) {
        expect(HISTORY_CODES[step.code], `${s.id} ${step.code}`).toBeDefined()
        expect(step.date, s.id).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      }
    }
  })
})
