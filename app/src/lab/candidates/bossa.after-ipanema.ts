/**
 * Bossa, version b (Task 163, style-method rule 0 b): after the groove of "The Girl from Ipanema"
 * (Getz / Gilberto, 1964) as the lessons describe it, its ideas and not its notes:
 * - guitar: João Gilberto's batida, the thumb on half notes (a surdo) and the fingers' three hits,
 *   one, two and the and of three (a tamborim): the verse holds that one-bar pattern; the chorus
 *   (where Getz comes in) turns it into two bars, the last 8th pushed into the next bar and the
 *   second bar starting off the beat (docs/web/bossa-illinois-guitar.txt,
 *   bossa-wikipedia.txt § Rhythm);
 * - bass: the record's simple bass, root and fifth on 1 and 3, the root pushed early into a change
 *   (bossa-discoverdoublebass-lines, bossa-talkingbass-beginners); under the thumb, soft;
 * - drums: brushes in soft 8ths, the surdo kick; the cross-stick clave in the verse, where the
 *   guitar is steady, and on 4 only in the chorus, where the batida syncopates (one of them steady).
 * No piano, no flute: the record's rhythm section. Spec: docs/research/styles/bossa.yaml.
 */
import { FUN_STYLES, type FunStyle, type LineLane, type PartLanes } from '../../lib/styles/fun'
import { lane, withAlts } from '../../lib/styles/laneKit'
import { moveAlts } from '../../lib/styles/moves'
import type { Candidate } from '../versions'

const code = FUN_STYLES.find((s) => s.id === 'bossa') as FunStyle
const THUMB = (v: number): LineLane => ({
  inst: 'nylon',
  lane: lane({ 1: v, 5: v - 6 }, '1.......5.......'),
  len: 1.6,
  articulation: { long: true, share: 0.8 },
  register: { low: 40, top: 55 },
})
const BASS = (v: number) => ({
  inst: 'upright',
  lane: withAlts(lane({ 1: v, 5: v - 8 }, '1.......5.......'), [
    { id: 'h2', steps: '1.......', weight: 5 },
    ...moveAlts('1.......5.....?.', { p: 3, A: 1 }),
  ]),
  len: 1.6,
  articulation: { long: true, share: 0.85 },
})
const brush = (v: number) => lane({ x: v, g: v - 10 }, 'x.g.x.g.x.g.x.g.')
const verse: PartLanes = {
  drums: {
    brush: brush(34),
    kickSoft: lane({ x: 50, g: 36 }, 'x.....g.x.....g.'),
    rim: lane({ x: 44 }, 'x.....x.....x...', '....x.....x.....'),
  },
  bass: BASS(80),
  lines: [THUMB(48)],
  chords: [{ inst: 'nylon', lane: lane({ x: 54 }, 'x...x.....x.....'), len: 0.45, voicing: 'ninth', top: 3 }],
  pump: 0,
}
const chorus: PartLanes = {
  drums: {
    brush: brush(40),
    kickSoft: lane({ x: 56, g: 40 }, 'x.....g.x.....g.'),
    rim: lane({ x: 46 }, '............x...'),
  },
  bass: BASS(86),
  lines: [THUMB(52)],
  chords: [{ inst: 'nylon', lane: lane({ x: 60, n: 60 }, 'x...x.....x...n.', '..x...x...x.....'), len: 0.45, voicing: 'ninth', top: 3 }],
  pump: 0,
}

export const candidate: Candidate = {
  about: "after The Girl from Ipanema's groove: Gilberto's batida over the thumb's half notes, the simple bass, brushes",
  style: { ...code, bpm: 128, parts: { ...code.parts, intro: { ...verse, bass: undefined, drums: { brush: verse.drums.brush } }, verse, chorus, c: verse, d: chorus } },
  step: { code: 'compared', date: '2026-12-21', task: 'Task 163', note: "after The Girl from Ipanema's groove (ideas, not notes): the batida, the simple bass, brushes", sources: ['docs/research/styles/bossa.yaml', 'docs/web/bossa-illinois-guitar.txt', 'docs/web/bossa-wikipedia.txt', 'docs/web/bossa-discoverdoublebass-lines.txt', 'docs/web/bossa-talkingbass-beginners.txt'] },
}
