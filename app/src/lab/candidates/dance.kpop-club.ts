/**
 * Dance as it was before Task 146 (the K-pop club beat, Task 100's rewrite): kept as a candidate so
 * the 2000s trance-and-EDM rewrite can be compared with it in the listening room.
 */
import type { FunStyle, PartLanes } from '../../lib/styles/fun'
import { FROM_MMA_V1, TASK100_REWRITE } from '../../lib/styles/history'
import { LEADS, endingPart, lane, withAlts } from '../../lib/styles/laneKit'
import { leadAlts, moveAlts } from '../../lib/styles/moves'
import type { Candidate } from '../versions'

const CLUB_KICK = (v: number) =>
  withAlts(lane({ x: v }, 'x...x...x..x..x.'), [
    { id: 'garage', steps: 'x.........x.....', weight: 1 },
    { id: 'run', steps: 'x...x...x..x.xxx', weight: 1, mask: { phrase: ['last'] } },
  ])
const CLUB_BASS = (v: number) =>
  withAlts(lane({ 1: v, 8: v - 8 }, '1...1...1..1..8.'), [
    { id: 'h2', steps: '1...1...', weight: 5 },
    ...moveAlts('1...1...1..1..?.', { 8: 3, p: 2, 5: 1 }),
  ])
const CLUB_CHOPS = (v: number) =>
  withAlts(lane({ x: v }, '..x...x...x..x..'), [
    { id: 'h2', steps: '..x...x.', weight: 5 },
    { id: 'sparse', steps: '......x......x..', weight: 2 },
    ...leadAlts('..x...x...x..n..', LEADS),
  ])
const CLUB_VERSE: PartLanes = {
  drums: {
    kick: CLUB_KICK(112),
    snare: lane({ x: 92, g: 50 }, '........x..x....', '........x.gx....'),
    hat: lane({ x: 56, g: 38 }, 'x.g.x.g.x.g.x.g.'),
  },
  bass: { inst: 'bass808', lane: CLUB_BASS(100), len: 0.3 },
  chords: [{ inst: 'epiano', lane: CLUB_CHOPS(70), len: 0.22 }],
  pump: 0.2,
}
const CLUB_CHORUS: PartLanes = {
  drums: {
    kick: CLUB_KICK(118),
    snare: lane({ x: 96, g: 54 }, '........x..x....', '........x.gx....'),
    clap: lane({ x: 90 }, '....x.......x...'),
    hat: lane({ x: 58, g: 36 }, 'xgxgxgxgxgxgxgxg'),
    hatOpen: lane({ x: 50 }, '..x...x...x...x.'),
    crash: lane({ c: 80 }, 'c', '.', '.', '.'),
  },
  bass: { inst: 'bass808', lane: CLUB_BASS(106), len: 0.3 },
  chords: [
    { inst: 'epiano', lane: CLUB_CHOPS(74), len: 0.22 },
    { inst: 'supersaw', lane: withAlts(lane({ x: 62, g: 46 }, 'x.g.x.g.x.g.x.g.'), [...leadAlts('x.g.x.g.x.g.x.n.', { near: 3, up: 2 })]), len: 0.2 },
  ],
  pump: 0.5,
}
const KPOPCLUB: FunStyle = {
  id: 'dance',
  history: [FROM_MMA_V1, ...TASK100_REWRITE.map((s) => (s.code === 'rewrite-web-book' ? { ...s, note: "rewritten as the K-pop club beat its name and hint ask for, from Task 53's Jersey-club research", sources: ['docs/research/fun-patterns.md'] } : s))],
  bpm: 140,
  voicing: 'seventh',
  parts: {
    intro: { drums: { hat: lane({ x: 50, g: 34 }, 'x.g.x.g.x.g.x.g.') }, chords: [{ inst: 'epiano', lane: lane({ x: 60 }, '..x...x...x..x..'), len: 0.22 }], pump: 0 },
    verse: CLUB_VERSE,
    build: {
      drums: { snare: lane({ 1: 55, 2: 62, 3: 70, 4: 78, 5: 86, 6: 94, 7: 102, 8: 110 }, '1...2...3.4.5678'), hat: lane({ x: 56 }, 'x.x.x.x.x.x.x.x.') },
      chords: [{ inst: 'supersaw', lane: lane({ h: 54 }, 'h'), len: 3.9 }],
      pump: 0,
    },
    chorus: CLUB_CHORUS,
    ending: endingPart('kick', 'crash', CLUB_VERSE.bass, [{ inst: 'supersaw', lane: lane({ h: 70 }, 'h'), len: 3 }]),
  },
}


export const candidate: Candidate = {
  style: KPOPCLUB,
  step: { code: 'human-ear', date: '2026-12-20', task: 'Task 146', note: 'kept the K-pop club beat' },
  about: 'the K-pop club beat (Jersey-club kick, 808 bass, e-piano chops), as Dance was before Task 146',
}
