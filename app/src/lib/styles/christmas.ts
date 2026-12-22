/**
 * IndieTrip's Christmas styles (2026-12-13): mellow chords, soft drums, a little peculiar. Six
 * ways to accompany, after six songs: "Silent Night" (Jouluyö, 3/4), "Rudolph the Red-Nosed
 * Reindeer" (Porokyyti, 4/4), "Sylvian joululaulu" (12/8), "Maa on niin kaunis" (4/4),
 * "Varpunen jouluaamuna" (Varpunen, 3/4) and "Taivas sylissäni" (Taivassyli, 6/8 written as 3/4,
 * Task 102). Written by us (GPL-3.0-or-later) in the lane format of
 * lib/styles/fun.ts; the theory behind each lane and its sources: docs/research/christmas-indie.md.
 * First takes, to be kept or dropped by ear in the style studio.
 */
import type { FunStyle, Lane, LanePattern, PartLanes } from './fun'
import type { Move } from './pick'
import { leadAlts, lineAlts, moveAlts } from './moves'

const LEADS = { near: 3, common: 3, contrary: 2 }
const lane = (vel: Record<string, number>, ...bars: string[]): Lane => ({ bars, vel })
const withAlts = (l: Lane, alts: LanePattern[], weight?: number): Lane => ({ ...l, alts, ...(weight ? { weight } : {}) })

// ---------- Jouluyö (Silent Night), 3/4: a bar is 12 sixteenths ----------
// A slow lullaby in 3 (Totally Guitars and Hoffman: today mostly a slow 3/4 lullaby, first a
// lilting 6/8 dance). Broken chords in 8ths, six to a bar (Pianote: G-B-D-G-D-B-G fits a bar of
// six), the siciliana cell (dotted 8th, 16th, 8th: Hoffman) as the rolled alternative; a warm pad
// holds the ninth chord (the indie colour); the celesta answers on the off-beat of 2 (the odd
// touch); the bass holds a dotted half; brushes breathe on 2 and 3 like a soft waltz.

const JOULU_ARP: Lane = withAlts(lane({ a: 52 }, 'a.a.a.a.a.a.'), [
  { id: 'sicil', steps: 'a..aa.a..aa.', weight: 3 },
  { id: 'quarters', steps: 'a...a...a...', weight: 2 },
  { id: 'rise', steps: 'a.a.a.......', weight: 1 },
  ...leadAlts('a.a.a.a.a.a.', LEADS),
])
const JOULU_BASS: Lane = withAlts(lane({ 1: 88, 5: 76 }, '1...........'), [
  { id: 'oneFive', steps: '1.......5...', weight: 3 },
  ...moveAlts('1.......?...', { 5: 2, T: 1 }),
  ...lineAlts('1.......#.?.', ['3', '5'], { P: 2, H: 1 }),
])
const JOULU_CELESTA: Lane = withAlts(lane({ t: 46 }, '......t.....'), [
  { id: 'twice', steps: '......t...t.', weight: 2 },
  { id: 'one', steps: 't...........', weight: 2 },
  { id: 'none', steps: '............', weight: 2 },
], 3)
const JOULU_DRUMS = (v: number): PartLanes['drums'] => ({
  kickSoft: lane({ x: v }, 'x...........'),
  brush: withAlts(lane({ x: v - 22, g: v - 40 }, '....x...x...'), [
    { id: 'swish', steps: '....x.g.x.g.', weight: 2 },
    { id: 'three', steps: '........x...', weight: 1 },
  ]),
})

