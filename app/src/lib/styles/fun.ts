/**
 * The Dancepop styles (Tasks 52, 53): Disko-pop, Euroviisu, Synthpop and Future bass, played on
 * the dance band (lib/audio/funBand.ts). Written by us (GPL-3.0-or-later) as the user heard and
 * picked them on the listening bench (app/demo/fun.html, 2026-12-09); where each groove comes from:
 * docs/research/fun-patterns.md § 6 and § 7, docs/patterns/sources.md.
 *
 * Lanes are written as one string per bar, a character per 16th: '.' is a rest, every other letter
 * looks up its velocity in the lane's table. A lane with fewer bars repeats.
 * Bass letters: 1 root, 8 octave, 9 the ninth (an octave and a step up), 7 the minor 7th under the
 * octave, 5 fifth, f the fifth in the octave nearest the next root (a passing note into it, Task 113),
 * 3 third, 2 4 6 the chord's scale steps (a walking line), d a dead
 * note (very short, quiet octave), p the next chord's root pushed in early; approaches into the next
 * root (lib/theory/approach.ts): P the scale tone and H the half step between the note played
 * before and the next root (a passing note, lib/theory/passing.ts), Q the scale tone two steps from
 * the next root on the side the line comes from (so `Q.P.` walks into it, Task 113), A the nearer half step, < a half step below, > above, v the scale
 * step below, ^ the scale step above, D its fifth above.
 * T (bass) and N (chords): the next chord anticipated and tied over the change (not struck again).
 * Chord letters: x the chord, n the next chord pushed in early, h the chord held, a one note of the
 * voicing (cycling up), t the top note only, 2 the top two notes (a double stop, Task 119), s and b
 * the chord a half step above or below, sliding into it on the next hit (Task 165, jazz.yaml comping.slide).
 * Drone letters (Task 119, docs/theory-book/harmony.yaml drone): o the key's drone alone (its 1 and
 * 5, low, as open strings), O the drone with the chord's top two notes over it. A pattern holding o
 * or O is a drone pattern: it plays only in a drone section (an A or B part drawn as one, about one
 * in five) and only over chords that fit the drone; elsewhere the lane's plain patterns play.
 *
 * A lane may hold alternatives (`alts`, Task 55): patterns as long as a chord lasts (a string of
 * 16ths, 8 characters = 2 beats) or a bar for drums, with a weight and a mask; the arranger picks one
 * per chord span or bar (lib/styles/pick.ts). The lane's own bars then join in as unmasked 4-beat
 * patterns of weight `weight` (5 if unset).
 */
import type { AnyLead, VoicingKind } from '../theory/voicing'
import type { BassRegister, DrumEcho, DrumName, Groove, GrooveNote, GrooveTrack, Humanize, Variants } from './groove'
import type { Mask, Pattern } from './pick'
import { ACOUSTIC_STYLES } from './acoustic'
import { CHRISTMAS_STYLES } from './christmas'
import { POPROCK_STYLES } from './poprock'
import { JAZZ_STYLES } from './jazz'
import { COUNTRYFOLK_STYLES } from './countryfolk'
import { OLDTIME_STYLES } from './oldtime'
import { NORDIC_STYLES } from './nordic'
import { leadAlts, moveAlts } from './moves'
import { syncopations } from '../theory/rhythm'
import type { HistoryStep } from './history'
import { lookOf } from './families'
import { kitHit } from './kits'
import type { Phase } from './phases'

/** An alternative to a lane's bars, picked per chord span or bar (Task 55). */
export interface LanePattern {
  id: string
  steps: string
  weight: number
  mask?: Mask
  lead?: AnyLead
  /** A whole-band pattern this lane pattern belongs to (the style studio, Task 86): when the part has
   * band patterns, one is drawn per phrase and every lane plays its own pattern of it. */
  band?: string
  /** How often the band pattern is drawn, 0–9 (the same on every lane of it). */
  bandWeight?: number
  /** A drone pattern (Task 122): it plays only in a drone section, over the bass's drone. A pattern
   * holding the drone letters o or O is one without this label. */
  drone?: boolean
  /** A line's energy phase (Task 136): it plays only in a part of that phase (lib/styles/phases.ts). */
  phase?: Phase
}
/** `gain`: the lane's volume in dB (the style studio, 0 or missing = as the style has it). */
export interface Lane {
  bars: string[]
  vel: Record<string, number>
  alts?: LanePattern[]
  weight?: number
  gain?: number
  /** A real player's phrase (lib/styles/realPlaying.ts, M19): played as it is, never varied by rule. */
  real?: boolean
  /** Written whole with its own alternatives (Task 113): no rule-made syncopations added. */
  fixed?: boolean
}
/**
 * A lane's velocity with its volume: the band plays velocity to the power 1.5 (instruments) or 1.6
 * (drums), so `gain` dB is velocity × 10^(dB / 20 / 1.55). Above 127 is fine: the dance band only
 * scales by it (lib/audio/funBand.ts).
 */
const velOf = (l: Lane, ch: string): number => {
  const v = ch === '.' ? 0 : (l.vel[ch] ?? Object.values(l.vel)[0])
  return l.gain ? Math.round(v * 10 ** (l.gain / 31)) : v
}
const lane = (vel: Record<string, number>, ...bars: string[]): Lane => ({ bars, vel })

export interface BassLane {
  inst: string
  lane: Lane
  len: number
  /** How long the line's notes ring, by the bassists' rules (docs/research/styles/pop.yaml bass.length). */
  articulation?: Articulation
  /** Kick lock as accents (Task 113): a bass note on one of the part's loud kicks is this much louder. */
  kickAccent?: number
  /** Where the line sits (Task 113): the lowest root and the highest note (lib/styles/groove.ts). */
  register?: BassRegister
}
/**
 * A bassist's note lengths (Task 108): `long` holds each note into the next (legato, the pedal feel
 * that gives weight), else short (staccato, a pulse); `snareGap` cuts a held note on beats 2 and 4
 * so the snare speaks; `offbeatLonger` plays 8ths on the beat shorter than those off it; `share`
 * sets how much of the gap to the next note every note rings (Task 113: 0.85, a flowing line).
 */
