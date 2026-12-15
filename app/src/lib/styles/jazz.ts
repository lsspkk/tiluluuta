/**
 * Swing, Dixie, Jazzvalssi, Bossa, 6/8-swing and 6/8-blues (Task 100): MMA's Swing, DixieMarch,
 * JazzWaltz, BossaNova, 68Swing and Blues68 grooves rewritten as lane styles from the theory book
 * (docs/theory-book/genres.yaml swing, dixie, jazzwaltz, bossa, sixeight; drums.yaml swing,
 * neworleans, waltz, latin, rock68 measured from the Groove MIDI Dataset's drummers). Written by
 * us, GPL-3.0-or-later; same ids as the MMA styles they replace.
 */
import type { FunStyle, LanePattern, PartLanes } from './fun'
import { LEADS, endingPart, introOf, lane, withAlts } from './laneKit'
import { FROM_MMA_68, FROM_MMA_V1, TASK100_REWRITE } from './history'
import { leadAlts, lineAlts, moveAlts } from './moves'

// ---------- Swing: the small big band (genres.yaml swing) ----------
// Beside Swingtrio's piano trio: a rhythm guitar on every beat (the Freddie Green four, short and
// even), the ride's "ding, ding-a", pedal hat on 2 and 4, a feathered kick; the bass in two in the
// verse and walking in the chorus, stepping into each root by a half step (bass.yaml pass.half,
// the jazz norm); the piano comps the Charleston; brass shouts on the off-beats in the chorus.

const RIDE = (v: number): PartLanes['drums'] => ({
  ride: lane({ x: v, a: v + 14, s: v - 16 }, 'x...a.s.x...a.s.'),
  hatPedal: lane({ x: 60 }, '....x.......x...'),
  kickSoft: lane({ x: 32 }, 'x...x...x...x...'),
})
const TWO_FEEL = withAlts(lane({ 1: 92, 5: 82 }, '1.......5.......'), [
  { id: 'h2', steps: '1.......', weight: 5 },
  ...moveAlts('1.......1...?...', { 5: 2, H: 3, P: 1 }),
])
const WALKING = withAlts(lane({ 1: 96, 2: 84, 3: 86, 5: 86, 6: 82, 8: 84 }, '1...2...3...5...'), [
  { id: 'six', steps: '1...5...6...A...', weight: 3 },
  { id: 'oct', steps: '1...5...8...A...', weight: 2 },
  { id: 'down', steps: '8...5...3...A...', weight: 2 },
  { id: 'two', steps: '1...A...', weight: 5 },
  ...lineAlts('1...3...#...?...', ['5', '6'], { P: 2, H: 3 }),
])
const CHARLESTON: LanePattern[] = [
  { id: 'charleston', steps: 'x.....x.........', weight: 4 },
  { id: 'anticip', steps: '..x.......x.....', weight: 2 },
  { id: 'c2', steps: 'x.......', weight: 3 },
  ...leadAlts('x.....x.......n.', LEADS),
]
const FREDDIE = lane({ x: 52, g: 44 }, 'x...g...x...g...')
const SWING_VERSE: PartLanes = {
  drums: RIDE(62),
  bass: { inst: 'upright', lane: TWO_FEEL, len: 1.6 },
  chords: [
    { inst: 'steelgtr', lane: FREDDIE, len: 0.25, top: 3 },
    { inst: 'piano', lane: withAlts(lane({ x: 56 }, '......x.........'), CHARLESTON), len: 0.4, voicing: 'ninth' },
  ],
  pump: 0,
}
const SWING_CHORUS: PartLanes = {
  drums: { ...RIDE(72), asnare: lane({ x: 52, g: 30 }, '..........g...x.', '..g.............'), acrash: lane({ c: 70 }, 'c', '.', '.', '.') },
  bass: { inst: 'upright', lane: WALKING, len: 0.9 },
  chords: [
    { inst: 'steelgtr', lane: FREDDIE, len: 0.25, top: 3 },
    { inst: 'piano', lane: withAlts(lane({ x: 62 }, 'x.....x.........'), CHARLESTON), len: 0.4, voicing: 'ninth' },
    { inst: 'brass', lane: withAlts(lane({ x: 74 }, '......x.......x.'), [{ id: 'kick', steps: '..x.......x.....', weight: 2 }, ...leadAlts('......x.......n.', { near: 3, up: 2 })]), len: 0.3, voicing: 'seventh' },
  ],
  pump: 0,
}
const SWING: FunStyle = {
  id: 'swing',
  history: [FROM_MMA_V1, ...TASK100_REWRITE],
  bpm: 140,
  voicing: 'seventh',
  swing8: 0.64,
  parts: {
    intro: introOf(SWING_VERSE, [], false),
    verse: SWING_VERSE,
    chorus: SWING_CHORUS,
    ending: endingPart('kickSoft', 'acrash', SWING_VERSE.bass, [{ inst: 'brass', lane: lane({ x: 80 }, 'x'), len: 3, voicing: 'ninth' }, { inst: 'piano', lane: lane({ x: 70 }, 'x'), len: 3, voicing: 'ninth' }]),
  },
}

