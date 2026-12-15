/**
 * The acoustic bands of M14 (Tasks 60, 68, 69): pop ballad, swing trio, acoustic folk and chillhop,
 * written in the dance styles' lane format (lib/styles/fun.ts explains the letters) and played on
 * the same sampler with the instruments rendered from GeneralUser GS (scripts/render-fun-sounds.py
 * --acoustic). Each lane that varies holds alternatives with weights and masks, so the arranger's
 * pick (lib/styles/pick.ts) varies a repeated part and plays a pattern made for the chord's length;
 * the world pages and the workbench list them. Written by us (GPL-3.0-or-later), first takes from
 * the research notes (docs/research/theory-variations.md, folk-patterns.md § 2, accompaniment-data.md);
 * the user keeps or drops each by ear. New beside MMA's Balladi, Swing and Folk until preferred.
 */
import type { FunDrum, FunStyle, Lane, LanePattern, PartLanes } from './fun'
import { leadAlts, lineAlts, moveAlts } from './moves'

/** Voice-leading leads into a change and their default weights (lib/theory/voicing.ts). */
const LEADS = { near: 3, common: 2, contrary: 3, up: 1, down: 1 }

const lane = (vel: Record<string, number>, ...bars: string[]): Lane => ({ bars, vel })
const withAlts = (l: Lane, alts: LanePattern[], weight?: number): Lane => ({ ...l, alts, ...(weight ? { weight } : {}) })
const END = (kick: FunDrum, crash: FunDrum, extra: Partial<PartLanes['drums']> = {}): PartLanes['drums'] => ({
  [kick]: lane({ x: 100 }, 'x'),
  [crash]: lane({ c: 95 }, 'c'),
  ...extra,
})

// ---------- Pop ballad (HitStudio) ----------
// Piano 8th arpeggios in the verse, block chords in the chorus; held double bass; rim click on 2
// and 4 in the verse, snare in the chorus; strings join in the chorus.