export interface Articulation { long: boolean; snareGap?: boolean; offbeatLonger?: boolean; share?: number }
export interface ChordLane {
  inst: string; lane: Lane; len: number; voicing?: VoicingKind; top?: number; octave?: number; strum?: number
  /** A guitar: guitar chord shapes, a hand's strum, choked strings (GrooveTrack.guitar, Task 123). */
  guitar?: boolean
  /** The drone letters' length in beats (o, O; Task 119): open strings ring, a bellows holds. Else `len`. */
  droneLen?: number
  /** Semitones added to the drone notes only (an accordion's samples start at B3, Task 120). */
  droneOctave?: number
  /**
   * Ringing chords (Task 121): a main hit (x, n, h, a, t, 2) rings for this share of the gap to the
   * next hit, so a strong beat with room after it rings long and one before a quick hit is short;
   * a light decoration (g) keeps `len`. Without it every hit lasts `len`.
   */
  ring?: number
  /** A guitar's chords ring until the pick strikes the strings again, no hand damping (Task 157). */
  ringOut?: boolean
  /** A guitar's strum sweep against the measured one (Task 157): under 1 quicker and steadier. */
  sweep?: number
}
/**
 * A melodic line on a high instrument (Task 136: the flute): one note at a time, played by the
 * bass's letters (1 3 5 8, P H Q, scale steps) in its register, the notes ringing up to the next
 * one, never over it. `second`: a second voice a sixth below (lib/theory/sixths.ts).
 */
export interface LineLane extends BassLane { second?: 'sixth'; smooth?: boolean }
export interface PartLanes {
  drums: Partial<Record<FunDrum, Lane>>
  bass?: BassLane
  /** Melodic lines (Task 136). */
  lines?: LineLane[]
  chords: ChordLane[]
  pump: number
  /** `always`: the part drones throughout, whatever the odds (a drone intro, Task 120). */
  drone?: 'always'
}

/**
 * The kit's samples (app/public/sounds/fun/drums): the dance kit, then the acoustic bands' hits
 * (a… the GM standard kit, ride from the jazz kit, brush from the brush kit, l… lo-fi; Tasks 60, 67–69).
 */
export type FunDrum =
  | 'kick' | 'clap' | 'snare' | 'hat' | 'hatOpen' | 'shaker' | 'crash'
  | 'akick' | 'asnare' | 'ahat' | 'ahatOpen' | 'hatPedal' | 'ride' | 'rim' | 'brush' | 'kickSoft' | 'kickRound' | 'acrash'
  | 'lkick' | 'lsnare' | 'lhat'
  | 'jingle' | 'tamb'
  | 'tomHi' | 'tomMid' | 'tomLow' // only in the labs' kits (lib/styles/kits.ts)

/** The groove-format drum a kit sample stands for (the pump ducks on every `kick`). */
const DRUM_OF: Partial<Record<FunDrum, DrumName>> = {
  akick: 'kick', kickSoft: 'kick', kickRound: 'kick', lkick: 'kick', asnare: 'snare', lsnare: 'snare', brush: 'snare', rim: 'stick',
  ahat: 'hat', lhat: 'hat', ahatOpen: 'hatOpen', acrash: 'crash', jingle: 'shaker', tamb: 'shaker',
}

export type FunStyleId =
  | 'diskopop' | 'euroviisu' | 'synthpop' | 'futurebass' | 'popballad' | 'swingband' | 'folkband' | 'chillhop'
  | 'jouluyo' | 'porokyyti' | 'sylvia' | 'maakaunis' | 'varpunen' | 'taivassyli' // lib/styles/christmas.ts, IndieTrip's Christmas styles
  // Task 100: the MMA and Nordic styles rewritten from research (poprock.ts, jazz.ts, countryfolk.ts, oldtime.ts, nordic.ts)
  | 'pop' | 'rock' | 'purkkapop' | 'balladi' | 'disko' | 'dance'
  | 'swing' | 'dixie' | 'jazzvalssi' | 'bossa' | 'swing68' | 'blues68'
  | 'folk' | 'country' | 'kantrivalssi'
  | 'valssi' | 'kehtolaulu' | 'polkka' | 'marssi' | 'marssi68' | 'tuutu68'
  | 'pelimannivalssi' | 'hidasvalssi' | 'polska' | 'sottiisi' | 'jenkka'


export interface FunStyle {
  id: FunStyleId
  /**
   * 3/4: a bar is 12 sixteenths (3 beats); 2/4: 8 sixteenths (2 beats); 6/8: two felt beats of
   * three 8ths, written on grid 3 (a bar of 6 steps). Listed under its time signature; 4/4 when unset.
   */
  time?: '4/4' | '3/4' | '2/4' | '6/8'
  /** Steps per beat: 4 (16ths, the default) or 3 (triplet 8ths: 12/8, a bar of 12 steps in 4/4; 6/8). */
  grid?: 3 | 4
  /** Where it comes from and what was done to it, oldest first (lib/styles/history.ts). */
  history: HistoryStep[]
  /**
   * false: no anticipated (syncopated) alternatives on the bass and chords. An oom-pah march,
   * polka or waltz keeps its beats where they are (docs/theory-book/genres.yaml).
   */
  syncopate?: boolean
  /** Drone sections (Task 119): an A or B part may play its drone patterns (letters o, O). */
  drone?: boolean
  /** Variety (Task 144): a bass or chord pattern tires for a while after it played (lib/styles/pick.ts). */
  variety?: boolean
  /** Uneven beats (Task 120, lib/styles/groove.ts Groove.beatMap). */
  beatMap?: number[]
  /** A player's small unevenness on the bass and chord lanes (Task 120): late by up to `time` beats, louder or softer by `vol`. */
  human?: Humanize
  /** A tempo-timed echo on some drums (Task 158). */
  echo?: DrumEcho
  /** The tempo the style was made for (the bench's tempo; not set on the song yet). */
  bpm: number
  voicing: VoicingKind
  /** The long 808 kick (Euroviisu). */
  longKick?: boolean
  /** Listed under Dancepop; the acoustic bands (M14) are listed with the other styles. */
  dancepop?: boolean
  /** The bass's volume in this style, a velocity factor on every bass note: 1 (unset) as written, 0.85 a bit softer. */
  bassLevel?: number
  /** Swung 8ths: where the off-beat 8th lands, as a fraction of the beat (0.5 straight, 0.67 triplet). */
  swing8?: number
  /** Swung 16ths: where the off-beat 16th lands, as a fraction of an 8th (0.5 straight). */
  swing16?: number
  /**
   * No build bar: the part before a chorus plays on as it is. `c` and `d`: song parts C and D's
   * own variations (the world page sets them apart), copies of the verse and chorus until edited.
   */
  parts: Record<'intro' | 'verse' | 'chorus' | 'ending', PartLanes> & { build?: PartLanes; c?: PartLanes; d?: PartLanes }
}

