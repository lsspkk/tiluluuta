/**
 * Chillhop (IndieTrip): the code version of Task 69 merged with two of Task 138's versions, MMA's
 * hip-hop and the one after J Dilla's "Fall In Love" (the user, 2026-12-21: "in chillhop merge the
 * mma hiphip and after dilla and code"). Each source is a band (lib/styles/pick.ts drawBand): every
 * phrase of four bars the drums, the bass and the e-piano play one source's groove together, so a
 * phrase stays whole; a source's two-bar groove is two bar patterns that take turns. Over all
 * three the e-piano's loop and a clean electric guitar's hook (below).
 * - code (Task 69): a lazy boom-bap, the kick on 1 and the and of 3, ninth chords on the warm
 *   e-piano, the bass on 1 and the and of 3 (docs/research/accompaniment-data.md);
 * - mma: zoom/hiphop.mma HIP02 (verse) and HIP01 (chorus) drums, alexis/hiphop.mma's bass held from
 *   1 then three short notes with the kick, a long chord on 1 and one on 4. MMA, GPL-2.0-or-later;
 * - dilla: after Sunhouse's breakdown of "Fall In Love" (docs/web/chill-sunhouse-dilla-fall-in-
 *   love.txt): kick on 1 and 3 and one just before the downbeat, 8th hats, an e-piano loop of a
 *   chord and its top note answering. General ideas, not the song.
 * Spec: docs/research/styles/chillhop.yaml. Tempo between the sources' (80, 80, 90); swing and the
 * player's looseness from the Dilla version.
 */
import type { Lane, LanePattern, PartLanes, FunStyle } from './fun'
import { leadAlts, lineAlts, moveAlts } from './moves'

const LEADS = { near: 3, common: 2, contrary: 3, up: 1, down: 1 }
const lane = (vel: Record<string, number>, ...bars: string[]): Lane => ({ bars, vel })

type Source = 'code' | 'mma' | 'dilla'
/** How often each source's phrase is drawn. */
const BANDS: Record<Source, number> = { code: 4, mma: 4, dilla: 4 }
/** A source's patterns: ids kept apart, held to its band. */
const of = (src: Source, alts: LanePattern[]): LanePattern[] =>
  alts.map((a) => ({ ...a, id: `${src}:${a.id}`, band: src, bandWeight: BANDS[src] }))
/** A lane played only from its sources' patterns (the own bar never: weight 0). */
const merged = (vel: Record<string, number>, sources: Partial<Record<Source, LanePattern[]>>): Lane => ({
  ...lane(vel, '................'),
  weight: 0,
  alts: (Object.entries(sources) as [Source, LanePattern[]][]).flatMap(([src, alts]) => of(src, alts)),
})
/** Bars that take turns (a two-bar groove) or one bar, each weight 5. */
const bars = (...steps: string[]): LanePattern[] => steps.map((s, i) => ({ id: `bar${i}`, steps: s, weight: 5 }))

// ---------- Drums ----------
const KICK = { x: 92, a: 96, n: 70, g: 44 }
const kick = (mma: string[]): Lane =>
  merged(KICK, {
    code: [{ id: 'bar', steps: 'x.........x.....', weight: 5 }, { id: 'bap', steps: 'x......x..x.....', weight: 3 }, { id: 'skip', steps: 'x.x.......x...x.', weight: 1 }],
    mma: bars(...mma),
    dilla: [...bars('x.......x......g', 'x.......x.......'), { id: 'early3', steps: 'x......xx......g', weight: 2 }, { id: 'push', steps: 'x.......x.....gg', weight: 1 }],
  })

