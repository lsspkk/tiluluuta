/**
 * Swing 6/8, version c (Task 162, the user: "apply the band in a box setup with multiple patterns,
 * and just use jazz theory heavily"): from the theory book (rewrite-book, not a record). Each lane
 * holds many patterns of one feel, the plain one the likeliest:
 * - piano: jazz.yaml comping's figures put into 6/8 (two groups of three): the groups, long on one,
 *   the Charleston (1, then the last 8th of the first group), its reverse (the last 8th of each
 *   group), on the second group (the waltz figure), doo-dit pairs, a bar of space, and the next
 *   chord early on the last 8th; two bands per four-bar phrase, "two" (plain) and "push"
 *   (syncopated), so a phrase holds one feel (comping.mix: cycle between them); shell voicings in the
 *   verse, ninths (rootless colours) in the chorus;
 * - bass: in two (dotted quarters) with six moves into each change (A, P, H, <, >, D:
 *   bass.yaml's approaches), walking 1-3-5 in the chorus with a passing note into the change;
 * - drums: the 12/8 ride and its skip, the pedal hat on the second group, a feathered kick, brushes'
 *   soft backbeat on the second group in the chorus. Spec: docs/research/styles/swing68.yaml.
 */
import { FUN_STYLES, type FunStyle, type LanePattern, type PartLanes } from '../../lib/styles/fun'
import { LEADS, introOf, lane, withAlts } from '../../lib/styles/laneKit'
import { leadAlts, lineAlts, moveAlts } from '../../lib/styles/moves'
import type { Candidate } from '../versions'

const code = FUN_STYLES.find((s) => s.id === 'swing68') as FunStyle
const TWO = { band: 'two', bandWeight: 7 }
const PUSH = { band: 'push', bandWeight: 3 }
const COMP: LanePattern[] = [
  { id: 'long', steps: 'x.....', weight: 3, ...TWO },
  { id: 'second', steps: '...x..', weight: 3, ...TWO },
  { id: 'space', steps: '......', weight: 1, ...TWO },
  { id: 'charleston', steps: 'x.x...', weight: 4, ...PUSH },
  { id: 'reverse', steps: '..x..x', weight: 3, ...PUSH },
  { id: 'doodit', steps: '...xg.', weight: 2, ...PUSH },
  ...leadAlts('x....n', LEADS),
]
const comp = (v: number) => withAlts(lane({ x: v, g: v - 14 }, 'x..x..'), COMP)
const MOVES = { A: 3, P: 2, H: 2, '<': 1, '>': 1, D: 2 }
const verseBass = withAlts(lane({ 1: 90, 5: 80, 3: 80 }, '1..5..'), [
  { id: 'one', steps: '1.....', weight: 2 },
  { id: 'r3', steps: '1..3..', weight: 2 },
  { id: 'pick', steps: '1..5.5', weight: 1 },
  ...moveAlts('1..5.?', MOVES),
])
const chorusBass = withAlts(lane({ 1: 94, 3: 82, 5: 84, 6: 80 }, '1.35..'), [
  { id: 'r5', steps: '1..5..', weight: 3 },
  { id: 'six', steps: '1.56..', weight: 2 },
  ...moveAlts('1.35.?', MOVES),
  ...lineAlts('1..#.?', ['5', '3'], { P: 2, H: 3 }),
])
const ride = (v: number) => withAlts(lane({ x: v, g: v - 18 }, 'xggxgg'), [
  { id: 'skip', steps: 'x.gx.g', weight: 3 },
  { id: 'open', steps: 'xggx..', weight: 1 },
])
const verse: PartLanes = {
  drums: { ride: ride(54), hatPedal: lane({ x: 48 }, '...x..'), kickSoft: lane({ x: 28 }, 'x.....') },
  bass: { inst: 'upright', lane: verseBass, len: 1, articulation: { long: true, share: 0.9 } },
  chords: [{ inst: 'piano', lane: comp(56), len: 0.6, voicing: 'shell', ring: 0.7 }],
  pump: 0,
}
const chorus: PartLanes = {
  drums: { ride: ride(62), hatPedal: lane({ x: 52 }, '...x..'), kickSoft: lane({ x: 32 }, 'x.....'), brush: lane({ x: 40 }, '...x..'), acrash: lane({ c: 60 }, 'c', '.', '.', '.') },
  bass: { inst: 'upright', lane: chorusBass, len: 0.6, articulation: { long: true, share: 0.8 } },
  chords: [{ inst: 'piano', lane: comp(62), len: 0.45, voicing: 'ninth', ring: 0.6 }],
  pump: 0,
}

export const candidate: Candidate = {
  about: 'the theory book: seven comping figures in two bands per phrase, six bass moves into each change, the 12/8 ride and its skip',
  style: { ...code, bpm: 60, parts: { ...code.parts, intro: introOf(verse, ['kickSoft'], false), verse, chorus, c: verse, d: chorus } },
  step: { code: 'rewrite-book', date: '2026-12-21', task: 'Task 162', note: 'the theory book in 6/8: jazz.yaml comping figures as bands per phrase, the bass moves into each change', sources: ['docs/research/styles/swing68.yaml', 'docs/theory-book/jazz.yaml'] },
}
