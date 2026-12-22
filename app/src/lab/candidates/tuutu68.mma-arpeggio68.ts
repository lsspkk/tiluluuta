/**
 * Tuutulaulu, version a (Task 167, style-method rule 0 a): MMA's Arpeggio68 (stdlib/arpeggio68.mma,
 * Bob van der Poel, GPL-2.0-or-later; "a simple set of arpeggios, great for lesson pieces and
 * lullabies"): the piano's chord one note an 8th, six a bar, long (articulate 160), with the bass
 * on 1; the chorus Arpeggio68Sus, strings held under it; the intro Arpeggio68Intro's two notes a bar.
 * No drums. Spec: docs/research/styles/lullaby.yaml.
 */
import { FUN_STYLES, type FunStyle, type PartLanes } from '../../lib/styles/fun'
import { lane } from '../../lib/styles/laneKit'
import type { Candidate } from '../versions'

const code = FUN_STYLES.find((s) => s.id === 'tuutu68') as FunStyle
const bass = { inst: 'upright', lane: lane({ 1: 74 }, '1.....'), len: 1.6 }
const arp = { inst: 'piano', lane: lane({ a: 50 }, 'aaaaaa'), len: 0.55 }
const verse: PartLanes = { drums: {}, bass, chords: [arp], pump: 0 }
const chorus: PartLanes = { drums: {}, bass, chords: [arp, { inst: 'strings', lane: lane({ h: 32 }, 'h'), len: 1.95 }], pump: 0 }

export const candidate: Candidate = {
  about: "MMA's Arpeggio68: the piano's chord one note an 8th, the bass on 1, strings held in the chorus",
  style: { ...code, parts: { ...code.parts, intro: { drums: {}, chords: [{ inst: 'piano', lane: lane({ a: 46 }, 'a..a..'), len: 1.4 }], pump: 0 }, verse, chorus, c: verse, d: chorus } },
  step: { code: 'compared', date: '2026-12-22', task: 'Task 167', note: "after MMA's Arpeggio68, Arpeggio68Sus and Arpeggio68Intro", sources: ['docs/research/styles/lullaby.yaml'] },
}