const BALLAD_ARP_ALTS: LanePattern[] = [
  ...leadAlts('a.a.a.a.a.a.a.a.', LEADS),
  { id: 'half', steps: 'x...a.a.x...a.a.', weight: 3 },
  { id: 'blocks', steps: 'x.......x...x...', weight: 1 },
  { id: 'arp2', steps: 'a.a.a.a.', weight: 5 },
]
const BALLAD_BASS_ALTS: LanePattern[] = [
  { id: 'roots', steps: '1.......1.......', weight: 4 },
  { id: 'half2', steps: '1.......', weight: 5 },
  ...moveAlts('1.......5...?...', { 1: 3, 5: 3 }),
  ...moveAlts('1.......5.....?.', { T: 2 }),
  ...lineAlts('1.......#...?...', ['3', '5', '8'], { P: 2, H: 1 }),
]
const BALLAD_VERSE: PartLanes = {
  drums: {
    akick: withAlts(lane({ x: 78 }, 'x.........x.....'), [{ id: 'k2', steps: 'x......x..x.....', weight: 2 }]),
    rim: lane({ x: 72 }, '....x.......x...'),
    ahat: lane({ x: 42, g: 26 }, 'x.g.x.g.x.g.x.g.'),
  },
  bass: { inst: 'upright', lane: withAlts(lane({ 1: 95, 5: 85 }, '1.......5.......'), BALLAD_BASS_ALTS), len: 1.9 },
  chords: [{ inst: 'piano', lane: withAlts(lane({ a: 62, x: 66 }, 'a.a.a.a.a.a.a.a.'), BALLAD_ARP_ALTS), len: 1.2 }],
  pump: 0,
}
const BALLAD: FunStyle = {
  id: 'popballad',
  history: [
    { code: 'written-research', date: '2026-12-13', task: 'Task 60', sources: ['docs/research/theory-variations.md'] },
    { code: 'variations', date: '2026-12-13', task: 'Task 60' },
    { code: 'human-ear', date: '2026-12-13', task: 'Task 60', note: 'variations generated, scored and picked by ear' },
  ],
  bpm: 72,
  voicing: 'triad',
  parts: {
    intro: {
      drums: {},
      chords: [
        { inst: 'piano', lane: lane({ a: 55 }, 'a.a.a.a.a.a.a.a.'), len: 1.2 },
        { inst: 'strings', lane: lane({ h: 35 }, 'h'), len: 3.9 },
      ],
      pump: 0,
    },
    verse: BALLAD_VERSE,
    chorus: {
      drums: {
        akick: withAlts(lane({ x: 92 }, 'x.........x.x...'), [{ id: 'k2', steps: 'x......xx.x.....', weight: 2 }]),
        asnare: lane({ x: 88, g: 40 }, '....x.......x...', '....x.......x..g'),
        ahat: lane({ x: 52, g: 32 }, 'x.g.x.g.x.g.x.g.'),
        acrash: lane({ c: 80 }, 'c', '.'),
      },
      bass: {
        inst: 'upright',
        lane: withAlts(lane({ 1: 105, 5: 92 }, '1...1...1...5...'), [
          { id: 'roots', steps: '1...1...1...1...', weight: 3 },
          { id: 'q2', steps: '1...1...', weight: 5 },
          ...moveAlts('1...1...5...?...', { 1: 3, 5: 2 }),
          ...moveAlts('1...1...5.....?.', { T: 1 }),
          ...lineAlts('1...1...#...?...', ['3', '5', '8'], { P: 2, H: 1 }),
        ]),
        len: 0.95,
      },
      chords: [
        {
          inst: 'piano',
          lane: withAlts(lane({ x: 74 }, 'x...x...x...x...'), [
            { id: 'pop332', steps: 'x..x..x.x..x..x.', weight: 3 },
            { id: 'q2', steps: 'x...x...', weight: 5 },
            ...leadAlts('x...x...x.....n.', LEADS),
            ...leadAlts('x...x...x.....N.', { near: 2, contrary: 2 }, 'synk'),
          ]),
          len: 0.9,
        },
        { inst: 'strings', lane: lane({ h: 45 }, 'h'), len: 3.9 },
      ],
      pump: 0,
    },
    ending: {
      drums: END('akick', 'acrash'),
      bass: { inst: 'upright', lane: lane({ 1: 100 }, '1'), len: 3 },
      chords: [{ inst: 'piano', lane: lane({ x: 80 }, 'x'), len: 3 }, { inst: 'strings', lane: lane({ h: 50 }, 'h'), len: 3 }],
      pump: 0,
    },
  },
}

// ---------- Swing trio (VintageWorld) ----------
// Ride "ding, ding-a", pedal hat on 2 and 4, a feathered kick; a walking double bass that steps
// into the next root (A); rootless piano comping (Charleston and its relatives). Swung 8ths.