const JOULUYO: FunStyle = {
  id: 'jouluyo',
  history: [{ code: 'written-research', date: '2026-12-13', task: 'Task 92', sources: ['docs/research/christmas-indie.md'] },
    { code: 'human-ear', date: '2026-12-21', task: 'review 2026-12-21', note: 'the user: "the x-mas styles are ok": kept as they are' },
  ],
  time: '3/4',
  bpm: 66,
  voicing: 'wide',
  parts: {
    intro: {
      drums: {},
      chords: [
        { inst: 'celesta', lane: lane({ a: 44 }, 'a.a.a.a.a.a.'), len: 0.9, octave: 12 },
        { inst: 'warmpad', lane: lane({ h: 40 }, 'h'), len: 3, voicing: 'ninth' },
      ],
      pump: 0,
    },
    verse: {
      drums: JOULU_DRUMS(58),
      bass: { inst: 'upright', lane: JOULU_BASS, len: 2.6 },
      chords: [
        { inst: 'steelgtr', lane: JOULU_ARP, len: 0.9, voicing: 'triad' },
        { inst: 'warmpad', lane: lane({ h: 40 }, 'h'), len: 3, voicing: 'ninth' },
      ],
      pump: 0,
    },
    chorus: {
      drums: { ...JOULU_DRUMS(64), jingle: lane({ x: 34 }, 'x...x...x...') },
      bass: { inst: 'upright', lane: JOULU_BASS, len: 2.6 },
      chords: [
        { inst: 'piano', lane: withAlts(lane({ a: 56 }, 'a..aa.a..aa.'), [
          { id: 'eighths', steps: 'a.a.a.a.a.a.', weight: 3 },
          ...leadAlts('a..aa.a..aa.', LEADS),
        ]), len: 0.8 },
        { inst: 'warmpad', lane: lane({ h: 46 }, 'h'), len: 3, voicing: 'ninth' },
        { inst: 'celesta', lane: JOULU_CELESTA, len: 1.2, octave: 12 },
      ],
      pump: 0,
    },
    ending: {
      drums: { kickSoft: lane({ x: 70 }, 'x') },
      bass: { inst: 'upright', lane: lane({ 1: 85 }, '1'), len: 3 },
      chords: [
        { inst: 'warmpad', lane: lane({ h: 50 }, 'h'), len: 4, voicing: 'ninth' },
        { inst: 'celesta', lane: lane({ a: 50 }, 'a.a.a.a.....'), len: 1.5, octave: 12 },
      ],
      pump: 0,
    },
  },
}

// ---------- Porokyyti (Rudolph), 4/4 ----------
// After the Crystals' "Rudolph" on Phil Spector's Christmas album: Hal Blaine's "Be My Baby" beat,
// kick on 1, 2 and the and of 2, the snare only on 4 (MusicRadar; AV Club: "kick kick kick
// snare"), played soft on the lo-fi kit; sleigh bells steady in the chorus (Thomann: the quickest
// way to sound like Christmas, a steady pattern in the chorus), tambourine on 2 and 4 there; a
// two-feel bass, root and fifth, soft and long; mellow seventh chords on the warm e-piano on 2 and 4; a short
// glockenspiel phrase from the chord's top (Thomann: a few notes, not the whole tune) on the
// off-beats, the peculiar part. A light shuffle like the song's bounce.

const PORO_KICK = withAlts(lane({ x: 80 }, 'x...x.x.........'), [
  { id: 'plain', steps: 'x.......x.......', weight: 2 },
  { id: 'push', steps: 'x...x.x.....x...', weight: 1 },
])
const PORO_SNARE = withAlts(lane({ x: 66 }, '............x...'), [
  { id: 'back', steps: '....x.......x...', weight: 2 },
])
// Softer and longer than first written (the user 2026-12-13: the bass was too loud and too
// rhythmic against the chords): mostly half notes, quarters rare.
// Before a chord change, the second half note may be the approach (a half step into the next root;
// the user 2026-12-13: "half note approach").
const PORO_CHANGE = { next: ['up2', 'down2', 'up3', 'down3', 'up4', 'up5', 'tritone'] as Move[] }
const PORO_BASS: Lane = withAlts(lane({ 1: 78, 5: 70, A: 68 }, '1.......5.......'), [
  { id: 'quarters', steps: '1...5...1...5...', weight: 1 },
  { id: 'two', steps: '1.......', weight: 5 },
  { id: 'halfApproach', steps: '1.......A.......', weight: 3, mask: PORO_CHANGE },
  { id: 'fiveApproach', steps: '1.......5...A...', weight: 2, mask: PORO_CHANGE },
  ...moveAlts('1.......5...?...', { 5: 2, A: 2 }),
  ...lineAlts('1...5...#...?...', ['3', '5', '8'], { P: 2, H: 2 }),
])
// The B part (the song's bridge) walks (the user 2026-12-13: "super basic walking bass for B"):
// root, up the scale, a half step into the next chord, as the swing style's walk but soft and few.
const PORO_WALK: Lane = withAlts(lane({ 1: 74, 2: 64, 3: 66, 5: 66, A: 68 }, '1...2...3...A...'), [
  { id: 'scale', steps: '1...2...3...A...', weight: 3 },
  { id: 'five', steps: '1...3...5...A...', weight: 2 },
  { id: 'two', steps: '1...A...', weight: 5 },
  { id: 'twoSame', steps: '1...5...', weight: 2, mask: { next: ['same'] } },
])
const PORO_EP = (v: number): Lane =>
  withAlts(lane({ x: v }, '....x.......x...'), [
    { id: 'push', steps: '....x.....x.....', weight: 2 },
    { id: 'held', steps: 'x...............', weight: 1 },
    { id: 'two', steps: '....x...', weight: 5 },
    ...leadAlts('....x.......x...', LEADS),
  ])
