/**
 * Pop, Purkkapop, Rock, Balladi, Disko and Dance (Task 100): MMA's 8Beat, BubbleRock, BasicRock,
 * PopBallad, BoneyM and Trance grooves rewritten as lane styles from the theory book's genre rules
 * (docs/theory-book/genres.yaml pop, rock, ballad, disco, kpopclub). The drums are the patterns real
 * drummers play most (drums.yaml rock, ballad, dance: the Groove MIDI Dataset), the comping rhythms
 * POP909's pianists' (comping.yaml), the bass lines the genre's (bass.yaml), and every lane that
 * varies has alternatives and moves into each chord change (lib/styles/moves.ts). Written by us,
 * GPL-3.0-or-later; same ids as the MMA styles they replace, so songs keep their style.
 */
import type { FunStyle, LanePattern, PartLanes } from './fun'
import { LEADS, endingPart, introOf, lane, withAlts } from './laneKit'
import { FROM_MMA_V1, TASK100_REWRITE } from './history'
import { leadAlts, lineAlts, moveAlts } from './moves'

// ---------- Pop: 8-beat pop-rock (genres.yaml pop) ----------
// Verse: closed 8th hats with the beat louder, the kick of the rock family's commonest bars, a
// cross-stick backbeat; the bass in quarters with a push into the change; piano on 2 and 4
// (POP909 mid: ....6.......7... is the commonest struck bar). Chorus: snare, open hats, the bass in
// 8ths, the piano in 8ths with an acoustic guitar strumming D-DU-UDU, strings held.

const POP_KICK = (v: number) =>
  withAlts(lane({ x: v }, 'x.......x.x.....'), [
    { id: 'four', steps: 'x...x...x...x...', weight: 2 },
    { id: 'push', steps: 'x......xx.x.....', weight: 2 },
    { id: 'and3', steps: 'x.....x.x.......', weight: 2 },
  ])
