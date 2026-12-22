/**
 * Country, version c (Task 139, style-method rule 0 b): after the railway and western strums
 * (Wikibooks' guitar course): the western's "1 . 2 + 3 . 4 +", the whole chord on 1 and 3 and the
 * treble strings (the top two) answering on 2 and its and; the chorus the railway's straight 8ths,
 * low strings on 1 and 3, treble on 2 and 4. Spec: docs/research/styles/folk.yaml.
 */
import { FUN_STYLES, type FunStyle, type PartLanes } from '../../lib/styles/fun'
import { lane, withAlts, LEADS } from '../../lib/styles/laneKit'
import { leadAlts, lineAlts } from '../../lib/styles/moves'
import type { Candidate } from '../versions'

const code = FUN_STYLES.find((s) => s.id === 'country') as FunStyle
const BASS = (v: number) => withAlts(lane({ 1: v, 5: v - 8 }, '1.......5.......'), [
  { id: 'two', steps: '1.......', weight: 5 },
  ...lineAlts('1.......#...?...', ['3', '5'], { P: 3, H: 1 }),
])
const verse: PartLanes = {
  drums: { kickSoft: lane({ x: 56 }, 'x.......x.......'), brush: lane({ x: 54 }, '....x.......x...') },
  bass: { inst: 'upright', lane: BASS(92), len: 1.2 },
  chords: [{ inst: 'steelgtr', lane: withAlts(lane({ x: 66, 2: 52 }, 'x...2.2.x...2.2.'), [{ id: 'two', steps: 'x...2.2.', weight: 5 }, ...leadAlts('x...2.2.x...2.n.', LEADS)]), len: 0.25, ring: 0.9, guitar: true }],
  pump: 0,
}
const chorus: PartLanes = {
  drums: { kickSoft: lane({ x: 64 }, 'x.......x.......'), brush: lane({ x: 64, g: 32 }, 'g.g.x.g.g.g.x.g.') },
  bass: { inst: 'upright', lane: withAlts(lane({ 1: 96, 5: 88 }, '1...5...1...5...'), [{ id: 'two', steps: '1...5...', weight: 5 }]), len: 0.9 },
  chords: [{ inst: 'steelgtr', lane: withAlts(lane({ x: 70, 2: 56 }, 'x.x.2.2.x.x.2.2.'), [{ id: 'two', steps: 'x.x.2.2.', weight: 5 }, ...leadAlts('x.x.2.2.x.x.2.n.', LEADS)]), len: 0.2, ring: 0.85, guitar: true }],
  pump: 0,
}

export const candidate: Candidate = {
  about: 'after the railway and western strums (Wikibooks): low strings on the beat, treble answering',
  style: { ...code, swing8: undefined, human: { vol: 0.06, skip: 0, time: 0.02 }, parts: { ...code.parts, verse, chorus, c: verse, d: chorus } },
  step: { code: 'compared', date: '2026-12-20', task: 'Task 139', note: 'after the railway and western strumming patterns', sources: ['docs/research/styles/folk.yaml', 'docs/web/country-wikibooks-railway-western.txt'] },
}
