/**
 * Chillhop, version a (Task 138, style-method rule 0 a): MMA's hip-hop grooves on the lo-fi kit.
 * Drums from zoom/hiphop.mma HIP02 (verse) and HIP01 (chorus); the bass locked to the kick and the
 * pad's rhythm from alexis/hiphop.mma (a long chord on 1, one on 4). MMA (GPL-2.0-or-later).
 * Spec: docs/research/styles/chillhop.yaml.
 */
import { FUN_STYLES, type FunStyle, type Lane, type PartLanes } from '../../lib/styles/fun'
import { leadAlts, moveAlts } from '../../lib/styles/moves'
import type { Candidate } from '../versions'

const code = FUN_STYLES.find((s) => s.id === 'chillhop') as FunStyle
// The code version's guitar: its clean electric guitar hook (was the steel guitar's picking until 2026-12-21).
const HOOK = { verse: code.parts.verse.lines ?? [], chorus: code.parts.chorus.lines ?? [] }
const lane = (vel: Record<string, number>, ...bars: string[]): Lane => ({ bars, vel })
const KICK = { a: 96, n: 70, g: 40 }

// alexis HipHop's bass: the root held from 1, then three short notes with the kick (2.75, 3.25, 3.5).
const BASS: Lane = {
  ...lane({ 1: 96, 5: 84, 8: 84, p: 90 }, '1......1.11.....'),
  alts: [
    { id: 'two', steps: '1.......', weight: 5 },
    { id: 'fifth', steps: '1......5.11.....', weight: 2 },
    ...moveAlts('1......1.11...?.', { 5: 2, p: 2 }),
  ],
}
// The pad's rhythm: a chord on 1 rings to 4, one on 4.
const KEYS = (v: number): Lane => ({
  ...lane({ x: v, n: v }, 'x...........x...'),
  alts: [{ id: 'two', steps: 'x.......', weight: 5 }, ...leadAlts('x...........n...', { near: 2, contrary: 2 })],
})

const verse: PartLanes = {
  drums: {
    // HIP02: kick 1, ghost on the a of 1, the a of 2, ghost, and of 3, a of 3, a of 4.
    lkick: lane(KICK, 'a..g...a.gnn...n', 'a..n...a.gng....'),
    lsnare: lane({ x: 80 }, '....x.......x...'),
    lhat: lane({ a: 50, n: 38, g: 22 }, 'a.g.a.g.a.g.a...', 'a.g.a.g.a.g.a.n.'),
    tomHi: lane({ g: 30 }, '...............g', '................'),
  },
  bass: { inst: 'upright', lane: BASS, len: 1, articulation: { long: true, share: 0.9 } },
  chords: [{ inst: 'epwarm', lane: KEYS(58), len: 1, ring: 0.95 }],
  lines: HOOK.verse,
  pump: 0,
}
const chorus: PartLanes = {
  drums: {
    // HIP01: kick 1, a of 1, ghost a of 2, 3, and of 3, and of 4; snare 2, a of 2, 4 (and of 3 in bar 2).
    lkick: lane(KICK, 'a..n...ga.a...a.'),
    lsnare: lane({ a: 84, n: 56 }, '....a..n....a...', '....a..n..n.a...'),
    lhat: lane({ a: 52, n: 38, g: 22 }, 'a.n.n.n.n...n.n.', 'n.n.n.n.n...a.gn'),
    rim: lane({ x: 40 }, '..........x.....'),
  },
  bass: verse.bass,
  chords: [{ inst: 'epwarm', lane: KEYS(64), len: 1, ring: 0.95 }],
  lines: HOOK.chorus,
  pump: 0,
}

export const candidate: Candidate = {
  about: "MMA's HipHop (zoom HIP02 / HIP01 drums, alexis HipHop bass and pad rhythm)",
  style: { ...code, bpm: 80, swing16: 0.6, human: undefined, parts: { ...code.parts, verse, chorus, c: verse, d: chorus } },
  step: { code: 'compared', date: '2026-12-20', task: 'Task 138', note: "MMA's hip-hop grooves on the lo-fi kit", sources: ['docs/research/styles/chillhop.yaml'] },
}
