/**
 * Jazzvalssi, version b (Task 164, style-method rule 0 b): the jazz waltz trio as the lessons teach
 * it (no analysis of "Waltz for Debby"'s groove was found, so the version is named after the
 * lessons, not the tune):
 * - drums: the ride's "1, 2-and, 3-and", the pedal hat on 2 and 3, the bass drum feathered
 *   (docs/web/jwaltz-soundbrenner.txt); the snare and bass drum comp in two-bar phrases, one 8th in
 *   one bar and the bass drum on the note after it, never both 1s (jwaltz-cruiseshipdrummer-vocab);
 * - bass: a spacious one-feel in the verse or strong downbeats with moving quarters, a band per
 *   four-bar phrase; walking in three in the chorus (jwaltz-soundbrenner-groove);
 * - piano: syncopated comping that leaves space, never a steady ballroom pattern; beat 2 and the
 *   second 8th of a beat accented (jwaltz-soundbrenner-groove, jwaltz-pianogroove-34-grooves).
 * Spec: docs/research/styles/jazzvalssi.yaml.
 */
import { FUN_STYLES, type FunStyle, type PartLanes } from '../../lib/styles/fun'
import { LEADS, introOf, lane, withAlts } from '../../lib/styles/laneKit'
import { leadAlts, lineAlts, moveAlts } from '../../lib/styles/moves'
import type { Candidate } from '../versions'

const code = FUN_STYLES.find((s) => s.id === 'jazzvalssi') as FunStyle
const ONE = { band: 'one', bandWeight: 6 }
const MOVE = { band: 'move', bandWeight: 4 }
const drums = (v: number): PartLanes['drums'] => ({
  ride: lane({ x: v, s: v - 16 }, 'x...x.s.x.s.'),
  hatPedal: lane({ x: v - 10 }, '....x...x...'),
  kickSoft: lane({ x: v - 30 }, 'x...........', '..........x.'),
  brush: lane({ x: v - 20 }, '......x.....', '............'),
})
const verseBass = withAlts(lane({ 1: 92, 5: 84, 3: 82 }, '1...........'), [
  { id: 'long', steps: '1...........', weight: 5, ...ONE },
  { id: 'one3', steps: '1.......5...', weight: 3, ...ONE },
  { id: 'quarters', steps: '1...5...3...', weight: 4, ...MOVE },
  ...moveAlts('1.......?...', { 5: 2, A: 3, P: 1 }),
])
const chorusBass = withAlts(lane({ 1: 94, 3: 84, 5: 84 }, '1...3...5...'), [
  { id: 'r5a', steps: '1...5...A...', weight: 3 },
  { id: 'down', steps: '8...5...3...', weight: 2 },
  ...lineAlts('1...#...?...', ['3', '5'], { P: 2, H: 3 }),
])
const comp = (v: number) => withAlts(lane({ x: v, g: v - 14 }, '....x.......'), [
  { id: 'ands13', steps: '..x.....x...', weight: 3 },
  { id: 'and2', steps: '......x.....', weight: 3 },
  { id: 'bounce', steps: '....x.g.....', weight: 2 },
  { id: 'space', steps: '............', weight: 1 },
  ...leadAlts('....x.....n.', LEADS),
])
const verse: PartLanes = {
  drums: drums(60),
  bass: { inst: 'upright', lane: verseBass, len: 2.6, articulation: { long: true, share: 0.9 } },
  chords: [{ inst: 'piano', lane: comp(56), len: 0.5, voicing: 'ninth' }],
  pump: 0,
}
const chorus: PartLanes = {
  drums: { ...drums(66), acrash: lane({ c: 60 }, 'c', '.', '.', '.') },
  bass: { inst: 'upright', lane: chorusBass, len: 0.9, articulation: { long: true, share: 0.85 } },
  chords: [{ inst: 'piano', lane: comp(62), len: 0.45, voicing: 'ninth' }],
  pump: 0,
}

export const candidate: Candidate = {
  about: 'the jazz waltz lessons: the ride 1, 2-and, 3-and, drum comping in two-bar phrases, a one-feel bass then walking, piano leaving space',
  style: { ...code, bpm: 120, parts: { ...code.parts, intro: introOf(verse, ['kickSoft', 'brush'], false), verse, chorus, c: verse, d: chorus } },
  step: { code: 'compared', date: '2026-12-21', task: 'Task 164', note: 'after the jazz waltz lessons (Soundbrenner, Cruise Ship Drummer, PianoGroove): a trio', sources: ['docs/research/styles/jazzvalssi.yaml', 'docs/web/jwaltz-soundbrenner.txt', 'docs/web/jwaltz-soundbrenner-groove.txt', 'docs/web/jwaltz-cruiseshipdrummer-vocab.txt', 'docs/web/jwaltz-pianogroove-34-grooves.txt'] },
}
