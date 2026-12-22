/**
 * Rock until 2026-12-21: a recorded drummer's groove (Groove MIDI Dataset), straight-8th bass and
 * chug, the 3-3-2 chorus guitar; kept to compare with the rock copied from the lessons (Task 161).
 */
import { ROCK_RECORDED } from '../../lib/styles/poprock'
import type { Candidate } from '../versions'

export const candidate: Candidate = {
  about: 'recorded: Rock before Task 161 (a recorded drummer, the 3-3-2 chorus guitar)',
  style: ROCK_RECORDED,
  step: { code: 'human-edit', date: '2026-12-21', task: 'Task 161', note: 'the old Rock, kept for comparison' },
}
