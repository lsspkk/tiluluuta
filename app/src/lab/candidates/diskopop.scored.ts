/**
 * Candidate (Task 144): diskopop with score weights (unmasked alternatives weighted by their score
 * against human-made patterns), a few found variations and variety (a pattern tires after it
 * played). Its found variations show in the per-bar list as found-…; drop the ones that sound wrong.
 */
import { FUN_STYLES, type FunStyle } from '../../lib/styles/fun'
import { scoredStyle } from '../../lib/styles/score/score'
import type { Candidate } from '../versions'

const code = FUN_STYLES.find((s) => s.id === 'diskopop') as FunStyle

export const candidate: Candidate = {
  about: 'scored: weights from human-made patterns, found variations, variety (Task 144)',
  style: scoredStyle(code),
  step: { code: 'scored', date: '2026-12-20', task: 'Task 144', sources: ['scripts/variation-profiles.mjs', 'docs/theory-book/rhythm.yaml'] },
}
