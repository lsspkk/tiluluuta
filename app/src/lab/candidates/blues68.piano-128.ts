/**
 * Blues 6/8, version c (Task 165, style-method rule 0 b): a piano-led 12/8 blues, no guitar, after
 * PianoGroove's 12/8 grooves lesson (the New Orleans 12/8 of Fats Domino): the right hand in 8th
 * triplets, triads extended to 9ths and 13ths, over a repeating left-hand figure that leans into
 * the upbeat (docs/web/blues-pianogroove-128-grooves.txt; the R 5 6 b7 line, genres.yaml
 * sixeight). The left hand is the bass (the piano's low notes, no bass player), its figure a band
 * per four-bar phrase so the boogie line is not on every bar: calm (root and fifth, R 5 6) or busy
 * (R 3 5 6 b7 6); a run up the chord at the end of a part, the pianist's fill. Drums light: the hat
 * in triplets, the backbeat on the second group, the kick on 1 (blues-soundbrenner-slow-shuffle).
 * Spec: docs/research/styles/blues68.yaml.
 */
import { FUN_STYLES, type FunStyle, type PartLanes } from '../../lib/styles/fun'
import { lane, withAlts } from '../../lib/styles/laneKit'
import { leadAlts, moveAlts } from '../../lib/styles/moves'
import type { Candidate } from '../versions'

const code = FUN_STYLES.find((s) => s.id === 'blues68') as FunStyle
const CALM = { band: 'calm', bandWeight: 6 }
const BUSY = { band: 'busy', bandWeight: 4 }
const left = (v: number) => withAlts(lane({ 1: v, 3: v - 10, 5: v - 6, 6: v - 6, 7: v - 6 }, '1.5.6.'), [
  { id: 'r5', steps: '1..5..', weight: 4, ...CALM },
  { id: 'r56', steps: '1.5.6.', weight: 4, ...CALM },
  { id: 'boogie', steps: '135676', weight: 4, ...BUSY },
  { id: 'r567', steps: '1.567.', weight: 3, ...BUSY },
  ...moveAlts('1.5.6?', { A: 3, 5: 1 }),
])
const right = (v: number) => withAlts(lane({ x: v, g: v - 18, a: v - 6 }, 'xggxgg'), [
  { id: 'groups', steps: 'x..x..', weight: 2 },
  { id: 'lean', steps: 'xgxxgx', weight: 2 },
  { id: 'run', steps: 'xggaaa', weight: 6, mask: { phrase: ['last'] } },
  ...leadAlts('xggxgn', { near: 3, common: 2 }),
])
const LEFT = (v: number) => ({ inst: 'piano', lane: left(v), len: 0.6, articulation: { long: true, share: 0.8 }, register: { low: 36, top: 52 } })
const verse: PartLanes = {
  drums: { ahat: lane({ x: 44, g: 30 }, 'xggxgg'), asnare: lane({ x: 70 }, '...x..'), akick: lane({ x: 62 }, 'x.....') },
  bass: LEFT(84),
  chords: [{ inst: 'piano', lane: right(58), len: 0.28, voicing: 'ninth' }],
  pump: 0,
}
const chorus: PartLanes = {
  drums: { ride: lane({ x: 52, g: 38 }, 'xggxgg'), asnare: lane({ x: 76 }, '...x..'), akick: lane({ x: 66 }, 'x....x'), acrash: lane({ c: 62 }, 'c', '.', '.', '.') },
  bass: LEFT(88),
  chords: [{ inst: 'piano', lane: right(64), len: 0.28, voicing: 'ninth' }],
  pump: 0,
}

export const candidate: Candidate = {
  about: 'a piano-led 12/8 blues (PianoGroove, Fats Domino): right-hand triplets in ninths, the left hand calm or boogie per phrase, a run at part ends',
  style: { ...code, parts: { ...code.parts, intro: { ...verse, drums: { ahat: verse.drums.ahat } }, verse, chorus, c: verse, d: chorus } },
  step: { code: 'compared', date: '2026-12-21', task: 'Task 165', note: 'after the 12/8 piano lesson (PianoGroove): triplets over the left hand, its figure a band per phrase', sources: ['docs/research/styles/blues68.yaml', 'docs/web/blues-pianogroove-128-grooves.txt', 'docs/web/blues-soundbrenner-slow-shuffle.txt'] },
}