// ---------- Dixie: two-beat trad jazz in 2/4 (genres.yaml dixie) ----------
// A bar of 2/4 is 8 steps. The tuba on both beats (root, then the fifth), walking up the scale into
// a change; the piano plunks even chords on both beats (the banjo's part: the user wants no banjo);
// a clarinet holds the chord's top; the drummer's press-roll snare with the second beat accented
// and the pedal hat on the off-beats (drums.yaml neworleans: ..5...5. in 38 % of bars).

const DIXIE_TUBA = withAlts(lane({ 1: 96, 5: 86, 3: 84 }, '1...5...'), [
  { id: 'root', steps: '1...1...', weight: 2 },
  { id: 'third', steps: '1...3...', weight: 2 },
  ...moveAlts('1...?...', { 5: 3, P: 2, H: 1, A: 1 }),
])
const DIXIE_DRUMS = (v: number): PartLanes['drums'] => ({
  asnare: lane({ x: v, g: v - 40, a: v + 10 }, 'gg.ga.gg', 'gg.ga.g.'),
  hatPedal: lane({ x: 56 }, '..x...x.'),
  akick: lane({ x: v - 10, g: v - 40 }, 'x...g...'),
})
const DIXIE_VERSE: PartLanes = {
  drums: DIXIE_DRUMS(70),
  bass: { inst: 'tuba', lane: DIXIE_TUBA, len: 0.8 },
  chords: [
    { inst: 'piano', lane: withAlts(lane({ x: 66, g: 56 }, 'x...g...'), [...leadAlts('x...n...', { near: 3, common: 2 })]), len: 0.45 },
    { inst: 'clarinet', lane: lane({ t: 46 }, 't'), len: 1.9, octave: 12 },
  ],
  pump: 0,
}
const DIXIE_CHORUS: PartLanes = {
  drums: { ...DIXIE_DRUMS(82), acrash: lane({ c: 70 }, 'c', '.', '.', '.') },
  bass: { inst: 'tuba', lane: DIXIE_TUBA, len: 0.8 },
  chords: [
    { inst: 'piano', lane: withAlts(lane({ x: 72, g: 60 }, 'x.g.x.g.'), [...leadAlts('x.g.x.n.', { near: 3, common: 2 })]), len: 0.3 },
    { inst: 'clarinet', lane: withAlts(lane({ t: 56, a: 50 }, 't...a...'), [{ id: 'run', steps: 'a.a.a.a.', weight: 2 }]), len: 0.9, octave: 12 },
    { inst: 'brass', lane: lane({ x: 62 }, '..x.....', '..x...x.'), len: 0.3 },
  ],
  pump: 0,
}
const DIXIE: FunStyle = {
  id: 'dixie',
  history: [FROM_MMA_V1, ...TASK100_REWRITE],
  time: '2/4',
  bpm: 104,
  voicing: 'seventh',
  swing8: 0.6,
  syncopate: false,
  parts: {
    intro: introOf(DIXIE_VERSE, ['akick'], true),
    verse: DIXIE_VERSE,
    chorus: DIXIE_CHORUS,
    ending: endingPart('akick', 'acrash', DIXIE_VERSE.bass, [{ inst: 'piano', lane: lane({ x: 80 }, 'x'), len: 2 }, { inst: 'clarinet', lane: lane({ t: 60 }, 't'), len: 2, octave: 12 }], 2),
  },
}