const WALK_ALTS: LanePattern[] = [
  { id: 'scale', steps: '1...2...3...A...', weight: 3 },
  { id: 'six', steps: '1...5...6...A...', weight: 3 },
  { id: 'octave', steps: '1...5...8...A...', weight: 2 },
  { id: 'down', steps: '8...5...3...A...', weight: 2 },
  { id: 'two', steps: '1...A...', weight: 5 },
  { id: 'two5', steps: '1...5...', weight: 2, mask: { next: ['same'] } },
  // The walk's last note into each change: half steps are the jazz norm; the fifth above leads a fourth up.
  ...lineAlts('1...3...#...?...', ['5', '6', '8'], { P: 2, H: 3 }),
  ...lineAlts('1...#...5...?...', ['2', '3'], { P: 1, H: 2 }),
]
const COMP_ALTS: LanePattern[] = [
  { id: 'twofour', steps: '....x.......x...', weight: 3 },
  { id: 'anticip', steps: '..x.......x.....', weight: 2 },
  { id: 'long', steps: 'x...............', weight: 1 },
  { id: 'c2', steps: 'x.......', weight: 4 },
  ...leadAlts('x.....x.......n.', LEADS),
  ...leadAlts('x.....x.......N.', { near: 3, contrary: 2 }, 'synk'),
  { id: 'c2b', steps: '..x.....', weight: 2 },
]
const SWING_DRUMS = (ride: number): PartLanes['drums'] => ({
  ride: lane({ x: ride, a: ride + 15, s: ride - 15 }, 'x...a.s.x...a.s.'),
  hatPedal: lane({ x: 62 }, '....x.......x...'),
  kickSoft: lane({ x: 34 }, 'x...x...x...x...'),
})
const SWING: FunStyle = {
  id: 'swingband',
  history: [
    { code: 'written-research', date: '2026-12-13', task: 'Task 60', sources: ['docs/research/theory-variations.md'] },
    { code: 'variations', date: '2026-12-13', task: 'Task 60' },
    { code: 'human-ear', date: '2026-12-13', task: 'Task 60', note: 'variations generated, scored and picked by ear' },
  ],
  bpm: 132,
  voicing: 'ninth',
  swing8: 0.64,
  parts: {
    intro: {
      drums: { brush: lane({ x: 55, g: 30 }, 'x.g.x.g.x.g.x.g.'), hatPedal: lane({ x: 55 }, '....x.......x...') },
      bass: { inst: 'upright', lane: lane({ 1: 90, 5: 80 }, '1.......5.......'), len: 1.8 },
      chords: [{ inst: 'piano', lane: lane({ x: 60 }, 'x.....x.........'), len: 0.4 }],
      pump: 0,
    },
    verse: {
      drums: {
        ...SWING_DRUMS(62),
        brush: withAlts(lane({ g: 28 }, '................'), [
          { id: 'ghost', steps: '..........g.....', weight: 2 },
          { id: 'kick', steps: '......g.......g.', weight: 1 },
        ]),
      },
      bass: { inst: 'upright', lane: withAlts(lane({ 1: 100, 3: 88, 5: 90, 2: 85, 6: 85, 8: 90, A: 92 }, '1...3...5...A...'), WALK_ALTS), len: 0.95 },
      chords: [{ inst: 'piano', lane: withAlts(lane({ x: 66, n: 70 }, 'x.....x.........'), COMP_ALTS), len: 0.4 }],
      pump: 0,
    },
    chorus: {
      drums: {
        ...SWING_DRUMS(74),
        asnare: withAlts(lane({ g: 40, x: 70 }, '..........g.....'), [
          { id: 'comp', steps: '......g.......x.', weight: 2 },
          { id: 'drop', steps: '..g.......g...g.', weight: 1 },
        ]),
        acrash: lane({ c: 70 }, 'c', '.', '.', '.'),
      },
      bass: { inst: 'upright', lane: withAlts(lane({ 1: 108, 3: 95, 5: 98, 2: 92, 6: 92, 8: 98, A: 100 }, '1...3...5...A...'), WALK_ALTS), len: 0.95 },
      chords: [{ inst: 'piano', lane: withAlts(lane({ x: 76, n: 80 }, 'x.....x.........'), COMP_ALTS), len: 0.4 }],
      pump: 0,
    },
    ending: {
      drums: END('kickSoft', 'acrash', { ride: lane({ x: 80 }, 'x') }),
      bass: { inst: 'upright', lane: lane({ 1: 100 }, '1'), len: 3 },
      chords: [{ inst: 'piano', lane: lane({ x: 80 }, 'x'), len: 3 }],
      pump: 0,
    },
  },
}

// ---------- Acoustic folk (EtnoJourney) ----------
// Bluegrass spirit without fiddle or banjo (the user, 2026-12-10): double bass on 1 and 3
// (root, fifth), steel guitar strums on the off-beats (boom-chuck), mandolin chop on 2 and 4,
// a mellow flute in arpeggios in the chorus; brushes and a soft kick.

