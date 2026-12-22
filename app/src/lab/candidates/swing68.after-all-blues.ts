/**
 * Swing 6/8, version b (Task 162, style-method rule 0 b): after the groove of Miles Davis's "All
 * Blues" (1959) as the lessons describe it, its ideas and not its notes:
 * - drums: Jimmy Cobb's brushes in the head, the right brush on every 8th and the left brush's
 *   sweep landing two over three (on the third 8th of each group), feathered kick, pedal hat on the
 *   second group (docs/web/drum-bonedo-kind-of-blue.txt); in the chorus (the solos) sticks on the
 *   ride, still light;
 * - bass: Paul Chambers' one-bar ostinato through most of the form (jazz-pwj-all-blues,
 *   jazz-bassmag-all-blues): here the root held a group, then 5, b7 and the octave rising back
 *   into the root, over a dominant chord; over other chords 5 and the octave; before a change an
 *   approach into the next root;
 * - piano: Bill Evans' vamp of triads answering in the gap the held root leaves, its rhythm varied
 *   behind the soloists, and the soft tremolo under it in the verse as a quiet broken chord
 *   (jazz-pwj-all-blues). Spec: docs/research/styles/swing68.yaml.
 */
import { FUN_STYLES, type FunStyle, type LanePattern, type PartLanes } from '../../lib/styles/fun'
import { LEADS, introOf, lane, withAlts } from '../../lib/styles/laneKit'
import { leadAlts, moveAlts } from '../../lib/styles/moves'
import type { Candidate } from '../versions'

const code = FUN_STYLES.find((s) => s.id === 'swing68') as FunStyle
const dominant = (ps: LanePattern[]): LanePattern[] => ps.map((p) => ({ ...p, mask: { ...p.mask, kinds: ['7'] } }))
const bass = (v: number) => withAlts(lane({ 1: v, 5: v - 10, 7: v - 8, 8: v - 6, 3: v - 10 }, '1..5.8'), [
  { id: 'ostinato', steps: '1..578', weight: 8, mask: { kinds: ['7'], held: true } },
  { id: 'oct', steps: '1..58.', weight: 2, mask: { held: true } },
  { id: 'long', steps: '1.....', weight: 1, mask: { held: true } },
  ...dominant(moveAlts('1..57?', { A: 3, P: 2 })),
  ...moveAlts('1..5.?', { A: 3, P: 2, D: 1 }),
])
const BASS = (v: number) => ({ inst: 'upright', lane: bass(v), len: 0.9, articulation: { long: true, share: 0.85 } })
const verse: PartLanes = {
  drums: {
    brush: lane({ x: 46, a: 42, g: 28 }, 'xgaxga', 'xgaxgg'),
    kickSoft: lane({ x: 26 }, 'x.....'),
    hatPedal: lane({ x: 44 }, '...x..'),
  },
  bass: BASS(90),
  chords: [
    { inst: 'piano', lane: withAlts(lane({ x: 50 }, '.xx...'), [{ id: 'vamp1', steps: '..x...', weight: 3 }, { id: 'hold', steps: 'h.....', weight: 1 }, ...leadAlts('.xx...', LEADS)]), len: 0.3, voicing: 'triad', octave: 12 },
    { inst: 'piano', lane: lane({ a: 24 }, 'aaaaaa'), len: 0.3, voicing: 'ninth' },
  ],
  pump: 0,
}
const chorus: PartLanes = {
  drums: {
    ride: lane({ x: 56, g: 40 }, 'xggxgg', 'x.gxgg'),
    hatPedal: lane({ x: 50 }, '...x..'),
    kickSoft: lane({ x: 30 }, 'x.....'),
    acrash: lane({ c: 58 }, 'c', '.', '.', '.'),
  },
  bass: BASS(94),
  chords: [{ inst: 'piano', lane: withAlts(lane({ x: 56 }, '.xx..x'), [{ id: 'vamp1', steps: '..x..x', weight: 3 }, ...leadAlts('.xx..n', LEADS)]), len: 0.3, voicing: 'ninth' }],
  pump: 0,
}

export const candidate: Candidate = {
  about: "after All Blues's groove: the bass's one-bar ostinato, brushes two over three, the piano's vamp between the bass notes",
  style: { ...code, bpm: 52, parts: { ...code.parts, intro: introOf(verse, ['kickSoft'], true), verse, chorus, c: verse, d: chorus } },
  step: { code: 'compared', date: '2026-12-21', task: 'Task 162', note: "after the groove of All Blues (ideas, not notes): bass ostinato, Cobb's brushes, Evans' vamp", sources: ['docs/research/styles/swing68.yaml', 'docs/web/jazz-pwj-all-blues.txt', 'docs/web/jazz-bassmag-all-blues.txt', 'docs/web/drum-bonedo-kind-of-blue.txt'] },
}