const FOUR = (v: number) => lane({ x: v }, 'x...x...x...x...')
const BUILD_DRUMS: PartLanes['drums'] = {
  snare: lane({ 1: 55, 2: 62, 3: 70, 4: 78, 5: 86, 6: 94, 7: 102, 8: 110 }, '1...2...3.4.5678'),
  clap: lane({ x: 95 }, '............xxxx'),
}
const CRASH = lane({ c: 100 }, 'c', '.')

/** Intro, build and ending from a style's verse, for styles that don't write their own. */
function frame(verse: PartLanes, held: ChordLane, bass?: BassLane): Pick<FunStyle['parts'], 'intro' | 'build' | 'ending'> {
  const { kick: _kick, ...introDrums } = verse.drums
  void _kick
  return {
    intro: { drums: introDrums, chords: [{ ...held, lane: lane({ h: 50 }, 'h') }], pump: 0 },
    build: { drums: BUILD_DRUMS, chords: [{ ...held, lane: lane({ h: 60 }, 'h') }], pump: 0 },
    ending: {
      drums: { kick: lane({ x: 118 }, 'x'), clap: lane({ x: 100 }, 'x'), crash: lane({ c: 110 }, 'c') },
      bass: bass ? { ...bass, lane: lane({ 1: 110 }, '1'), len: 2 } : undefined,
      chords: [{ ...held, lane: lane({ h: 70 }, 'h'), len: 3 }],
      pump: 0,
    },
  }
}

/**
 * Diskopop's bass (Task 159, round 5; the user chose dua-fusion "mostly, and a bit of dua-space in
 * it"): one riff per part, the old riff's start (root, ghost, octave on the 16th before 2) merged
 * with Dua Lipa's habits, general shapes from the bonedo transcriptions: Don't Start Now's octave
 * held over the kick's beat and a break after it, the bass in the 16ths between the kick's beats
 * (docs/web/fun-bonedo-dont-start-now-bass.txt); Levitating's weight on 1 and 3 and the 16ths before
 * 2 and 4 (fun-bonedo-levitating-bass.txt). Two riffs, each a band drawn per four-bar phrase:
 * fusion (8) and space (2, fewer and longer notes, wider breaks). While the chord stays the band's
 * riff always plays (weight 9, the A and B grooves "kinda constant, so that the rhythm and harmonic
 * pulse from bass form riffs"); into a change the same riff with its last 16th a move that steps
 * more than it leaps (a passing note 3, a half step under 2, the fifth 2, the root 2, the next root
 * early 2). `_` holds the long notes; `fixed`: no rule-made syncopations on top.
 */
const DISKO_RIFF = {
  verse: { fusion: '1.d8__.51.d87_.p', space: '1__8__.5_.d8_..p' },
  chorus: { fusion: '1.d8_.8d1.d8_.5p', space: '1__8_.8.1__8_.5p' },
}
const DISKO_RIFF_BANDS = { fusion: 8, space: 2 }
const diskoBass = (vel: Record<string, number>, riffs: Record<'fusion' | 'space', string>): Lane => ({
  ...lane(vel, riffs.fusion),
  weight: 1,
  fixed: true,
  alts: (Object.entries(riffs) as ['fusion' | 'space', string][]).flatMap(([band, riff]) => {
    const b = { band, bandWeight: DISKO_RIFF_BANDS[band] }
    return [
      { id: band, steps: riff, weight: 9, mask: { held: true }, ...b },
      ...moveAlts(riff.slice(0, -1) + '?', { P: 3, '<': 2, 5: 2, 1: 2, p: 2 }).map((m) => ({ ...m, id: `${band}:${m.id}`, ...b })),
    ]
  }),
})
/** The e-piano into each change, one pattern per voice-leading lead (lib/theory/voicing.ts). */
const DISKO_EP_MOVES: LanePattern[] = [
  ...leadAlts('......x........n', { near: 3, common: 2, contrary: 3, up: 1, down: 1 }),
  ...leadAlts('......x.......N.', { near: 2, contrary: 2 }, 'synk'),
]

/**
 * A little of Dua Lipa's Future Nostalgia in the other instruments (Task 159 round 4, kept with the
 * fusion bass), each a variation beside the style's own bars: the e-piano's chord on 1 and the 16th
 * push before 2, locking with the bass's octave there ("the first chord ... lands on beat one of the
 * bar, with the second chord appearing on the 16th note push to each second beat",
 * docs/web/fun-musicradar-dont-start-now.txt), the brass on the same push; Levitating's tight
 * straight 8th guitar now and then; a light tambourine on the off-beats in some phrases (the
 * pre-chorus's claps "later joined by a tambourine", the same page); a short string swell.
 */
const DUA_PUSH: LanePattern = { id: 'dua-push', steps: 'x..x...........n', weight: 4 }
const DUA_TIGHT: LanePattern = { id: 'dua-tight', steps: 'x.x.x.x.x.x.xax.', weight: 2 }
const DUA_TAMB = (v: number, none: number): Lane => ({ ...lane({ x: v }, '..x...x...x...x.'), alts: [
  { id: 'off', steps: '..x...x...x...x.', weight: 3 },
  { id: 'none', steps: '................', weight: none },
] })

