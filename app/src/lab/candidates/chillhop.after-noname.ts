/**
 * Chillhop, version c (Task 138, style-method rule 0 b): after Noname's "Sunny Duet" as Ethan Hein
 * breaks it down: the rim exactly on 2 and 4, kicks on 1 and the 16th after 2, looser kicks in the
 * back half, lazy swung 8th hats with bursts, a conga, the keys and bass behind the beat. General
 * ideas, not the song. Spec: docs/research/styles/chillhop.yaml.
 */
import { FUN_STYLES, type FunStyle, type Lane, type PartLanes } from '../../lib/styles/fun'
import { leadAlts } from '../../lib/styles/moves'
import type { Candidate } from '../versions'

const code = FUN_STYLES.find((s) => s.id === 'chillhop') as FunStyle
// The code version's guitar: its clean electric guitar hook (was the steel guitar's picking until 2026-12-21).
const HOOK = { verse: code.parts.verse.lines ?? [], chorus: code.parts.chorus.lines ?? [] }
const lane = (vel: Record<string, number>, ...bars: string[]): Lane => ({ bars, vel })

// Kicks: on 1 and the 16th after 2 squarely; the back half moves around (alternatives per bar).
const KICK: Lane = {
  ...lane({ x: 92, n: 70 }, 'x....x....n.....', 'x....x.......n..'),
  alts: [{ id: 'back1', steps: 'x....x.....n..n.', weight: 2 }, { id: 'back2', steps: 'x....x...n......', weight: 2 }],
}
const KEYS = (v: number): Lane => ({
  ...lane({ x: v, n: v, N: v }, 'x.........x.....'),
  alts: [
    { id: 'two', steps: 'x.......', weight: 5 },
    { id: 'one', steps: 'x...............', weight: 2 },
    ...leadAlts('x.........x...N.', { near: 2, contrary: 2 }, 'synk'),
  ],
})

const verse: PartLanes = {
  drums: {
    lkick: KICK,
    rim: lane({ x: 74 }, '....x.......x...'),
    lhat: lane({ x: 42, g: 24 }, 'x.x.x.x.x.x.x.x.', 'x.x.xgx.x.x.xgxg'),
    tomLow: lane({ g: 34, x: 44 }, '..x.....g.g.....'),
  },
  bass: { inst: 'upright', lane: code.parts.verse.bass!.lane, len: 1.4 },
  chords: [{ inst: 'epwarm', lane: KEYS(58), len: 1.7 }],
  lines: HOOK.verse,
  pump: 0,
}
const chorus: PartLanes = {
  ...verse,
  drums: { ...verse.drums, lsnare: lane({ g: 26 }, '..............g.'), lhat: lane({ x: 48, g: 26 }, 'x.x.xgx.x.x.xgxg') },
  bass: { inst: 'upright', lane: code.parts.chorus.bass!.lane, len: 1.4 },
  chords: [{ inst: 'epwarm', lane: KEYS(64), len: 1.7 }],
  lines: HOOK.chorus,
}

export const candidate: Candidate = {
  about: "after Noname's Sunny Duet (Ethan Hein's breakdown): rim on 2 and 4, kick after 2, lazy hats, keys behind the beat",
  style: { ...code, bpm: 84, swing16: undefined, swing8: 0.6, human: { time: 0.06, vol: 0.06, skip: 0 }, parts: { ...code.parts, verse, chorus, c: verse, d: chorus } },
  step: { code: 'compared', date: '2026-12-20', task: 'Task 138', note: "after Noname's Sunny Duet beat", sources: ['docs/research/styles/chillhop.yaml', 'docs/web/chill-ethanhein-noname-beat.txt'] },
}
