/**
 * Swing as a piano trio (2026-12-21; the user: "if there is just piano drums and upright, i think
 * the pianist plays richer chords perhaps with some bass. study this jazz topic"). No guitar; the
 * pianist uses both hands, as the lessons say a pianist does when the piano is the only chord
 * instrument (docs/web/jazz-pwj-two-hand-comping.txt; docs/theory-book/jazz.yaml two-hands):
 * - verse (two-feel): the left hand's tenths, root, 7th and the 3rd an octave up, on 1 and 3 with
 *   the bass (Teddy Wilson's walking tenths, docs/web/jazz-musescore-teddy-wilson.txt; two-feel
 *   shells, jazz-musicgurus-two-feel-shells.txt), now and then the next chord's tenth on the and of
 *   4; the right hand comps the Charleston in rootless voicings (Bill Evans A/B);
 * - chorus (walking): Red Garland's spread voicings, the rootless four in the left hand and root,
 *   5th, root in the right, seven notes, on the Charleston and its variations
 *   (jazz-pwj-red-garland.txt, jazz-pianogroove-garland-voicings.txt); the octave stabs stay.
 */
import { FUN_STYLES, type FunStyle, type PartLanes } from '../../lib/styles/fun'
import { lane, withAlts } from '../../lib/styles/laneKit'
import { leadAlts } from '../../lib/styles/moves'
import type { Candidate } from '../versions'

const code = FUN_STYLES.find((s) => s.id === 'swing') as FunStyle
const noGuitar = (p: PartLanes): PartLanes => ({ ...p, chords: p.chords.filter((c) => c.inst !== 'steelgtr') })
const TENTHS = withAlts(lane({ x: 58, n: 54 }, 'x.......x.......'), [
  { id: 'half', steps: 'x.......', weight: 8 },
  { id: 'long', steps: 'x_______x.......', weight: 2 },
  ...leadAlts('x.......x.....n.', { near: 2, common: 1 }),
])
const verse = noGuitar(code.parts.verse)
const chorus = noGuitar(code.parts.chorus)

export const candidate: Candidate = {
  about: 'trio: no guitar; the left hand tenths in the verse, Red Garland spread chords in the chorus',
  style: {
    ...code,
    parts: {
      ...code.parts,
      verse: { ...verse, chords: [{ inst: 'piano', lane: TENTHS, len: 1.2, voicing: 'shell' }, ...verse.chords] },
      chorus: { ...chorus, chords: chorus.chords.map((c, i) => (i === 0 ? { ...c, voicing: 'garland' as const, len: 0.5 } : c)) },
    },
  },
  step: { code: 'variations', date: '2026-12-21', task: 'Task 147', note: 'a piano trio version: left-hand tenths (shell) in the two-feel verse, Red Garland spread voicings (garland) in the walking chorus, no guitar' },
}