/** funk-disco.sty's clap, second bar: `R4 X4 R4 X8 X8` (2, 4 and the "and" of 4). */
const DISKO_CLAP_ALTS: LanePattern[] = [{ id: 'iv1', steps: '....x.......x.x.', weight: 2 }]

const DISKO: FunStyle = {
  id: 'diskopop',
  history: [
    { code: 'written-research', date: '2026-12-09', task: 'Task 52', sources: ['docs/research/fun-patterns.md'] },
    { code: 'human-ear', date: '2026-12-09', task: 'Task 52', note: 'grooves picked by ear on the listening bench (app/demo/fun.html)' },
    { code: 'variations', date: '2026-12-13', task: 'Task 60', note: 'generated, scored and picked by ear' },
    { code: 'human-edit', date: '2026-12-21', task: 'Task 159', note: "the user's ear: the verse's last closed hat an open one, softer accents; the bass riff's first bar two octave leaps fewer (round 2: back near the old riff), moves stepping into the next root; the guitar's ticks voice-led" },
    { code: 'compared', date: '2026-12-21', task: 'Task 159', note: "Dua Lipa merged in (general shapes): one constant bass riff per part, the old riff's start with Don't Start Now's held octave and break and Levitating's 16th pushes, a sparser riff a phrase in five; the e-piano and brass on the push before 2, tight guitar 8ths, a tambourine, a string swell", sources: ['docs/web/fun-bonedo-dont-start-now-bass.txt', 'docs/web/fun-bonedo-levitating-bass.txt', 'docs/web/fun-musicradar-dont-start-now.txt'] },
    { code: 'human-ear', date: '2026-12-21', task: 'Task 159', note: 'dua-fusion chosen in the listening room, with a little of dua-space' },
    { code: 'human-edit', date: '2026-12-21', task: 'Task 159', note: "the user: dua-fusion \"mostly, and a bit of dua-space in it\": the two riffs as bands per phrase (fusion 8, space 2); not yet heard together" },
  ],
  dancepop: true,
  bpm: 116,
  voicing: 'seventh',
  parts: {
    intro: {
      drums: { kick: FOUR(95), hat: lane({ x: 40, a: 70, g: 25 }, 'xgagxgagxgagxgag') },
      bass: { inst: 'bass', lane: lane({ 1: 100, 8: 85, 7: 85, d: 40, p: 95 }, '................', '1..8.18.1..8.78p'), len: 0.22 },
      chords: [{ inst: 'strings', lane: lane({ h: 55 }, 'h'), len: 3.9 }],
      pump: 0.15,
    },
    verse: {
      drums: {
        kick: FOUR(108),
        clap: { ...lane({ x: 95 }, '....x.......x...'), alts: DISKO_CLAP_ALTS },
        snare: lane({ x: 70, g: 32 }, '....x..g....x...', '....x..g....x..g'),
        // Task 159 (the user: "the last hihat of the bar is so loud. no open hihat"; "the early
        // closed hihat is golden"): the closed hats as they were up to the last 8th, the accents a
        // little softer; the bar's last off-beat an open hat (disco's), let ring into the next bar.
        hat: lane({ x: 45, a: 70, g: 28 }, 'xgagxgagxgagxg..'),
        hatOpen: { ...lane({ o: 66 }, '..............o.'), alts: [
          { id: 'end', steps: '..............o.', weight: 6 },
          { id: 'two', steps: '......o.......o.', weight: 1.5 },
          { id: 'none', steps: '................', weight: 1 },
        ] },
        tamb: DUA_TAMB(44, 3),
      },
      bass: { inst: 'bass', lane: diskoBass({ 1: 108, 8: 88, 7: 84, 5: 88, 3: 84, d: 38, p: 96, P: 86, '<': 86 }, DISKO_RIFF.verse), len: 0.26 },
      chords: [
        // The guitar's ticks (the user: "golden. just if it flows better between chords"): the
        // same ticks, the next chord's voicing chosen by voice leading (Task 159).
        { inst: 'guitar', lane: { ...lane({ x: 55, a: 85, n: 80 }, 'x.xa.xa.x.xa.x.n'), alts: [...leadAlts('x.xa.xa.x.xa.x.n', { near: 4, common: 3, contrary: 1 }, 'tick'), DUA_TIGHT] }, len: 0.12, top: 2, octave: 12 },
        { inst: 'epiano', lane: { ...lane({ x: 80, n: 85 }, '......x........n'), alts: [DUA_PUSH, ...DISKO_EP_MOVES] }, len: 0.5 },
      ],
      pump: 0.2,
    },
    chorus: {
      drums: {
        kick: FOUR(115),
        clap: lane({ x: 108 }, '....x.......x...'),
        snare: lane({ x: 80, g: 35 }, '....x..g....x..g'),
        hat: lane({ x: 45, g: 28 }, 'xg.gxg.gxg.gxg.g'),
        hatOpen: lane({ o: 95 }, '..o...o...o...o.'),
        shaker: lane({ a: 60, x: 38 }, 'axaxaxaxaxaxaxax'),
        crash: CRASH,
        tamb: DUA_TAMB(52, 1),
      },
      bass: { inst: 'bass', lane: diskoBass({ 1: 114, 8: 96, 7: 90, 5: 92, 3: 90, d: 40, p: 102, P: 92, '<': 92 }, DISKO_RIFF.chorus), len: 0.24 },
      chords: [
        { inst: 'guitar', lane: { ...lane({ x: 55, a: 85, n: 80 }, 'x.xa.xa.x.xa.x.n'), alts: [...leadAlts('x.xa.xa.x.xa.x.n', { near: 4, common: 3, contrary: 1 }, 'tick'), DUA_TIGHT] }, len: 0.12, top: 2, octave: 12 },
        { inst: 'strings', lane: { ...lane({ x: 85 }, 'x'), alts: [{ id: 'dua-swell', steps: '..x.............', weight: 2 }] }, len: 1.2, octave: 12 },
        { inst: 'strings', lane: lane({ h: 48 }, 'h'), len: 3.9 },
        { inst: 'brass', lane: { ...lane({ x: 100, n: 105 }, '......x........n', '..x...x.........'), alts: [{ id: 'dua-push', steps: '...x..x........n', weight: 2 }] }, len: 0.25 },
      ],
      pump: 0.3,
    },
    build: { drums: BUILD_DRUMS, chords: [{ inst: 'strings', lane: lane({ h: 60 }, 'h'), len: 3.9 }], pump: 0 },
    ending: {
      drums: { kick: lane({ x: 115 }, 'x'), clap: lane({ x: 100 }, 'x'), crash: lane({ c: 110 }, 'c') },
      bass: { inst: 'bass', lane: lane({ 1: 110 }, '1'), len: 2 },
      chords: [{ inst: 'strings', lane: lane({ h: 70 }, 'h'), len: 3 }, { inst: 'brass', lane: lane({ x: 110 }, 'x'), len: 0.5 }],
      pump: 0,
    },
  },
}

