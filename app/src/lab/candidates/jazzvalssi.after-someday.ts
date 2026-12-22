/**
 * Jazzvalssi, version c (Task 164, style-method rule 0 b): after the groove of "Someday My Prince
 * Will Come" as the lessons name it: a medium jazz waltz walking in three, a flowing triplet feel,
 * the second 8th of each beat pushed (jwaltz-pianogroove-34-grooves; jwaltz-discoverdoublebass-34
 * plays the tune in 3/4); phrased in two-bar groups of six beats (jwaltz-soundbrenner-groove). Its
 * ideas, not its notes:
 * - bass: walking in three in both parts, many lines into each change (approach, passing tones);
 * - drums: the ride's waltz with more skips, the pedal hat on 2 and 3, a brush on the and of 2
 *   now and then;
 * - piano: comping on 2 and 3 and their ands, and in the chorus a band of four dotted 8ths over the
 *   bar, the 4-over-3 cross-rhythm PianoGroove teaches (a phrase of it, then back).
 * Spec: docs/research/styles/jazzvalssi.yaml.
 */
import { FUN_STYLES, type FunStyle, type LanePattern, type PartLanes } from '../../lib/styles/fun'
import { LEADS, introOf, lane, withAlts } from '../../lib/styles/laneKit'
import { leadAlts, lineAlts, moveAlts } from '../../lib/styles/moves'
import type { Candidate } from '../versions'

const code = FUN_STYLES.find((s) => s.id === 'jazzvalssi') as FunStyle
const walk = (v: number) => withAlts(lane({ 1: v, 2: v - 10, 3: v - 8, 5: v - 8, 6: v - 10, 8: v - 8 }, '1...3...5...'), [
  { id: 'up', steps: '1...2...3...', weight: 3 },
  { id: 'r5', steps: '1...5...6...', weight: 2 },
  { id: 'down', steps: '8...5...3...', weight: 2 },
  ...moveAlts('1...3...?...', { A: 3, P: 2, H: 2, D: 1 }),
  ...lineAlts('1...#...?...', ['3', '5', '6'], { P: 2, H: 3 }),
])
const ride = (v: number) => withAlts(lane({ x: v, s: v - 16 }, 'x...x.s.x.s.'), [
  { id: 'beats', steps: 'x...x...x.s.', weight: 3 },
  { id: 'skip2', steps: 'x...x.s.x...', weight: 2 },
])
const COMP: LanePattern[] = [
  { id: 'two3', steps: '....x...x...', weight: 4 },
  { id: 'and2', steps: '......x.....', weight: 3 },
  { id: 'and3', steps: '....x.....x.', weight: 2 },
  ...leadAlts('....x.....n.', LEADS),
]
const CROSS: LanePattern[] = [
  { id: 'cross', steps: 'x..x..x..x..', weight: 9, band: 'cross', bandWeight: 2 },
  { id: 'plain', steps: '....x...x...', weight: 5, band: 'plain', bandWeight: 7 },
]
const verse: PartLanes = {
  drums: { ride: ride(60), hatPedal: lane({ x: 52 }, '....x...x...'), kickSoft: lane({ x: 30 }, 'x...........') },
  bass: { inst: 'upright', lane: walk(90), len: 0.9, articulation: { long: true, share: 0.85 } },
  chords: [{ inst: 'piano', lane: withAlts(lane({ x: 54, g: 42 }, '....x.g.....'), COMP), len: 0.45, voicing: 'ninth' }],
  pump: 0,
}
const chorus: PartLanes = {
  drums: { ride: ride(68), hatPedal: lane({ x: 56 }, '....x...x...'), kickSoft: lane({ x: 34 }, 'x...........'), brush: lane({ x: 40 }, '......x.....', '............'), acrash: lane({ c: 60 }, 'c', '.', '.', '.') },
  bass: { inst: 'upright', lane: walk(94), len: 0.9, articulation: { long: true, share: 0.85 } },
  chords: [{ inst: 'piano', lane: withAlts(lane({ x: 60, g: 46 }, '....x.g.....'), [...COMP, ...CROSS]), len: 0.4, voicing: 'ninth' }],
  pump: 0,
}

export const candidate: Candidate = {
  about: "after Someday My Prince Will Come's groove: walking in three, the ride's waltz, comping on 2 and 3, a 4-over-3 phrase in the chorus",
  style: { ...code, bpm: 132, parts: { ...code.parts, intro: introOf(verse, ['kickSoft'], false), verse, chorus, c: verse, d: chorus } },
  step: { code: 'compared', date: '2026-12-21', task: 'Task 164', note: 'after the groove of Someday My Prince Will Come (ideas from the lessons): walking in three, a 4-over-3 phrase', sources: ['docs/research/styles/jazzvalssi.yaml', 'docs/web/jwaltz-pianogroove-34-grooves.txt', 'docs/web/jwaltz-soundbrenner-groove.txt', 'docs/web/jwaltz-discoverdoublebass-34.txt'] },
}