const POP_BASS_VERSE = withAlts(lane({ 1: 92, 5: 82, 8: 80 }, '1...1...1...1.1.'), [
  { id: 'half', steps: '1.......1.......', weight: 3 },
  { id: 'r5', steps: '1...1...5...1...', weight: 3 },
  ...moveAlts('1...1...1...1.?.', { 1: 3, 5: 2, p: 2 }),
  ...moveAlts('1...1...1.....?.', { T: 1 }),
  ...lineAlts('1...1...#...?...', ['5', '8'], { P: 2, H: 1 }),
])
const POP_BASS_CHORUS = withAlts(lane({ 1: 100, 8: 88, 5: 90 }, '1.1.1.1.1.1.1.1.'), [
  { id: 'oct', steps: '1.1.8.1.1.1.8.1.', weight: 2 },
  { id: 'q2', steps: '1.1.1.1.', weight: 5 },
  ...moveAlts('1.1.1.1.1.1.1.?.', { 1: 3, 5: 2, p: 2 }),
  ...lineAlts('1.1.1.1.#.1.?...', ['5', '8'], { P: 1, H: 1 }),
])
const POP_PIANO_VERSE = withAlts(lane({ x: 62 }, '....x.......x...'), [
  { id: 'push332', steps: 'x..x..x.....x...', weight: 3 },
  { id: 'halves', steps: 'x.......x.......', weight: 3 },
  { id: 'q2', steps: '....x...', weight: 4 },
  ...leadAlts('....x.......x.n.', LEADS),
])
const POP_PIANO_CHORUS = withAlts(lane({ x: 72, g: 58 }, 'x.g.x.g.x.g.x.g.'), [
  { id: 'pop332', steps: 'x..x..x.x..x..x.', weight: 3 },
  { id: 'q2', steps: 'x.g.x.g.', weight: 5 },
  ...leadAlts('x.g.x.g.x.g.x.n.', LEADS),
  ...leadAlts('x.g.x.g.x.g.x.N.', { near: 2, contrary: 2 }, 'synk'),
])
const STRUM: LanePattern[] = [
  { id: 'dduudu', steps: 'x...x.x...x.x.x.', weight: 3 },
  { id: 'q2', steps: 'x..x..x.', weight: 4 },
]
const POP_VERSE: PartLanes = {
  drums: {
    akick: POP_KICK(84),
    rim: lane({ x: 70 }, '....x.......x...'),
    ahat: lane({ x: 56, g: 36 }, 'x.g.x.g.x.g.x.g.'),
  },
  bass: { inst: 'bass', lane: POP_BASS_VERSE, len: 0.9 },
  chords: [{ inst: 'piano', lane: POP_PIANO_VERSE, len: 0.5 }],
  pump: 0,
}
const POP_CHORUS: PartLanes = {
  drums: {
    akick: POP_KICK(96),
    asnare: lane({ x: 94, g: 38 }, '....x.......x...', '....x.......x.g.'),
    ahatOpen: lane({ x: 40 }, '..x...x...x...x.'),
    ahat: lane({ x: 60, g: 42 }, 'x.g.x.g.x.g.x.g.'),
    acrash: lane({ c: 78 }, 'c', '.', '.', '.'),
  },
  bass: { inst: 'bass', lane: POP_BASS_CHORUS, len: 0.45 },
  chords: [
    { inst: 'piano', lane: POP_PIANO_CHORUS, len: 0.4 },
    { inst: 'steelgtr', lane: withAlts(lane({ x: 62 }, 'x..x..x.x.x.x.x.'), STRUM), len: 0.3, strum: 0.012 },
    { inst: 'strings', lane: lane({ h: 36 }, 'h'), len: 3.9 },
  ],
  pump: 0,
}
const POP: FunStyle = {
  id: 'pop',
  history: [FROM_MMA_V1, ...TASK100_REWRITE],
  bpm: 112,
  voicing: 'triad',
  parts: {
    intro: introOf(POP_VERSE, ['rim'], false),
    verse: POP_VERSE,
    chorus: POP_CHORUS,
    ending: endingPart('akick', 'acrash', POP_VERSE.bass, [{ inst: 'piano', lane: lane({ x: 80 }, 'x'), len: 3 }, { inst: 'strings', lane: lane({ h: 50 }, 'h'), len: 3 }]),
  },
}

// ---------- Purkkapop: bubblegum pop-rock (genres.yaml pop) ----------
// Brighter and busier than Pop: pounding piano 8ths, a tambourine on the off-beats and the
// backbeat, the bass in octaves, and a glockenspiel doubling the chord's top note in the chorus
// (the "one new element" of form.yaml's hooks).

const BUBBLE_DRUMS = (k: number, chorus: boolean): PartLanes['drums'] => ({
  akick: withAlts(lane({ x: k }, 'x.....x.x.......'), [
    { id: 'four', steps: 'x...x...x...x...', weight: 3 },
    { id: 'rock', steps: 'x.......x.x.....', weight: 2 },
  ]),
  asnare: lane({ x: chorus ? 96 : 84 }, '....x.......x...'),
  ahat: lane({ x: 58, g: 40 }, 'x.g.x.g.x.g.x.g.'),
  tamb: lane({ x: chorus ? 64 : 48, g: 36 }, '..g.x.g...g.x.g.'),
  ...(chorus ? { acrash: lane({ c: 80 }, 'c', '.', '.', '.') } : {}),
})
const BUBBLE_BASS = (v: number) =>
  withAlts(lane({ 1: v, 8: v - 10 }, '1.8.1.8.1.8.1.8.'), [
    { id: 'roots', steps: '1.1.1.1.1.1.1.1.', weight: 3 },
    { id: 'q2', steps: '1.8.1.8.', weight: 5 },
    ...moveAlts('1.8.1.8.1.8.1.?.', { 8: 2, 5: 2, p: 2 }),
    ...lineAlts('1.8.1.8.#...?...', ['5', '3'], { P: 2, H: 1 }),
  ])
