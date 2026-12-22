/**
 * Marssi 6/8, version c (Task 168, style-method rule 0 b): the German and Swedish band march in 6/8,
 * its practice (no second 6/8 march's score analysis was found, so the version is named after the
 * practice): a strict tempo, the bass drum and the low brass on the downbeats, the snare and the
 * alto voices on the off-beats, the oom-pah (docs/web/march-wikipedia-march-music.txt); here the
 * afterbeats on the accordion (the task's other brass choice), the snare on each group's last two
 * 8ths, the brass holding the chord's top note in the chorus. Spec: docs/research/styles/march.yaml.
 */
import { FUN_STYLES, type FunStyle, type PartLanes } from '../../lib/styles/fun'
import { LEADS, lane, withAlts } from '../../lib/styles/laneKit'
import { leadAlts, moveAlts } from '../../lib/styles/moves'
import type { Candidate } from '../versions'

const code = FUN_STYLES.find((s) => s.id === 'marssi68') as FunStyle
const tuba = (v: number) => withAlts(lane({ 1: v, 5: v - 8 }, '1..5..'), [...moveAlts('1..?..', { 5: 3, P: 2 })])
const drums = (v: number): PartLanes['drums'] => ({
  akick: lane({ x: v }, 'x..x..'),
  asnare: withAlts(lane({ x: v - 22, g: v - 36 }, '..x..x'), [{ id: 'pair', steps: '.gx.gx', weight: 2 }]),
})
const accordion = (v: number) => ({ inst: 'accordion', lane: withAlts(lane({ x: v, g: v - 12 }, '..x..x'), [{ id: 'pah-pah', steps: '.gx.gx', weight: 2 }, ...leadAlts('..x..n', LEADS)]), len: 0.2 })
const verse: PartLanes = { drums: drums(88), bass: { inst: 'tuba', lane: tuba(96), len: 0.5 }, chords: [accordion(62)], pump: 0 }
const chorus: PartLanes = {
  drums: { ...drums(94), acrash: lane({ c: 62 }, 'c', '.', '.', '.') },
  bass: { inst: 'tuba', lane: tuba(98), len: 0.5 },
  chords: [accordion(66), { inst: 'brass', lane: lane({ t: 46 }, 't'), len: 1.8 }],
  pump: 0,
}

export const candidate: Candidate = {
  about: 'the German-Swedish band march in 6/8: bass drum and tuba on the groups, snare and accordion on the off-beats, strict 112',
  style: { ...code, bpm: 112, parts: { ...code.parts, verse, chorus, c: verse, d: chorus } },
  step: { code: 'compared', date: '2026-12-22', task: 'Task 168', note: 'after the German-Swedish march practice in 6/8: snare and accordion on the off-beats', sources: ['docs/research/styles/march.yaml', 'docs/web/march-wikipedia-march-music.txt'] },
}