const PORO_GLOCK: Lane = withAlts(lane({ t: 48 }, '..t...t.........'), [
  { id: 'answer', steps: '..........t...t.', weight: 2 },
  { id: 'trio', steps: '..t.t.t.........', weight: 1 },
  { id: 'rest', steps: '................', weight: 2 },
], 3)

const POROKYYTI: FunStyle = {
  id: 'porokyyti',
  history: [{ code: 'written-research', date: '2026-12-13', task: 'Task 92', sources: ['docs/research/christmas-indie.md'] },
    { code: 'human-ear', date: '2026-12-21', task: 'review 2026-12-21', note: 'the user: "the x-mas styles are ok": kept as they are' },
  ],
  bpm: 100,
  // The bass a bit down against the e-piano and pad (the user 2026-12-13).
  bassLevel: 0.85,
  voicing: 'seventh',
  swing8: 0.6,
  parts: {
    intro: {
      drums: { jingle: lane({ x: 40, g: 26 }, 'x.g.x.g.x.g.x.g.') },
      chords: [
        { inst: 'glock', lane: lane({ t: 46 }, '..t...t...t...t.'), len: 0.8, octave: 12 },
        { inst: 'warmpad', lane: lane({ h: 40 }, 'h'), len: 4 },
      ],
      pump: 0,
    },
    verse: {
      drums: { lkick: PORO_KICK, lsnare: PORO_SNARE, jingle: lane({ x: 30 }, 'x...x...x...x...') },
      bass: { inst: 'upright', lane: PORO_BASS, len: 1.7 },
      chords: [
        { inst: 'epwarm', lane: PORO_EP(56), len: 1.2 },
        { inst: 'warmpad', lane: lane({ h: 32 }, 'h'), len: 4 },
        { inst: 'glock', lane: PORO_GLOCK, len: 0.8, octave: 12 },
      ],
      pump: 0,
    },
    chorus: {
      drums: {
        lkick: PORO_KICK,
        lsnare: PORO_SNARE,
        jingle: lane({ x: 42, g: 28 }, 'x.g.x.g.x.g.x.g.'),
        tamb: lane({ x: 46 }, '....x.......x...'),
      },
      bass: { inst: 'upright', lane: PORO_WALK, len: 0.95 },
      chords: [
        { inst: 'epwarm', lane: PORO_EP(62), len: 1.2 },
        { inst: 'warmpad', lane: lane({ h: 38 }, 'h'), len: 4, voicing: 'ninth' },
        { inst: 'glock', lane: PORO_GLOCK, len: 0.8, octave: 12 },
      ],
      pump: 0,
    },
    ending: {
      drums: { lkick: lane({ x: 90 }, 'x'), jingle: lane({ x: 50 }, 'x.x.x.x.x.x.x.x.') },
      bass: { inst: 'upright', lane: lane({ 1: 80 }, '1'), len: 3 },
      chords: [
        { inst: 'epwarm', lane: lane({ x: 66 }, 'x'), len: 3.5 },
        { inst: 'glock', lane: lane({ t: 52 }, 't'), len: 2, octave: 12 },
      ],
      pump: 0,
    },
  },
}

