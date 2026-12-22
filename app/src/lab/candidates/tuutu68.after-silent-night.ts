/**
 * Tuutulaulu, version b (Task 167, style-method rule 0 b): after the 6/8 accompaniment of "Stille
 * Nacht" (Gruber, 1818, public domain; a cradle song, "schlaf in himmlischer Ruh"), its idea and not
 * its notes: the siciliana's lilt, a long and a short note in each group, the left hand's broken
 * chord going up and down like gentle waves (docs/web/xmas-hoffman-silent-night.txt). Our grid has
 * 8ths, so the siciliana's dotted 8th and 16th is played as its quarter and 8th. The bass a dotted
 * quarter on the first group; in the chorus the flute takes the broken chord an octave up and the
 * piano holds the chord softly (the user likes flute arpeggios). No drums.
 * Spec: docs/research/styles/lullaby.yaml.
 */
import { FUN_STYLES, type FunStyle, type PartLanes } from '../../lib/styles/fun'
import { lane, withAlts } from '../../lib/styles/laneKit'
import type { Candidate } from '../versions'

const code = FUN_STYLES.find((s) => s.id === 'tuutu68') as FunStyle
const wave = (v: number) => withAlts(lane({ a: v }, 'a.aa.a'), [
  { id: 'long', steps: 'a..a.a', weight: 3 },
  { id: 'still', steps: 'a.....', weight: 1 },
])
const bass = { inst: 'upright', lane: lane({ 1: 72 }, '1.....'), len: 1.6 }
const verse: PartLanes = { drums: {}, bass, chords: [{ inst: 'piano', lane: wave(50), len: 0.7, voicing: 'triad' }], pump: 0 }
const chorus: PartLanes = {
  drums: {},
  bass,
  chords: [{ inst: 'piano', lane: lane({ h: 40 }, 'h'), len: 1.95, voicing: 'triad' }, { inst: 'flute', lane: wave(42), len: 0.7, octave: 12, voicing: 'triad' }],
  pump: 0,
}

export const candidate: Candidate = {
  about: "after Stille Nacht's 6/8 lilt (public domain): the broken chord long-short in each group, the flute taking it in the chorus",
  style: { ...code, parts: { ...code.parts, intro: { ...verse, bass: undefined }, verse, chorus, c: verse, d: chorus } },
  step: { code: 'compared', date: '2026-12-22', task: 'Task 167', note: "after Stille Nacht's siciliana lilt (public domain), the flute's broken chord in the chorus", sources: ['docs/research/styles/lullaby.yaml', 'docs/web/xmas-hoffman-silent-night.txt'] },
}
