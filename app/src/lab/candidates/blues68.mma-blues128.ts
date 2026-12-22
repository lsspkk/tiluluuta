/**
 * Blues 6/8, version a (Task 165, style-method rule 0 a): MMA's Blues128 (stdlib/blues128.mma,
 * Bob van der Poel, GPL-2.0-or-later; "a very simple, relaxed 12/8 blues", written for "Walk on the
 * Wild Side"). MMA writes it as a 4/4 bar of four dotted quarters: here two 6/8 bars. The snare soft
 * on every triplet 8th with the groups accented, the side stick on 1 and 3 (once a 6/8 bar); the
 * bass on 1 and 3 with the 7th below on the last 8th; the guitar (MMA's JazzGuitar, our clean
 * electric) on 1 and 3 and the last 8th of 2 and 4; in the chorus Blues128Plus's piano arpeggio
 * on every 8th. MMA's sustained organ is left out: the bank has no organ. Spec: docs/research/styles/blues68.yaml.
 */
import { FUN_STYLES, type FunStyle, type PartLanes } from '../../lib/styles/fun'
import { lane } from '../../lib/styles/laneKit'
import type { Candidate } from '../versions'

const code = FUN_STYLES.find((s) => s.id === 'blues68') as FunStyle
const part = (v: number, plus: boolean): PartLanes => ({
  drums: {
    asnare: lane({ x: v - 16, g: v - 46 }, 'xggxgg'),
    rim: lane({ x: v - 4 }, 'x.....'),
  },
  bass: { inst: 'bass', lane: lane({ 1: v + 20, 5: v + 12, v: v + 2 }, '1.....', '5....v'), len: 1.6, articulation: { long: true, share: 0.9 } },
  chords: [
    { inst: 'elgtr', lane: lane({ x: v }, 'x....x'), len: 0.6, voicing: 'ninth', top: 4, strum: 0.02 },
    ...(plus ? [{ inst: 'piano', lane: lane({ a: v - 14 }, 'aaaaaa'), len: 0.3, voicing: 'seventh' as const }] : []),
  ],
  pump: 0,
})
const verse = part(66, false)
const chorus = part(72, true)

export const candidate: Candidate = {
  about: "MMA's Blues128: soft snare triplets, side stick, the bass on 1 and 3, the guitar's ninths; the piano's arpeggio in the chorus",
  style: { ...code, parts: { ...code.parts, intro: { ...verse, drums: { rim: verse.drums.rim } }, verse, chorus, c: verse, d: chorus } },
  step: { code: 'compared', date: '2026-12-21', task: 'Task 165', note: "after MMA's Blues128 and Blues128Plus", sources: ['docs/research/styles/blues68.yaml'] },
}