// ---------- Sylvian joululaulu, 12/8: a bar is 12 triplet 8ths (four beats of three) ----------
// From Karl Collan's piano part (the nuotit.info score, 12/8): the left hand holds the bass a
// dotted half on beats 1 and 3 and, over it, a rest and five 8ths per half bar ('.xxxxx'): the
// rhythmic chord figure. From bar 11 it plays steady 8th chords, all twelve. The melody walks in
// dotted-quarter and 8th pairs (long-short), which the flute echoes. Ilkka Kuusisto's setting
// adds two flutes and strings; here the strings hold and the drums stay at a whisper.

const SYLVIA_FIGURE = (v: number): Lane =>
  withAlts(lane({ x: v }, '.xxxxx.xxxxx'), [
    { id: 'eights', steps: 'xxxxxxxxxxxx', weight: 2 },
    { id: 'pulse', steps: 'x..x..x..x..', weight: 2 },
    { id: 'half', steps: '.xxxxx', weight: 4 },
  ])
const SYLVIA_BASS: Lane = withAlts(lane({ 1: 86, 5: 76 }, '1.....1.....'), [
  { id: 'fifth', steps: '1.....5.....', weight: 3 },
  { id: 'half', steps: '1.....', weight: 4 },
  { id: 'held', steps: '1...........', weight: 1 },
])
const SYLVIA_FLUTE: Lane = withAlts(lane({ t: 48 }, '......t..t..'), [
  { id: 'long', steps: 't.....t.....', weight: 2 },
  { id: 'answer', steps: '.........t..', weight: 2 },
  { id: 'rest', steps: '............', weight: 2 },
], 3)
const SYLVIA_DRUMS = (v: number): PartLanes['drums'] => ({
  kickSoft: lane({ x: v }, 'x.....x.....'),
  brush: lane({ x: v - 24, g: v - 42 }, '...x.g...x.g'),
})

const SYLVIA: FunStyle = {
  id: 'sylvia',
  history: [{ code: 'written-research', date: '2026-12-13', task: 'Task 92', sources: ['docs/research/christmas-indie.md'] },
    { code: 'human-ear', date: '2026-12-21', task: 'review 2026-12-21', note: 'the user: "the x-mas styles are ok": kept as they are' },
  ],
  grid: 3,
  bpm: 60,
  voicing: 'triad',
  parts: {
    intro: {
      drums: {},
      bass: { inst: 'upright', lane: lane({ 1: 80 }, '1.....1.....'), len: 1.9 },
      chords: [{ inst: 'piano', lane: lane({ x: 48 }, '.xxxxx.xxxxx'), len: 0.3 }],
      pump: 0,
    },
    verse: {
      drums: SYLVIA_DRUMS(52),
      bass: { inst: 'upright', lane: SYLVIA_BASS, len: 1.9 },
      chords: [
        { inst: 'piano', lane: SYLVIA_FIGURE(50), len: 0.3 },
        { inst: 'strings', lane: lane({ h: 36 }, 'h'), len: 4 },
      ],
      pump: 0,
    },
    chorus: {
      drums: { ...SYLVIA_DRUMS(58), jingle: lane({ x: 30 }, 'x..x..x..x..') },
      bass: { inst: 'upright', lane: SYLVIA_BASS, len: 1.9 },
      chords: [
        { inst: 'piano', lane: withAlts(lane({ x: 54 }, 'xxxxxxxxxxxx'), [{ id: 'figure', steps: '.xxxxx.xxxxx', weight: 3 }]), len: 0.3 },
        { inst: 'strings', lane: lane({ h: 42 }, 'h'), len: 4 },
        { inst: 'flute', lane: SYLVIA_FLUTE, len: 0.9, octave: 12 },
      ],
      pump: 0,
    },
    ending: {
      drums: { kickSoft: lane({ x: 66 }, 'x') },
      bass: { inst: 'upright', lane: lane({ 1: 85 }, '1'), len: 3 },
      chords: [{ inst: 'piano', lane: lane({ x: 60 }, 'x'), len: 3 }, { inst: 'strings', lane: lane({ h: 46 }, 'h'), len: 4 }],
      pump: 0,
    },
  },
}

