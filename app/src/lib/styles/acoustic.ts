/**
 * The acoustic bands of M14 (Tasks 60, 68, 69): pop ballad, swing trio, acoustic folk and chillhop (chillhop.ts),
 * written in the dance styles' lane format (lib/styles/fun.ts explains the letters) and played on
 * the same sampler with the instruments rendered from GeneralUser GS (scripts/render-fun-sounds.py
 * --acoustic). Each lane that varies holds alternatives with weights and masks, so the arranger's
 * pick (lib/styles/pick.ts) varies a repeated part and plays a pattern made for the chord's length;
 * the world pages and the workbench list them. Written by us (GPL-3.0-or-later), first takes from
 * the research notes (docs/research/theory-variations.md, folk-patterns.md § 2, accompaniment-data.md);
 * the user keeps or drops each by ear. New beside MMA's Balladi, Swing and Folk until preferred.
 */
import type { FunDrum, FunStyle, Lane, LanePattern, LineLane, PartLanes } from './fun'
import { leadAlts, lineAlts, moveAlts } from './moves'
import type { Phase } from './phases'
import { CHILL } from './chillhop'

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
/**
 * The flute as a line, not a chord (Task 136; docs/theory-book/form.yaml line-phases and
 * line-themes, voicing.yaml sixths): one soothing line, one note at a time, an octave and more
 * above the bass. It never plays the root (the bass has it) and moves by step: the contours walk
 * 2, 3, 4 and 5 (3 and 5 on the strong beats, 2 and 4 between), and a chord change takes the
 * octave nearest the note before (`smooth`), so the change moves a step or holds a common tone.
 * A rhythm theme holds for a phrase (one band pattern per 4 bars): its rhythm repeats bar after
 * bar, the pitches change. Each part plays one phase of it: normal, rest (sparse) or build
 * (denser). The verse's themes are calm (halves and quarters); the chorus's are busier (8ths,
 * the lilt). The lane's own bar never plays (weight 0): every pattern is a theme's.
 */
interface FluteTheme {
  id: string
  weight: number
  /** Per phase: the bar's rhythm (x = a note) and the contours, one letter per x. */
  phases: Record<Phase, { rhythm: string; contours: string[] }>
}
/** The verse and intro: long notes, steps, room for the singer. */
const CALM_THEMES: FluteTheme[] = [
  // Half, quarter, quarter.
  {
    id: 'calm-hqq', weight: 5, phases: {
      normal: { rhythm: 'x.......x...x...', contours: ['345', '543', '323', '545', '343'] },
      rest: { rhythm: 'x...............', contours: ['3', '5'] },
      build: { rhythm: 'x...x...x...x...', contours: ['3454', '5432', '3234', '5434'] },
    },
  },
  // A dotted quarter, an 8th, a half: the folk song's breath.
  {
    id: 'calm-dotted', weight: 4, phases: {
      normal: { rhythm: 'x.....x.x.......', contours: ['545', '343', '323', '543', '345'] },
      rest: { rhythm: 'x.......x.......', contours: ['54', '34', '32'] },
      build: { rhythm: 'x.....x.x...x...', contours: ['5434', '3454', '3234'] },
    },
  },
]
/** The chorus: busier, 8ths and the lilt, still by step. */
const BUSY_THEMES: FluteTheme[] = [
  // The lilt: 3 + 3 + 2 eighths, the folk dance's push.
  {
    id: 'lilt', weight: 4, phases: {
      normal: { rhythm: 'x..x..x.x...x...', contours: ['54345', '34543', '23454', '54323'] },
      rest: { rhythm: 'x.....x.........', contours: ['54', '34', '32'] },
      build: { rhythm: 'x..x..x.x.x.x.x.', contours: ['3454345', '5432345', '2345434'] },
    },
  },
  // Long-short: a dotted quarter and an 8th, twice.
  {
    id: 'longshort', weight: 5, phases: {
      normal: { rhythm: 'x.....x.x...x.x.', contours: ['34543', '54345', '32345', '54323'] },
      rest: { rhythm: 'x...........x...', contours: ['54', '34', '32'] },
      build: { rhythm: 'x.....x.x.x.x.x.', contours: ['345434', '543234', '234543'] },
    },
  },
  // The pickup: silent on one, where the bass lands; the line answers after it.
  {
    id: 'pickup', weight: 3, phases: {
      normal: { rhythm: '..x.x...x...x.x.', contours: ['34543', '54323', '23454'] },
      rest: { rhythm: '........x.......', contours: ['5', '3'] },
      build: { rhythm: '..x.x.x.x.x.x.x.', contours: ['3454323', '5432345', '2345434'] },
    },
  },
]
/** Puts a contour's letters on a rhythm's x's. */
const fill = (rhythm: string, contour: string) => {
  let i = 0
  return [...rhythm].map((c) => (c === 'x' ? contour[i++] : '.')).join('')
}
/** A theme's patterns: a bar per contour, a half bar (quick changes), and two bars (slow changes:
 * the rhythm twice, a contour and the next). */