// ---------- Bass ----------
const BASS_VEL = { 1: 96, 3: 84, 5: 84, 8: 84, p: 90, T: 88, P: 84, H: 84 }
const BASS = merged(BASS_VEL, {
  code: [
    { id: 'bar', steps: '1.........1.....', weight: 5 },
    { id: 'fifth', steps: '1......5..1.....', weight: 2 },
    { id: 'two', steps: '1.......', weight: 5 },
    ...moveAlts('1.........5...?.', { 5: 2, T: 2 }),
    ...lineAlts('1.........#...?.', ['3', '5', '8'], { P: 2, H: 2 }),
  ],
  mma: [
    { id: 'bar', steps: '1......1.11.....', weight: 5 },
    { id: 'two', steps: '1.......', weight: 5 },
    { id: 'fifth', steps: '1......5.11.....', weight: 2 },
    ...moveAlts('1......1.11...?.', { 5: 2, p: 2 }),
  ],
  dilla: [
    { id: 'bar', steps: '1.......1......p', weight: 5 },
    { id: 'two', steps: '1.......', weight: 5 },
    { id: 'long', steps: '1...............', weight: 2 },
    ...moveAlts('1.......5.....?.', { 5: 2, T: 2 }),
  ],
})

// ---------- E-piano ----------
// One riff per part, the same in every band (the user, 2026-12-21: the e-piano "too silent" and
// its "pattern/riff is not clear or chillpop like"): lo-fi is a short loop of chords with a little
// melody on top, repeated, simple in rhythm, with space in it (docs/web/chill-mixedinkey-lofi.txt,
// chill-edmprod-lofi.txt, gen-ujam-lofi-guide.txt; the Dilla version's loop, a chord and its top
// note answering, chill-sunhouse-dilla-fall-in-love.txt). The chord on 1 held, its top two notes on
// the and of 2, the top note on the and of 3, the chord again on 4; the chorus strikes it once more
// on the and of 4. While the chord stays the riff always plays (weight 9); into a change the same
// riff with the next chord pushed in on the and of 4, voice-led; a half bar plays its first half.
const LOOP = { verse: 'x_____2_..t_x___', chorus: 'x_____2_..t_x_x_' }
const keys = (v: number, riff: string): Lane => ({
  ...lane({ x: v, n: v, 2: v - 4, t: v - 2 }, riff),
  weight: 0,
  fixed: true,
  alts: [
    { id: 'loop', steps: riff, weight: 9, mask: { held: true } },
    { id: 'loop-half', steps: riff.slice(0, 8), weight: 5 },
    ...leadAlts(riff.slice(0, 14) + 'n_', LEADS, 'loop'),
    { id: 'loop-end', steps: riff, weight: 2, mask: { held: false } },
  ],
})

// ---------- Electric guitar hook (2026-12-21, the user chose the gtr-lick version) ----------
// The steel guitar's picking up the voicing gave way to a short hook that repeats, in the e-piano's
// gaps (lo-fi's loop "with a short melody" answering, docs/web/chill-mixedinkey-lofi.txt): the fifth
// on the a of 1, the ninth on 3 falling to the octave, the fifth on the and of 4; the chorus adds the
// third on the and of 2. By the chord's letters (a line, Task 136), from G4 up, above the e-piano's
// chords; on the clean electric guitar with lo-fi effects (elgtr: FreePats FSBS jazz, CC0).
const LICK = (v: number, steps: string): NonNullable<PartLanes['lines']>[number] => ({
  inst: 'elgtr', lane: { bars: [steps], vel: { 1: v, 3: v - 4, 5: v, 8: v, 9: v + 4 }, weight: 9, fixed: true },
  len: 0.5, articulation: { long: true, share: 0.7 }, register: { low: 67, top: 84 }, smooth: true,
})

const verse: PartLanes = {
  drums: {
    // HIP02: kick 1, ghost on the a of 1, the a of 2, ghost, and of 3, a of 3, a of 4.
    lkick: kick(['a..g...a.gnn...n', 'a..n...a.gng....']),
    // Chill drummers' grooves are 2 bars, the ghost skip into the next (Task 109, drum-moves.yaml).
    lsnare: merged({ x: 74, g: 25 }, {
      code: bars('....x.......x...', '....x.......x..g'),
      mma: bars('....x.......x...'),
      dilla: bars('....x.......x...', '....x.......x..g'),
    }),
    lhat: merged({ x: 43, a: 50, n: 38, g: 23 }, {
      code: bars('x.gxx.g.x.gxx.g.'),
      mma: bars('a.g.a.g.a.g.a...', 'a.g.a.g.a.g.a.n.'),
      dilla: bars('x.g.x.g.x.g.x.g.'),
    }),
  },
  bass: { inst: 'upright', lane: BASS, len: 1.2, articulation: { long: true, share: 0.88 } },
  chords: [{ inst: 'epwarm', lane: keys(66, LOOP.verse), len: 1.3 }],
  lines: [LICK(62, '...5....9.8...5.')],
  pump: 0,
}

