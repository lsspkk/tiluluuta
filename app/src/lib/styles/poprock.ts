/**
 * Pop, Purkkapop, Rock, Balladi, Disko and Dance (Task 100): MMA's 8Beat, BubbleRock, BasicRock,
 * PopBallad, BoneyM and Trance grooves rewritten as lane styles from the theory book's genre rules
 * (docs/theory-book/genres.yaml pop, rock, ballad, disco, kpopclub). The drums are the patterns real
 * drummers play most (drums.yaml rock, ballad, dance: the Groove MIDI Dataset), the comping rhythms
 * POP909's pianists' (comping.yaml), the bass lines the genre's (bass.yaml), and every lane that
 * varies has alternatives and moves into each chord change (lib/styles/moves.ts). Written by us,
 * GPL-3.0-or-later; same ids as the MMA styles they replace, so songs keep their style.
 */
import type { Articulation, FunStyle, LanePattern, PartLanes } from './fun'
import { LEADS, endingPart, introOf, lane, withAlts } from './laneKit'
import { FROM_MMA_V1, TASK100_REWRITE, TASK106_DRUMS, TASK107_PIANO, TASK108_BASS } from './history'
import { POP_DRUMS } from './popDrums.gen'
import { POP_PIANO } from './popPiano.gen'
import { realBass, realComp, realDrums, type DrumTop } from './realPlaying'

// The pop family's drums (Task 106): each part's whole kit is one real drummer's held 2-bar groove
// (popDrums.gen.ts, picked by scripts/gmd-phrases.mjs against docs/research/styles/pop.yaml); the
// verse and the chorus are the same drummer, the chorus the lift (the ride or open hats, more kick,
// louder). The style sets only each drum's overall loudness (its accent), as the mix had it; the
// crash on the chorus's first bar and the fills at part ends (lib/audio/drumMoves.ts) are added.
const VERSE_TOP: DrumTop = { akick: 84, asnare: 86, rim: 70, ahat: 56, ahatOpen: 44, ride: 58, hatPedal: 40, other: 60 }
const CHORUS_TOP: DrumTop = { akick: 96, asnare: 96, rim: 74, ahat: 62, ahatOpen: 48, ride: 66, hatPedal: 44, other: 66 }
const louder = (t: DrumTop, by: number): DrumTop => Object.fromEntries(Object.entries(t).map(([k, v]) => [k, Math.round((v ?? 0) * by)])) as DrumTop
const real = (id: string, part: 'verse' | 'chorus', top: DrumTop) => realDrums(POP_DRUMS[id][part], top)
// The pianos (Task 107): one POP909 pianist's held 2-bar rhythm per part, verse and chorus from one
// song, the chorus the fuller (popPiano.gen.ts, picked by scripts/pop909-phrases.mjs); our voicing
// fits it to the chords. The style sets the loudness of the struck chord.
const piano = (id: string, part: 'verse' | 'chorus', top: number) => realComp(POP_PIANO[id][part], top)
// The basses (Task 108): the same pianist's left hand in the same bars, locked with the drummer's
// kick (realPlaying.ts realBass); an electric bass, as modern pop plays it (docs/research/styles/pop.yaml).
// Note lengths (pop.yaml bass.length): Pop short in the verse (a pulse, room for the voice) and
// long in the chorus (weight), cut for the snare on 2 and 4; Purkkapop driving 8ths, the off-beats
// longer; Balladi long and connected, as ballads are played.
const SHORT: Articulation = { long: false, snareGap: true }
const LONG: Articulation = { long: true, snareGap: true }
const DRIVE: Articulation = { long: false, snareGap: true, offbeatLonger: true }
const LEGATO: Articulation = { long: true }
const bassOf = (id: string, part: 'verse' | 'chorus', drums: PartLanes['drums'], top: number, art: Articulation) =>
  realBass(POP_PIANO[id][part].bass, drums.akick, top, art)