// ---------- Jazzvalssi: jazz waltz (genres.yaml jazzwaltz) ----------
// A bar of 3/4 is 12 steps. The ride "1, 2-and, 3-and" (drums.yaml waltz: 4...3..43... and
// 4...3.3.3... in 12 % of bars each), pedal hat on 2 and 3, a feathered kick on 1; the bass in
// one (a dotted half) in the verse and walking in three in the chorus; the piano comps around the
// beat, never the ballroom oom-pah-pah (Soundbrenner).

const JW_DRUMS = (v: number): PartLanes['drums'] => ({
  ride: lane({ x: v, s: v - 18 }, 'x...x.s.x.s.'),
  hatPedal: lane({ x: 54 }, '....x...x...'),
  kickSoft: lane({ x: 34 }, 'x...........'),
})
const JW_COMP: LanePattern[] = [
  { id: 'two', steps: '....x.......', weight: 3 },
  { id: 'and1', steps: '..x.....x...', weight: 3 },
  { id: 'and2', steps: '......x.....', weight: 2 },
  ...leadAlts('....x.....n.', LEADS),
]
const JAZZVALSSI: FunStyle = {
  id: 'jazzvalssi',
  history: [FROM_MMA_V1, ...TASK100_REWRITE],
  time: '3/4',
  bpm: 132,
  voicing: 'ninth',
  swing8: 0.62,
  parts: {
    intro: { drums: JW_DRUMS(54), chords: [{ inst: 'piano', lane: lane({ x: 50 }, '....x.......'), len: 0.6 }], pump: 0 },
    verse: {
      drums: JW_DRUMS(60),
      bass: { inst: 'upright', lane: withAlts(lane({ 1: 92 }, '1...........'), [...moveAlts('1.......?...', { 5: 3, H: 2 })]), len: 2.6 },
      chords: [{ inst: 'piano', lane: withAlts(lane({ x: 58 }, '....x.......'), JW_COMP), len: 0.5 }],
      pump: 0,
    },
    chorus: {
      drums: { ...JW_DRUMS(70), brush: lane({ x: 40 }, '......x.....', '..........x.') },
      bass: {
        inst: 'upright',
        lane: withAlts(lane({ 1: 94, 3: 84, 5: 84 }, '1...3...5...'), [
          { id: 'r5a', steps: '1...5...A...', weight: 3 },
          { id: 'down', steps: '8...5...3...', weight: 2 },
          ...lineAlts('1...#...?...', ['3', '5'], { P: 2, H: 3 }),
        ]),
        len: 0.9,
      },
      chords: [
        { inst: 'piano', lane: withAlts(lane({ x: 64 }, '..x.....x...'), JW_COMP), len: 0.45 },
        { inst: 'flute', lane: lane({ t: 46 }, 't...........'), len: 2.6, octave: 12 },
      ],
      pump: 0,
    },
    ending: endingPart('kickSoft', 'acrash', { inst: 'upright', lane: lane({ 1: 90 }, '1'), len: 3 }, [{ inst: 'piano', lane: lane({ x: 70 }, 'x'), len: 3 }]),
  },
}

// ---------- Bossa: bossa nova (genres.yaml bossa) ----------
// The kick plays the surdo, 1 and 3 each with a softer 8th before it, the bass's own rhythm (MusicRadar,
// Brit+Co: drum-musicradar-bossa, drum-britco-bossa); the cross-stick bossa clave over two bars: 1,
// the and of 2, 4, then 2 and the and of 3 (drum-britco-bossa; Task 109 corrected both: the kick was
// written twice as fast as the bass, the clave had a stray hit); a shaker in 16ths, the pedal hat on
// the off-beats (28 % of bars); the
// bass root and fifth with the dotted-quarter push (TalkingBass); the nylon guitar's chord on 1, top
// notes on 2 and the accented "and" of 3 (Guitar World's three steps), or João Gilberto's
// syncopated chords; a warm electric piano and a flute in the chorus.

