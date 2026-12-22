/**
 * Blues 6/8, version b (Task 165, style-method rule 0 b): after the slow blues of T-Bone Walker's
 * "(Call It) Stormy Monday", its ideas and not its notes; no breakdown of the record's bass and
 * drums was found, so those follow the slow-blues lessons:
 * - guitar (clean electric): T-Bone's ninth chords on the top strings, the same shape slid into
 *   the chord from a half step above or below (letters s, b: jazz.yaml comping.slide), the 13th on
 *   top as a small melody (docs/web/blues-gw-tbone-walker.txt, blues-gw-slow-blues-comping.txt);
 * - bass: the slow blues's two feels, a band per four-bar phrase: one sustained note, or the first
 *   and third of each triplet walking 1 3 5 6 b7 through the chord; chromatic notes into a change,
 *   sparingly (blues-notreble-slow-each-note);
 * - drums: the 6/8 blues lesson's groove: the closed hat on every 8th, the bass drum on 1, the
 *   backbeat on 4; in the chorus the ride, the pedal hat with the backbeat, a ghost after it; soft,
 *   dark sounds (blues-bonedo-68-blues).
 * Spec: docs/research/styles/blues68.yaml.
 */
import { FUN_STYLES, type FunStyle, type LanePattern, type PartLanes } from '../../lib/styles/fun'
import { LEADS, lane, withAlts } from '../../lib/styles/laneKit'
import { leadAlts, moveAlts } from '../../lib/styles/moves'
import type { Candidate } from '../versions'

const code = FUN_STYLES.find((s) => s.id === 'blues68') as FunStyle
const HOLD = { band: 'hold', bandWeight: 5 }
const WALK = { band: 'walk', bandWeight: 5 }
const BASS: LanePattern[] = [
  { id: 'long', steps: '1.....', weight: 5, ...HOLD },
  { id: 'one5', steps: '1..5..', weight: 3, ...HOLD },
  { id: 'walk', steps: '1.35.6', weight: 5, ...WALK },
  { id: 'walk2', steps: '1.35.6' + '7.65.3', weight: 5, ...WALK },
  { id: 'chrom', steps: '1.23.3', weight: 1, ...WALK, mask: { next: ['up4'] } },
  ...moveAlts('1.35.?', { A: 3, P: 2, H: 1 }),
]
const bass = (v: number) => withAlts(lane({ 1: v, 3: v - 8, 5: v - 6, 6: v - 8, 7: v - 6, 2: v - 10 }, '1..5..'), BASS)
const GUITAR: LanePattern[] = [
  { id: 'slideup', steps: 'x.sx..', weight: 3 },
  { id: 'slidedown', steps: 'x.bx..', weight: 2 },
  { id: 'top13', steps: 'x..t.t', weight: 2 },
  { id: 'held', steps: 'h.....', weight: 2 },
  ...leadAlts('x....n', LEADS),
]
const guitar = (v: number) => withAlts(lane({ x: v, s: v - 12, b: v - 12, t: v - 8, h: v - 4, n: v }, 'x..x..'), GUITAR)
const verse: PartLanes = {
  drums: { ahat: lane({ x: 46, g: 32 }, 'xggxgg'), akick: lane({ x: 66 }, 'x.....'), asnare: lane({ x: 74 }, '...x..') },
  bass: { inst: 'bass', lane: bass(86), len: 1.6, articulation: { long: true, share: 0.85 } },
  chords: [{ inst: 'elgtr', lane: guitar(62), len: 0.5, voicing: 'ninth', top: 3, strum: 0.015 }],
  pump: 0,
}
const chorus: PartLanes = {
  drums: { ride: lane({ x: 54, g: 40 }, 'xggxgg'), hatPedal: lane({ x: 50 }, '...x..'), akick: lane({ x: 70 }, 'x.....'), asnare: lane({ x: 80, g: 30 }, '...xg.'), acrash: lane({ c: 64 }, 'c', '.', '.', '.') },
  bass: { inst: 'bass', lane: bass(90), len: 1.2, articulation: { long: true, share: 0.8 } },
  chords: [{ inst: 'elgtr', lane: guitar(68), len: 0.5, voicing: 'ninth', top: 3, strum: 0.015 }],
  pump: 0,
}

export const candidate: Candidate = {
  about: "after Stormy Monday's slow blues: T-Bone's ninths slid in from a half step, a held or walking bass per phrase, the 6/8 blues beat",
  style: { ...code, parts: { ...code.parts, intro: { ...verse, bass: undefined, drums: { ahat: verse.drums.ahat } }, verse, chorus, c: verse, d: chorus } },
  step: { code: 'compared', date: '2026-12-21', task: 'Task 165', note: "after Stormy Monday's guitar (T-Bone's ninths and slides), the slow-blues lessons' bass and drums", sources: ['docs/research/styles/blues68.yaml', 'docs/web/blues-gw-tbone-walker.txt', 'docs/web/blues-gw-slow-blues-comping.txt', 'docs/web/blues-notreble-slow-each-note.txt', 'docs/web/blues-bonedo-68-blues.txt'] },
}
