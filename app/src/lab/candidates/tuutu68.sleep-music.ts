/**
 * Tuutulaulu, version c (Task 167, style-method rule 0 b): a modern sleep-music arrangement in 6/8
 * as the genre is described (docs/web/lull-melodyloops-genre.txt: music box and celesta, soft bells,
 * slowly evolving pads, a distant soft piano; no analysed production was found): the soft piano
 * rocks low and high in each group (lull-pressbooks-irish-lullaby: the piano imitates the rocking
 * chair, low-high; in 6/8 the rocking turns asymmetrical), held per phrase in two shapes; a hummed
 * pad (voxpad) under it; the celesta's high note once a bar in the chorus, quiet; the bass on 1.
 * No drums. Spec: docs/research/styles/lullaby.yaml.
 */
import { FUN_STYLES, type FunStyle, type PartLanes } from '../../lib/styles/fun'
import { lane, withAlts } from '../../lib/styles/laneKit'
import type { Candidate } from '../versions'

const code = FUN_STYLES.find((s) => s.id === 'tuutu68') as FunStyle
const ROCK = { band: 'rock', bandWeight: 6 }
const SWAY = { band: 'sway', bandWeight: 4 }
const rocking = (v: number) => withAlts(lane({ a: v, t: v - 4 }, 'a..t..'), [
  { id: 'rock', steps: 'a..t..', weight: 5, ...ROCK },
  { id: 'rock-still', steps: 'a.....', weight: 1, ...ROCK },
  { id: 'sway', steps: 'a.ta..', weight: 5, ...SWAY },
  { id: 'sway2', steps: 'a.t..t', weight: 3, ...SWAY },
])
const bass = { inst: 'upright', lane: lane({ 1: 68 }, '1.....'), len: 1.8 }
const pad = { inst: 'voxpad', lane: lane({ h: 30 }, 'h'), len: 1.95 }
const verse: PartLanes = { drums: {}, bass, chords: [pad, { inst: 'piano', lane: rocking(46), len: 0.9, voicing: 'triad' }], pump: 0 }
const chorus: PartLanes = { drums: {}, bass, chords: [...verse.chords, { inst: 'celesta', lane: lane({ t: 32 }, '...t..', '......'), len: 1.2, octave: 12 }], pump: 0 }

export const candidate: Candidate = {
  about: 'a sleep-music arrangement in 6/8: the soft piano rocking low and high per phrase, a hummed pad, a quiet celesta note',
  style: { ...code, bpm: 50, parts: { ...code.parts, intro: { ...verse, bass: undefined }, verse, chorus, c: verse, d: chorus } },
  step: { code: 'compared', date: '2026-12-22', task: 'Task 167', note: 'after the sleep-music genre: the piano rocking low-high per phrase, voxpad, celesta', sources: ['docs/research/styles/lullaby.yaml', 'docs/web/lull-melodyloops-genre.txt', 'docs/web/lull-pressbooks-irish-lullaby.txt'] },
}