const BUBBLE_PIANO = (v: number) =>
  withAlts(lane({ x: v, g: v - 14 }, 'x.g.x.g.x.g.x.g.'), [
    { id: 'pound', steps: 'x.x.x.x.x.x.x.x.', weight: 3 },
    { id: 'q2', steps: 'x.g.x.g.', weight: 5 },
    ...leadAlts('x.g.x.g.x.g.x.n.', LEADS),
  ])
const BUBBLE_VERSE: PartLanes = {
  drums: BUBBLE_DRUMS(84, false),
  bass: { inst: 'bass', lane: BUBBLE_BASS(94), len: 0.4 },
  chords: [{ inst: 'piano', lane: BUBBLE_PIANO(66), len: 0.35 }],
  pump: 0,
}
const BUBBLE_CHORUS: PartLanes = {
  drums: BUBBLE_DRUMS(96, true),
  bass: { inst: 'bass', lane: BUBBLE_BASS(102), len: 0.4 },
  chords: [
    { inst: 'piano', lane: BUBBLE_PIANO(76), len: 0.35 },
    { inst: 'glock', lane: lane({ t: 56 }, 't.....t.t.......'), len: 0.5, octave: 12 },
    { inst: 'steelgtr', lane: withAlts(lane({ x: 60 }, 'x..x..x.x.x.x.x.'), STRUM), len: 0.3, strum: 0.012 },
  ],
  pump: 0,
}
const PURKKAPOP: FunStyle = {
  id: 'purkkapop',
  history: [FROM_MMA_V1, ...TASK100_REWRITE],
  bpm: 128,
  voicing: 'triad',
  parts: {
    intro: introOf(BUBBLE_VERSE, ['asnare'], false),
    verse: BUBBLE_VERSE,
    chorus: BUBBLE_CHORUS,
    ending: endingPart('akick', 'acrash', BUBBLE_VERSE.bass, [{ inst: 'piano', lane: lane({ x: 84 }, 'x'), len: 3 }]),
  },
}

// ---------- Rock: straight-8th rock (genres.yaml rock) ----------
// The drummers' rock bars (drums.yaml rock: the backbeat in 26 % of bars, kick on 1 and the
// "and" of 3), 8th hats in the verse and the ride in the chorus; the bass in straight 8ths on the
// root; an overdriven guitar's power chords, palm-muted short 8ths in the verse, ringing in the
// chorus; the piano hammers 8ths in the chorus.

const ROCK_KICK = (v: number) =>
  withAlts(lane({ x: v }, 'x.......x.x.....'), [
    { id: 'drive', steps: 'x.x.....x.x.....', weight: 3 },
    { id: 'four', steps: 'x...x...x...x...', weight: 2 },
    { id: 'push', steps: 'x.......x.x....x', weight: 1 },
  ])
const ROCK_BASS = (v: number) =>
  withAlts(lane({ 1: v, 8: v - 8, 5: v - 8 }, '1.1.1.1.1.1.1.1.'), [
    { id: 'q2', steps: '1.1.1.1.', weight: 5 },
    { id: 'oct', steps: '1.1.1.1.1.1.8.1.', weight: 2 },
    ...moveAlts('1.1.1.1.1.1.1.?.', { 1: 4, 5: 2, p: 2 }),
    ...moveAlts('1.1.1.1.1.1.?...', { T: 1 }),
  ])
