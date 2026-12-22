/**
 * Pop as it was until 2026-12-21: the soft pop-rock (a real drummer on the acoustic kit, a POP909
 * pianist, an acoustic guitar strum, strings; Tasks 100–113), kept to compare with the synth-pop
 * that replaced it (Task 160; the user: "too simple ... soft rock wibe").
 */
import { POP_SOFT_ROCK } from '../../lib/styles/poprock'
import type { Candidate } from '../versions'

export const candidate: Candidate = {
  about: 'soft-rock: Pop before Task 160 (acoustic kit, piano, strummed guitar, strings)',
  style: POP_SOFT_ROCK,
  step: { code: 'human-edit', date: '2026-12-21', task: 'Task 160', note: 'the old Pop, kept for comparison' },
}
