/**
 * Marssi, version a (Task 168, style-method rule 0 a): MMA's March and March1 (stdlib/march.mma,
 * Bob van der Poel, GPL-2.0-or-later; "Sousa would love this file"), in MMA's 4-bar order, a 4/4 bar
 * of MMA as one 2/4 bar ("double the tempo"): the snare on the beats, every 8th in the fourth bar;
 * the bass drum (MMA's low tom) on 1, both beats in bars 3 and 4; the brass (MMA's trumpet) on the
 * beats with its pushes on the 16th before each beat in the fourth bar; the tuba root and fifth, the
 * root twice in the fourth bar. The chorus is March1: the tuba walks every other bar. MMA has no
 * afterbeats; the task's afterbeats go to the piano (March1's piano, moved off the beats). MMA's
 * triangle is left out: the kit has none. Spec: docs/research/styles/march.yaml.
 */
import { FUN_STYLES, type FunStyle, type PartLanes } from '../../lib/styles/fun'
import { lane } from '../../lib/styles/laneKit'
import type { Candidate } from '../versions'

const code = FUN_STYLES.find((s) => s.id === 'marssi') as FunStyle
const drums = (v: number): PartLanes['drums'] => ({
  asnare: lane({ x: v - 12 }, 'x...x...', 'x...x...', 'x...x...', 'x.x.x.x.'),
  akick: lane({ x: v }, 'x.......', 'x.......', 'x...x...', 'x...x...'),
})
const brass = (v: number) => ({ inst: 'brass', lane: lane({ x: v }, 'x...x...', 'x...x...', 'x...x...', 'x..xx..x'), len: 0.35 })
const piano = (v: number) => ({ inst: 'piano', lane: lane({ x: v }, '..x...x.'), len: 0.2 })
const verse: PartLanes = {
  drums: drums(90),
  bass: { inst: 'tuba', lane: lane({ 1: 96, 5: 88 }, '1...5...', '1...5...', '1...5...', '1...1...'), len: 0.45 },
  chords: [brass(60), piano(50)],
  pump: 0,
}
const chorus: PartLanes = {
  drums: { ...drums(98), acrash: lane({ c: 66 }, 'c', '.', '.', '.') },
  bass: { inst: 'tuba', lane: lane({ 1: 98, 5: 90, 2: 88, 3: 88 }, '1...5...', '1.2.3.5.'), len: 0.4 },
  chords: [brass(66), piano(54)],
  pump: 0,
}

export const candidate: Candidate = {
  about: "MMA's March and March1: snare and bass drum in MMA's 4-bar order, brass on the beats, the tuba walking every other bar in the chorus, the afterbeats on the piano",
  style: { ...code, parts: { ...code.parts, verse, chorus, c: verse, d: chorus } },
  step: { code: 'compared', date: '2026-12-22', task: 'Task 168', note: "after MMA's March and March1; the afterbeats on the piano", sources: ['docs/research/styles/march.yaml'] },
}