const ROCK_GTR_VERSE = withAlts(lane({ x: 62 }, 'x.x.x.x.x.x.x.x.'), [
  { id: 'q2', steps: 'x.x.x.x.', weight: 5 },
  { id: 'gallop', steps: 'x.xxx.xxx.xxx.xx', weight: 1 },
  { id: 'stop', steps: 'x.......x.x.....', weight: 1 },
])
const ROCK_GTR_CHORUS = withAlts(lane({ x: 80 }, 'x.....x.....x...'), [
  { id: 'eights', steps: 'x.x.x.x.x.x.x.x.', weight: 3 },
  { id: 'q2', steps: 'x.....x.', weight: 4 },
  { id: 'push', steps: 'x.....x.......x.', weight: 2 },
])
const ROCK_VERSE: PartLanes = {
  drums: {
    akick: ROCK_KICK(90),
    asnare: lane({ x: 92, g: 34 }, '....x.......x...', '....x.......x..g'),
    ahat: lane({ x: 62, g: 44 }, 'x.g.x.g.x.g.x.g.'),
  },
  bass: { inst: 'bass', lane: ROCK_BASS(96), len: 0.42 },
  chords: [{ inst: 'drivegtr', lane: ROCK_GTR_VERSE, len: 0.14, voicing: 'power' }],
  pump: 0,
}
const ROCK_CHORUS: PartLanes = {
  drums: {
    akick: ROCK_KICK(102),
    asnare: lane({ x: 106 }, '....x.......x...'),
    ride: lane({ x: 66, g: 48 }, 'x.g.x.g.x.g.x.g.'),
    acrash: lane({ c: 84 }, 'c', '.'),
  },
  bass: { inst: 'bass', lane: ROCK_BASS(104), len: 0.42 },
  chords: [
    { inst: 'drivegtr', lane: ROCK_GTR_CHORUS, len: 1.4, voicing: 'power' },
    { inst: 'piano', lane: withAlts(lane({ x: 62 }, 'x.x.x.x.x.x.x.x.'), [{ id: 'q2', steps: 'x.x.x.x.', weight: 5 }, ...leadAlts('x.x.x.x.x.x.x.n.', LEADS)]), len: 0.3 },
  ],
  pump: 0,
}
const ROCK: FunStyle = {
  id: 'rock',
  history: [FROM_MMA_V1, ...TASK100_REWRITE],
  bpm: 120,
  voicing: 'triad',
  parts: {
    intro: { drums: { ahat: lane({ x: 60, g: 42 }, 'x.g.x.g.x.g.x.g.') }, chords: [{ inst: 'drivegtr', lane: lane({ x: 60 }, 'x.x.x.x.x.x.x.x.'), len: 0.14, voicing: 'power' }], pump: 0 },
    verse: ROCK_VERSE,
    chorus: ROCK_CHORUS,
    ending: endingPart('akick', 'acrash', ROCK_VERSE.bass, [{ inst: 'drivegtr', lane: lane({ x: 90 }, 'x'), len: 3, voicing: 'power' }]),
  },
}

// ---------- Balladi: the band ballad (genres.yaml ballad) ----------
// Beside Popballadi's piano trio, a band: an acoustic guitar picks the chord in 8ths (POP909's
// slow broken chords), an electric piano holds, cross-stick on 2 and 4; the chorus brings the
// snare with a big room, the piano's block chords and the strings. The bass holds in the verse and
// pushes 8ths in the chorus, stepping into the change (bass.yaml pass.scale).

