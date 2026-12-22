/**
 * Kehtolaulu, version b (Task 167, style-method rule 0 b): after the accompaniment of Brahms's
 * "Wiegenlied" (Op. 49 No. 4, 1868, public domain; docs/web/lull-wikipedia-brahms.txt), its idea
 * and not its notes: the hands interlock in syncopation and the harmony rocks back and forth (K.
 * Bottge, 19th-Century Music 28/3, 2005, from its abstract; the page would not save). Here the
 * bass's long note on 1, a middle voice on 2 and 3, the right hand's soft chords on the ands
 * between them; every second bar the right hand's top note only, so the sound rocks between full and
 * light. The chorus adds a celesta's high top note, quiet (density, not loudness). No drums.
 * Spec: docs/research/styles/lullaby.yaml.
 */
import { FUN_STYLES, type FunStyle, type PartLanes } from '../../lib/styles/fun'
import { lane } from '../../lib/styles/laneKit'
import type { Candidate } from '../versions'

const code = FUN_STYLES.find((s) => s.id === 'kehtolaulu') as FunStyle
const bass = { inst: 'upright', lane: lane({ 1: 70 }, '1...........'), len: 2.8 }
const hands = [
  { inst: 'piano', lane: lane({ a: 44 }, '....a...a...'), len: 0.9, voicing: 'triad' as const },
  { inst: 'piano', lane: lane({ x: 40, t: 40 }, '..x...x...x.', '..t...t...x.'), len: 0.45, octave: 12, voicing: 'triad' as const },
]
const verse: PartLanes = { drums: {}, bass, chords: hands, pump: 0 }
const chorus: PartLanes = { drums: {}, bass, chords: [...hands, { inst: 'celesta', lane: lane({ t: 34 }, 't...........', '........t...'), len: 1.6, octave: 12 }], pump: 0 }

export const candidate: Candidate = {
  about: "after Brahms's Wiegenlied's accompaniment: the hands interlocking in syncopation, a long bass, the sound rocking full and light",
  style: { ...code, bpm: 76, parts: { ...code.parts, intro: { ...verse, bass: undefined }, verse, chorus, c: verse, d: chorus } },
  step: { code: 'compared', date: '2026-12-22', task: 'Task 167', note: "after the accompaniment of Brahms's Wiegenlied (public domain): interlocking syncopations", sources: ['docs/research/styles/lullaby.yaml', 'docs/web/lull-wikipedia-brahms.txt'] },
}
