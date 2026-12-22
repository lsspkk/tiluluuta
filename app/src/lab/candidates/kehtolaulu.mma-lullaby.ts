/**
 * Kehtolaulu, version a (Task 167, style-method rule 0 a): MMA's lullaby grooves (Bob van der
 * Poel, GPL-2.0-or-later). lullaby.mma ("gentle, soft lullaby", in 4) plays the chord one note a
 * beat on a guitar; its 3/4 form is arpeggiowaltz.mma ("great for lesson pieces and lullabies"): the
 * piano's chord one note a quarter (AR4), long (articulate 130), in the verse; one note an 8th (AR8)
 * in the chorus with SlowStrings held under it (LullabySus); Lullaby1's bass on 1, a dotted half. No
 * drums. Spec: docs/research/styles/lullaby.yaml.
 */
import { FUN_STYLES, type FunStyle, type PartLanes } from '../../lib/styles/fun'
import { lane } from '../../lib/styles/laneKit'
import type { Candidate } from '../versions'

const code = FUN_STYLES.find((s) => s.id === 'kehtolaulu') as FunStyle
const bass = { inst: 'upright', lane: lane({ 1: 72 }, '1...........'), len: 2.8 }
const verse: PartLanes = { drums: {}, bass, chords: [{ inst: 'piano', lane: lane({ a: 50 }, 'a...a...a...'), len: 1.3 }], pump: 0 }
const chorus: PartLanes = {
  drums: {},
  bass,
  chords: [{ inst: 'piano', lane: lane({ a: 50 }, 'a.a.a.a.a.a.'), len: 0.7 }, { inst: 'strings', lane: lane({ h: 32 }, 'h'), len: 2.9 }],
  pump: 0,
}

export const candidate: Candidate = {
  about: "MMA's ArpeggioWaltz and Lullaby: the chord one note a quarter, in the chorus one an 8th with strings, the bass on 1",
  style: { ...code, parts: { ...code.parts, intro: { ...verse, bass: undefined }, verse, chorus, c: verse, d: chorus } },
  step: { code: 'compared', date: '2026-12-22', task: 'Task 167', note: "after MMA's ArpeggioWaltz (AR4, AR8) and Lullaby (bass, strings)", sources: ['docs/research/styles/lullaby.yaml'] },
}
