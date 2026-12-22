/**
 * Bossa, version a (Task 163, style-method rule 0 a): MMA's BossaNova (stdlib/bossanova.mma, Bob
 * van der Poel, GPL-2.0-or-later; "a great latin rhythm for pieces like Girl From Ipanema"). MMA
 * plays its bass on a guitar (Voice JazzGuitar): here the nylon's thumb, a line, no upright:
 * root and fifth on 1 and 3 in the first bar, then the Basic figure (root a dotted quarter, the
 * fifth on the and of 2 and on 3, the root on the and of 4). The fingers' chords in MMA's two bars
 * (1 2 3, the and of 3, the and of 4; then the and of 1, the and of 2, 3, 4). The cabasa (our
 * shaker) in 8ths with 2 and 4 accented, the side stick's 3-2 clave, the kick 1, the and of 2, 3,
 * the and of 4. MMA's congas and bongo are left out: the kit has none. Spec: docs/research/styles/bossa.yaml.
 */
import { FUN_STYLES, type FunStyle, type LineLane, type PartLanes } from '../../lib/styles/fun'
import { lane } from '../../lib/styles/laneKit'
import type { Candidate } from '../versions'

const code = FUN_STYLES.find((s) => s.id === 'bossa') as FunStyle
const THUMB = (v: number): LineLane => ({
  inst: 'nylon',
  lane: lane({ 1: v, 5: v - 8 }, '1.......5.......', '1.....5.5.....1.', '1.....5.5.....1.', '1.....5.5.....1.'),
  len: 1,
  articulation: { long: true, share: 0.7 },
  register: { low: 40, top: 55 },
})
const part = (v: number): PartLanes => ({
  drums: {
    shaker: lane({ x: v - 18, a: v - 10 }, 'x.x.a.x.x.x.a.x.'),
    rim: lane({ x: v - 10 }, 'x.....x.....x...', '....x.....x.....'),
    kickSoft: lane({ x: v - 8 }, 'x.....x.x.....x.'),
  },
  lines: [THUMB(v + 4)],
  chords: [{ inst: 'nylon', lane: lane({ x: v, g: v - 10 }, 'x...x...x.x...x.', '..x...x.x...x...'), len: 0.6, voicing: 'ninth', top: 4, strum: 0.01 }],
  pump: 0,
})
const verse = part(56)
const chorus = part(62)

export const candidate: Candidate = {
  about: "MMA's BossaNova: the bass on the guitar's thumb, MMA's two-bar chords, cabasa, side-stick clave",
  style: { ...code, bpm: 130, parts: { ...code.parts, intro: { ...verse, drums: { shaker: verse.drums.shaker } }, verse, chorus, c: verse, d: chorus } },
  step: { code: 'compared', date: '2026-12-21', task: 'Task 163', note: "after MMA's BossaNova, its bass on the nylon's thumb", sources: ['docs/research/styles/bossa.yaml'] },
}