// ---------- Maa on niin kaunis, 4/4 ----------
// The Silesian hymn tune (Breslau 1842; the Norwegian hymnal's score: 4/4, the melody in quarters
// and halves). A hymn is sung on chords that move with the melody's quarters, so the piano plays
// soft quarter chords and the bass halves under a held organ-like pad. The indie touch: the
// celesta rises in 8ths in the chorus, a glockenspiel bell on the last beat.

const MAA_PIANO = (v: number): Lane =>
  withAlts(lane({ x: v }, 'x...x...x...x...'), [
    { id: 'halves', steps: 'x.......x.......', weight: 3 },
    { id: 'two', steps: 'x...x...', weight: 5 },
    ...leadAlts('x...x...x...x...', LEADS),
  ])
const MAA_BASS: Lane = withAlts(lane({ 1: 86, 5: 76 }, '1.......5.......'), [
  { id: 'root', steps: '1.......1.......', weight: 2 },
  { id: 'two', steps: '1.......', weight: 5 },
  ...moveAlts('1.......5...?...', { 5: 2, T: 1 }),
  ...lineAlts('1.......#...?...', ['3', '5'], { P: 2, H: 1 }),
])

const MAAKAUNIS: FunStyle = {
  id: 'maakaunis',
  history: [{ code: 'written-research', date: '2026-12-13', task: 'Task 92', sources: ['docs/research/christmas-indie.md'] },
    { code: 'human-ear', date: '2026-12-21', task: 'review 2026-12-21', note: 'the user: "the x-mas styles are ok": kept as they are' },
  ],
  bpm: 76,
  voicing: 'seventh',
  parts: {
    intro: {
      drums: {},
      // The bells as a chord on beats 1 and 3, in a big hall, so they ring on (the user 2026-12-13:
      // one top note on beat 4 sounded random).
      chords: [{ inst: 'warmpad', lane: lane({ h: 44 }, 'h'), len: 4 }, { inst: 'glockhall', lane: lane({ x: 40 }, 'x.......x.......'), len: 1.8, octave: 12 }],
      pump: 0,
    },
    verse: {
      drums: { kickSoft: lane({ x: 52 }, 'x.......x.......'), brush: lane({ g: 22 }, '....g.......g...') },
      bass: { inst: 'upright', lane: MAA_BASS, len: 1.9 },
      chords: [
        { inst: 'piano', lane: MAA_PIANO(50), len: 0.9 },
        { inst: 'warmpad', lane: lane({ h: 38 }, 'h'), len: 4 },
      ],
      pump: 0,
    },
    chorus: {
      drums: { kickSoft: lane({ x: 58 }, 'x.......x.......'), brush: lane({ x: 34 }, '....x.......x...'), jingle: lane({ x: 26 }, 'x...x...x...x...') },
      bass: { inst: 'upright', lane: MAA_BASS, len: 1.9 },
      chords: [
        { inst: 'piano', lane: MAA_PIANO(56), len: 0.9 },
        { inst: 'warmpad', lane: lane({ h: 42 }, 'h'), len: 4, voicing: 'ninth' },
        { inst: 'celesta', lane: withAlts(lane({ a: 40 }, 'a.a.a.a.a.a.a.a.'), [
          { id: 'slow', steps: 'a...a...a...a...', weight: 2 },
          { id: 'rest', steps: '................', weight: 1 },
        ]), len: 0.6, octave: 12 },
      ],
      pump: 0,
    },
    ending: {
      drums: { kickSoft: lane({ x: 64 }, 'x') },
      bass: { inst: 'upright', lane: lane({ 1: 85 }, '1'), len: 3 },
      chords: [{ inst: 'warmpad', lane: lane({ h: 50 }, 'h'), len: 4 }, { inst: 'glockhall', lane: lane({ x: 44 }, 'x'), len: 3, octave: 12 }],
      pump: 0,
    },
  },
}

// ---------- Varpunen (Varpunen jouluaamuna), 3/4 in a minor key ----------
// After the two printed settings of Kotilainen's song (1913): Ilkka Kuusisto's for voice, harp and
// strings (Fennica Gehrman, parts hp-str) and Panu Pärssinen's trio (2020, 3/4, "Moderato con
// calore", its preview page): the low voice holds a dotted half on each bar, the middle voice
// walks a counter-line in quarters. So: the harp's rolled chord as piano 8ths rising, strings held,
// the bass a dotted half (the fifth on beat 3 as the alternative), the flute's counter-line in
// quarters in the chorus. The peculiar touch: the glockenspiel chirps two off-beat 8ths, the sparrow.
// Drums at a whisper (kick on 1), brushes only in the chorus.