const EURO: FunStyle = {
  id: 'euroviisu',
  history: [
    { code: 'written-research', date: '2026-12-09', task: 'Task 53', sources: ['docs/research/fun-patterns.md'] },
    { code: 'human-ear', date: '2026-12-09', task: 'Task 53', note: 'grooves picked by ear on the listening bench (app/demo/fun.html)' },
    { code: 'variations', date: '2026-12-13', task: 'Task 60', note: 'generated, scored and picked by ear' },
    { code: 'human-edit', date: '2026-12-23', task: 'Task 153', note: 'the verse on the warm pad in place of the supersaw: it was so loud and energetic that the chorus rose too little' },
  ],
  dancepop: true,
  bpm: 150,
  voicing: 'triad',
  longKick: true,
  parts: {
    intro: {
      drums: { kick: lane({ x: 100 }, '................', 'x.......x.......') },
      chords: [
        { inst: 'supersaw', lane: lane({ h: 45 }, 'h'), len: 3.9, voicing: 'wide' },
        { inst: 'pluck', lane: lane({ a: 70 }, 'a.a.a.a.a.a.a.a.'), len: 0.25, octave: 12 },
      ],
      pump: 0,
    },
    verse: {
      drums: {
        kick: lane({ x: 110 }, 'x.........x.....'),
        clap: lane({ x: 100 }, '........x.......'),
        hat: lane({ x: 50, g: 30 }, 'x.g.x.g.x.g.x.g.'),
      },
      bass: { inst: 'synthbass', lane: lane({ 1: 100, p: 95 }, '1.........1....p'), len: 1.2 },
      chords: [
        { inst: 'pluck', lane: lane({ a: 75 }, 'a.a.a.a.a.a.a.a.'), len: 0.25, octave: 12 },
        // The soft pad, not the chorus's supersaw, so the chorus still explodes (the user, 2026-12-23).
        { inst: 'warmpad', lane: lane({ h: 28 }, 'h'), len: 3.9, voicing: 'wide' },
      ],
      pump: 0.25,
    },
    chorus: {
      drums: {
        kick: FOUR(120),
        clap: lane({ x: 110 }, '....x.......x...'),
        hatOpen: lane({ o: 100 }, '..o...o...o...o.'),
        shaker: lane({ a: 62, x: 42 }, 'axaxaxaxaxaxaxax'),
        crash: lane({ c: 105 }, 'c', '.'),
      },
      bass: { inst: 'synthbass', lane: lane({ 1: 110, 8: 100 }, '..1...1...1...8.'), len: 0.3 },
      chords: [
        { inst: 'supersaw', lane: lane({ h: 80 }, 'h'), len: 3.9, voicing: 'wide' },
        { inst: 'pluck', lane: lane({ a: 70 }, 'a.a.a.a.a.a.a.a.'), len: 0.25, octave: 12 },
      ],
      pump: 0.6,
    },
    build: { drums: BUILD_DRUMS, chords: [{ inst: 'supersaw', lane: lane({ h: 60 }, 'h'), len: 3.9, voicing: 'wide' }], pump: 0 },
    ending: {
      drums: { kick: lane({ x: 120 }, 'x'), clap: lane({ x: 105 }, 'x'), crash: lane({ c: 110 }, 'c') },
      bass: { inst: 'synthbass', lane: lane({ 1: 110 }, '1'), len: 2 },
      chords: [{ inst: 'supersaw', lane: lane({ h: 80 }, 'h'), len: 3, voicing: 'wide' }],
      pump: 0,
    },
  },
}

// The off-beat hit is the loud one: on the beat the kick masks the hat (disco and house practice, as diskopop).
const HATS8 = lane({ x: 40, a: 72 }, 'x.a.x.a.x.a.x.a.')
const HATS16 = lane({ x: 50, g: 28 }, 'xgxgxgxgxgxgxgxg')
const PAD: ChordLane = { inst: 'supersaw', lane: lane({ h: 50 }, 'h'), len: 3.9, voicing: 'wide' }

const SYNTHPOP_VERSE: PartLanes = {
  drums: { kick: FOUR(108), clap: lane({ x: 88 }, '....x.......x...'), hat: HATS8 },
  bass: { inst: 'synthbass', lane: lane({ 1: 100, 8: 90 }, '..1...1...1...8.'), len: 0.3 },
  chords: [{ inst: 'epiano', lane: lane({ x: 76 }, 'x.....x.........'), len: 1.2 }],
  pump: 0.3,
}
const SYNTHPOP: FunStyle = {
  id: 'synthpop',
  history: [
    { code: 'written-research', date: '2026-12-09', task: 'Task 53', sources: ['docs/research/fun-dance-pop.md'] },
    { code: 'human-ear', date: '2026-12-09', task: 'Task 53', note: 'grooves picked by ear on the listening bench (app/demo/fun.html)' },
    { code: 'variations', date: '2026-12-13', task: 'Task 60', note: 'generated, scored and picked by ear' },
  ],
  dancepop: true,
  bpm: 124,
  voicing: 'ninth',
  parts: {
    verse: SYNTHPOP_VERSE,
    chorus: {
      drums: {
        kick: FOUR(116),
        clap: lane({ x: 100 }, '....x.......x...'),
        hatOpen: lane({ o: 85 }, '..o...o...o...o.'),
        shaker: lane({ a: 58, x: 36 }, 'axaxaxaxaxaxaxax'),
        crash: CRASH,
      },
      bass: { inst: 'synthbass', lane: lane({ 1: 108, 8: 96 }, '..1...1...1...8.'), len: 0.3 },
      chords: [
        { inst: 'pluck', lane: lane({ x: 85 }, '..x...x...x..x..'), len: 0.4, octave: 12 },
        { ...PAD, lane: lane({ h: 60 }, 'h') },
      ],
      pump: 0.5,
    },
    ...frame(SYNTHPOP_VERSE, PAD, SYNTHPOP_VERSE.bass),
  },
}

