/**
 * Country, version a (Task 139, style-method rule 0 a): MMA's CountrySwing (stdlib/countryswing.mma,
 * GPL-2.0-or-later; no fiddle) on today's guitar: a strum on every beat with two 16th pushes in the
 * fourth bar, the bass on 1 and the fifth on 3 and a walk in the fourth bar, the hat on 1 and 3 (on
 * every beat in the fourth bar), the snare's backbeat on brushes, swung. Spec: docs/research/styles/folk.yaml.
 */
import { FUN_STYLES, type FunStyle, type PartLanes } from '../../lib/styles/fun'
import { lane, withAlts } from '../../lib/styles/laneKit'
import type { Candidate } from '../versions'

const code = FUN_STYLES.find((s) => s.id === 'country') as FunStyle
const Q = 'x...x...x...x...'
const part = (v: number): PartLanes => ({
  drums: {
    hatPedal: lane({ x: v - 30 }, 'x.......x.......', 'x.......x.......', 'x.......x.......', 'x...x...x...x...'),
    brush: lane({ x: v - 14, g: v - 44 }, '....x.g.....x...'),
    kickSoft: lane({ x: v - 16 }, 'x.......x.......'),
  },
  bass: { inst: 'upright', lane: withAlts(lane({ 1: v + 20, 5: v + 12, 3: v + 10, 2: v + 8 }, '1.......5.......', '1.......5.......', '1.......5.......', '1...2...3...A...'), [{ id: 'two', steps: '1.......', weight: 5 }]), len: 0.9 },
  chords: [{ inst: 'steelgtr', lane: lane({ x: v - 6, g: v - 26 }, Q, Q, Q, 'x..gx...x..gx...'), len: 0.25, ring: 0.85, guitar: true }],
  pump: 0,
})

export const candidate: Candidate = {
  about: "MMA's CountrySwing: a strum on every beat, bass 1 and 5, a walk every fourth bar, swung",
  style: { ...code, human: { vol: 0.06, skip: 0, time: 0.02 }, parts: { ...code.parts, verse: part(74), chorus: part(82), c: part(74), d: part(82) } },
  step: { code: 'compared', date: '2026-12-20', task: 'Task 139', note: "after MMA's CountrySwing, on the guitar with shapes and the measured strum", sources: ['docs/research/styles/folk.yaml'] },
}
