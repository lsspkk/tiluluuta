/**
 * Jazzvalssi, version a (Task 164, style-method rule 0 a): MMA's JazzWaltz (stdlib/jazzwaltz.mma,
 * Bob van der Poel, GPL-2.0-or-later; "for jazz pieces like Bluesette") on a trio, as 4-bar cycles
 * in MMA's order: the snare (brushes) on 1, the closed hat on the ands, the ride on the beats with
 * the skip on the and of 2 and 3 every other bar; the bass's root on 1 for three bars (the fifth on
 * the and of 3 in the second) and a walk in the fourth. MMA's piano plays every beat (the ballroom
 * oom-pah-pah the task rules out): left out; its guitar's comping rhythm (3, 3, 1, 1 2) is the
 * piano's here. Spec: docs/research/styles/jazzvalssi.yaml.
 */
import { FUN_STYLES, type FunStyle, type PartLanes } from '../../lib/styles/fun'
import { introOf, lane } from '../../lib/styles/laneKit'
import type { Candidate } from '../versions'

const code = FUN_STYLES.find((s) => s.id === 'jazzvalssi') as FunStyle
const part = (v: number): PartLanes => ({
  drums: {
    brush: lane({ x: v - 24 }, 'x...........'),
    ahat: lane({ x: v - 30 }, '..x...x...x.'),
    ride: lane({ x: v - 4, s: v - 18 }, 'x...x...x...', 'x...x.s.x.s.'),
  },
  bass: { inst: 'upright', lane: lane({ 1: v + 30, 5: v + 20, 2: v + 22, 3: v + 22 }, '1...........', '1.........5.', '1...........', '1.2.3...5...'), len: 2.6, articulation: { long: true, share: 0.9 } },
  chords: [{ inst: 'piano', lane: lane({ x: v - 4 }, '........x...', '........x...', 'x...........', 'x...x.......'), len: 0.6, voicing: 'ninth' }],
  pump: 0,
})
const verse = part(62)
const chorus = part(70)

export const candidate: Candidate = {
  about: "MMA's JazzWaltz: ride with the skip, snare on 1, hat on the ands, the bass on 1 and a walk every fourth bar, MMA's guitar rhythm on the piano",
  style: { ...code, parts: { ...code.parts, intro: introOf(verse, [], false), verse, chorus, c: verse, d: chorus } },
  step: { code: 'compared', date: '2026-12-21', task: 'Task 164', note: "after MMA's JazzWaltz on the trio, its every-beat piano left out", sources: ['docs/research/styles/jazzvalssi.yaml'] },
}
