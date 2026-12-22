/**
 * Kantrivalssi, version b (Task 166, style-method rule 0 b): after the band groove of "Tennessee
 * Waltz" (Patti Page, Patsy Cline) as the lessons describe it, its ideas and not its notes:
 * - guitar: the waltz strum "down (bass note), down-up, down-up", the first beat accented, swung
 *   8ths (docs/web/cwaltz-songtabs-tennessee-waltz.txt, cwaltz-rockclass-tennessee-waltz.txt): the
 *   bass note on 1 alternating root and fifth by bar, the strums on 2 and 3 with their upstrokes
 *   (waltz-creativeguitar-country-strum: the alternate bass-note process);
 * - bass: root on 1, the fifth the next bar, a walk into a change (the task's decision);
 * - drums: the slow country waltz (drum-pas-country-grooves: Tennessee Waltz is its first example):
 *   the kick on 1, the brush on 2 and 3; in the chorus the pedal hat on 2 and 3, a second kick and a
 *   ghost, as its variations 2 and 3;
 * - fills: the mandolin between the singer's lines, a short line down into the next chord on the last
 *   bar of each part (no pedal steel in the bank); no accordion (the guitar has 2 and 3).
 * Spec: docs/research/styles/kantrivalssi.yaml.
 */
import { FUN_STYLES, type FunStyle, type LineLane, type PartLanes } from '../../lib/styles/fun'
import { LEADS, lane, withAlts } from '../../lib/styles/laneKit'
import { leadAlts } from '../../lib/styles/moves'
import type { Candidate } from '../versions'

const code = FUN_STYLES.find((s) => s.id === 'kantrivalssi') as FunStyle
// The bass note the guitar's thumb plays on 1 (a line, in order: no alternatives).
const THUMB = (v: number): LineLane => ({ inst: 'steelgtr', lane: lane({ 1: v, 5: v - 4 }, '1...........', '5...........'), len: 0.9, register: { low: 40, top: 55 } })
const STRUM = (v: number) => ({ inst: 'steelgtr', lane: withAlts(lane({ x: v, g: Math.round(v * 0.75) }, '....x.g.x.g.'), [{ id: 'plain', steps: '....x...x...', weight: 3 }, ...leadAlts('....x.g.n...', LEADS)]), len: 0.3, ring: 0.85, guitar: true })
const FILL = (v: number): LineLane => ({
  inst: 'mandolin',
  lane: withAlts(lane({ 5: v }, '............'), [{ id: 'fill', steps: '....5.3.2.P.', weight: 9, mask: { phrase: ['last'] } }]),
  len: 0.4,
  register: { low: 67, top: 84 },
  smooth: true,
})
const bass = (v: number) => ({ inst: 'upright', lane: lane({ 1: v, 5: v - 8 }, '1...........', '5...........'), len: 1.6, articulation: { long: true, share: 0.9 } })
const verse: PartLanes = {
  drums: { kickSoft: lane({ x: 42 }, 'x...........'), brush: lane({ x: 40 }, '....x...x...') },
  bass: bass(88),
  lines: [THUMB(50), FILL(50)],
  chords: [STRUM(58)],
  pump: 0,
}
const chorus: PartLanes = {
  drums: { kickSoft: lane({ x: 46 }, 'x...........', 'x.......x...'), brush: lane({ x: 44, g: 26 }, '....x...x...', '....x.g.x...'), hatPedal: lane({ x: 36 }, '....x...x...') },
  bass: bass(92),
  lines: [THUMB(54), FILL(56)],
  chords: [STRUM(64)],
  pump: 0,
}

export const candidate: Candidate = {
  about: "after Tennessee Waltz's band: the bass note then down-up down-up, the slow country waltz on brushes, mandolin fills at part ends",
  style: { ...code, swing8: 0.6, parts: { ...code.parts, intro: { ...verse, drums: {}, lines: [THUMB(46)] }, verse, chorus, c: verse, d: chorus } },
  step: { code: 'compared', date: '2026-12-21', task: 'Task 166', note: "after Tennessee Waltz's groove (the lessons): the waltz strum with the bass note, PAS's slow country waltz", sources: ['docs/research/styles/kantrivalssi.yaml', 'docs/web/cwaltz-songtabs-tennessee-waltz.txt', 'docs/web/cwaltz-rockclass-tennessee-waltz.txt', 'docs/web/drum-pas-country-grooves.txt', 'docs/web/waltz-creativeguitar-country-strum.txt'] },
}
