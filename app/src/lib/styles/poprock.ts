/**
 * Pop, Purkkapop, Rock, Balladi, Disko and Dance (Task 100): MMA's 8Beat, BubbleRock, BasicRock,
 * PopBallad, BoneyM and Trance grooves rewritten as lane styles from the theory book's genre rules
 * (docs/theory-book/genres.yaml pop, rock, ballad, disco, kpopclub). The drums are the patterns real
 * drummers play most (drums.yaml rock, ballad, dance: the Groove MIDI Dataset), the comping rhythms
 * POP909's pianists' (comping.yaml), the bass lines the genre's (bass.yaml), and every lane that
 * varies has alternatives and moves into each chord change (lib/styles/moves.ts). Written by us,
 * GPL-3.0-or-later; same ids as the MMA styles they replace, so songs keep their style.
 */
import type { Articulation, BassLane, FunStyle, Lane, LanePattern, PartLanes } from './fun'
import type { Move, Phrase } from './pick'
import type { Quality } from '../theory/chords'
import { LEADS, endingPart, introOf, lane, withAlts } from './laneKit'
import { BOOK } from '../theory/book/book'
import { FROM_MMA_V1, TASK100_REWRITE, TASK106_DRUMS, TASK107_PIANO, TASK108_BASS, TASK113_POP_BASS } from './history'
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
// Note lengths (pop.yaml bass.length): Pop's chorus long (weight), cut for the snare on 2 and 4
// (Pop's verse and intro are its own riffs since Task 113, below); Purkkapop driving 8ths, the
// off-beats longer; Balladi long and connected, as ballads are played.
const LONG: Articulation = { long: true, snareGap: true }
const DRIVE: Articulation = { long: false, snareGap: true, offbeatLonger: true }
const LEGATO: Articulation = { long: true }
const bassOf = (id: string, part: 'verse' | 'chorus', drums: PartLanes['drums'], top: number, art: Articulation) =>
  realBass(POP_PIANO[id][part].bass, drums.akick, top, art)
import { leadAlts, moveAlts } from './moves'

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
// Pop plays the drummer's kick on the soft-pop kick (Task 117, the user: "make soft pop kick"):
// rounder, little click (scripts/render-fun-sounds.py pop.kickRound); the rest of the family keeps
// the punchy one.
const roundKick = (d: PartLanes['drums']): PartLanes['drums'] => {
  const { akick, ...rest } = d
  return akick ? { ...rest, kickRound: akick } : d
}
const POP_DRUMS_VERSE = roundKick(real('pop', 'verse', VERSE_TOP))
const POP_DRUMS_CHORUS = roundKick(real('pop', 'chorus', CHORUS_TOP))

// Under the soloist, never a solo (the user, 2026-12-19: octaves and ninths went "super high"):
// roots F1..E2, the whole riff an octave down on a high root, nothing above E3.
const POP_REGISTER = { low: 29, top: 52 }
// Pop's bass (Task 113, the user's listening 2026-12-19). The theory book's bass (docs/theory-book/
// bass.yaml): "a line plays while a chord holds; an ending replaces only its last note(s) before a
// change. The groove stays the same and the endings vary." So each part has one clear root line,
// held for a phrase (a band pattern, drawn per 4 bars), and only before a change of chord its last
// note is one of the book's endings, at the shares POP909's pianists play them: stay on the root,
// the fifth (here the fifth nearest the next root, where it leads into it), a step that turns into
// the next root, or the next root an 8th early, tied over. Where the chord holds, the line just
// goes on. The rhythms are pop's common figures (the tresillo 3+3+2, the dotted quarter and 8th on
// one tone: bass.yaml lines, tresillo and dotted; Open Music Theory, docs/web/pop-omt-rhythm-meter.txt).
const ENDING = (name: string) => (BOOK.bass.endings[name] as { measured?: number }).measured ?? 0
const FIFTH_LEADS: Move[] = ['up4', 'up5', 'down3']
const CHANGES: Move[] = ['up2', 'down2', 'up3', 'down3', 'up4', 'up5', 'tritone']
/**
 * A line and its endings: `line` with `?` on its last note before a change, `early` the same line
 * with the next root an 8th early (T). The plain line (the root) plays everywhere; the other
 * endings only before a change of chord. `band` holds the line for a phrase.
 */
function bookLine(id: string, line: string, early: string, band?: { id: string; weight: number }): LanePattern[] {
  const b = band ? { band: band.id, bandWeight: band.weight } : {}
  const change = (next: Move[]) => ({ next, held: false })
  return [
    { id: `${id}-R`, steps: line.replace('?', '1'), weight: Math.round(ENDING('own.root')), ...b },
    { id: `${id}-5`, steps: line.replace('?', 'f'), weight: Math.round(ENDING('own.fifth')), mask: change(FIFTH_LEADS), ...b },
    { id: `${id}-step`, steps: line.replace('?', 'P'), weight: Math.round(ENDING('step.turn')), mask: change(CHANGES), ...b },
    { id: `${id}-early`, steps: early, weight: Math.round(ENDING('next.early')), mask: change(CHANGES), ...b },
  ]
}
/**
 * Endings made for the changes (Task 113, the user: "multiple patterns especially designed for
 * harmony changes would do miracles"): the last beat before a change, by how the root moves.
 * Q.P. walks the scale into the next root from the side the line comes from (I→V: C B A G, V→I:
 * G A B C, I→vi: C B A, vi→IV: A G F); 5.3. comes down the chord into a root a step above (IV→V:
 * C A G, V→vi: D B A); 1.P. holds the root and steps in. Held chords get the octave as a small
 * lift. Masked to the move, so they only play there; the book's endings stay beside them.
 */
const LEAPS: Move[] = ['up3', 'down3', 'up4', 'up5']
const TAILS: { id: string; tail: string; weight: number; mask: { next?: Move[]; held: boolean } }[] = [
  { id: 'walk', tail: 'Q.P.', weight: 24, mask: { next: LEAPS, held: false } },
  { id: 'walkdown2', tail: 'Q.P.', weight: 10, mask: { next: ['down2'], held: false } },
  { id: 'above', tail: '5.3.', weight: 24, mask: { next: ['up2'], held: false } },
  { id: 'stepin', tail: '1.P.', weight: 14, mask: { next: CHANGES, held: false } },
  { id: 'oct8', tail: '1.8.', weight: 12, mask: { held: true } },
  { id: 'oct4', tail: '8...', weight: 6, mask: { held: true } },
]
/** The change endings on a line: `head` is the line without its last beat (4 steps). */
function changeTails(id: string, head: string, band?: { id: string; weight: number }): LanePattern[] {
  const b = band ? { band: band.id, bandWeight: band.weight } : {}
  return TAILS.map((t) => ({ id: `${id}-${t.id}`, steps: head + t.tail, weight: t.weight, mask: t.mask, ...b }))
}
const fixedLane = (vel: Record<string, number>, alts: LanePattern[]) => ({ ...lane(vel, '1...............'), alts, weight: 0, fixed: true })