const BALLADI_VERSE: PartLanes = {
  drums: {
    akick: withAlts(lane({ x: 72 }, 'x......x........'), [{ id: 'one', steps: 'x...............', weight: 2 }, { id: 'k3', steps: 'x.........x.....', weight: 3 }]),
    rim: lane({ x: 64 }, '....x.......x...'),
    ahat: lane({ x: 38, g: 24 }, 'x.g.x.g.x.g.x.g.'),
  },
  bass: {
    inst: 'bass',
    lane: withAlts(lane({ 1: 88, 5: 78 }, '1.......5.......'), [
      { id: 'whole', steps: '1...............', weight: 3 },
      { id: 'h2', steps: '1.......', weight: 5 },
      ...moveAlts('1.......1...?...', { 5: 3, 1: 2 }),
      ...lineAlts('1.......#...?...', ['3', '5'], { P: 2, H: 1 }),
    ]),
    len: 1.9,
  },
  chords: [
    {
      inst: 'steelgtr',
      lane: withAlts(lane({ a: 58 }, 'a.a.a.a.a.a.a.a.'), [
        { id: 'arp2', steps: 'a.a.a.a.', weight: 5 },
        { id: 'pick', steps: 'x...a.a.a...a.a.', weight: 3 },
        ...leadAlts('a.a.a.a.a.a.a.a.', LEADS),
      ]),
      len: 0.9,
    },
    { inst: 'epwarm', lane: lane({ h: 34 }, 'h'), len: 3.9 },
  ],
  pump: 0,
}
const BALLADI_CHORUS: PartLanes = {
  drums: {
    akick: withAlts(lane({ x: 90 }, 'x......xx.x.....'), [{ id: 'k3', steps: 'x.........x.....', weight: 3 }]),
    asnare: lane({ x: 92 }, '....x.......x...'),
    ahat: lane({ x: 50, g: 32 }, 'x.g.x.g.x.g.x.g.'),
    acrash: lane({ c: 80 }, 'c', '.', '.', '.'),
  },
  bass: {
    inst: 'bass',
    lane: withAlts(lane({ 1: 98, 5: 88 }, '1.1.1.1.1.1.5.1.'), [
      { id: 'q2', steps: '1.1.1.1.', weight: 5 },
      ...moveAlts('1.1.1.1.1.1.1.?.', { 1: 2, 5: 2, p: 2 }),
      ...lineAlts('1.1.1.1.#...?...', ['3', '5'], { P: 2, H: 1 }),
    ]),
    len: 0.45,
  },
  chords: [
    { inst: 'piano', lane: withAlts(lane({ x: 74 }, 'x...x...x...x...'), [{ id: 'q2', steps: 'x...x...', weight: 5 }, ...leadAlts('x...x...x.....n.', LEADS)]), len: 0.95 },
    { inst: 'steelgtr', lane: lane({ a: 52 }, 'a.a.a.a.a.a.a.a.'), len: 0.9 },
    { inst: 'strings', lane: lane({ h: 46 }, 'h'), len: 3.9 },
  ],
  pump: 0,
}
const BALLADI: FunStyle = {
  id: 'balladi',
  history: [FROM_MMA_V1, ...TASK100_REWRITE],
  bpm: 70,
  voicing: 'seventh',
  parts: {
    intro: { drums: {}, chords: [{ inst: 'steelgtr', lane: lane({ a: 50 }, 'a.a.a.a.a.a.a.a.'), len: 0.9 }, { inst: 'epwarm', lane: lane({ h: 30 }, 'h'), len: 3.9 }], pump: 0 },
    verse: BALLADI_VERSE,
    chorus: BALLADI_CHORUS,
    ending: endingPart('akick', 'acrash', BALLADI_VERSE.bass, [{ inst: 'piano', lane: lane({ x: 76 }, 'x'), len: 4 }, { inst: 'strings', lane: lane({ h: 50 }, 'h'), len: 4 }], 4),
  },
}

// ---------- Disko: 70s Eurodisco (genres.yaml disco) ----------
// An acoustic kit on four on the floor with the open hat on every off-beat, 16th hats in the
// chorus; the octave bass (1-8 in 8ths); a muted guitar's 16th chanks, piano off-beats, strings
// held in the verse and stabbing in the chorus. The sound of a 70s band, beside Diskopop's
// 2020s dance band.

const DISKO_BASS = (v: number) =>
  withAlts(lane({ 1: v, 8: v - 6 }, '1.8.1.8.1.8.1.8.'), [
    { id: 'q2', steps: '1.8.1.8.', weight: 5 },
    { id: 'gallop', steps: '1.81.8.81.8.1.8.', weight: 1 },
    ...moveAlts('1.8.1.8.1.8.1.?.', { 8: 2, 5: 2, p: 3 }),
    ...lineAlts('1.8.1.8.1.8.#.?.', ['5', '8'], { P: 1, H: 1 }),
  ])
