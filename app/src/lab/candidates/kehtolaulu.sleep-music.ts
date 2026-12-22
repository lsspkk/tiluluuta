/**
 * Kehtolaulu, version c (Task 167, style-method rule 0 b): a modern sleep-music arrangement as the
 * genre is described (docs/web/lull-melodyloops-genre.txt: music box and celesta, soft bells, slowly
 * evolving pads, a distant felt piano; no analysed production was found, so the version follows the
 * genre's description): a hummed pad (voxpad, not the shared pad) held, the celesta as the music box
 * an octave up, its figure held per four-bar phrase in two shapes (rising, or low and high rocking:
 * lull-pressbooks-irish-lullaby's "low, high, low, high"), sparse in the verse; a soft piano's low
 * note on 1 as the bass. No drums. Spec: docs/research/styles/lullaby.yaml.
 */
import { FUN_STYLES, type FunStyle, type PartLanes } from '../../lib/styles/fun'
import { lane, withAlts } from '../../lib/styles/laneKit'
import type { Candidate } from '../versions'

const code = FUN_STYLES.find((s) => s.id === 'kehtolaulu') as FunStyle
const UP = { band: 'up', bandWeight: 5 }
const ROCK = { band: 'rock', bandWeight: 5 }
const box = (v: number, busy: boolean) => withAlts(lane({ a: v, t: v - 4 }, busy ? 'a...a...a...' : 'a...........'), busy
  ? [{ id: 'up', steps: 'a.a.a...a...', weight: 5, ...UP }, { id: 'rock', steps: 'a...t...a...', weight: 5, ...ROCK }, { id: 'rock2', steps: 'a.t.a.t.....', weight: 3, ...ROCK }]
  : [{ id: 'up', steps: 'a.....a.....', weight: 5, ...UP }, { id: 'rock', steps: 'a.....t.....', weight: 5, ...ROCK }])
const bass = { inst: 'piano', lane: lane({ 1: 54 }, '1...........'), len: 2.8, register: { low: 36, top: 52 } }
const pad = { inst: 'voxpad', lane: lane({ h: 30 }, 'h'), len: 2.95 }
const verse: PartLanes = { drums: {}, bass, chords: [pad, { inst: 'celesta', lane: box(38, false), len: 1.6, octave: 12 }], pump: 0 }
const chorus: PartLanes = { drums: {}, bass, chords: [pad, { inst: 'celesta', lane: box(38, true), len: 1.2, octave: 12 }], pump: 0 }

export const candidate: Candidate = {
  about: 'a sleep-music arrangement: a hummed pad, the celesta as a music box rising or rocking per phrase, a soft piano bass',
  style: { ...code, bpm: 72, voicing: 'triad', parts: { ...code.parts, intro: { ...verse, bass: undefined }, verse, chorus, c: verse, d: chorus } },
  step: { code: 'compared', date: '2026-12-22', task: 'Task 167', note: 'after the sleep-music genre (music box, celesta, pads, soft piano): the celesta held per phrase in two shapes', sources: ['docs/research/styles/lullaby.yaml', 'docs/web/lull-melodyloops-genre.txt', 'docs/web/lull-pressbooks-irish-lullaby.txt'] },
}