const FOLK_BASS: Lane = withAlts(lane({ 1: 100, 5: 90, 8: 88 }, '1.......5.......'), [
  { id: 'octave', steps: '1.......8.......', weight: 1 },
  { id: 'two', steps: '1.......', weight: 5 },
  // Walk-ups: into a fourth up by the scale step below is the bluegrass G-run's way.
  ...moveAlts('1.......5...?...', { 5: 2, 8: 1 }),
  ...moveAlts('1.......5.....?.', { T: 1 }),
  ...lineAlts('1.......#...?...', ['3', '5', '8'], { P: 3, H: 1 }),
])
const FOLK_GUITAR = (v: number): Lane =>
  withAlts(lane({ x: v, g: v - 20 }, '....x.g.....x.g.'), [
    { id: 'chuck', steps: '....x.......x...', weight: 2 },
    { id: 'strum8', steps: 'g.g.x.g.g.g.x.g.', weight: 2 },
    { id: 'two', steps: '....x.g.', weight: 5 },
    ...leadAlts('....x.g.....x.g.', LEADS),
  ])
const FOLK_DRUMS = (v: number): PartLanes['drums'] => ({
  kickSoft: lane({ x: v }, 'x.......x.......'),
  brush: lane({ x: v - 10, g: v - 40 }, '....x.g.....x.g.'),
})
const FOLK: FunStyle = {
  id: 'folkband',
  history: [
    { code: 'written-research', date: '2026-12-13', task: 'Task 68', sources: ['docs/research/folk-patterns.md'] },
    { code: 'variations', date: '2026-12-13', task: 'Task 68' },
  ],
  bpm: 108,
  voicing: 'triad',
  parts: {
    intro: {
      drums: {},
      chords: [
        { inst: 'steelgtr', lane: lane({ x: 70, g: 50 }, 'x...g.g.x...g.g.'), len: 0.45, strum: 0.025 },
        { inst: 'flute', lane: lane({ a: 55 }, 'a...a...a...a...'), len: 0.9, octave: 12 },
      ],
      pump: 0,
    },
    verse: {
      drums: FOLK_DRUMS(60),
      bass: { inst: 'upright', lane: FOLK_BASS, len: 0.9 },
      chords: [
        { inst: 'steelgtr', lane: FOLK_GUITAR(72), len: 0.4, strum: 0.025 },
        { inst: 'mandolin', lane: lane({ x: 70 }, '....x.......x...'), len: 0.1, top: 3, octave: 12, strum: 0.012 },
      ],
      pump: 0,
    },
    chorus: {
      drums: { ...FOLK_DRUMS(75), shaker: lane({ a: 50, x: 32 }, 'axaxaxaxaxaxaxax') },
      bass: { inst: 'upright', lane: FOLK_BASS, len: 0.9 },
      chords: [
        { inst: 'steelgtr', lane: FOLK_GUITAR(84), len: 0.4, strum: 0.025 },
        { inst: 'mandolin', lane: lane({ x: 80 }, '....x.......x...'), len: 0.1, top: 3, octave: 12, strum: 0.012 },
        {
          inst: 'flute',
          lane: withAlts(lane({ a: 58 }, 'a.a.a.a.a.a.a.a.'), [
            { id: 'slow', steps: 'a...a...a...a...', weight: 3 },
            { id: 'skip', steps: 'a.a.a...a.a.a...', weight: 2 },
            { id: 'two', steps: 'a.a.a.a.', weight: 5 },
          ]),
          len: 0.5,
          octave: 12,
        },
      ],
      pump: 0,
    },
    ending: {
      drums: END('kickSoft', 'acrash'),
      bass: { inst: 'upright', lane: lane({ 1: 100 }, '1'), len: 3 },
      chords: [{ inst: 'steelgtr', lane: lane({ x: 85 }, 'x'), len: 3, strum: 0.04 }, { inst: 'flute', lane: lane({ t: 60 }, 't'), len: 3, octave: 12 }],
      pump: 0,
    },
  },
}

// ---------- Chillhop (IndieTrip) ----------
// The user (2026-12-10): "acoustic guitar, warm e-piano, round bass, soft drums, calm and easy".
// A lazy boom-bap beat on the lo-fi kit with swung 16ths, ninth chords on the warm e-piano, a
// round double bass, the steel guitar picking chord notes.