const DISKO_DRUMS = (v: number, sixteenths: boolean): PartLanes['drums'] => ({
  akick: lane({ x: v }, 'x...x...x...x...'),
  asnare: lane({ x: v - 4 }, '....x.......x...'),
  ahatOpen: lane({ x: 52 }, '..x...x...x...x.'),
  ahat: sixteenths ? lane({ x: 46, g: 30 }, 'xgg.xgg.xgg.xgg.') : lane({ x: 44 }, 'x...x...x...x...'),
  ...(sixteenths ? { acrash: lane({ c: 74 }, 'c', '.', '.', '.') } : {}),
})
const DISKO_VERSE: PartLanes = {
  drums: DISKO_DRUMS(94, false),
  bass: { inst: 'bass', lane: DISKO_BASS(96), len: 0.3 },
  chords: [
    { inst: 'guitar', lane: lane({ x: 50, a: 72 }, '.x.x.a.x.x.x.a.x'), len: 0.1, top: 2, octave: 12 },
    { inst: 'piano', lane: withAlts(lane({ x: 60 }, '..x...x...x...x.'), [...leadAlts('..x...x...x...n.', LEADS)]), len: 0.3 },
    { inst: 'strings', lane: lane({ h: 38 }, 'h'), len: 3.9 },
  ],
  pump: 0,
}
const DISKO_CHORUS: PartLanes = {
  drums: DISKO_DRUMS(104, true),
  bass: { inst: 'bass', lane: DISKO_BASS(104), len: 0.3 },
  chords: [
    { inst: 'guitar', lane: lane({ x: 54, a: 78 }, '.x.x.a.x.x.x.a.x'), len: 0.1, top: 2, octave: 12 },
    { inst: 'piano', lane: withAlts(lane({ x: 66 }, '..x...x...x...x.'), [...leadAlts('..x...x...x...n.', LEADS)]), len: 0.3 },
    { inst: 'strings', lane: withAlts(lane({ x: 70 }, 'x.....x.......x.'), [{ id: 'rise', steps: 'x.......x.x.x.x.', weight: 2 }, ...leadAlts('x.....x.......n.', { near: 2, up: 3 })]), len: 0.6, octave: 12 },
    { inst: 'brass', lane: lane({ x: 70 }, '..............x.', '................'), len: 0.25 },
  ],
  pump: 0,
}
const DISKO_STYLE: FunStyle = {
  id: 'disko',
  history: [FROM_MMA_V1, ...TASK100_REWRITE],
  bpm: 118,
  voicing: 'seventh',
  parts: {
    intro: introOf(DISKO_VERSE, ['asnare'], false),
    verse: DISKO_VERSE,
    chorus: DISKO_CHORUS,
    ending: endingPart('akick', 'acrash', DISKO_VERSE.bass, [{ inst: 'strings', lane: lane({ h: 70 }, 'h'), len: 3, octave: 12 }, { inst: 'piano', lane: lane({ x: 80 }, 'x'), len: 3 }]),
  },
}

// ---------- Dance: the K-pop club beat (genres.yaml kpopclub) ----------
// The style's own name and hint (the user's): "Dance, club beat with claps, like K-pop dance
// tracks". The Jersey-club kick of Super Shy, five kicks spaced 4-4-3-3-2, the snare on the 9th
// and 12th 16ths with a ghost in every second bar (docs/research/fun-patterns.md § 6: Orphiq, NI);
// the 808 bass on the kick figure; e-piano chords chopped into the kick's gaps (chops at least
// 0.22 s, § 7); the chorus adds a clap on 2 and 4, 16th hats, open hats and a pumping supersaw.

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

export const POPROCK_STYLES: FunStyle[] = [POP, PURKKAPOP, ROCK, BALLADI, DISKO_STYLE, KPOPCLUB]
