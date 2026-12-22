/**
 * Disko with its verse bass before Bernard Edwards' loops (2026-12-21): the round, even riffs and
 * the rare hooks, kept to compare with the Edwards question and answer now in code.
 */
import { FUN_STYLES, type FunStyle } from '../../lib/styles/fun'
import { DISKO_ROUND_BASS } from '../../lib/styles/poprock'
import type { Candidate } from '../versions'

const code = FUN_STYLES.find((s) => s.id === 'disko') as FunStyle
const verse = code.parts.verse

export const candidate: Candidate = {
  about: 'round: the verse bass before Edwards (round, even riffs, rare hooks)',
  style: { ...code, parts: { ...code.parts, verse: { ...verse, bass: verse.bass && { ...verse.bass, lane: DISKO_ROUND_BASS(96) } } } },
  step: { code: 'human-edit', date: '2026-12-21', task: 'Task 146', note: 'the round verse bass, kept for comparison' },
}
