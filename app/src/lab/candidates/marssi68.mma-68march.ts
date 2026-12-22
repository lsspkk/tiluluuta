/**
 * Marssi 6/8, version a (Task 168, style-method rule 0 a): MMA's 68March and 68MarchPlus
 * (stdlib/68march.mma, Bob van der Poel, GPL-2.0-or-later; "a 6/8 march in 2"), in MMA's 4-bar order:
 * the kick on 1, on both groups in the fourth bar; the snare on both groups and the last 8th, the
 * first accented; the open hat on 1; the tuba a dotted quarter root and the fifth, the fourth bar
 * fifth, fifth, third; the piano a quarter on 1 and a dotted quarter on the second group. The chorus
 * is 68MarchPlus: the piccolo (our flute, high) on both groups for three bars and an arpeggio up in
 * the fourth. MMA's triangle is left out: the kit has none. MMA has no afterbeats: the task's
 * afterbeats are the piano's on each group's last 8th. Spec: docs/research/styles/march.yaml.
 */
import { FUN_STYLES, type FunStyle, type LineLane, type PartLanes } from '../../lib/styles/fun'
import { lane } from '../../lib/styles/laneKit'
import type { Candidate } from '../versions'

const code = FUN_STYLES.find((s) => s.id === 'marssi68') as FunStyle
const drums = (v: number): PartLanes['drums'] => ({
  akick: lane({ x: v }, 'x.....', 'x.....', 'x.....', 'x..x..'),
  asnare: lane({ x: v - 10, a: v - 18, g: v - 26 }, 'x..a.g'),
  ahatOpen: lane({ x: v - 40 }, 'x.....'),
})
const tuba = (v: number) => ({ inst: 'tuba', lane: lane({ 1: v, 5: v - 6, 3: v - 8 }, '1..5..', '1..5..', '1..5..', '5..5.3'), len: 0.6 })
const PICCOLO = (v: number): LineLane => ({ inst: 'flute', lane: lane({ 1: v, 3: v - 4, 5: v - 2 }, '1..1..', '1..1..', '1..1..', '...135'), len: 0.4, register: { low: 72, top: 91 } })
const piano = (v: number) => ({ inst: 'piano', lane: lane({ x: v, g: v - 14 }, 'x.gx.g'), len: 0.3 })
const verse: PartLanes = { drums: drums(90), bass: tuba(96), chords: [piano(56)], pump: 0 }
const chorus: PartLanes = { drums: drums(96), bass: tuba(98), lines: [PICCOLO(48)], chords: [piano(60)], pump: 0 }

export const candidate: Candidate = {
  about: "MMA's 68March and 68MarchPlus: kick, snare and tuba in MMA's 4-bar order, the piano's afterbeats, a piccolo (flute) in the chorus",
  style: { ...code, parts: { ...code.parts, verse, chorus, c: verse, d: chorus } },
  step: { code: 'compared', date: '2026-12-22', task: 'Task 168', note: "after MMA's 68March and 68MarchPlus; the afterbeats on the piano", sources: ['docs/research/styles/march.yaml'] },
}