const FUTURE_VERSE: PartLanes = {
  drums: { kick: lane({ x: 108 }, 'x.........x.....'), clap: lane({ x: 95 }, '........x.......'), hat: HATS8 },
  bass: { inst: 'bass808', lane: lane({ 1: 100 }, '1.........1.....'), len: 1.6 },
  chords: [{ inst: 'pluck', lane: lane({ a: 72 }, 'a.a.a.a.a.a.a.a.'), len: 0.3, octave: 12, voicing: 'ninth' }],
  pump: 0.25,
}
const FUTURE: FunStyle = {
  id: 'futurebass',
  history: [
    { code: 'written-research', date: '2026-12-09', task: 'Task 53', sources: ['docs/research/fun-dance-pop.md'] },
    { code: 'human-ear', date: '2026-12-09', task: 'Task 53', note: 'grooves picked by ear on the listening bench (app/demo/fun.html)' },
    { code: 'variations', date: '2026-12-13', task: 'Task 60', note: 'generated, scored and picked by ear' },
  ],
  dancepop: true,
  bpm: 150,
  voicing: 'wide',
  parts: {
    verse: FUTURE_VERSE,
    chorus: {
      drums: {
        kick: lane({ x: 118 }, 'x.........x.....', 'x.........x..x..'),
        clap: lane({ x: 105 }, '........x.......'),
        snare: lane({ g: 50 }, '...............g'),
        hat: HATS16,
        crash: CRASH,
      },
      bass: { inst: 'bass808', lane: lane({ 1: 108 }, '1.........1.....'), len: 1.6 },
      chords: [{ inst: 'supersaw', lane: lane({ x: 95 }, 'x..x..x...x..x..', 'x..x..x...x.x.x.'), len: 0.5 }],
      pump: 0.55,
    },
    ...frame(FUTURE_VERSE, PAD, FUTURE_VERSE.bass),
  },
}

/** Song parts C and D start as A's and B's patterns (verse, chorus). */
const withFourParts = (style: FunStyle): FunStyle => ({
  ...style,
  parts: { ...style.parts, c: style.parts.c ?? style.parts.verse, d: style.parts.d ?? style.parts.chorus },
})

/** A lane with its first bar's syncopations as rare alternatives (lib/theory/rhythm.ts). */
function syncopated(l: Lane): Lane {
  if (l.real || l.fixed) return l
  const extra = syncopations(l.bars[0]).filter((s) => !l.alts?.some((a) => a.id === s.id)).map((s) => ({ ...s, weight: 1 }))
  return extra.length ? { ...l, alts: [...(l.alts ?? []), ...extra] } : l
}
/** Bass and chord lanes of the verse and chorus get syncopated alternatives. */
const withSyncopations = (style: FunStyle): FunStyle => {
  // Anticipation works in 16ths; a triplet grid (12/8) keeps its own patterns.
  if (style.grid === 3 || style.syncopate === false) return style
  const part = (p: PartLanes): PartLanes => ({
    ...p,
    bass: p.bass ? { ...p.bass, lane: syncopated(p.bass.lane) } : undefined,
    chords: p.chords.map((c) => ({ ...c, lane: syncopated(c.lane) })),
  })
  return { ...style, parts: { ...style.parts, verse: part(style.parts.verse), chorus: part(style.parts.chorus) } }
}

/** A style as written → as the arranger plays it: the syncopated alternatives, parts C and D. */
export const prepareStyle = (style: FunStyle): FunStyle => withFourParts(withSyncopations(style))

export const FUN_STYLES: FunStyle[] = [
  DISKO, EURO, SYNTHPOP, FUTURE, ...ACOUSTIC_STYLES, ...CHRISTMAS_STYLES,
  ...POPROCK_STYLES, ...JAZZ_STYLES, ...COUNTRYFOLK_STYLES, ...OLDTIME_STYLES, ...NORDIC_STYLES,
].map(prepareStyle)

// ---------- lanes → grooves ----------

const BASS_DEG: Record<string, string> = {
  1: '1', 2: '2', 4: '4', 6: '6', 8: '1+', 9: '2+', f: 'F', Q: 'Q', P: 'P', H: 'H', T: 'p', 7: 'm7', 5: '5', 3: '3', d: '1+', p: 'p', A: 'A', '<': 'A<', '>': 'A>', v: 'Av', '^': 'A^', D: 'AD',
}
const DEAD_NOTE_LEN = 0.06

type Feel = (beat: number) => number
const straight: Feel = (b) => b

/** The style's swing: off-beat 8ths (swing8) or 16ths (swing16) moved later. */
function feelOf(style: FunStyle): Feel {
  const { swing8, swing16 } = style
  if (!swing8 && !swing16) return straight
  return (b) => {
    const whole = Math.floor(b)
    const frac = Math.round((b - whole) * 4) / 4
    if (Math.abs(b - whole - frac) > 1e-6) return b
    if (swing8 && frac === 0.5) return whole + swing8
    if (swing16 && frac === 0.25) return whole + swing16 * 0.5
    if (swing16 && frac === 0.75) return whole + 0.5 + swing16 * 0.5
    return b
  }
}