const CHILL_KICK = withAlts(lane({ x: 92 }, 'x.........x.....'), [
  { id: 'bap', steps: 'x......x..x.....', weight: 3 },
  { id: 'skip', steps: 'x.x.......x...x.', weight: 1 },
])
const CHILL_EP = (v: number): Lane =>
  withAlts(lane({ x: v, n: v }, 'x.........x.....'), [
    { id: 'held', steps: 'x...............', weight: 2 },
    { id: 'offs', steps: '...x......x.....', weight: 1 },
    { id: 'two', steps: 'x.......', weight: 5 },
    ...leadAlts('x.............n.', LEADS),
    ...leadAlts('x.............N.', { near: 2, contrary: 2 }, 'synk'),
  ])
const CHILL_BASS: Lane = withAlts(lane({ 1: 96, 5: 85, 8: 85 }, '1.........1.....'), [
  { id: 'fifth', steps: '1......5..1.....', weight: 2 },
  { id: 'two', steps: '1.......', weight: 5 },
  ...moveAlts('1.........5...?.', { 5: 2, T: 2 }),
  ...lineAlts('1.........#...?.', ['3', '5', '8'], { P: 2, H: 2 }),
])
const CHILL: FunStyle = {
  id: 'chillhop',
  history: [
    { code: 'written-research', date: '2026-12-13', task: 'Task 69', sources: ['docs/research/accompaniment-data.md'] },
    { code: 'variations', date: '2026-12-13', task: 'Task 69' },
  ],
  bpm: 80,
  voicing: 'ninth',
  swing16: 0.6,
  parts: {
    intro: {
      drums: { lhat: lane({ x: 40, g: 22 }, 'x.gxx.g.x.gxx.g.') },
      chords: [{ inst: 'epwarm', lane: lane({ x: 55 }, 'x...............'), len: 3.8 }],
      pump: 0,
    },
    verse: {
      drums: {
        lkick: CHILL_KICK,
        // A 2-bar groove with one ghost skip into bar 3, as the chorus (Task 109: chill drummers'
        // grooves are 2 bars in 61 % of bars, ghosts at a quarter of the backbeat; drum-moves.yaml).
        lsnare: lane({ x: 70, g: 24 }, '....x.......x...', '....x.......x..g'),
        lhat: lane({ x: 42, g: 22 }, 'x.gxx.g.x.gxx.g.'),
      },
      bass: { inst: 'upright', lane: CHILL_BASS, len: 1.4 },
      chords: [
        { inst: 'epwarm', lane: CHILL_EP(58), len: 1.6 },
        {
          inst: 'steelgtr',
          lane: withAlts(lane({ a: 40 }, '................'), [
            { id: 'pick', steps: '..a...a...a.a...', weight: 2 },
            { id: 'late', steps: '........a.a.a.a.', weight: 1 },
          ], 3),
          len: 0.6,
        },
      ],
      pump: 0,
    },
    chorus: {
      drums: {
        lkick: CHILL_KICK,
        lsnare: lane({ x: 78, g: 30 }, '....x.......x...', '....x.......x..g'),
        lhat: lane({ x: 48, g: 24 }, 'xgxgxgxgxgxgxgxg'),
        rim: lane({ x: 40 }, '..........x.....'),
      },
      bass: { inst: 'upright', lane: CHILL_BASS, len: 1.4 },
      chords: [
        { inst: 'epwarm', lane: CHILL_EP(64), len: 1.6 },
        {
          inst: 'steelgtr',
          lane: withAlts(lane({ a: 48 }, '..a...a...a.a...'), [
            { id: 'run', steps: 'a.a.a.a.a.a.a.a.', weight: 2 },
            { id: 'two', steps: '..a...a.', weight: 5 },
          ]),
          len: 0.6,
        },
      ],
      pump: 0,
    },
    ending: {
      drums: { lkick: lane({ x: 95 }, 'x') },
      bass: { inst: 'upright', lane: lane({ 1: 95 }, '1'), len: 3 },
      chords: [{ inst: 'epwarm', lane: lane({ x: 70 }, 'x'), len: 3.5 }],
      pump: 0,
    },
  },
}

export const ACOUSTIC_STYLES: FunStyle[] = [BALLAD, SWING, FOLK, CHILL]
