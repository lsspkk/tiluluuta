/**
 * Kantrivalssi, version a (Task 166, style-method rule 0 a): MMA's CountryWaltz and CountryWaltz1
 * (stdlib/countrywaltz.mma, Bob van der Poel, GPL-2.0-or-later; "a string bass on beat 1 with a
 * strummed guitar on 2 and 3, and a light-feeling drum"), in MMA's order: the bass a dotted quarter
 * on 1, the root one bar and the fifth the next; MMA's nylon guitar strums 2 and 3 and every other
 * bar walks the chord down in the bass (5 3 1), or plays the root on each beat; the closed hat on 2
 * and 3, the kick on 1, very soft. The chorus is CountryWaltz1: a soft flute arpeggio, six notes a bar
 * then three (MMA plays it downward; our arpeggio letter runs up). Spec: docs/research/styles/kantrivalssi.yaml.
 */
import { FUN_STYLES, type FunStyle, type LineLane, type PartLanes } from '../../lib/styles/fun'
import { lane } from '../../lib/styles/laneKit'
import type { Candidate } from '../versions'

const code = FUN_STYLES.find((s) => s.id === 'kantrivalssi') as FunStyle
const RUN = (v: number): LineLane => ({
  inst: 'nylon',
  lane: lane({ 5: v, 3: v, 1: v }, '5...3...1...', '............', '1...1...1...', '............'),
  len: 0.9,
  register: { low: 40, top: 55 },
})
const part = (v: number, flute: boolean): PartLanes => ({
  drums: { ahat: lane({ x: v - 24 }, '....x...x...'), kickSoft: lane({ x: v - 30 }, 'x...........') },
  bass: { inst: 'upright', lane: lane({ 1: v + 28, 5: v + 24 }, '1...........', '5...........'), len: 1.4 },
  lines: [RUN(v - 4)],
  chords: [
    { inst: 'nylon', lane: lane({ x: v, g: v - 6 }, '....x...g...'), len: 0.5, ring: 0.85, guitar: true },
    ...(flute ? [{ inst: 'flute', lane: lane({ a: v - 22 }, 'a.a.a.a.a.a.', 'a...a...a...'), len: 0.5, octave: 12 }] : []),
  ],
  pump: 0,
})
const verse = part(62, false)
const chorus = part(66, true)

export const candidate: Candidate = {
  about: "MMA's CountryWaltz: the bass root and fifth by bar, the nylon's strum on 2 and 3 and its bass runs, a soft flute arpeggio in the chorus",
  style: { ...code, parts: { ...code.parts, intro: { ...verse, drums: {}, lines: [] }, verse, chorus, c: verse, d: chorus } },
  step: { code: 'compared', date: '2026-12-21', task: 'Task 166', note: "after MMA's CountryWaltz and CountryWaltz1 (the flute arpeggio)", sources: ['docs/research/styles/kantrivalssi.yaml'] },
}