const VARPU_HARP: Lane = withAlts(lane({ a: 50 }, 'a.a.a.a.a.a.'), [
  { id: 'rollUp', steps: 'a.a.a.......', weight: 2 },
  { id: 'quarters', steps: 'a...a...a...', weight: 2 },
  ...leadAlts('a.a.a.a.a.a.', LEADS),
])
const VARPU_BASS: Lane = withAlts(lane({ 1: 86, 5: 74 }, '1...........'), [
  { id: 'oneFive', steps: '1.......5...', weight: 3 },
  ...moveAlts('1.......?...', { 5: 2, T: 1 }),
  ...lineAlts('1.......#.?.', ['3', '5'], { P: 2, H: 1 }),
])
const VARPU_FLUTE: Lane = withAlts(lane({ a: 44 }, '....a...a...'), [
  { id: 'three', steps: 'a...a...a...', weight: 2 },
  { id: 'long', steps: '....a.......', weight: 2 },
  { id: 'rest', steps: '............', weight: 1 },
], 3)
const VARPU_CHIRP: Lane = withAlts(lane({ t: 40 }, '.........t.t'), [
  { id: 'early', steps: '.....t.t....', weight: 2 },
  { id: 'none', steps: '............', weight: 3 },
], 2)

const VARPUNEN: FunStyle = {
  id: 'varpunen',
  history: [{ code: 'written-research', date: '2026-12-13', task: 'Task 102', sources: ['docs/research/christmas-indie.md'] },
    { code: 'human-ear', date: '2026-12-21', task: 'review 2026-12-21', note: 'the user: "the x-mas styles are ok": kept as they are' },
  ],
  time: '3/4',
  bpm: 96,
  voicing: 'triad',
  parts: {
    intro: {
      drums: {},
      bass: { inst: 'upright', lane: lane({ 1: 78 }, '1...........'), len: 2.6 },
      chords: [
        { inst: 'piano', lane: lane({ a: 46 }, 'a.a.a.a.a.a.'), len: 0.9 },
        { inst: 'strings', lane: lane({ h: 34 }, 'h'), len: 3 },
      ],
      pump: 0,
    },
    verse: {
      drums: { kickSoft: lane({ x: 50 }, 'x...........') },
      bass: { inst: 'upright', lane: VARPU_BASS, len: 2.6 },
      chords: [
        { inst: 'piano', lane: VARPU_HARP, len: 0.9 },
        { inst: 'strings', lane: lane({ h: 36 }, 'h'), len: 3 },
        { inst: 'glock', lane: VARPU_CHIRP, len: 0.4, octave: 12 },
      ],
      pump: 0,
    },
    chorus: {
      drums: { kickSoft: lane({ x: 56 }, 'x...........'), brush: lane({ x: 30, g: 18 }, '....x.g.x...') },
      bass: { inst: 'upright', lane: VARPU_BASS, len: 2.6 },
      chords: [
        { inst: 'piano', lane: VARPU_HARP, len: 0.9 },
        { inst: 'strings', lane: lane({ h: 42 }, 'h'), len: 3 },
        { inst: 'flute', lane: VARPU_FLUTE, len: 0.95, octave: 12 },
      ],
      pump: 0,
    },
    ending: {
      drums: { kickSoft: lane({ x: 60 }, 'x') },
      bass: { inst: 'upright', lane: lane({ 1: 84 }, '1'), len: 3 },
      chords: [
        { inst: 'strings', lane: lane({ h: 46 }, 'h'), len: 4 },
        { inst: 'piano', lane: lane({ a: 48 }, 'a.a.a.a.....'), len: 1.5 },
      ],
      pump: 0,
    },
  },
}