const chorus: PartLanes = {
  drums: {
    // HIP01: kick 1, a of 1, ghost a of 2, 3, and of 3, and of 4; snare 2, a of 2, 4 (and of 3 in bar 2).
    lkick: kick(['a..n...ga.a...a.']),
    lsnare: merged({ x: 80, a: 84, n: 56, g: 30 }, {
      code: bars('....x.......x...', '....x.......x..g'),
      mma: bars('....a..n....a...', '....a..n..n.a...'),
      dilla: bars('....x.......x...', '....x..g....x..g'),
    }),
    lhat: merged({ x: 49, a: 52, n: 38, g: 25 }, {
      code: bars('xgxgxgxgxgxgxgxg'),
      mma: bars('a.n.n.n.n...n.n.', 'n.n.n.n.n...a.gn'),
      dilla: bars('x.gxx.g.x.gxx.g.'),
    }),
    rim: merged({ x: 40 }, { code: bars('..........x.....'), mma: bars('..........x.....') }),
  },
  bass: verse.bass,
  chords: [{ inst: 'epwarm', lane: keys(72, LOOP.chorus), len: 1.3 }],
  lines: [LICK(68, '...5..3.9.8...5.')],
  pump: 0,
}

export const CHILL: FunStyle = {
  id: 'chillhop',
  history: [
    { code: 'written-research', date: '2026-12-13', task: 'Task 69', sources: ['docs/research/accompaniment-data.md'] },
    { code: 'variations', date: '2026-12-13', task: 'Task 69' },
    { code: 'compared', date: '2026-12-21', task: 'Task 138', note: "merged in, after MMA: zoom/hiphop HIP02 and HIP01 drums, alexis/hiphop's bass and pad rhythm", sources: ['docs/research/styles/chillhop.yaml'] },
    { code: 'compared', date: '2026-12-21', task: 'Task 138', note: "merged in: after J Dilla's Fall In Love beat (kick 1, 3 and before the downbeat, the e-piano loop)", sources: ['docs/research/styles/chillhop.yaml', 'docs/web/chill-sunhouse-dilla-fall-in-love.txt'] },
    { code: 'human-edit', date: '2026-12-21', task: 'Task 138', note: 'the user: merge code, mma-hiphop and after-dilla; each a band of its own, drawn per four-bar phrase' },
    { code: 'human-edit', date: '2026-12-21', task: 'Task 138', note: 'the e-piano a clear loop (chord, top two notes, top note, chord), louder' },
    { code: 'human-ear', date: '2026-12-21', task: 'Task 138', note: 'gtr-lick chosen: a repeated hook on a clean electric guitar with lo-fi effects in place of the steel guitar picking' },
  ],
  bpm: 84,
  voicing: 'ninth',
  swing16: 0.62,
  human: { time: 0.02, vol: 0.06, skip: 0 },
  parts: {
    intro: {
      drums: { lhat: lane({ x: 40, g: 22 }, 'x.gxx.g.x.gxx.g.') },
      chords: [{ inst: 'epwarm', lane: lane({ x: 55 }, 'x...............'), len: 3.8 }],
      pump: 0,
    },
    verse,
    chorus,
    ending: {
      drums: { lkick: lane({ x: 95 }, 'x') },
      bass: { inst: 'upright', lane: lane({ 1: 95 }, '1'), len: 3 },
      chords: [{ inst: 'epwarm', lane: lane({ x: 70 }, 'x'), len: 3.5 }],
      pump: 0,
    },
  },
}
