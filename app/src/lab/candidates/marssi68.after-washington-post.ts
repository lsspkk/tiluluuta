/**
 * Marssi 6/8, version b (Task 168, style-method rule 0 b): after Sousa's 6/8 march ("The Washington
 * Post", 1889, public domain), its band practice and not its notes (no breakdown of its parts was
 * found): the march band in two, the tuba's dotted quarters on the groups, now and then a phrase of
 * root, fifth and a pickup; the brass section on each group's last 8th, short (the task's brass
 * choice); the bass drum on both groups with the cymbal on the same part, a crash-boom at the end of
 * a part (docs/web/march-excelcia-percussion.txt); the snare's figure with a roll into the next
 * bar; the countermelody added in the chorus on the clarinet, long notes by step
 * (march-libretexts-stars-stripes, march-wikipedia-march-music). Spec: docs/research/styles/march.yaml.
 */
import { FUN_STYLES, type FunStyle, type LineLane, type PartLanes } from '../../lib/styles/fun'
import { LEADS, lane, withAlts } from '../../lib/styles/laneKit'
import { leadAlts, moveAlts } from '../../lib/styles/moves'
import type { Candidate } from '../versions'

const code = FUN_STYLES.find((s) => s.id === 'marssi68') as FunStyle
const tuba = (v: number) => withAlts(lane({ 1: v, 5: v - 8, 3: v - 8 }, '1..5..'), [
  { id: 'oom', steps: '1..5..', weight: 5, band: 'oom', bandWeight: 7 },
  { id: 'pick', steps: '1..5.3', weight: 5, band: 'pick', bandWeight: 3 },
  ...moveAlts('1..?..', { 5: 3, P: 2 }),
])
const snare = (v: number) => withAlts(lane({ x: v, g: v - 22 }, 'x.gx.g'), [
  { id: 'plain', steps: 'x..x..', weight: 2 },
  { id: 'roll', steps: 'x..ggg', weight: 9, mask: { phrase: ['last'] } },
])
const ends = (ch: string, v: number) => withAlts(lane({ [ch]: v }, `${ch}..${ch}..`), [{ id: 'boom', steps: `${ch}.....`, weight: 9, mask: { phrase: ['last'] } }])
const COUNTER = (v: number): LineLane => ({
  inst: 'clarinet',
  lane: withAlts(lane({ 3: v, 5: v - 2, 2: v - 4, 6: v - 4 }, '3_____'), [
    { id: 'step', steps: '3__2__', weight: 3 },
    { id: 'up', steps: '5__6__', weight: 2 },
  ]),
  len: 1,
  articulation: { long: true, share: 0.9 },
  register: { low: 62, top: 80 },
  smooth: true,
})
const afterbeats = (v: number) => ({ inst: 'brass', lane: withAlts(lane({ x: v }, '..x..x'), [...leadAlts('..x..n', LEADS)]), len: 0.18 })
const verse: PartLanes = { drums: { akick: ends('x', 88), asnare: snare(72) }, bass: { inst: 'tuba', lane: tuba(96), len: 0.5 }, chords: [afterbeats(60)], pump: 0 }
const chorus: PartLanes = {
  drums: { akick: ends('x', 94), asnare: snare(76), acrash: ends('c', 32) },
  bass: { inst: 'tuba', lane: tuba(98), len: 0.5 },
  lines: [COUNTER(50)],
  chords: [afterbeats(64)],
  pump: 0,
}

export const candidate: Candidate = {
  about: "after Sousa's 6/8 band (The Washington Post): brass afterbeats, the cymbal with the bass drum, a roll into each part's end, the clarinet's countermelody",
  style: { ...code, bpm: 116, parts: { ...code.parts, verse, chorus, c: verse, d: chorus } },
  step: { code: 'compared', date: '2026-12-22', task: 'Task 168', note: "after Sousa's 6/8 band practice (public domain): brass afterbeats, the countermelody in the chorus", sources: ['docs/research/styles/march.yaml', 'docs/web/march-libretexts-stars-stripes.txt', 'docs/web/march-excelcia-percussion.txt', 'docs/web/march-wikipedia-march-music.txt'] },
}