// ---------- Taivassyli (Taivas sylissäni), 6/8 written as 3/4: a bar is six 8ths in two groups ----------
// Carola Häggkvist's ballad "Himlen i min famn" (1999) is a mother's lullaby; it rocks in two groups
// of three 8ths (the user, 2026-12-13: "6/8 or 3/4, rocking"), and its intro rocks between Am and
// G over an A pedal (the chord chart, docs/web/xmas-chords-taivas-ug.txt). So: the piano's broken
// chord in six 8ths (Pianote: six 8ths up and back down fill a bar of 6/8, the lullaby left hand),
// the bass a dotted quarter on each group (root, then root or fifth), a warm ninth pad; the
// heaven of the title as a bell chord in a big hall on the bar's first beat in the chorus, where
// the strings join. Drums: a soft kick on 1 and a brush on the second group, nothing more.

const SYLI_PIANO = (v: number): Lane =>
  withAlts(lane({ a: v }, 'a.a.a.a.a.a.'), [
    { id: 'rock', steps: 'a.a.a.a.....', weight: 2 },
    { id: 'groups', steps: 'a.....a.....', weight: 2 },
    ...leadAlts('a.a.a.a.a.a.', LEADS),
  ])
const SYLI_BASS: Lane = withAlts(lane({ 1: 84, 5: 72 }, '1.....5.....'), [
  { id: 'root', steps: '1.....1.....', weight: 2 },
  { id: 'held', steps: '1...........', weight: 2 },
  ...moveAlts('1.....?.....', { 5: 2, T: 1 }),
])
const SYLI_DRUMS = (v: number): PartLanes['drums'] => ({
  kickSoft: lane({ x: v }, 'x...........'),
  brush: lane({ x: v - 26 }, '......x.....'),
})

const TAIVASSYLI: FunStyle = {
  id: 'taivassyli',
  history: [{ code: 'written-research', date: '2026-12-13', task: 'Task 102', sources: ['docs/research/christmas-indie.md'] },
    { code: 'human-ear', date: '2026-12-21', task: 'review 2026-12-21', note: 'the user: "the x-mas styles are ok": kept as they are' },
  ],
  time: '3/4',
  bpm: 78,
  voicing: 'wide',
  parts: {
    intro: {
      drums: {},
      bass: { inst: 'upright', lane: lane({ 1: 76 }, '1...........'), len: 2.6 },
      chords: [
        { inst: 'piano', lane: lane({ a: 46 }, 'a.a.a.a.a.a.'), len: 0.9 },
        { inst: 'warmpad', lane: lane({ h: 36 }, 'h'), len: 3, voicing: 'ninth' },
      ],
      pump: 0,
    },
    verse: {
      drums: SYLI_DRUMS(52),
      bass: { inst: 'upright', lane: SYLI_BASS, len: 1.4 },
      chords: [
        { inst: 'piano', lane: SYLI_PIANO(50), len: 0.9, voicing: 'triad' },
        { inst: 'warmpad', lane: lane({ h: 38 }, 'h'), len: 3, voicing: 'ninth' },
      ],
      pump: 0,
    },
    chorus: {
      drums: SYLI_DRUMS(58),
      bass: { inst: 'upright', lane: SYLI_BASS, len: 1.4 },
      chords: [
        { inst: 'piano', lane: SYLI_PIANO(56), len: 0.9, voicing: 'triad' },
        { inst: 'strings', lane: lane({ h: 40 }, 'h'), len: 3 },
        { inst: 'glockhall', lane: withAlts(lane({ x: 36 }, 'x...........'), [
          { id: 'rest', steps: '............', weight: 2 },
        ], 3), len: 2.4, octave: 12 },
      ],
      pump: 0,
    },
    ending: {
      drums: { kickSoft: lane({ x: 60 }, 'x') },
      bass: { inst: 'upright', lane: lane({ 1: 82 }, '1'), len: 3 },
      chords: [
        { inst: 'warmpad', lane: lane({ h: 48 }, 'h'), len: 4, voicing: 'ninth' },
        { inst: 'glockhall', lane: lane({ x: 42 }, 'x'), len: 3, octave: 12 },
      ],
      pump: 0,
    },
  },
}

export const CHRISTMAS_STYLES: FunStyle[] = [JOULUYO, POROKYYTI, SYLVIA, MAAKAUNIS, VARPUNEN, TAIVASSYLI]