// The verse: the tresillo on the root, or the dotted quarter and 8th, held per phrase.
const POP_VERSE_LINES: LanePattern[] = [
  ...bookLine('tres', '1.....1.....?...', '1.....1.....1.T.', { id: 'tres', weight: 7 }),
  ...bookLine('dot', '1.....1.1.....?.', '1.....1.1.....T.', { id: 'dot', weight: 3 }),
  // Two chords in a bar: the dotted quarter and its 8th.
  ...bookLine('half', '1.....?.', '1.....T.'),
  // A chord held two bars: the line twice, the ending on the second.
  ...bookLine('tres2', '1.....1.....1...' + '1.....1.....?...', '1.....1.....1...' + '1.....1.....1.T.', { id: 'tres', weight: 7 }),
  ...bookLine('dot2', '1.....1.1.......' + '1.....1.1.....?.', '1.....1.1.......' + '1.....1.1.....T.', { id: 'dot', weight: 3 }),
  // The endings made for each change, on every line (the line's own rhythm up to its last beat).
  ...changeTails('tres', '1.....1.....', { id: 'tres', weight: 7 }),
  ...changeTails('dot', '1.....1.1...', { id: 'dot', weight: 3 }),
  ...changeTails('half', '1...'),
  ...changeTails('tres2', '1.....1.....1...' + '1.....1.....', { id: 'tres', weight: 7 }),
  ...changeTails('dot2', '1.....1.1.......' + '1.....1.1...', { id: 'dot', weight: 3 }),
  // A chord that goes on: now and then the walk back to its root (bass.yaml held-chord-walk-3-2).
  { id: 'walk32', steps: '1.....1.....1...' + '1.......3...2...', weight: 10, mask: { held: true }, band: 'tres', bandWeight: 7 },
]
const POP_VERSE_BASS: BassLane = {
  inst: 'bass',
  lane: fixedLane({ 1: 84, 8: 78, 5: 76, f: 80, P: 76, Q: 76, T: 82, 3: 76, 2: 74 }, POP_VERSE_LINES),
  len: 1,
  articulation: { long: true, share: 0.85 },
  kickAccent: 12,
  register: POP_REGISTER,
}
// The intro: a long root and a short note on the last 16th, with the kick (the user, 2026-12-19);
// before a change that note is one of the book's endings.
const POP_INTRO_BASS: BassLane = {
  inst: 'bass',
  lane: fixedLane({ 1: 72, f: 68, P: 66, T: 70 }, [
    ...bookLine('long', '1..............?', '1.............T.'),
    ...bookLine('half', '1......?', '1.....T.'),
  ]),
  len: 1,
  articulation: { long: true },
  kickAccent: 8,
  register: POP_REGISTER,
}
// The chorus (the user: "the main bass beats with drums are nice; other part of the bar need some
// energy or backing smooth tone"): the hits with the kick (1 and the "and" of 3) stay, the root and
// its fifth on the 8th after the one (bass.yaml root.fifth8) ringing between them, or the octave
// moving under the band; held per phrase, the endings as in the verse.
const POP_CHORUS_LINES: LanePattern[] = [
  ...bookLine('hold', '1.5.......1...?.', '1.5.......1...T.', { id: 'hold', weight: 6 }),
  ...bookLine('drive', '1.5..8.1..1..?..', '1.5..8.1..1..8T.', { id: 'drive', weight: 4 }),
  ...bookLine('half', '1.5...?.', '1.5...T.'),
  ...bookLine('hold2', '1.5.......1.....' + '1.5.......1...?.', '1.5.......1.....' + '1.5.......1...T.', { id: 'hold', weight: 6 }),
  ...bookLine('drive2', '1.5..8.1..1..8..' + '1.5..8.1..1..?..', '1.5..8.1..1..8..' + '1.5..8.1..1..8T.', { id: 'drive', weight: 4 }),
  ...changeTails('hold', '1.5.......1.', { id: 'hold', weight: 6 }),
  ...changeTails('drive', '1.5..8.1..1.', { id: 'drive', weight: 4 }),
  ...changeTails('half', '1.5.'),
  ...changeTails('hold2', '1.5.......1.....' + '1.5.......1.', { id: 'hold', weight: 6 }),
  ...changeTails('drive2', '1.5..8.1..1..8..' + '1.5..8.1..1.', { id: 'drive', weight: 4 }),
]
const POP_CHORUS_BASS: BassLane = {
  inst: 'bass',
  lane: fixedLane({ 1: 90, 8: 82, 5: 82, 3: 80, f: 82, P: 78, Q: 80, T: 86 }, POP_CHORUS_LINES),
  len: 1,
  articulation: { long: true, share: 0.9 },
  kickAccent: 12,
  register: POP_REGISTER,
}

const POP_VERSE: PartLanes = {
  drums: POP_DRUMS_VERSE,
  bass: POP_VERSE_BASS,
  // Softer, as 2020s soft pop (the user, 2026-12-19: "the verse sounds like pop rock ... slight
  // softening to verse chords"): the pianist's half-note chords quieter and ringing to the next
  // one (they stopped after 0.79 of a beat), and the chorus's strings pad under them, quieter, so
  // the chorus still lifts.
  chords: [
    { ...piano('pop', 'verse', 54), len: 1.9 },
    { inst: 'strings', lane: lane({ h: 24 }, 'h'), len: 3.9 },
  ],
  pump: 0,
}
const POP_CHORUS: PartLanes = {
  drums: { ...POP_DRUMS_CHORUS, acrash: lane({ c: 78 }, 'c', '.', '.', '.') },
  bass: POP_CHORUS_BASS,
  chords: [
    piano('pop', 'chorus', 72),
    { inst: 'steelgtr', lane: withAlts(lane({ x: 62 }, 'x..x..x.x.x.x.x.'), STRUM), len: 0.3, strum: 0.012 },
    { inst: 'strings', lane: lane({ h: 36 }, 'h'), len: 3.9 },
  ],
  pump: 0,
}
/** Pop as it was until 2026-12-21 (soft pop-rock); kept for the listening room (lab/candidates/pop.soft-rock.ts). */
export const POP_SOFT_ROCK: FunStyle = {
  id: 'pop',
  history: [FROM_MMA_V1, ...TASK100_REWRITE, TASK106_DRUMS, TASK107_PIANO, TASK108_BASS, TASK113_POP_BASS],
  bpm: 112,
  voicing: 'triad',
  parts: {
    intro: { ...introOf(POP_VERSE, ['asnare'], false), bass: POP_INTRO_BASS },
    verse: POP_VERSE,
    chorus: POP_CHORUS,
    ending: endingPart('kickRound', 'acrash', POP_VERSE.bass, [{ inst: 'piano', lane: lane({ x: 80 }, 'x'), len: 3 }, { inst: 'strings', lane: lane({ h: 50 }, 'h'), len: 3 }]),
  },
}