import { leadAlts, lineAlts, moveAlts } from './moves'

// ---------- Pop: 8-beat pop-rock (genres.yaml pop) ----------
// Drums: a soul drummer's groove, the kick on 1, the "and" of 3 and the last 16th, the chorus with
// the kick doubled and ghost-snare drags (popDrums.gen.ts). The piano a POP909 pianist's: half-note
// chords in the verse, a broken-chord 8ths figure in the chorus (popPiano.gen.ts). The bass the same
// pianist's left hand locked with the kick; an acoustic guitar strumming D-DU-UDU
// and strings held in the chorus.

const STRUM: LanePattern[] = [
  { id: 'dduudu', steps: 'x...x.x...x.x.x.', weight: 3 },
  { id: 'q2', steps: 'x..x..x.', weight: 4 },
]
const POP_DRUMS_VERSE = real('pop', 'verse', VERSE_TOP)
const POP_DRUMS_CHORUS = real('pop', 'chorus', CHORUS_TOP)
const POP_VERSE: PartLanes = {
  drums: POP_DRUMS_VERSE,
  bass: bassOf('pop', 'verse', POP_DRUMS_VERSE, 92, SHORT),
  chords: [piano('pop', 'verse', 62)],
  pump: 0,
}
const POP_CHORUS: PartLanes = {
  drums: { ...POP_DRUMS_CHORUS, acrash: lane({ c: 78 }, 'c', '.', '.', '.') },
  bass: bassOf('pop', 'chorus', POP_DRUMS_CHORUS, 100, LONG),
  chords: [
    piano('pop', 'chorus', 72),
    { inst: 'steelgtr', lane: withAlts(lane({ x: 62 }, 'x..x..x.x.x.x.x.'), STRUM), len: 0.3, strum: 0.012 },
    { inst: 'strings', lane: lane({ h: 36 }, 'h'), len: 3.9 },
  ],
  pump: 0,
}
const POP: FunStyle = {
  id: 'pop',
  history: [FROM_MMA_V1, ...TASK100_REWRITE, TASK106_DRUMS, TASK107_PIANO, TASK108_BASS],
  bpm: 112,
  voicing: 'triad',
  parts: {
    intro: introOf(POP_VERSE, ['asnare'], false),
    verse: POP_VERSE,
    chorus: POP_CHORUS,
    ending: endingPart('akick', 'acrash', POP_VERSE.bass, [{ inst: 'piano', lane: lane({ x: 80 }, 'x'), len: 3 }, { inst: 'strings', lane: lane({ h: 50 }, 'h'), len: 3 }]),
  },
}

// ---------- Purkkapop: bubblegum pop-rock (genres.yaml pop) ----------
// Brighter and busier than Pop: a driving rock drummer (hats in the verse, the ride in the chorus),
// a POP909 pianist's syncopated chords and broken notes, a tambourine on the off-beats and the backbeat, the bass in octaves, and a glockenspiel doubling the chord's top note in the chorus
// (the "one new element" of form.yaml's hooks).

