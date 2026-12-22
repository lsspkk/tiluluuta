/**
 * Marssi, version c (Task 168, style-method rule 0 b): after the Swedish-German band march that
 * "Porilaisten marssi" belongs to (Björneborgarnas marsch, 18th century, public domain; its modern
 * band arrangement by Konrad Greve: docs/web/march-wikipedia-porilaisten.txt), its practice and not its
 * notes: Swedish marches share the German oom-pah at a strict 110-112, the bass drum and the low
 * brass on the downbeats, the alto voices and the snare on the off-beats (march-wikipedia-march-music);
 * the afterbeats here on the accordion (the task's other brass choice), the brass only holding a
 * chord's top in the chorus; the snare's pickup into the next bar for the march's iambic lift. No
 * analysis of the march's own score was found. Spec: docs/research/styles/march.yaml.
 */
import { FUN_STYLES, type FunStyle, type PartLanes } from '../../lib/styles/fun'
import { LEADS, lane, withAlts } from '../../lib/styles/laneKit'
import { leadAlts, moveAlts } from '../../lib/styles/moves'
import type { Candidate } from '../versions'

const code = FUN_STYLES.find((s) => s.id === 'marssi') as FunStyle
const tuba = (v: number) => withAlts(lane({ 1: v, 5: v - 8 }, '1...5...'), [
  { id: 'root', steps: '1...1...', weight: 2 },
  ...moveAlts('1...?...', { 5: 3, P: 2 }),
])
const drums = (v: number): PartLanes['drums'] => ({
  akick: lane({ x: v }, 'x...x...'),
  asnare: withAlts(lane({ x: v - 20, g: v - 36 }, '..x...x.'), [{ id: 'pickup', steps: '..x...xg', weight: 3 }, { id: 'lift', steps: '..x.g.x.', weight: 2 }]),
})
const accordion = (v: number) => ({ inst: 'accordion', lane: withAlts(lane({ x: v }, '..x...x.'), [...leadAlts('..x...n.', LEADS)]), len: 0.2 })
const verse: PartLanes = { drums: drums(88), bass: { inst: 'tuba', lane: tuba(96), len: 0.45 }, chords: [accordion(62)], pump: 0 }
const chorus: PartLanes = {
  drums: { ...drums(94), acrash: lane({ c: 64 }, 'c', '.', '.', '.') },
  bass: { inst: 'tuba', lane: tuba(98), len: 0.45 },
  chords: [accordion(66), { inst: 'brass', lane: lane({ t: 48 }, 't'), len: 1.8 }],
  pump: 0,
}

export const candidate: Candidate = {
  about: 'after the Swedish-German march of Porilaisten marssi: bass drum and tuba on the beats, snare and accordion on the off-beats, strict 112',
  style: { ...code, bpm: 112, parts: { ...code.parts, verse, chorus, c: verse, d: chorus } },
  step: { code: 'compared', date: '2026-12-22', task: 'Task 168', note: 'after the Swedish-German march practice (Porilaisten marssi): the snare and the accordion on the off-beats', sources: ['docs/research/styles/march.yaml', 'docs/web/march-wikipedia-march-music.txt', 'docs/web/march-wikipedia-porilaisten.txt'] },
}