/** Bars a lane plays over: its own bar list, repeated to the groove's length. */
function laneBars(l: Lane, bars: number, note: (ch: string, beat: number, vel: number) => GrooveNote | null, feel: Feel = straight, beats = 4): GrooveNote[][] {
  return Array.from({ length: bars }, (_, b) => {
    const s = l.bars[b % l.bars.length]
    const out: GrooveNote[] = []
    let held: { n: GrooveNote; at: number } | null = null
    for (let k = 0; k < s.length; k++) {
      // `_` holds the note before through this step (Task 146: a long note in a fill).
      if (s[k] === '_') {
        if (held) held.n.len = ((k + 1) * beats) / s.length - held.at
        continue
      }
      held = null
      const vel = velOf(l, s[k])
      if (!vel) continue
      const n = note(s[k], feel((k * beats) / s.length), vel)
      if (n) {
        out.push(n)
        held = { n, at: (k * beats) / s.length }
      }
    }
    return out
  })
}

/**
 * A line's note lengths by the bassists' rules (Articulation; pop.yaml bass.length): each note
 * against the gap to the next one (across the bar line too): long 95 % of it, short 45 % (an 8th
 * on the beat 35 %, off it 70 % with offbeatLonger), or `share`; a held note cut just before beat 2
 * or 4. A dead note stays as short as it is.
 */
function ringLengths(notes: GrooveNote[], art: Articulation, total: number): GrooveNote[] {
  const all = notes.map((n) => n.beat)
  return notes.map((n) => {
    if (n.len <= DEAD_NOTE_LEN) return n
    const next = all.find((x) => x > n.beat + 1e-6) ?? (all.length ? all[0] + total : n.beat + total)
    const gap = next - n.beat
    // The next root tied over the change: it rings on into the next chord, whose first hit is not struck.
    if (n.tie) return { ...n, len: gap + 1 }
    const inBeat = n.beat - Math.floor(n.beat)
    const share = art.share ?? (art.long ? 0.95 : art.offbeatLonger ? (inBeat < 1e-6 ? 0.35 : Math.abs(inBeat - 0.5) < 1e-6 ? 0.7 : 0.45) : 0.45)
    let len = gap * share
    if (art.snareGap) {
      // Beats 2 and 4 of the bar (1 and 3 counted from 0) that the note would ring over.
      const inBar = n.beat % 4
      const snare = [1, 3].map((x) => x - inBar).find((d) => d > 0.05 && d < len)
      if (snare !== undefined) len = snare - 0.05
    }
    return { ...n, len: Math.max(0.1, len) }
  })
}

/** A lane's bars with their note lengths (ringLengths over the bars as one loop). */
function articulate(bars: GrooveNote[][], art: Articulation, beats: number): GrooveNote[][] {
  const flat = ringLengths(bars.flatMap((notes, b) => notes.map((n) => ({ ...n, beat: b * beats + n.beat }))), art, bars.length * beats)
  let k = 0
  return bars.map((notes) => notes.map((n) => ({ ...n, len: flat[k++].len })))
}

/** The beats of a bar where the part's kick hits loud (not a ghost), in any of its bars. */
function kickBeats(part: PartLanes, beats: number): number[] {
  const kick = part.drums.akick ?? part.drums.kickRound ?? part.drums.kick ?? part.drums.lkick
  if (!kick) return []
  const at = new Set<number>()
  for (const bar of kick.bars) for (let k = 0; k < bar.length; k++) if (bar[k] !== '.' && bar[k] !== 'g') at.add((k * beats) / bar.length)
  return [...at]
}

/** A lane's patterns when it has alternatives: its own bars (a whole bar: `beats`) and the alts. */
function lanePatterns(l: Lane, note: (ch: string, beat: number, vel: number) => GrooveNote | null, feel: Feel = straight, beats = 4, grid = 4): Pattern[] | undefined {
  if (!l.alts?.length) return undefined
  const notes = (steps: string) => {
    const out: GrooveNote[] = []
    // A pattern longer than a bar (a two-bar riff, Task 113) is 16ths like the rest, not squeezed into one bar.
    const at = (k: number) => (steps.length > beats * grid ? k / grid : (k * beats) / Math.max(steps.length, beats * grid))
    let held: { n: GrooveNote; at: number } | null = null
    for (let k = 0; k < steps.length; k++) {
      // `_` holds the note before through this step (Task 146: a long note in a fill).
      if (steps[k] === '_') {
        if (held) held.n.len = at(k + 1) - held.at
        continue
      }
      held = null
      // A letter the lane's table lacks (an approach in a bass pattern) plays at its first velocity.
      const vel = velOf(l, steps[k])
      const n = vel ? note(steps[k], feel(at(k)), vel) : null
      if (n) {
        out.push(n)
        held = { n, at: at(k) }
      }
    }
    return out
  }
  // A pattern holding a drone letter (o, O) is a drone pattern: it plays only in a drone section (Task 119).
  const drone = (steps: string, label?: boolean) => (label || /[oO]/.test(steps) ? { drone: true } : {})
  const own = l.bars.map((steps, b) => ({ id: `bar${b}`, beats, weight: l.weight ?? 5, notes: notes(steps), ...drone(steps), ...(l.bars.length > 1 ? { ownBar: { index: b, of: l.bars.length } } : {}) }))
  return [...own, ...l.alts.map((a) => ({
    id: a.id, beats: a.steps.length / grid, weight: a.weight, mask: a.mask, band: a.band, bandWeight: a.bandWeight, ...drone(a.steps, a.drone), ...(a.phase ? { phase: a.phase } : {}),
    notes: a.lead ? notes(a.steps).map((n) => ({ ...n, lead: a.lead })) : notes(a.steps),
  }))]
}

const STILL = { vol: 0, skip: 0, time: 0 }
const lcm = (a: number, b: number): number => { const g = (x: number, y: number): number => (y ? g(y, x % y) : x); return (a * b) / g(a, b) }

/** Beats in one bar of a style (3/4 styles: 3). */
export const beatsOfStyle = (style: FunStyle): 2 | 3 | 4 => (style.time === '3/4' ? 3 : style.time === '2/4' || style.time === '6/8' ? 2 : 4)