const themePatterns = (t: FluteTheme): LanePattern[] =>
  (Object.keys(t.phases) as Phase[]).flatMap((phase) => {
    const { rhythm, contours } = t.phases[phase]
    const half = rhythm.slice(0, 8)
    const inHalf = [...half].filter((c) => c === 'x').length
    const base = { band: t.id, bandWeight: t.weight, phase }
    return contours.flatMap((c, i): LanePattern[] => [
      { id: `${t.id}-${phase[0]}${i}`, steps: fill(rhythm, c), weight: 5, ...base },
      { id: `${t.id}-${phase[0]}${i}-2`, steps: fill(rhythm, c) + fill(rhythm, contours[(i + 1) % contours.length]), weight: 5, ...base },
      ...(inHalf ? [{ id: `${t.id}-${phase[0]}${i}-h`, steps: fill(half, c), weight: 5, ...base }] : []),
    ])
  })
const CALM_PATTERNS: LanePattern[] = CALM_THEMES.flatMap(themePatterns)
const BUSY_PATTERNS: LanePattern[] = BUSY_THEMES.flatMap(themePatterns)
const FLUTE = (v: number, busy?: 'busy', second?: 'sixth'): LineLane => ({
  inst: 'flute',
  lane: { bars: ['5.......3.......'], vel: { 3: v - 2, 5: v, 2: v - 6, 4: v - 6 }, alts: busy ? BUSY_PATTERNS : CALM_PATTERNS, weight: 0, fixed: true },
  len: 1,
  articulation: { long: true, share: 0.85 },
  // Roots from F4 up an octave; the line stays between C4 and C6, moving by the nearest octave.
  register: { low: 65, top: 84 },
  smooth: true,
  ...(second ? { second } : {}),
})
const FOLK: FunStyle = {
  id: 'folkband',
  history: [
    { code: 'written-research', date: '2026-12-13', task: 'Task 68', sources: ['docs/research/folk-patterns.md'] },
    { code: 'variations', date: '2026-12-13', task: 'Task 68' },
    {
      code: 'human-edit', date: '2026-12-20', task: 'Task 136',
      note: "the user: the flute played chords; now a line by the bass's letters, one note at a time, with rest / normal / build phases per part and a second voice a sixth below in the chorus",
      sources: ['docs/theory-book/form.yaml', 'docs/theory-book/voicing.yaml', 'docs/web/line-chiff-accompanying-songs.txt', 'docs/web/line-guitarworld-sixths.txt', 'docs/web/line-wisseloord-countermelodies.txt'],
    },
    {
      code: 'human-edit', date: '2026-12-20', task: 'Task 136',
      note: "the user: the flute played the root, half notes, and jumped; now no root, steps only (2 3 4 5), the octave nearest the note before at a chord change, a rhythm theme held per phrase, calm in the verse and busier in the chorus",
      sources: ['docs/theory-book/form.yaml', 'docs/web/vl-wiki-voice-leading.txt', 'docs/web/line-wisseloord-countermelodies.txt'],
    },
    {
      code: 'human-edit', date: '2026-12-20', task: 'Task 136',
      note: "the user: the chorus's second voice sounded out of tune; now only sixths, thirds or a fifth under the line, on the chord's tones and the chord's own scale, held while the line passes",
      sources: ['docs/theory-book/voicing.yaml', 'docs/web/vl-wiki-voice-leading.txt', 'docs/web/line-guitarworld-sixths.txt'],
    },
  ],
  bpm: 108,
  voicing: 'triad',
  parts: {
    intro: {
      drums: {},
      lines: [FLUTE(52)],
      chords: [{ inst: 'steelgtr', lane: lane({ x: 70, g: 50 }, 'x...g.g.x...g.g.'), len: 0.45, strum: 0.025 }],
      pump: 0,
    },
    verse: {
      drums: FOLK_DRUMS(60),
      bass: { inst: 'upright', lane: FOLK_BASS, len: 0.9 },
      lines: [FLUTE(52)],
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
      ],
      lines: [FLUTE(60, 'busy', 'sixth')],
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

// ---------- Chillhop (IndieTrip): its own module, chillhop.ts (Task 138, three sources merged) ----------

export const ACOUSTIC_STYLES: FunStyle[] = [BALLAD, SWING, FOLK, CHILL]
