/**
 * Country, version b (Task 139, style-method rule 0 b): after Johnny Cash's boom-chick as Guitar
 * World teaches it ("1 and 2 and a 3 and 4 and a", down down down down up) with Luther Perkins'
 * muted train feel: strums on the beats, choked light chops between, the bass alternating root and
 * fifth, brushes on the snare. Straight, driving. General ideas, not a song. Spec: docs/research/styles/folk.yaml.
 */
import { FUN_STYLES, type FunStyle, type PartLanes } from '../../lib/styles/fun'
import { lane, withAlts, LEADS } from '../../lib/styles/laneKit'
import { leadAlts, lineAlts } from '../../lib/styles/moves'
import type { Candidate } from '../versions'

const code = FUN_STYLES.find((s) => s.id === 'country') as FunStyle
const BOOM = (x: number) => withAlts(lane({ x, g: Math.round(x * 0.6) }, 'x.g.x.ggx.g.x.gg'), [
  { id: 'two', steps: 'x.g.x.gg', weight: 5 },
  ...leadAlts('x.g.x.ggx.g.x.n.', LEADS),
])
const BASS = (v: number) => withAlts(lane({ 1: v, 5: v - 8 }, '1.......5.......'), [
  { id: 'two', steps: '1.......', weight: 5 },
  ...lineAlts('1.......#...?...', ['3', '5'], { P: 2, H: 2 }),
])
const verse: PartLanes = {
  drums: { brush: lane({ x: 60, g: 30 }, 'g.g.x.g.g.g.x.g.') },
  bass: { inst: 'upright', lane: BASS(94), len: 0.9 },
  chords: [{ inst: 'steelgtr', lane: BOOM(64), len: 0.2, ring: 0.85, guitar: true }],
  pump: 0,
}
const chorus: PartLanes = {
  drums: { brush: lane({ x: 70, g: 36 }, 'ggggxgggggggxggg'), kickSoft: lane({ x: 64 }, 'x.......x.......') },
  bass: { inst: 'upright', lane: BASS(98), len: 0.9 },
  chords: [{ inst: 'steelgtr', lane: BOOM(72), len: 0.2, ring: 0.85, guitar: true }],
  pump: 0,
}

export const candidate: Candidate = {
  about: "after Johnny Cash's boom-chick (Guitar World): strums on the beats, choked chops between, brushes",
  style: { ...code, bpm: 112, swing8: undefined, human: { vol: 0.05, skip: 0, time: 0.015 }, parts: { ...code.parts, verse, chorus, c: verse, d: chorus } },
  step: { code: 'compared', date: '2026-12-20', task: 'Task 139', note: "after Johnny Cash's boom-chick and Luther Perkins' muted train", sources: ['docs/research/styles/folk.yaml', 'docs/web/country-guitarworld-cash-boom-chick.txt', 'docs/web/country-americansongwriter-50s-riffs.txt'] },
}