/** One part of a style as a groove for the arranger (a bar of `beatsOfStyle`). */
export function partGroove(style: FunStyle, part: PartLanes): Groove {
  const lanes = [...Object.values(part.drums), ...(part.bass ? [part.bass.lane] : []), ...(part.lines ?? []).map((l) => l.lane), ...part.chords.map((c) => c.lane)]
  const bars = lanes.reduce((n, l) => lcm(n, l.bars.length), 1)
  const tracks: GrooveTrack[] = []
  const feel = feelOf(style)
  const B = beatsOfStyle(style)
  const G = style.grid ?? 4
  for (const [name, l] of Object.entries(part.drums) as [FunDrum, Lane][]) {
    // The family's own kit (lib/styles/kits.ts); the dance kit's names stay as they are.
    const fun = name === 'kick' && style.longKick ? 'kickLong' : kitHit(lookOf(style.id), name)
    const hit = (_: string, beat: number, vel: number) => ({ beat, len: 0, vel })
    tracks.push({ role: 'drums', drum: DRUM_OF[name] ?? (name as DrumName), fun, human: STILL, bars: laneBars(l, bars, hit, feel, B), patterns: lanePatterns(l, hit, feel, B, G) })
  }
  /** A line by the bass's letters: the bass itself, or a melodic line (Task 136). */
  const lineTrack = (b: LineLane, isBass: boolean): GrooveTrack => {
    const { inst, len } = b
    const level = isBass ? (style.bassLevel ?? 1) : 1
    const note = (ch: string, beat: number, vel: number) => ({ beat, vel: Math.round(vel * level), len: ch === 'd' ? DEAD_NOTE_LEN : len, deg: BASS_DEG[ch] ?? '1', ...(ch === 'T' ? { tie: true } : {}) })
    const lines = laneBars(b.lane, bars, note, feel, B)
    const art = b.articulation
    const patterns = lanePatterns(b.lane, note, feel, B, G)
    const accent = b.kickAccent ? { beats: kickBeats(part, B), by: b.kickAccent } : undefined
    return {
      role: 'bass', fun: inst, human: STILL,
      bars: art ? articulate(lines, art, B) : lines,
      patterns: art && patterns ? patterns.map((p) => ({ ...p, notes: ringLengths(p.notes, art, p.beats) })) : patterns,
      ...(accent?.beats.length ? { accent } : {}),
      ...(b.register ? { register: b.register } : {}),
      ...(b.second ? { second: b.second } : {}),
      ...(b.smooth ? { smooth: true } : {}),
      ...(style.variety ? { variety: true } : {}),
    }
  }
  if (part.bass) tracks.push(lineTrack(part.bass, true))
  for (const l of part.lines ?? []) tracks.push(lineTrack(l, false))
  for (const c of part.chords) {
    const note = (ch: string, beat: number, vel: number) => ({
      beat, vel, len: ch === 'o' || ch === 'O' ? (c.droneLen ?? c.len) : c.ring && ch !== 'g' ? RING : c.len,
      ...(ch === 'g' ? { light: true } : {}),
      ...(c.top ? { top: c.top } : {}),
      ...(ch === 'n' ? { next: true } : ch === 'N' ? { next: true, tie: true } : ch === 'a' ? { arp: true } : ch === 'h' ? { held: true } : ch === 't' ? { top: 1 } : {}),
      ...(ch === '2' ? { top: 2 } : ch === 'o' ? { drone: 'alone' as const } : ch === 'O' ? { drone: 'under' as const } : {}),
      ...(ch === 's' ? { shift: 1 } : ch === 'b' ? { shift: -1 } : {}),
    })
    const chordBars = laneBars(c.lane, bars, note, feel, B)
    const chordPatterns = lanePatterns(c.lane, note, feel, B, G)
    tracks.push({
      role: 'piano', fun: c.inst, voicing: c.voicing ?? style.voicing, ...(style.variety ? { variety: true } : {}), octave: c.octave, strum: c.strum, human: STILL, ...(c.guitar ? { guitar: true } : {}), ...(c.ringOut ? { ringOut: true } : {}), ...(c.sweep ? { sweep: c.sweep } : {}),
      ...(c.droneOctave ? { droneOctave: c.droneOctave } : {}),
      bars: c.ring ? chordBars.map((b) => ringChords(b, B, c.ring!)) : chordBars,
      patterns: c.ring && chordPatterns ? chordPatterns.map((p) => ({ ...p, notes: ringChords(p.notes, p.beats, c.ring!) })) : chordPatterns,
    })
  }
  const human = style.human
  return {
    source: `ours: lib/styles/fun.ts ${style.id}`, bars,
    tracks: human ? tracks.map((t) => (t.role === 'drums' ? t : { ...t, human })) : tracks,
    pump: part.pump,
    ...(style.drone ? { drone: part.drone ?? true } : {}),
    ...(style.beatMap ? { beatMap: style.beatMap } : {}),
  }
}

/** The mark of a chord hit that rings (ChordLane.ring), replaced by ringChords. */
const RING = -1

/**
 * Ringing chords (Task 121): each marked hit lasts `share` of the gap to the next hit (the last
 * one, to the next bar's or pattern's first hit), so the lengths follow the rhythm: in a polska's
 * 1 and 3 the first rings two beats, the second one.
 */
function ringChords(notes: GrooveNote[], beats: number, share: number): GrooveNote[] {
  const starts = [...new Set(notes.map((n) => n.beat))].sort((a, b) => a - b)
  return notes.map((n) => {
    if (n.len !== RING) return n
    const next = starts.find((s) => s > n.beat + 1e-6) ?? beats + (starts[0] ?? 0)
    // A held chord (h) lasts the whole gap: the bellows hold it to the next chord (Task 122).
    return { ...n, len: Math.max(0.1, (next - n.beat) * (n.held ? 0.98 : share)) }
  })
}

/** A style's variations for the arranger. */
export function funVariants(style: FunStyle): Variants {
  const g = (p: PartLanes) => partGroove(style, p)
  const { intro, verse, chorus, build, ending, c, d } = style.parts
  return {
    intro: g(intro), verse: g(verse), chorus: g(chorus), ending: g(ending),
    ...(build ? { build: g(build) } : {}),
    ...(c ? { partC: g(c) } : {}),
    ...(d ? { partD: g(d) } : {}),
  }
}