const BUBBLE_DRUMS = (chorus: boolean): PartLanes['drums'] => ({
  ...(chorus ? real('purkkapop', 'chorus', CHORUS_TOP) : real('purkkapop', 'verse', VERSE_TOP)),
  // The tambourine is a second player's, over the drummer (the bubblegum sound).
  tamb: lane({ x: chorus ? 64 : 48, g: 36 }, '..g.x.g...g.x.g.'),
  ...(chorus ? { acrash: lane({ c: 80 }, 'c', '.', '.', '.') } : {}),
})
const BUBBLE_VERSE: PartLanes = {
  drums: BUBBLE_DRUMS(false),
  bass: bassOf('purkkapop', 'verse', real('purkkapop', 'verse', VERSE_TOP), 94, DRIVE),
  chords: [piano('purkkapop', 'verse', 66)],
  pump: 0,
}
const BUBBLE_CHORUS: PartLanes = {
  drums: BUBBLE_DRUMS(true),
  bass: bassOf('purkkapop', 'chorus', real('purkkapop', 'chorus', CHORUS_TOP), 102, LONG),
  chords: [
    piano('purkkapop', 'chorus', 76),
    { inst: 'glock', lane: lane({ t: 56 }, 't.....t.t.......'), len: 0.5, octave: 12 },
    { inst: 'steelgtr', lane: withAlts(lane({ x: 60 }, 'x..x..x.x.x.x.x.'), STRUM), len: 0.3, strum: 0.012 },
  ],
  pump: 0,
}
const PURKKAPOP: FunStyle = {
  id: 'purkkapop',
  history: [FROM_MMA_V1, ...TASK100_REWRITE, TASK106_DRUMS, TASK107_PIANO, TASK108_BASS],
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
// A rock drummer's grooves: 8th hats with an open hat in the verse, the ride with snare ghosts in the
// chorus; the bass in straight 8ths on the
// root; an overdriven guitar's power chords, palm-muted short 8ths in the verse, ringing in the
// chorus; the piano hammers 8ths in the chorus.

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
  drums: real('rock', 'verse', louder(VERSE_TOP, 1.08)),
  bass: { inst: 'bass', lane: ROCK_BASS(96), len: 0.42 },
  chords: [{ inst: 'drivegtr', lane: ROCK_GTR_VERSE, len: 0.14, voicing: 'power' }],
  pump: 0,
}
const ROCK_CHORUS: PartLanes = {
  drums: { ...real('rock', 'chorus', louder(CHORUS_TOP, 1.08)), acrash: lane({ c: 84 }, 'c', '.') },
  bass: { inst: 'bass', lane: ROCK_BASS(104), len: 0.42 },
  chords: [
    { inst: 'drivegtr', lane: ROCK_GTR_CHORUS, len: 1.4, voicing: 'power' },
    { inst: 'piano', lane: withAlts(lane({ x: 62 }, 'x.x.x.x.x.x.x.x.'), [{ id: 'q2', steps: 'x.x.x.x.', weight: 5 }, ...leadAlts('x.x.x.x.x.x.x.n.', LEADS)]), len: 0.3 },
  ],
  pump: 0,
}
const ROCK: FunStyle = {
  id: 'rock',
  history: [FROM_MMA_V1, ...TASK100_REWRITE, TASK106_DRUMS],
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
// slow broken chords), an electric piano holds, a soft drummer on the ride with the pedal hat; the
// chorus brings 16th hats, the kick on 1 and 3, a POP909 pianist's quarter chords with broken 8ths
// and the strings. The bass is that pianist's left hand (root and fifth), locked with the kick.

const BALLADI_VERSE: PartLanes = {
  drums: real('balladi', 'verse', louder(VERSE_TOP, 0.82)),
  bass: bassOf('balladi', 'verse', real('balladi', 'verse', louder(VERSE_TOP, 0.82)), 88, LEGATO),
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
  drums: { ...real('balladi', 'chorus', louder(CHORUS_TOP, 0.9)), acrash: lane({ c: 80 }, 'c', '.', '.', '.') },
  bass: bassOf('balladi', 'chorus', real('balladi', 'chorus', louder(CHORUS_TOP, 0.9)), 98, LEGATO),
  chords: [
    piano('balladi', 'chorus', 74),
    { inst: 'steelgtr', lane: lane({ a: 52 }, 'a.a.a.a.a.a.a.a.'), len: 0.9 },
    { inst: 'strings', lane: lane({ h: 46 }, 'h'), len: 3.9 },
  ],
  pump: 0,
}
const BALLADI: FunStyle = {
  id: 'balladi',
  history: [FROM_MMA_V1, ...TASK100_REWRITE, TASK106_DRUMS, TASK107_PIANO, TASK108_BASS],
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
