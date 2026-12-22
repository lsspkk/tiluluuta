/**
 * Swing 6/8, version a (Task 162, style-method rule 0 a): MMA's 68Swing (stdlib/68swing.mma, Bob
 * van der Poel, GPL-2.0-or-later) on our trio. Its drums as a 4-bar cycle: the snare (brushes here)
 * on 8ths 1 3 4 6 with 1 and 3 accented, the kick on 1 and 4, the hat (our ride) on 1 4 6; the
 * fourth bar a snare on every 8th and the kick on 1. The bass in dotted quarters, the walk's
 * quarter-8th in the turn before a change; the piano in dotted quarters (68Swing), 4-8-4-8 in the
 * chorus (68Swing2), once a bar now and then (68Swing1). Spec: docs/research/styles/swing68.yaml.
 */
import { FUN_STYLES, type FunStyle, type PartLanes } from '../../lib/styles/fun'
import { LEADS, introOf, lane, withAlts } from '../../lib/styles/laneKit'
import { leadAlts, moveAlts } from '../../lib/styles/moves'
import type { Candidate } from '../versions'

const code = FUN_STYLES.find((s) => s.id === 'swing68') as FunStyle
const drums = (v: number): PartLanes['drums'] => ({
  brush: lane({ x: v - 6, a: v - 14, g: v - 22 }, 'x.ag.g', 'x.ag.g', 'x.ag.g', 'xggggg'),
  kickSoft: lane({ x: v - 24 }, 'x..x..', 'x..x..', 'x..x..', 'x.....'),
  ride: lane({ x: v - 8, g: v - 20 }, 'x..x.g'),
})
// The walk: dotted quarters, 1 and 5 or 1 and 3; into a change the quarter-8th turn with an approach.
const bass = (v: number) => withAlts(lane({ 1: v, 5: v - 8, 3: v - 8 }, '1..5..'), [
  { id: 'walk3', steps: '1..3..', weight: 3 },
  ...moveAlts('1.35.?', { A: 3, P: 2 }),
])
const verse: PartLanes = {
  drums: drums(60),
  bass: { inst: 'upright', lane: bass(90), len: 0.9, articulation: { long: true, share: 0.9 } },
  chords: [{ inst: 'piano', lane: withAlts(lane({ x: 56 }, 'x..x..'), [{ id: 'once', steps: 'x.....', weight: 2 }, ...leadAlts('x..x..', LEADS)]), len: 0.8, voicing: 'seventh' }],
  pump: 0,
}
const chorus: PartLanes = {
  drums: { ...drums(68), acrash: lane({ c: 62 }, 'c', '.', '.', '.') },
  bass: { inst: 'upright', lane: bass(94), len: 0.9, articulation: { long: true, share: 0.9 } },
  chords: [{ inst: 'piano', lane: withAlts(lane({ x: 60, g: 50 }, 'x.gx.g'), [{ id: 'two', steps: 'x..x..', weight: 2 }, ...leadAlts('x.gx.g', LEADS)]), len: 0.55, voicing: 'seventh' }],
  pump: 0,
}

export const candidate: Candidate = {
  about: "MMA's 68Swing: brushes 1 3 4 6, kick 1 and 4, dotted-quarter bass and piano, 4-8-4-8 in the chorus",
  style: { ...code, bpm: 66, parts: { ...code.parts, intro: introOf(verse, ['kickSoft'], false), verse, chorus, c: verse, d: chorus } },
  step: { code: 'compared', date: '2026-12-21', task: 'Task 162', note: "after MMA's 68Swing and 68Swing2 on the trio", sources: ['docs/research/styles/swing68.yaml'] },
}