// ---------- Pop: synth-pop of this millennium (Task 160) ----------
// The user (2026-12-21): the old Pop "is way too simple its like listening to something from the 80s
// that has soft rock wibe", "in pop music its not the complexity, but its actually mixing and making
// soothing energy sounds ... study pop producers". Chosen by ear from three versions: the one after
// Harry Styles' "As It Was" (2022) as bonedo's drum workshop transcribes it
// (docs/web/pop-bonedo-as-it-was-drums.txt), general ideas, not the song, with the Juno-60-style pad
// (the synth behind Blinding Lights, docs/web/fun-musicradar-blinding-lights.txt). A fast two-bar
// groove on the electronic kit: 8th hats, the backbeat on 2 and 4 (snare with a clap under it), the
// kick on 1 and 3 in the first bar and on 1, the and of 2 and the and of 3 in the second; now and then
// the hat open on 4. A bright synth figure of the chord's notes in 8ths, a bass on the beats, the
// Juno pad pumping lightly on the kick (sidechain, docs/web/pop-musicradar-sidechain.txt); the chorus
// the same groove louder and wider (the producers' rule, docs/web/pop-izotope-10-tips-mixing-pop.txt)
// with a tambourine and an e-piano.
const SYNTHPOP_DRUMS = (v: number): PartLanes['drums'] => ({
  kick: lane({ x: v }, 'x.......x.......', 'x.....x...x.....'),
  snare: lane({ x: v - 14 }, '....x.......x...'),
  clap: lane({ x: v - 30 }, '....x.......x...'),
  hat: withAlts(lane({ x: v - 66, g: v - 78 }, 'x.g.x.g.x.g.x.g.'), [{ id: 'open4', steps: 'x.g.x.g.x.g.....', weight: 1 }]),
  hatOpen: withAlts(lane({ o: v - 60 }, '................'), [{ id: 'on4', steps: '............o...', weight: 1 }, { id: 'none', steps: '................', weight: 3 }]),
})
const SYNTHPOP_BASS = (v: number): BassLane => ({
  inst: 'bass',
  lane: withAlts(lane({ 1: v, 8: v - 8, p: v - 4 }, '1...1...1...1...'), [
    { id: 'two', steps: '1...1...', weight: 5 },
    { id: 'oct', steps: '1...1...1...8...', weight: 2 },
    ...moveAlts('1...1...1...?...', { p: 2, 8: 1 }),
  ]),
  len: 0.5,
  articulation: { long: true, share: 0.8 },
})
const SYNTHPOP_FIGURE = (v: number): PartLanes['chords'][number] => ({
  inst: 'pluck', lane: withAlts(lane({ a: v }, 'a.a.a.a.a.a.a.a.'), [{ id: 'two', steps: 'a.a.a.a.', weight: 5 }]), len: 0.25, octave: 12,
})
const JUNO = (v: number): PartLanes['chords'][number] => ({ inst: 'junopad', lane: lane({ h: v }, 'h'), len: 3.9, voicing: 'wide' })
const SYNTHPOP_VERSE: PartLanes = {
  drums: SYNTHPOP_DRUMS(104),
  bass: SYNTHPOP_BASS(90),
  chords: [SYNTHPOP_FIGURE(50), JUNO(40)],
  pump: 0.2,
}
const SYNTHPOP_CHORUS: PartLanes = {
  drums: { ...SYNTHPOP_DRUMS(114), tamb: lane({ x: 50 }, '..x...x...x...x.'), crash: lane({ c: 84 }, 'c', '.', '.', '.') },
  bass: SYNTHPOP_BASS(100),
  chords: [
    SYNTHPOP_FIGURE(58),
    JUNO(50),
    { inst: 'epiano', lane: withAlts(lane({ x: 66, n: 66 }, 'x.......x.......'), [
      { id: 'two', steps: 'x.......', weight: 5 },
      ...leadAlts('x.......x.....n.', { near: 3, common: 2 }),
    ]), len: 1.2 },
  ],
  pump: 0.35,
}
const POP: FunStyle = {
  id: 'pop',
  history: [
    FROM_MMA_V1, ...TASK100_REWRITE, TASK106_DRUMS, TASK107_PIANO, TASK108_BASS, TASK113_POP_BASS,
    {
      code: 'compared', date: '2026-12-21', task: 'Task 160',
      note: "rewritten as synth-pop of this millennium: after Harry Styles' As It Was (bonedo's drum transcription), the producers' sound rules (minimal parts, electronic drums, a pumping pad, a louder wider chorus)",
      sources: ['docs/web/pop-bonedo-as-it-was-drums.txt', 'docs/web/pop-izotope-10-tips-mixing-pop.txt', 'docs/web/pop-musicradar-sidechain.txt', 'docs/web/pop-sos-cirkut.txt', 'docs/web/pop-splice-shape-of-you.txt'],
    },
    { code: 'human-ear', date: '2026-12-21', task: 'Task 160', note: 'as-it-was-juno chosen over producer, after-attention and the vocal pad; the Juno-style pad in place of the warm pad' },
  ],
  bpm: 172,
  voicing: 'triad',
  parts: {
    intro: { drums: { hat: lane({ x: 40 }, 'x...x...x...x...') }, chords: [SYNTHPOP_FIGURE(48)], pump: 0 },
    verse: SYNTHPOP_VERSE,
    chorus: SYNTHPOP_CHORUS,
    ending: endingPart('kick', 'crash', { inst: 'bass', lane: lane({ 1: 96 }, '1'), len: 2 }, [JUNO(50)]),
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
/** Rock until 2026-12-21 (a recorded drummer, 3-3-2 chorus guitar); kept as lab/candidates/rock.recorded.ts. */
export const ROCK_RECORDED: FunStyle = {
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

// ---------- Rock, copied from the lessons (2026-12-21) ----------
// The user: "rock is a mess again 3 3 2 and then just straight beat. go and search how to make midi
// rock sound great, copy directly". Each part copied from a saved lesson:
// - drums: the basic rock beat (snare on 2 and 4, 8th hats; docs/web/pat-drums-producerhive-10-beats.txt),
//   the kick on 1, 3 and the and of 3; the hats accented on the beats, the first downbeat the most,
//   the ands soft (docs/web/rock-musicradar-program-real-drummer.txt,
//   rock-loopmasters-realistic-midi-drums.txt: a drummer never hits twice alike); a fill only on a
//   part's last bar, snare 16ths into the next part; the chorus on the ride, the kick on 1, the and
//   of 2 and 3, a crash on its first beat.
// - guitar: the verse a palm-muted 8th chug with unmuted accented stabs (Hetfield, Billie Joe
//   Armstrong; docs/web/rock-guitarworld-power-chords.txt Example 1); the chorus ringing power
//   chords (Kiss, AC/DC: "let their chords sustain ... much bigger than strumming constantly") and
//   now and then Malcolm Young's push, the change an 8th early (docs/web/rock-musicradar-6-rhythm-styles.txt § 4).
// - bass: root 8ths, and Grand Funk's American Band pivot, root, 4th, 5th, 4th on beats 3 and 4,
//   as often (docs/web/rock-truefire-5-bass-grooves.txt, Groove 4); a half step into the next root
//   now and then; Another Brick's walk down to the next chord on a part's last bar (Groove 11).
const ROCK2_KICK = (v: number, main: string, alt: string) =>
  withAlts(lane({ x: v }, main), [{ id: 'alt', steps: alt, weight: 0.5 }])
const ROCK2_HATS = (v: number) =>
  withAlts(lane({ a: v, x: v - 10, g: v - 34 }, 'a.g.x.g.x.g.x.g.'), [
    { id: 'fill', steps: 'a.g.x.g.x.g.....', weight: 9, mask: { phrase: ['last'] as Phrase[] } },
  ])
const ROCK2_SNARE = (v: number) =>
  withAlts(lane({ x: v, g: v - 70 }, '....x.......x...'), [
    { id: 'fill', steps: '....x.......xxxx', weight: 9, mask: { phrase: ['last'] as Phrase[] } },
  ])
const ROCK2_BASS = (v: number) =>
  withAlts(lane({ 1: v, 4: v - 8, 5: v - 6, 8: v - 8, '<': v - 6 }, '1.1.1.1.1.1.1.1.'), [
    { id: 'pivot', steps: '1.1.1.1.1.4.5.4.', weight: 8 },
    { id: 'half', steps: '1.1.1.1.', weight: 8 },
    { id: 'approach', steps: '1.1.1.1.1.1.5.<.', weight: 2, mask: { held: false } },
    { id: 'walk', steps: '1.1.1.1.5...4...', weight: 9, mask: { phrase: ['last'] as Phrase[] } },
  ])
const ROCK2_VERSE: PartLanes = {
  drums: { akick: ROCK2_KICK(98, 'x.......x.x.....', 'x.......x.......'), asnare: ROCK2_SNARE(112), ahat: ROCK2_HATS(96) },
  bass: { inst: 'bass', lane: ROCK2_BASS(96), len: 0.42 },
  chords: [
    // The palm-muted chug, short and soft, around the stabs.
    { inst: 'drivegtr', lane: withAlts(lane({ g: 52 }, '..g.g...g.g.g.g.'), [{ id: 'half', steps: '..g.g...', weight: 8 }]), len: 0.1, voicing: 'power' },
    // The unmuted stabs: 1 and the and of 2, or 1 and 3.
    { inst: 'drivegtr', lane: withAlts(lane({ x: 84 }, 'x.....x.........'), [{ id: 'one3', steps: 'x.......x.......', weight: 3 }, { id: 'half', steps: 'x.......', weight: 8 }]), len: 0.6, voicing: 'power' },
  ],
  pump: 0,
}
const ROCK2_CHORUS: PartLanes = {
  drums: {
    akick: ROCK2_KICK(104, 'x.....x.x.......', 'x.......x.x.....'),
    asnare: ROCK2_SNARE(120),
    ride: withAlts(lane({ a: 104, x: 90, g: 70 }, 'a.g.x.g.x.g.x.g.'), [{ id: 'fill', steps: 'a.g.x.g.x.g.....', weight: 9, mask: { phrase: ['last'] as Phrase[] } }]),
    acrash: lane({ c: 92 }, 'c', '.', '.', '.'),
  },
  bass: { inst: 'bass', lane: ROCK2_BASS(104), len: 0.42 },
  chords: [
    {
      inst: 'drivegtr',
      lane: withAlts(lane({ x: 88 }, 'x.......x.......'), [
        { id: 'half', steps: 'x.......', weight: 8 },
        { id: 'whole', steps: 'x...............', weight: 3 },
        ...leadAlts('x.......x.....n.', { near: 1, common: 1 }),
      ]),
      len: 1.9,
      voicing: 'power',
    },
    { inst: 'piano', lane: withAlts(lane({ x: 60 }, 'x.x.x.x.x.x.x.x.'), [{ id: 'q2', steps: 'x.x.x.x.', weight: 5 }]), len: 0.3 },
  ],
  pump: 0,
}
/** Rock from the lessons (2026-12-21, first round; the user: "almost hard rock but not there"); lab/candidates/rock.lessons.ts. */
export const ROCK_LESSONS: FunStyle = {
  id: 'rock',
  history: [
    FROM_MMA_V1, ...TASK100_REWRITE, TASK106_DRUMS,
    {
      code: 'rewrite-web-book', date: '2026-12-21', task: 'Task 161',
      note: 'the user: "rock is a mess again 3 3 2 and then just straight beat ... copy directly": the basic rock beat with accented hats and a fill only before a new part, the chorus on the ride with a crash; a palm-muted chug with accented stabs, ringing chorus power chords with an AC/DC push; the bass in root 8ths and the American Band pivot, the Another Brick walk on the last bar',
      sources: ['docs/web/pat-drums-producerhive-10-beats.txt', 'docs/web/rock-musicradar-program-real-drummer.txt', 'docs/web/rock-loopmasters-realistic-midi-drums.txt', 'docs/web/rock-guitarworld-power-chords.txt', 'docs/web/rock-musicradar-6-rhythm-styles.txt', 'docs/web/rock-truefire-5-bass-grooves.txt'],
    },
  ],
  bpm: 120,
  voicing: 'triad',
  human: { time: 0.008, vol: 0.06, skip: 0 },
  parts: {
    intro: { drums: { ahat: lane({ a: 70, x: 60, g: 42 }, 'a.g.x.g.x.g.x.g.') }, chords: [{ inst: 'drivegtr', lane: lane({ g: 56 }, 'g.g.g.g.g.g.g.g.'), len: 0.1, voicing: 'power' }], pump: 0 },
    verse: ROCK2_VERSE,
    chorus: ROCK2_CHORUS,
    ending: endingPart('akick', 'acrash', { inst: 'bass', lane: lane({ 1: 100 }, '1'), len: 3 }, [{ inst: 'drivegtr', lane: lane({ x: 92 }, 'x'), len: 3, voicing: 'power' }]),
  },
}

// ---------- Rock with a grunge character (2026-12-21, Task 161 round 2) ----------
// The user: "almost hard rock but not there. it doesnt have to be, it should have some grunge etc to
// keep it away a bit from the absolute typical standard, needs some musicianship and character".
// - Quiet verse, loud chorus: the verse a clean electric guitar picking the chord (Come As You Are's
//   chorused clean tone; our elgtr has chorus and delay) and the bass carrying the tune: Krist
//   Novoselic, "a bridge between the rhythm section and the guitar/vocal melody", 3rds and 5ths, "you
//   don't have to follow the guitar player", a line falling while the chords rise (Lithium)
//   (docs/web/grunge-guitarworld-5-nirvana-bass.txt, grunge-substack-novoselic.txt).
// - Dave Grohl's drums (docs/web/grunge-drumeo-12-grohl-grooves.txt): the verse with In Bloom's 16th
//   kicks on 1 and its e; the chorus Teen Spirit's crash on 1, a washy open hat, syncopated kicks and
//   a 16th snare pickup; one fill only, into the next part, his lick: snare on 3, e and &, the kick on
//   the a of 3, accents on 4 and its & (grunge-mills-grohl-fill-language.txt). "I didn't throw a
//   bunch of drum fills in there."
// - Kurt Cobain's chorus guitar: ringing power chords on the beats, every string heard, a muted
//   scratch just before the next chord (grunge-guitarworld-guide-90s.txt), now and then the Teen
//   Spirit push, the chord on the and of 2.
const GRUNGE_FILL = { id: 'grohl', weight: 9, mask: { phrase: ['last'] as Phrase[] } }
const GRUNGE_SNARE = (v: number) =>
  withAlts(lane({ x: v }, '....x.......x...'), [
    { ...GRUNGE_FILL, steps: '....x...xxx.x.x.' },
  ])
const GRUNGE_VERSE: PartLanes = {
  drums: {
    akick: withAlts(lane({ x: 94 }, 'xx......x.......'), [
      { id: 'two', steps: 'xx......xx......', weight: 0.5 },
      { ...GRUNGE_FILL, steps: 'x..........x....' },
    ]),
    asnare: GRUNGE_SNARE(102),
    ahat: withAlts(lane({ a: 74, x: 66, g: 44 }, 'a.g.x.g.x.g.x.g.'), [{ ...GRUNGE_FILL, steps: 'a.g.x.g.........' }]),
  },
  // The tune in the bass: the root in 8ths, then the 5th and 3rd answer; or the octave falling
  // through 5 and 3 to the root while the chords climb; the last bar a walk into the chorus.
  bass: {
    inst: 'rockbass',
    lane: withAlts(lane({ 1: 94, 3: 86, 5: 88, 8: 86, '<': 84 }, '1.1.1.1.1.1.5.3.'), [
      { id: 'fall', steps: '8.8.5.5.3.3.1.1.', weight: 8 },
      { id: 'climb', steps: '1.1.3.3.5.5.3.1.', weight: 5 },
      { id: 'half', steps: '1.1.5.3.', weight: 8 },
      { id: 'walk', steps: '1.1.3.3.5.5.5.<.', weight: 9, mask: { phrase: ['last'] as Phrase[] } },
    ]),
    len: 0.42,
  },
  chords: [
    // The same amped guitar at low gain (rockcrunch), ringing (the user: the difference between the
    // parts "too big"): the verse and the chorus differ in gain and rhythm, not in instrument.
    {
      inst: 'rockcrunch',
      lane: withAlts(lane({ x: 62, n: 58 }, 'x_______x_______'), [
        { id: 'one', steps: 'x_______________', weight: 3 },
        { id: 'half', steps: 'x_______', weight: 8 },
        ...leadAlts('x_______x_____n_', { near: 1, common: 1 }),
      ]),
      len: 1.8,
      voicing: 'powerkey',
    },
    // Joey Santiago (Pixies): "chug it down, then be quiet, and then power in": the distorted guitar is
    // already there in the verse, palm-muted and soft, so the chorus grows out of it
    // (docs/web/grunge-premier-pixies-santiago.txt).
    { inst: 'rockmute', lane: withAlts(lane({ g: 40, x: 46 }, 'x.g.g.g.x.g.g.g.'), [{ id: 'half', steps: 'x.g.g.g.', weight: 8 }]), len: 0.08, voicing: 'powerkey' },
  ],
  pump: 0,
}
const GRUNGE_CHORUS: PartLanes = {
  drums: {
    akick: withAlts(lane({ x: 100 }, 'x.....x.x.......'), [
      { id: 'drive', steps: 'x.......x.x.....', weight: 0.5 },
      { ...GRUNGE_FILL, steps: 'x..........x....' },
    ]),
    asnare: GRUNGE_SNARE(112),
    ahatOpen: withAlts(lane({ a: 70, x: 52 }, 'a.x.a.x.a.x.a.x.'), [{ ...GRUNGE_FILL, steps: 'a.x.a.x.........' }]),
    acrash: lane({ c: 84 }, 'c'),
  },
  bass: { inst: 'rockbass', lane: ROCK2_BASS(100), len: 0.42 },
  chords: [
    // Kurt Cobain's Teen Spirit rhythm in 16ths (docs/web/grunge-rgu-teen-spirit.txt,
    // grunge-musicradar-teen-spirit-riff.txt): strums on 1, the 16th before 2 and 2; four dead strums
    // from the and of 2 (below); strums on the and of 3, 4 and the and of 4. Now and then all 8th
    // downstrokes (Dave Grohl's rhythm playing, grunge-premier-grohl-primer.txt), or the chord
    // let ring on 1 and the and of 2.
    {
      inst: 'rockgtr',
      lane: withAlts(lane({ a: 86, x: 76 }, 'a..xx.....x.x.x.'), [
        { id: 'downs', steps: 'a.x.x.x.a.x.x.x.', weight: 3 },
        { id: 'ring', steps: 'a_____x_________', weight: 1.5 },
        { id: 'half', steps: 'a..xx...', weight: 8 },
      ]),
      len: 0.3,
      voicing: 'powerkey',
    },
    // The dead strums: the hand lifts off the strings and the pick keeps going.
    { inst: 'rockmute', lane: withAlts(lane({ g: 44 }, '......gggg......'), [{ id: 'downs', steps: '................', weight: 3 }, { id: 'half', steps: '......gg', weight: 8 }]), len: 0.05, voicing: 'powerkey' },
  ],
  pump: 0,
}
const ROCK: FunStyle = {
  id: 'rock',
  history: [
    ...ROCK_LESSONS.history,
    {
      code: 'rewrite-web-book', date: '2026-12-21', task: 'Task 161',
      note: 'the user: "almost hard rock but not there ... some grunge ... musicianship and character": a quiet verse (clean chorused guitar picking the chord, the bass carrying the tune in 3rds and 5ths against the chords, In Bloom\'s 16th kicks), a loud chorus (Teen Spirit\'s crash on 1 and washy open hat, ringing power chords with a muted scratch before the next, the push on the and of 2), Grohl\'s one fill into the next part; the guitar rockgtr and rockmute, power chords through our own amp, double tracked',
      sources: ['docs/web/grunge-drumeo-12-grohl-grooves.txt', 'docs/web/grunge-mills-grohl-fill-language.txt', 'docs/web/grunge-guitarworld-5-nirvana-bass.txt', 'docs/web/grunge-substack-novoselic.txt', 'docs/web/grunge-guitarworld-guide-90s.txt', 'docs/web/grunge-musicradar-4-chords.txt'],
    },
    {
      code: 'human-edit', date: '2026-12-21', task: 'Task 161',
      note: 'the user: "sound difference between a and b part is too big and b part is so naive guitar": the chorus guitar plays Teen Spirit\'s 16th rhythm with four dead strums (now and then Grohl\'s 8th downstrokes); a soft palm-muted chug under the verse\'s clean picking (Santiago: chug, quiet, power in); the chorus drums and bass a notch down, the verse\'s a notch up',
      sources: ['docs/web/grunge-rgu-teen-spirit.txt', 'docs/web/grunge-musicradar-teen-spirit-riff.txt', 'docs/web/grunge-premier-grohl-primer.txt', 'docs/web/grunge-premier-pixies-santiago.txt'],
    },
    {
      code: 'human-edit', date: '2026-12-21', task: 'Task 161',
      note: 'the user: "still same thing also bass line sounds cheap": the bass rockbass (Growlybass, a Squier Jazz recorded direct, clean lows and a driven parallel band), the verse guitar rockcrunch (the same amped guitar at low gain) in place of the clean guitar',
      sources: ['docs/web/snd-sfzinstruments-basses.txt', 'docs/web/rock-izotope-6-tips-rock-roll.txt', 'docs/web/grunge-guitarworld-5-nirvana-bass.txt'],
    },
  ],
  bpm: 116,
  voicing: 'triad',
  human: { time: 0.008, vol: 0.06, skip: 0 },
  parts: {
    intro: { drums: {}, chords: GRUNGE_VERSE.chords, pump: 0 },
    verse: GRUNGE_VERSE,
    chorus: GRUNGE_CHORUS,
    ending: endingPart('akick', 'acrash', { inst: 'rockbass', lane: lane({ 1: 100 }, '1'), len: 3 }, [{ inst: 'rockgtr', lane: lane({ x: 94 }, 'x'), len: 3, voicing: 'powerkey' }]),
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

/**
 * Disko's bass (Task 146; the user 2026-12-20: "keep the main groove for A part consistent, same for
 * B part ... slight variations for tones and a bit for the pulse ... few interesting riffs in
 * between ... a lead tone to root in the end"). Each part has one main groove that plays most bars
 * (weight 8, the most a pattern takes without silencing the others); its variations keep its
 * rhythm and change a tone or two, or keep its tones and add or drop one 16th (weight ½ each); its
 * riffs build a new phrase from its pulse and ideas and end on the half step under the next root
 * (`<`), mostly on a part's last bar. Hooks from the famous lines: the 16th after one and the
 * climb (Chic's Good Times), the 6th to the b7 (the funk move), the doubled octave (an 8th and a
 * 16th), the chromatic lead into the next chord (Boogie Oogie Oogie). Sources:
 * docs/web/bass-talkingbass-good-times.txt, bass-talkingbass-disco-riffs.txt,
 * bass-talkingbass-disco-octaves.txt, bass-insounder-disco.txt.
 */
/**
 * A part's two main grooves (A1, A2), each a band pattern (pick.ts drawBand): one is drawn per
 * 4-bar phrase and every lane of the part plays its own pattern of it, so the bass and the keys
 * change groove together. Variations and riffs belong to no band: they come in any phrase.
 */
type Mains = [string, string]
const GROOVES = ['A1', 'A2'] as const
const mainsOf = (full: Mains, half: Mains): LanePattern[] =>
  GROOVES.flatMap((band, i) => [
    { id: band, steps: full[i], weight: 8, band },
    { id: `${band}-half`, steps: half[i], weight: 8, band },
  ])
/** Each variation's weight: about one bar in three plays one, the main groove the rest. */
const VARY = 0.8
type BassPlan = { main: Mains; half: Mains; tones: string[]; pulse: string[]; riffs: string[]; halfTones: string[]; dominant?: string; minor?: string
  /** Sibling riffs as likely as the main groove (Disko's verse, 2026-12-21), in any phrase. */
  pool?: string[] }
const grooveBass = (v: number, plan: BassPlan): Lane => ({
  ...withAlts(lane({ 1: v, 8: v - 8, 5: v - 6, 3: v - 6, 2: v - 10, 4: v - 8, 6: v - 6, 7: v - 4, d: v - 30, p: v - 4, '<': v - 4 }, plan.main[0]), [
    ...mainsOf(plan.main, plan.half),
    ...(plan.pool ?? []).map((steps, i) => ({ id: `sib${i + 1}`, steps, weight: 8 })),
    ...plan.tones.map((steps, i) => ({ id: `tone${i + 1}`, steps, weight: VARY })),
    ...plan.halfTones.map((steps, i) => ({ id: `tone2-${i + 1}`, steps, weight: VARY })),
    ...plan.pulse.map((steps, i) => ({ id: `pulse${i + 1}`, steps, weight: VARY })),
    ...(plan.dominant ? [{ id: 'sixSeven', steps: plan.dominant, weight: 1, mask: { kinds: ['7', 'm7'] as Quality[] } }] : []),
    ...(plan.minor ? [{ id: 'climb', steps: plan.minor, weight: 1, mask: { kinds: ['min', 'm7'] as Quality[] } }] : []),
    // The riffs: on a part's last bar most of the time, now and then before another change.
    ...plan.riffs.map((steps, i) => ({ id: `riff${i + 1}`, steps, weight: 6, mask: { phrase: ['last'] as Phrase[] } })),
    ...plan.riffs.map((steps, i) => ({ id: `riff${i + 1}-mid`, steps, weight: 0.4, mask: { held: false, phrase: ['first', 'middle'] as Phrase[] } })),
  ]),
  // The lane's own bar never plays: the main grooves are band patterns.
  weight: 0,
})
/**
 * The verse (A): catchy, not full on. A1 the Good Times shape (TalkingBass: hits on the beat, a
 * straight 8th climb up the chord, a 16th pushing into the next bar), A2 root and octave pickups;
 * the 3 + 3 + 2 start is only a variation now.
 */
const DISKO_VERSE_BASS = (v: number) =>
  grooveBass(v, {
    // Round and even (the user, 2026-12-21: the riffs were "sharp hooks sharp hooks sharp hooks ...
    // need round even material in the riff"): most bars are even lines of chord tones that arch up
    // and come back, ending on the root, third or fifth, so each settles into the next root. A1 an
    // arch in 8ths and quarters, A2 the octave pickup with its tiny syncopation (the root on 3 a
    // 16th late, off the kick; the user, the same day); three round siblings as likely as them.
    main: ['1...1.5.8...5.3.', '1...1.8..1..5.8.'],
    half: ['1...1.5.', '1...1.8.'],
    pool: ['1...3...5...3...', '1...1.5.1...3.5.', '1...1.8.5...3.1.'],
    // The hooks (the climb, and the lead notes: a step up into the third, the fourth into the fifth,
    // the sixth and a half step under the next root, the minor seventh up to the octave) only now
    // and then, about one bar in eight between them.
    tones: ['1...1...3.5..8.p', '1...1..23.5..8.p', '1...1.8..1..4.5.', '1...1...3.5..6.<', '1...1.8..1..7.8.'],
    halfTones: ['1...5.8.'],
    pulse: ['1...1..d3.5.8..p', '1.....8.1...5.8.'],
    dominant: '1...1...1...6.7.',
    minor: '1...1...3.4.5.8.',
    // Riffs: the groove's start, then a run, a bounce or a climb into the next root; and the
    // radical ones: a break (two hits, then silence), a long fifth into the step below the next
    // root, a 16th roll down (docs/web/bass-talkingbass-fills-method.txt: a fill leads back to the groove).
    riffs: ['1...1...5.4.3.<.', '1...1.8.1.8.5.<.', '1...1...3.5.8.<.', '1...1...........', '1...1...5_____<.', '1...1.8.....5432'],
  })
/**
 * Disko's verse bass after Bernard Edwards (Chic), the user 2026-12-21: "its like rock music meets
 * abba. do web search copy some pattern i'm bored of your choices", "theres super boring disco.
 * dont choose that". Bonedo's Edwards workshop (docs/web/bass-bonedo-edwards-1.txt, -2.txt): a
 * two-bar question and answer looped almost without change (hypnotic); the question plays two or
 * three quarters with the kick and pushes the next 1 a 16th or an 8th early; the answer contrasts
 * (a climb up the scale, an arpeggio); short and long notes mixed; octaves only as colour; a
 * chromatic lead into the root only at the end of the part. Two of his songs' shapes, one drawn per
 * 4-bar phrase (bands), so the loop is steady and the phrases still differ:
 * - A1, Good Times ( docs/web/bass-talkingbass-good-times.txt): the root on the beats with the
 *   kick, the next 1 pushed a 16th; the answer climbs the scale in 8ths to the octave and holds it;
 *   the part's last bar the root, 6th and b7 fill, then a half step under the next root.
 * - A2, We Are Family ( as the workshop describes it): every bar the same rhythm, the 1 pushed
 *   an 8th early, 2 and 3 on the beat, the octave figure on 3; the answer an arpeggio up.
 * Each pattern weight 9, so a question and its answer alternate bar by bar (pick.ts: never the
 * previous id when another fits).
 */
type EdwardsLoop = { q: string; a: string; last: string; qHalf: string; aHalf: string }
// Keyed by the verse's bands (A1, A2: the piano's grooves change with them, mainsOf).
const EDWARDS: Record<'A1' | 'A2', EdwardsLoop> = {
  A1: { q: '1...1...1...1..p', a: '..2.3.5.6.8_____', last: '..1.6.7.8...6.<.', qHalf: '1...1..p', aHalf: '..3.5.8_' },
  A2: { q: '....1_..1.8...p.', a: '....1.3.5.8...p.', last: '....1.3.5...<.p.', qHalf: '1_..8.p.', aHalf: '..3.5.p.' },
}
const EDWARDS_BASS = (v: number): Lane => ({
  ...withAlts(lane({ 1: v, 8: v - 8, 5: v - 6, 3: v - 6, 2: v - 10, 6: v - 6, 7: v - 4, p: v - 2, '<': v - 4 }, EDWARDS.A1.q), [
    ...Object.entries(EDWARDS).flatMap(([band, l]) => [
      { id: `${band}-q`, steps: l.q, weight: 9, band, mask: { phrase: ['first', 'middle'] as Phrase[] } },
      { id: `${band}-a`, steps: l.a, weight: 9, band, mask: { phrase: ['middle'] as Phrase[] } },
      { id: `${band}-last`, steps: l.last, weight: 9, band, mask: { phrase: ['last'] as Phrase[] } },
      { id: `${band}-qh`, steps: l.qHalf, weight: 9, band },
      { id: `${band}-ah`, steps: l.aHalf, weight: 9, band },
    ]),
  ]),
  weight: 0,
  fixed: true,
})
/** The verse bass before Edwards (round, even; 2026-12-21), kept for the listening room. */
export const DISKO_ROUND_BASS = (v: number) => DISKO_VERSE_BASS(v)
/** The chorus (B): the octave in 8ths (A1) or with the doubled octave (A2), driving. */
const DISKO_BASS = (v: number) =>
  grooveBass(v, {
    main: ['1.8.1.8.1.8.1.8.', '1.8.1.881.8.1.88'],
    half: ['1.8.1.8.', '1.8.1.88'],
    tones: ['1.8.1.881.8.5.8.', '1.8.5.881.8.1.8.', '1.8.1.885.8.1.8.'],
    halfTones: ['1.8.5.88'],
    pulse: ['1.8.1.881.881.8.', '1.881.881.8.1.8.'],
    dominant: '1.8.1.881.8.6.7.',
    riffs: ['1.8.1.885.4.3.<.', '1.81.8.81.8.5.<.', '1.8.1.888.7.6.<.', '1.8.1.88........', '1.8.1.888_______', '1.8.1.88.5.4.3.<'],
  })
/**
 * Disko's piano (Task 146; the user 2026-12-20: "the piano chords, perhaps need some groove"): short
 * stabs on the half beat either side of the snare (Sister Sledge's Lost in Music: piano and bass
 * play the and of 1 and the and of 2 around the backbeat; docs/web/keys-attack-disco-chords-2.txt),
 * a ghost 16th before each and, so the stabs come in pairs (funk keys' double 16ths, mixed with
 * hits on the beat: Jeff Lorber), and the next chord pushed in on the and of 4 at a change (`n`).
 * Like the bass: one main groove per part (weight 8), small rhythm variations (weight ½), voice-
 * leading leads at weight 1, pushes into the next chord on a part's last bar.
 * docs/web/keys-soundbrenner-disco-beat.txt: keys play "short, percussive chords ... on offbeats,
 * sixteenth-note accents, or repeated stabs".
 */
type KeysPlan = { main: Mains; half: Mains; pulse: string[]; pushes: string[] }
const grooveKeys = (v: number, plan: KeysPlan): Lane => ({
  ...withAlts(lane({ x: v, g: v - 24, n: v + 2 }, plan.main[0]), [
    ...mainsOf(plan.main, plan.half),
    ...plan.pulse.map((steps, i) => ({ id: `pulse${i + 1}`, steps, weight: VARY })),
    ...leadAlts(plan.main[0], { near: 0.5, common: 0.5 }),
    ...plan.pushes.map((steps, i) => ({ id: `push${i + 1}`, steps, weight: 6, mask: { phrase: ['last'] as Phrase[] } })),
    ...plan.pushes.map((steps, i) => ({ id: `push${i + 1}-mid`, steps, weight: 1, mask: { held: false, phrase: ['first', 'middle'] as Phrase[] } })),
  ]),
  weight: 0,
})
/** The verse: the stabs around the backbeat, each with its ghost 16th. */
const DISKO_VERSE_KEYS = (v: number) =>
  grooveKeys(v, {
    main: ['..x..gx...x..gx.', '..x...x...x...x.'],
    half: ['..x..gx.', '..x...x.'],
    pulse: ['..x...x...x..gx.', '..x..gx...x...x.'],
    pushes: ['..x..gx...x...n.', '..x..gx...xg.gn.'],
  })
/** The chorus: fuller, a stab on 1 and 3 with the kick as well. */
const DISKO_CHORUS_KEYS = (v: number) =>
  grooveKeys(v, {
    main: ['x.x..gx.x.x..gx.', 'x.x...x.x.x...x.'],
    half: ['x.x..gx.', 'x.x...x.'],
    pulse: ['x.x..gx...x..gx.', 'x.xg.gx.x.xg.gx.'],
    pushes: ['x.x..gx.x.x...n.', 'x.x..gx.x.x.x.N.'],
  })
/**
 * Disko's drums: four on the floor, the backbeat, and the open hat's "tss" on the and (the classic
 * disco sound: docs/web/keys-soundbrenner-disco-beat.txt). The verse opens the hat on the ands of 2
 * and 4 only, closed 8ths between; the chorus opens it on every and, closed 16ths around it. A
 * closed hat chokes the open one (lib/audio/funBand.ts), so no closed hat shares an open hat's step:
 * the open hat rings until the next beat's closed hat.
 * The band locks to it: kick and the bass's root on the beats, the piano's stabs and the bass's
 * octave on the ands with the open hat, the guitar's 16th chanks between, the strings held over all.
 */
/**
 * The intro's bass (Task 146; the user: "soothing intro bass ... few short notes or just one octave
 * jump or something catchy but breathing"): a root and an octave pickup, then rest; or one root a
 * bar; or root and octave a half bar apart.
 */
const INTRO_BASS = (v: number) =>
  withAlts(lane({ 1: v, 8: v - 8, 5: v - 10 }, '1.....8.........'), [
    { id: 'one', steps: '1...............', weight: 2 },
    { id: 'octave', steps: '1.......8.......', weight: 3 },
    { id: 'answer', steps: '1.....8.......5.', weight: 2, mask: { phrase: ['last'] as Phrase[] } },
  ])
const DISKO_DRUMS = (v: number, sixteenths: boolean): PartLanes['drums'] => ({
  akick: lane({ x: v }, 'x...x...x...x...'),
  asnare: lane({ x: v - 4 }, '....x.......x...'),
  ahatOpen: sixteenths ? lane({ x: 72 }, '..x...x...x...x.') : lane({ x: 68 }, '......x.......x.'),
  ahat: sixteenths ? lane({ x: 50, g: 32 }, 'xg.gxg.gxg.gxg.g') : lane({ x: 46, g: 34 }, 'x.g.x...x.g.x...'),
  ...(sixteenths ? { acrash: lane({ c: 74 }, 'c', '.', '.', '.') } : {}),
})
const DISKO_VERSE: PartLanes = {
  drums: DISKO_DRUMS(94, false),
  bass: { inst: 'discobass', lane: EDWARDS_BASS(96), len: 0.3 },
  chords: [
    { inst: 'guitar', lane: lane({ x: 50, a: 72 }, '.x.x.a.x.x.x.a.x'), len: 0.1, top: 2, octave: 12 },
    { inst: 'piano', lane: DISKO_VERSE_KEYS(60), len: 0.2 },
    { inst: 'strings', lane: lane({ h: 38 }, 'h'), len: 3.9 },
  ],
  pump: 0,
}
const DISKO_CHORUS: PartLanes = {
  drums: DISKO_DRUMS(104, true),
  bass: { inst: 'discobass', lane: DISKO_BASS(104), len: 0.3 },
  chords: [
    { inst: 'guitar', lane: lane({ x: 54, a: 78 }, '.x.x.a.x.x.x.a.x'), len: 0.1, top: 2, octave: 12 },
    { inst: 'piano', lane: DISKO_CHORUS_KEYS(66), len: 0.2 },
    { inst: 'strings', lane: withAlts(lane({ x: 70 }, 'x.....x.......x.'), [{ id: 'rise', steps: 'x.......x.x.x.x.', weight: 2 }, ...leadAlts('x.....x.......n.', { near: 2, up: 3 })]), len: 0.6, octave: 12 },
    { inst: 'brass', lane: lane({ x: 70 }, '..............x.', '................'), len: 0.25 },
  ],
  pump: 0,
}
const DISKO_STYLE: FunStyle = {
  id: 'disko',
  history: [
    FROM_MMA_V1,
    ...TASK100_REWRITE,
    {
      code: 'compared', date: '2026-12-20', task: 'Task 146',
      note: "the user: the bass was octave jumps only, the piano without groove; each part one main groove with small variations and riffs ending a half step under the next root; the piano's stabs around the backbeat with ghost 16ths and pushes into the next chord",
      sources: ['docs/web/keys-attack-disco-chords-2.txt', 'docs/web/keys-soundbrenner-disco-beat.txt', 'docs/web/bass-talkingbass-good-times.txt', 'docs/web/bass-talkingbass-disco-riffs.txt', 'docs/web/bass-talkingbass-disco-octaves.txt', 'docs/web/bass-insounder-disco.txt'],
    },
    { code: 'human-edit', date: '2026-12-21', task: 'Task 146', note: 'the user: the bass "a bit more like synth, just a bit" (discobass: the electric bass with the synth bass at -10 dB under it), "tiny syncopation" in the verse bass (one note per groove off the kick), and four sibling verse riffs with lead notes, each as likely as the main groove; then ("sharp hooks sharp hooks ... need round even material") the verse round and even: arches of chord tones that settle, the hooks one bar in seven', sources: ['docs/web/bass-premierguitar-layering.txt'] },
    { code: 'compared', date: '2026-12-21', task: 'Task 146', note: "the verse bass rewritten after Bernard Edwards (the user: \"rock music meets abba ... copy some pattern\"): a question-and-answer loop per band, A1 Good Times's root quarters with the 1 pushed a 16th and the 8th climb to a held octave, A2 We Are Family's 1 pushed an 8th with the octave figure on 3 and an arpeggio answer; the part's last bar a fill into a half step under the root", sources: ['docs/web/bass-bonedo-edwards-1.txt', 'docs/web/bass-bonedo-edwards-2.txt', 'docs/web/bass-talkingbass-good-times.txt', 'docs/web/bass-bonedo-disco-funk-2.txt'] },
    { code: 'human-ear', date: '2026-12-21', task: 'Task 146', note: 'the user: "disco is ready" (the Edwards verse bass, the discobass sound)' },
  ],
  bpm: 118,
  voicing: 'seventh',
  parts: {
    intro: { ...introOf(DISKO_VERSE, ['asnare'], false), bass: { inst: 'discobass', lane: INTRO_BASS(78), len: 0.4 } },
    verse: DISKO_VERSE,
    chorus: DISKO_CHORUS,
    ending: endingPart('akick', 'acrash', DISKO_VERSE.bass, [{ inst: 'strings', lane: lane({ h: 70 }, 'h'), len: 3, octave: 12 }, { inst: 'piano', lane: lane({ x: 80 }, 'x'), len: 3 }]),
  },
}

// ---------- Dance: 2000s trance meets Avicii (Task 146) ----------
// The user (2026-12-20): "the dance style seems just be a copy of disco, move it forwards towards
// 2000 maybe a bit of darude in there ... merge sandstorm with avicii ideas". The K-pop club beat it
// was is the candidate lab/candidates/dance.kpop-club.ts.
// Sandstorm (docs/web/trance-sos-sandstorm.txt): a 909 four on the floor, kick, hat and clap
// chugging, big snare rolls into the drop, crashes at key points, a thumping square bass, and the
// 16ths top line, "short note, short note, long note". Trance bass (trance-attack-bassline-styles,
// trance-musicradar-rolling-bass): the off-beat bass between the kicks, and the rolling bass, 16ths
// ducked by the kick. Avicii (house-musicradar-avicii-levels, house-musicradar-avicii-melodies): a
// plucked lead over warm chords, the sidechain pump, one bar played three times and changed the
// fourth (AAAB), short stutter notes. 132 bpm, between Levels (126) and Sandstorm (136).

/** The verse: the off-beat bass, a stutter now and then, breaks and rolls at a phrase's end. */
const TRANCE_VERSE_BASS = (v: number) =>
  grooveBass(v, {
    main: ['..1...1...1...1.', '..1...1...1...8.'],
    half: ['..1...1.', '..1...8.'],
    tones: ['..1...1...1...8.', '..1...5...1...1.', '..8...1...1...1.'],
    halfTones: ['..1...8.'],
    pulse: ['..1..11...1...1.', '..1...1...1.1.1.'],
    riffs: ['..1...1.........', '..1...1_____..<.', '..1...1...5.4.3<', '..1...1...8...5.'],
  })
/** The drop (chorus): the rolling trance bass, three 16ths after every kick. */
const TRANCE_BASS = (v: number) =>
  grooveBass(v, {
    main: ['.111.111.111.111', '.111.111.181.181'],
    half: ['.111.111', '.181.181'],
    tones: ['.111.111.181.181', '.181.181.111.111', '.111.111.111.155'],
    halfTones: ['.181.181'],
    pulse: ['.1.1.111.111.111', '.111.111.11..111'],
    riffs: ['.111.111........', '.111.1118_______', '.111.111.5.4.3.<', '.111.111.5432...'],
  })
/** Avicii's plucked chord hook: 3 + 3 + 4 + 3 + 3 16ths, a stutter now and then, AAAB: the fourth bar pushes on. */
const HOOK_KEYS = (v: number) =>
  grooveKeys(v, {
    main: ['x..x..x...x..x..', 'x...x.x...x.x.x.'],
    half: ['x..x..x.', 'x...x.x.'],
    pulse: ['x..xg.x...x..x..', 'x..x..x...x..xg.'],
    pushes: ['x..x..x...x...n.', 'x..x..x.x.x.x.n.'],
  })
/** The drop's supersaw: straight trance gates, 8ths (A1) or 16ths (A2), the 3-3-4-3-3 hook only as a variation. */
const GATE_KEYS = (v: number) =>
  grooveKeys(v, {
    main: ['x.x.x.x.x.x.x.x.', 'xgxgxgxgxgxgxgxg'],
    half: ['x.x.x.x.', 'xgxgxgxg'],
    pulse: ['x.x.x.x.x.x.xgxg', 'x..x..x...x..x..'],
    pushes: ['x.x.x.x.x.x.x.n.', 'xgxgxgxgx.x.x.n.'],
  })
/** Sandstorm's top line: the chord's top note in 16ths, short, short, long; the fourth bar answers. */
const STORM_LINE = (v: number): Lane =>
  withAlts(lane({ t: v }, 'tttt__..tttt__..'), [
    { id: 'storm', steps: 'tttt__..tttt__..', weight: 8 },
    { id: 'storm2', steps: 'tttt__..', weight: 8 },
    { id: 'stutter', steps: 'tttt__..tt.tt___', weight: 0.5 },
    { id: 'answer', steps: 'tttt__..tt.tt.t.', weight: 6, mask: { phrase: ['last'] as Phrase[] } },
  ])
const TRANCE_DRUMS = (v: number, drop: boolean): PartLanes['drums'] => ({
  kick: lane({ x: v }, 'x...x...x...x...'),
  clap: lane({ x: drop ? 90 : 76 }, '....x.......x...'),
  hatOpen: lane({ x: drop ? 66 : 58 }, '..x...x...x...x.'),
  ...(drop ? { hat: lane({ x: 50, g: 32 }, 'xg.gxg.gxg.gxg.g'), crash: lane({ c: 82 }, 'c', '.', '.', '.') } : {}),
})
const TRANCE_VERSE: PartLanes = {
  drums: TRANCE_DRUMS(108, false),
  bass: { inst: 'synthbass', lane: TRANCE_VERSE_BASS(94), len: 0.25 },
  chords: [
    { inst: 'pluck', lane: HOOK_KEYS(66), len: 0.15 },
    { inst: 'warmpad', lane: lane({ h: 34 }, 'h'), len: 3.9 },
  ],
  pump: 0.35,
}
const TRANCE_DROP: PartLanes = {
  drums: TRANCE_DRUMS(118, true),
  bass: { inst: 'synthbass', lane: TRANCE_BASS(100), len: 0.2 },
  chords: [
    { inst: 'supersaw', lane: GATE_KEYS(64), len: 0.15 },
    { inst: 'pluck', lane: STORM_LINE(72), len: 0.12, octave: 12 },
  ],
  pump: 0.6,
}
const DANCE_STYLE: FunStyle = {
  id: 'dance',
  history: [
    FROM_MMA_V1,
    ...TASK100_REWRITE.map((s) => (s.code === 'rewrite-web-book' ? { ...s, note: "rewritten as the K-pop club beat its name and hint ask for, from Task 53's Jersey-club research", sources: ['docs/research/fun-patterns.md'] } : s)),
    {
      code: 'rewrite-web-book', date: '2026-12-20', task: 'Task 146',
      note: "the user: Dance sounded like Disko; now 2000s trance with Avicii: off-beat bass in the verse, the rolling bass in the drop, Avicii's plucked 3-3-4-3-3 chord hook and pump, Sandstorm's 16ths top line, breaks and rolls at a phrase's end",
      sources: ['docs/web/trance-sos-sandstorm.txt', 'docs/web/trance-attack-bassline-styles.txt', 'docs/web/trance-musicradar-rolling-bass.txt', 'docs/web/house-musicradar-avicii-levels.txt', 'docs/web/house-musicradar-avicii-melodies.txt'],
    },
    { code: 'human-ear', date: '2026-12-21', task: 'Task 146', note: 'the user: "dance is great keep it", "dance is ready"' },
  ],
  bpm: 132,
  voicing: 'seventh',
  parts: {
    intro: {
      drums: { kick: lane({ x: 84 }, 'x...x...x...x...'), hatOpen: lane({ x: 44 }, '..x...x...x...x.') },
      bass: { inst: 'synthbass', lane: INTRO_BASS(76), len: 0.4 },
      chords: [{ inst: 'warmpad', lane: lane({ h: 40 }, 'h'), len: 3.9 }, { inst: 'pluck', lane: lane({ x: 50 }, 'x..x..x...x..x..'), len: 0.15 }],
      pump: 0.3,
    },
    verse: TRANCE_VERSE,
    // The snare roll into the drop (Sandstorm's "big rolls").
    build: {
      drums: { kick: lane({ x: 100 }, 'x...x...x...x...'), snare: lane({ 1: 55, 2: 62, 3: 70, 4: 78, 5: 86, 6: 94, 7: 102, 8: 110 }, '1...2...3.3.4.4.5555666677778888') },
      bass: { inst: 'synthbass', lane: lane({ 1: 90 }, '1.......'), len: 0.3 },
      chords: [{ inst: 'supersaw', lane: lane({ h: 54 }, 'h'), len: 3.9 }],
      pump: 0,
    },
    chorus: TRANCE_DROP,
    ending: endingPart('kick', 'crash', TRANCE_VERSE.bass, [{ inst: 'supersaw', lane: lane({ h: 70 }, 'h'), len: 3 }, { inst: 'warmpad', lane: lane({ h: 50 }, 'h'), len: 3 }]),
  },
}

export const POPROCK_STYLES: FunStyle[] = [POP, PURKKAPOP, ROCK, BALLADI, DISKO_STYLE, DANCE_STYLE]
