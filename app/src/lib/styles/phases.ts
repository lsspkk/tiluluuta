/**
 * Energy phases of a melodic line (Task 136, docs/theory-book/form.yaml line-phases): every A or B
 * part of the form gets one phase, rest, normal or build, drawn with the song's seeded random. A
 * line's patterns carry their phase (LanePattern.phase) and play only in it. Normal is the most
 * likely and holds for `hold` parts after a departure; a build is likelier before a chorus. Frame
 * parts (intro, Väli, ending) play normal. Pure.
 */
import { BOOK } from '../theory/book/book'

export type Phase = 'rest' | 'normal' | 'build'

/**
 * The listening room's switches (Task 136, read at arrange time): every A and B part forced into
 * one phase (none: drawn), and the second voice on or off.
 */
export const lineTune: { force: Phase | null; second: boolean } = { force: null, second: true }

/**
 * The phase of each part of the form. `slots[i]` is the part's style slot (A, B, or frame);
 * `rnd` the seeded random, drawn once per A or B part.
 */
export function drawPhases(slots: ('A' | 'B' | 'frame')[], rnd: () => number): Phase[] {
  const book = BOOK.form['line-phases']
  let hold = 0
  return slots.map((slot, i) => {
    if (slot === 'frame') return 'normal'
    const r = rnd()
    if (lineTune.force) return lineTune.force
    if (hold > 0) {
      hold--
      return 'normal'
    }
    const build = slots[i + 1] === 'B' && slot !== 'B' ? book['build-before-chorus'] : book.odds.build
    const phase: Phase = r < book.odds.rest ? 'rest' : r < book.odds.rest + build ? 'build' : 'normal'
    if (phase !== 'normal') hold = book.hold
    return phase
  })
}
