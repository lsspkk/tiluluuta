/**
 * Kantrivalssi, version c (Task 166, style-method rule 0 b): the newer slow country waltz in its
 * triplet feel ("Strawberry Wine" is PAS's newer example of the groove; no breakdown of it was
 * found, so the version follows the lessons): the 8th-triplet 3/4 waltz that country uses
 * (docs/web/cwaltz-studydrums-waltz.txt) on a 9-step bar, the hat in triplets, the kick on 1, the
 * brush on 2 and 3 (drum-pas-country-grooves); the steel-string guitar picks its chord in ringing
 * triplets, an arpeggio held per phrase in two shapes (up, or the bass note then the top); the bass
 * long on 1 alternating root and fifth by bar; in the chorus the accordion holds the chord softly
 * under it (it answers, it does not play 2 and 3). Spec: docs/research/styles/kantrivalssi.yaml.
 */
import { FUN_STYLES, type FunStyle, type PartLanes } from '../../lib/styles/fun'
import { lane, withAlts } from '../../lib/styles/laneKit'
import { moveAlts } from '../../lib/styles/moves'
import type { Candidate } from '../versions'

const code = FUN_STYLES.find((s) => s.id === 'kantrivalssi') as FunStyle
const UP = { band: 'up', bandWeight: 6 }
const TOP = { band: 'top', bandWeight: 4 }
const PICK = (v: number) => ({
  inst: 'steelgtr',
  lane: withAlts(lane({ a: v, t: v - 6, x: v + 4 }, 'aaaaaaaaa'), [
    { id: 'up', steps: 'aaaaaaaaa', weight: 5, ...UP },
    { id: 'uprest', steps: 'aaaaaa...', weight: 2, ...UP },
    { id: 'bass-top', steps: 'a.ta.ta.t', weight: 5, ...TOP },
    { id: 'chord-top', steps: 'x.tt.tt.t', weight: 2, ...TOP },
  ]),
  len: 0.5,
  ring: 0.9,
})
const bass = (v: number) => withAlts(lane({ 1: v, 5: v - 8 }, '1........'), [
  { id: 'five', steps: '5........', weight: 4 },
  ...moveAlts('1.....?..', { 5: 3, P: 2 }),
])
const drums = (v: number): PartLanes['drums'] => ({
  ahat: lane({ x: v - 20, g: v - 34 }, 'xggxggxgg'),
  kickSoft: lane({ x: v - 14 }, 'x........'),
  brush: lane({ x: v - 16 }, '...x..x..'),
})
const verse: PartLanes = {
  drums: drums(60),
  bass: { inst: 'upright', lane: bass(88), len: 2.4, articulation: { long: true, share: 0.9 } },
  chords: [PICK(50)],
  pump: 0,
}
const chorus: PartLanes = {
  drums: drums(66),
  bass: { inst: 'upright', lane: bass(92), len: 2.4, articulation: { long: true, share: 0.9 } },
  chords: [PICK(56), { inst: 'accordion', lane: lane({ h: 30 }, 'h'), len: 2.9 }],
  pump: 0,
}

export const candidate: Candidate = {
  about: "the newer slow country waltz in triplets: hat triplets, the steel guitar picking ringing arpeggios per phrase, the accordion held in the chorus",
  style: { ...code, grid: 3, bpm: 76, parts: { ...code.parts, intro: { ...verse, drums: {} }, verse, chorus, c: verse, d: chorus } },
  step: { code: 'compared', date: '2026-12-21', task: 'Task 166', note: 'the 8th-triplet country waltz (Study Drums, PAS): triplet picking per phrase, hat triplets', sources: ['docs/research/styles/kantrivalssi.yaml', 'docs/web/cwaltz-studydrums-waltz.txt', 'docs/web/drum-pas-country-grooves.txt'] },
}
