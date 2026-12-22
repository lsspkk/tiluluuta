import { expect, it } from 'vitest'
import { shortcutOf } from './gridShortcuts'

const press = (key: string, extra: Partial<Parameters<typeof shortcutOf>[0]> = {}) => shortcutOf({ key, ctrl: false, shift: false, typing: false, ...extra })

it('names the shortcuts', () => {
  expect(press('A')).toBe('chord')
  expect(press('5')).toBe('inKey')
  expect(press('7', { typing: true })).toBeNull()
  expect(press('ArrowLeft', { shift: true })).toBe('mark')
  expect(press('Enter', { ctrl: true, shift: true })).toBe('barEnd')
  expect(press('C', { ctrl: true })).toBe('copy')
  expect(press('Tab', { shift: true })).toBeNull()
  expect(press('?', { shift: true })).toBe('help')
  expect(press('Shift', { shift: true })).toBeNull()
})
