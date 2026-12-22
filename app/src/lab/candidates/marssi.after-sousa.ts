/**
 * Marssi, version b (Task 168, style-method rule 0 b): after Sousa's band ("The Stars and Stripes
 * Forever", 1896, public domain), its ideas and not its notes: the march band with the brass section
 * on the afterbeats (the task's brass choice for this version), the tuba on the beats, root and fifth,
 * short, now and then walking a phrase; the bass drum on the beats with the cymbal playing the same
 * part, a crash-boom at the end of a strain (docs/web/march-excelcia-percussion.txt); the snare's
 * figure with a pickup into the next bar (march-soundbrenner-rhythm); a countermelody added when a
 * strain repeats (march-libretexts-stars-stripes: the piccolo's and the trombones' countermelodies on
 * the repeats; march-wikipedia-march-music): here the clarinet's long stepping line in the chorus,
 * in its warm range. American march tempo, 120. Spec: docs/research/styles/march.yaml.
 */
import { FUN_STYLES, type FunStyle, type LanePattern, type LineLane, type PartLanes } from '../../lib/styles/fun'
import { LEADS, lane, withAlts } from '../../lib/styles/laneKit'
import { leadAlts, moveAlts } from '../../lib/styles/moves'
import type { Candidate } from '../versions'

const code = FUN_STYLES.find((s) => s.id === 'marssi') as FunStyle
const OOM = { band: 'oom', bandWeight: 7 }
const WALK = { band: 'walk', bandWeight: 3 }
const TUBA: LanePattern[] = [
  { id: 'oom', steps: '1...5...', weight: 5, ...OOM },
  { id: 'oom3', steps: '1...3...', weight: 2, ...OOM },
  { id: 'walk', steps: '1.2.3.5.', weight: 5, ...WALK },
  ...moveAlts('1...?...', { 5: 3, P: 2, H: 1 }),
]
const tuba = (v: number) => withAlts(lane({ 1: v, 5: v - 8, 3: v - 8, 2: v - 10 }, '1...5...'), TUBA)
const snare = (v: number) => withAlts(lane({ x: v, a: v + 14, g: v - 18 }, 'x.g.a.gg'), [
  { id: 'plain', steps: 'x.g.a.g.', weight: 3 },
  { id: 'drag', steps: 'x.ggx.gg', weight: 2 },
  { id: 'roll', steps: 'x...gggg', weight: 9, mask: { phrase: ['last'] } },
])
const bassDrum = (v: number) => withAlts(lane({ x: v }, 'x...x...'), [{ id: 'boom', steps: 'x.......', weight: 9, mask: { phrase: ['last'] } }])
const cymbal = (v: number) => withAlts(lane({ c: v }, 'c...c...'), [{ id: 'crash', steps: 'c.......', weight: 9, mask: { phrase: ['last'] } }])
const afterbeats = (v: number) => ({ inst: 'brass', lane: withAlts(lane({ x: v }, '..x...x.'), [...leadAlts('..x...n.', LEADS)]), len: 0.18 })
const COUNTER = (v: number): LineLane => ({
  inst: 'clarinet',
  lane: withAlts(lane({ 3: v, 5: v - 2, 2: v - 4, 6: v - 4 }, '3_______'), [
    { id: 'step', steps: '3___2___', weight: 3 },
    { id: 'up', steps: '5___6___', weight: 2 },
    { id: 'long', steps: '5_______', weight: 3 },
  ]),
  len: 1,
  articulation: { long: true, share: 0.9 },
  register: { low: 62, top: 80 },
  smooth: true,
})
const verse: PartLanes = {
  drums: { akick: bassDrum(88), asnare: snare(70) },
  bass: { inst: 'tuba', lane: tuba(96), len: 0.4 },
  chords: [afterbeats(60)],
  pump: 0,
}
const chorus: PartLanes = {
  drums: { akick: bassDrum(94), asnare: snare(74), acrash: cymbal(34) },
  bass: { inst: 'tuba', lane: tuba(98), len: 0.4 },
  lines: [COUNTER(50)],
  chords: [afterbeats(64)],
  pump: 0,
}

export const candidate: Candidate = {
  about: "after Sousa's band: brass on the afterbeats, the cymbal with the bass drum, a crash-boom at part ends, the clarinet's countermelody in the chorus",
  style: { ...code, bpm: 120, parts: { ...code.parts, verse, chorus, c: verse, d: chorus } },
  step: { code: 'compared', date: '2026-12-22', task: 'Task 168', note: "after Sousa's band (public domain): brass afterbeats, cymbal with the bass drum, the countermelody on the repeat", sources: ['docs/research/styles/march.yaml', 'docs/web/march-libretexts-stars-stripes.txt', 'docs/web/march-excelcia-percussion.txt', 'docs/web/march-wikipedia-march-music.txt', 'docs/web/march-soundbrenner-rhythm.txt'] },
}