const BOSSA_DRUMS = (v: number): PartLanes['drums'] => ({
  kickSoft: lane({ x: v, g: v - 16 }, 'x.....g.x.....g.'),
  rim: lane({ x: v - 8 }, 'x.....x.....x...', '....x.....x.....'),
  shaker: lane({ x: 40, g: 24 }, 'xgggxgggxgggxggg'),
  hatPedal: lane({ x: 44 }, '..x...x...x...x.'),
})
const BOSSA_BASS = withAlts(lane({ 1: 94, 5: 84 }, '1.....1.5.....5.'), [
  { id: 'two', steps: '1.......5.......', weight: 3 },
  { id: 'h2', steps: '1.....5.', weight: 5 },
  ...moveAlts('1.....1.5.....?.', { 5: 3, p: 2 }),
])
const BOSSA_GTR = (v: number) =>
  withAlts(lane({ x: v, t: v - 10, a: v + 10 }, 'x...t.....a.....'), [
    { id: 'gilberto', steps: 'x..x..x...x..x..', weight: 3 },
    { id: 'h2', steps: 'x..x..x.', weight: 5 },
    ...leadAlts('x...t.....a...n.', LEADS),
  ])
const BOSSA_VERSE: PartLanes = {
  drums: BOSSA_DRUMS(54),
  bass: { inst: 'upright', lane: BOSSA_BASS, len: 1.1 },
  chords: [{ inst: 'nylon', lane: BOSSA_GTR(58), len: 0.45 }],
  pump: 0,
}
const BOSSA_CHORUS: PartLanes = {
  drums: { ...BOSSA_DRUMS(62), ride: lane({ x: 42, g: 30 }, 'x.g.x.g.x.g.x.g.') },
  bass: { inst: 'upright', lane: BOSSA_BASS, len: 1.1 },
  chords: [
    { inst: 'nylon', lane: BOSSA_GTR(64), len: 0.45 },
    { inst: 'epwarm', lane: lane({ h: 36 }, 'h'), len: 3.9 },
    { inst: 'flute', lane: lane({ t: 44 }, 't.......t.......'), len: 1.8, octave: 12 },
  ],
  pump: 0,
}
const BOSSA: FunStyle = {
  id: 'bossa',
  history: [FROM_MMA_V1, ...TASK100_REWRITE],
  bpm: 130,
  voicing: 'ninth',
  parts: {
    intro: introOf(BOSSA_VERSE, ['kickSoft'], false),
    verse: BOSSA_VERSE,
    chorus: BOSSA_CHORUS,
    ending: endingPart('kickSoft', null, BOSSA_VERSE.bass, [{ inst: 'nylon', lane: lane({ x: 70 }, 'x'), len: 3 }, { inst: 'epwarm', lane: lane({ h: 40 }, 'h'), len: 3 }], 3, { rim: lane({ x: 50 }, 'x') }),
  },
}

// ---------- 6/8-swing and 6/8-blues (genres.yaml sixeight) ----------
// 6/8 on grid 3: a bar is six 8ths in two felt beats. The drummers' 6/8 bars (drums.yaml rock68:
// the ride on every 8th in 29 % of bars, the snare on the second group).

const SIX_RIDE = (v: number): PartLanes['drums'] => ({
  ride: lane({ x: v, g: v - 18 }, 'xggxgg'),
  hatPedal: lane({ x: 52 }, '...x..'),
  kickSoft: lane({ x: 40 }, 'x.....'),
})
const SWING68: FunStyle = {
  id: 'swing68',
  history: [FROM_MMA_68, ...TASK100_REWRITE],
  time: '6/8',
  grid: 3,
  bpm: 66,
  voicing: 'ninth',
  parts: {
    intro: { drums: SIX_RIDE(50), chords: [{ inst: 'piano', lane: lane({ x: 50 }, 'x.....'), len: 1.6 }], pump: 0 },
    verse: {
      drums: SIX_RIDE(56),
      bass: { inst: 'upright', lane: withAlts(lane({ 1: 92, 5: 82 }, '1..5..'), [{ id: 'one', steps: '1.....', weight: 2 }, ...moveAlts('1..?..', { 5: 3, H: 2, P: 1 })]), len: 1.2 },
      chords: [{ inst: 'piano', lane: withAlts(lane({ x: 58 }, 'x....x'), [{ id: 'two', steps: '...x..', weight: 3 }, { id: 'and', steps: '..x..x', weight: 2 }, ...leadAlts('x....n', LEADS)]), len: 0.6 }],
      pump: 0,
    },
    chorus: {
      drums: { ...SIX_RIDE(66), brush: lane({ x: 50 }, '...x..'), acrash: lane({ c: 66 }, 'c', '.', '.', '.') },
      bass: { inst: 'upright', lane: withAlts(lane({ 1: 96, 3: 84, 5: 86 }, '1.35..'), [{ id: 'r5', steps: '1..5..', weight: 3 }, ...moveAlts('1.35.?', { A: 3, P: 1 })]), len: 0.6 },
      chords: [
        { inst: 'piano', lane: withAlts(lane({ x: 64 }, 'x..x.x'), [{ id: 'two', steps: 'x..x..', weight: 3 }, ...leadAlts('x..x.n', LEADS)]), len: 0.4 },
        { inst: 'brass', lane: lane({ x: 60 }, '.....x', '......'), len: 0.3 },
      ],
      pump: 0,
    },
    ending: endingPart('kickSoft', 'acrash', { inst: 'upright', lane: lane({ 1: 90 }, '1'), len: 2 }, [{ inst: 'piano', lane: lane({ x: 74 }, 'x'), len: 2 }], 2),
  },
}

