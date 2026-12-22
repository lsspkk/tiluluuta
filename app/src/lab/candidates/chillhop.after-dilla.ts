/**
 * Chillhop, version b (Task 138, style-method rule 0 b): after J Dilla's "Fall In Love" beat as
 * Sunhouse breaks it down: kick on 1 and 3 with an extra kick just before the downbeat, snare on 2
 * and 4, 8th hats, the swing mostly in the hats, a short e-piano loop of chords and a top note over
 * a round bass. General ideas, not the song. Spec: docs/research/styles/chillhop.yaml.
 */
import { FUN_STYLES, type FunStyle, type Lane, type PartLanes } from '../../lib/styles/fun'
import { leadAlts, moveAlts } from '../../lib/styles/moves'
import type { Candidate } from '../versions'

const code = FUN_STYLES.find((s) => s.id === 'chillhop') as FunStyle
// The code version's guitar: its clean electric guitar hook (was the steel guitar's picking until 2026-12-21).
const HOOK = { verse: code.parts.verse.lines ?? [], chorus: code.parts.chorus.lines ?? [] }
const lane = (vel: Record<string, number>, ...bars: string[]): Lane => ({ bars, vel })

const KICK: Lane = {
  ...lane({ x: 94, g: 52 }, 'x.......x......g', 'x.......x.......'),
  alts: [{ id: 'early3', steps: 'x......xx......g', weight: 2 }, { id: 'push', steps: 'x.......x.....gg', weight: 1 }],
}
const BASS: Lane = {
  ...lane({ 1: 94, 5: 82, 8: 82, p: 88, T: 88 }, '1.......1......p'),
  alts: [
    { id: 'two', steps: '1.......', weight: 5 },
    { id: 'long', steps: '1...............', weight: 2 },
    ...moveAlts('1.......5.....?.', { 5: 2, T: 2 }),
  ],
}
// The loop: a chord, its top note answering twice, the chord again on 4 (a sampled phrase's shape).
const KEYS = (v: number): Lane => ({
  ...lane({ x: v, t: v - 8, n: v }, 'x.....t...t.x...'),
  alts: [
    { id: 'two', steps: 'x.....t.', weight: 5 },
    { id: 'held', steps: 'x...........t...', weight: 2 },
    ...leadAlts('x.....t...t...n.', { near: 2, contrary: 2 }),
  ],
})

const verse: PartLanes = {
  drums: {
    lkick: KICK,
    lsnare: lane({ x: 78, g: 26 }, '....x.......x...', '....x.......x..g'),
    lhat: lane({ x: 44, g: 26 }, 'x.g.x.g.x.g.x.g.'),
  },
  bass: { inst: 'upright', lane: BASS, len: 1, articulation: { long: true, share: 0.85 } },
  chords: [{ inst: 'epwarm', lane: KEYS(60), len: 0.9 }],
  lines: HOOK.verse,
  pump: 0,
}
const chorus: PartLanes = {
  ...verse,
  drums: { ...verse.drums, lsnare: lane({ x: 84, g: 30 }, '....x.......x...', '....x..g....x..g'), lhat: lane({ x: 50, g: 28 }, 'x.gxx.g.x.gxx.g.') },
  chords: [{ inst: 'epwarm', lane: KEYS(66), len: 0.9 }],
  lines: HOOK.chorus,
}

export const candidate: Candidate = {
  about: "after J Dilla's Fall In Love (Sunhouse's breakdown): kick 1 and 3 and one before the downbeat, an e-piano loop",
  style: { ...code, bpm: 90, swing16: 0.62, human: { time: 0.02, vol: 0.06, skip: 0 }, parts: { ...code.parts, verse, chorus, c: verse, d: chorus } },
  step: { code: 'compared', date: '2026-12-20', task: 'Task 138', note: "after J Dilla's Fall In Love beat", sources: ['docs/research/styles/chillhop.yaml', 'docs/web/chill-sunhouse-dilla-fall-in-love.txt'] },
}
