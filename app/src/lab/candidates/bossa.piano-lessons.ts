/**
 * Bossa, version c (Task 163, style-method rule 0 b): the bossa piano as the lessons teach it,
 * no guitar, and a flute answering in the chorus. No analysed Jobim
 * tune with piano comping was found; the version follows the lessons and Impro-Visor's bossa style:
 * - piano: rootless voicings with the 6th and 9th (bossa-pianogroove-major-grooves), two bands per
 *   four-bar phrase: "pad", chords held a bar or half a bar (Impro-Visor bossa.sty's comping, both
 *   hands in one rhythm: latin-yamaha-rhythms), and "comp", the guitar's figure on the piano (one,
 *   two, the and of three) and its reverse starting off the beat (pianogroove), the next chord
 *   early before a change; so the piano is steady when the clave is not;
 * - bass: Impro-Visor's bossa bass, the dotted quarter and 8th on root and fifth, half notes now
 *   and then; latin-yamaha-rhythms' root-and-fifth figures;
 * - drums: Impro-Visor's 2-3 clave on the cross-stick over the ride's soft 8ths, the surdo kick;
 * - flute (chorus): a short answer in the second half of the bar, by step, resting some bars.
 * Spec: docs/research/styles/bossa.yaml.
 */
import { FUN_STYLES, type FunStyle, type LanePattern, type LineLane, type PartLanes } from '../../lib/styles/fun'
import { LEADS, lane, withAlts } from '../../lib/styles/laneKit'
import { leadAlts, moveAlts } from '../../lib/styles/moves'
import type { Candidate } from '../versions'

const code = FUN_STYLES.find((s) => s.id === 'bossa') as FunStyle
const PAD = { band: 'pad', bandWeight: 6 }
const COMP = { band: 'comp', bandWeight: 4 }
const PIANO: LanePattern[] = [
  { id: 'bar', steps: 'h...............', weight: 4, ...PAD },
  { id: 'halves', steps: 'x.......x.......', weight: 5, ...PAD },
  { id: 'basic', steps: 'x...x.....x.....', weight: 5, ...COMP },
  { id: 'reverse', steps: '..x...x.....x...', weight: 3, ...COMP },
  ...leadAlts('x...x.....x...n.', LEADS),
]
const piano = (v: number) => withAlts(lane({ x: v, h: v - 6, n: v }, 'x.......x.......'), PIANO)
const bass = (v: number) => withAlts(lane({ 1: v, 5: v - 8 }, '1.....5.5.......'), [
  { id: 'r5', steps: '1.....5.', weight: 4 },
  { id: 'h2', steps: '1.......5.......', weight: 2 },
  ...moveAlts('1.....5.5.....?.', { A: 3, P: 2, p: 2 }),
])
const FLUTE = (v: number): LineLane => ({
  inst: 'flute',
  lane: withAlts(lane({ 5: v, 3: v - 2, 2: v - 6, 6: v - 4 }, '........5___3___'), [
    { id: 'rest', steps: '................', weight: 3 },
    { id: 'step', steps: '........3___2___', weight: 2 },
    { id: 'long', steps: '........6_______', weight: 2 },
  ]),
  len: 1,
  articulation: { long: true, share: 0.9 },
  register: { low: 67, top: 84 },
  smooth: true,
})
const drums = (v: number): PartLanes['drums'] => ({
  rim: lane({ x: v - 8 }, '....x.....x.....', 'x.....x.....x...'),
  ride: lane({ x: v - 24 }, 'x.x.x.x.x.x.x.x.'),
  kickSoft: lane({ x: v - 4 }, 'x.......x.......'),
})
const verse: PartLanes = {
  drums: drums(54),
  bass: { inst: 'upright', lane: bass(84), len: 1, articulation: { long: true, share: 0.8 } },
  chords: [{ inst: 'piano', lane: piano(52), len: 0.5, voicing: 'ninth', ring: 0.8 }],
  pump: 0,
}
const chorus: PartLanes = {
  ...verse,
  drums: drums(60),
  bass: { inst: 'upright', lane: bass(88), len: 1, articulation: { long: true, share: 0.8 } },
  chords: [{ inst: 'piano', lane: piano(58), len: 0.5, voicing: 'ninth', ring: 0.8 }],
  lines: [FLUTE(48)],
}

export const candidate: Candidate = {
  about: 'the bossa piano lessons: rootless 6/9 chords held or comped per phrase, Impro-Visor bass and clave, a flute answering',
  style: { ...code, bpm: 120, parts: { ...code.parts, intro: { ...verse, bass: undefined }, verse, chorus, c: verse, d: chorus } },
  step: { code: 'compared', date: '2026-12-21', task: 'Task 163', note: 'after the bossa piano lessons and Impro-Visor bossa.sty: piano bands pad and comp, clave, a flute answer', sources: ['docs/research/styles/bossa.yaml', 'docs/web/bossa-pianogroove-major-grooves.txt', 'docs/web/latin-yamaha-rhythms.txt', 'docs/web/pat-improvisor-bossa.txt'] },
}