// The slow blues counted in 12/8 (Soundbrenner, PianoGroove): every 8th of the triplet ride, the
// backbeat on the second group, the bass's boogie line R-3-5-6-b7-6 (PianoGroove: R 5 6 b7),
// the piano's right hand in 8th triplets with the groups accented.
const BLUES68: FunStyle = {
  id: 'blues68',
  history: [FROM_MMA_68, ...TASK100_REWRITE],
  time: '6/8',
  grid: 3,
  bpm: 54,
  voicing: 'seventh',
  parts: {
    intro: { drums: { ride: lane({ x: 46, g: 30 }, 'xggxgg') }, chords: [{ inst: 'piano', lane: lane({ x: 52, g: 38 }, 'xggxgg'), len: 0.3 }], pump: 0 },
    verse: {
      drums: { ahat: lane({ x: 50, g: 34 }, 'xggxgg'), asnare: lane({ x: 86 }, '...x..'), akick: withAlts(lane({ x: 74 }, 'x.....'), [{ id: 'pick', steps: 'x....x', weight: 2 }]) },
      bass: {
        inst: 'bass',
        lane: withAlts(lane({ 1: 90, 3: 80, 5: 84, 6: 80, 7: 82 }, '1.5.6.'), [
          { id: 'boogie', steps: '135676', weight: 3 },
          { id: 'r5', steps: '1..5..', weight: 2 },
          ...moveAlts('1.5.6?', { A: 3, 5: 1 }),
        ]),
        len: 0.6,
      },
      chords: [{ inst: 'piano', lane: withAlts(lane({ x: 60, g: 44 }, 'xggxgg'), [{ id: 'groups', steps: 'x..x..', weight: 2 }, ...leadAlts('xggxgn', { near: 3, common: 2 })]), len: 0.28 }],
      pump: 0,
    },
    chorus: {
      drums: { ride: lane({ x: 62, g: 42 }, 'xggxgg'), asnare: lane({ x: 98 }, '...x..'), akick: lane({ x: 82 }, 'x....x'), acrash: lane({ c: 70 }, 'c', '.', '.', '.') },
      bass: { inst: 'bass', lane: withAlts(lane({ 1: 96, 3: 84, 5: 88, 6: 84, 7: 86 }, '135676'), [...moveAlts('13567?', { A: 3, 6: 1 })]), len: 0.5 },
      chords: [
        { inst: 'piano', lane: withAlts(lane({ x: 68, g: 50 }, 'xggxgg'), [...leadAlts('xggxgn', { near: 3, common: 2 })]), len: 0.28 },
        { inst: 'epwarm', lane: lane({ h: 38 }, 'h'), len: 1.9 },
      ],
      pump: 0,
    },
    ending: endingPart('akick', 'acrash', { inst: 'bass', lane: lane({ 1: 90 }, '1'), len: 2 }, [{ inst: 'piano', lane: lane({ x: 76 }, 'x'), len: 2 }], 2),
  },
}

export const JAZZ_STYLES: FunStyle[] = [SWING, DIXIE, JAZZVALSSI, BOSSA, SWING68, BLUES68]
