/**
 * The Nordic dances (Task 100): Pelimannivalssi, Hidasvalssi, Polska, Sottiisi and Jenkka, first
 * written as one-bar cards (docs/patterns/recommended.md § Cards — Nordic dance patterns), now lane
 * styles from the theory book (docs/theory-book/genres.yaml nordic, waltz; drums.yaml waltz and
 * folk). The band is the user's taste in Nordic folk (Väsen, Frigg, Ale Möller; no fiddle): an
 * acoustic guitar, a mandolin, an accordion and a double bass, a flute in the chorus. The card's
 * rules stay: long against staccato matters, chords and bass. Written by us, GPL-3.0-or-later.
 */
import type { FunStyle, PartLanes } from './fun'
import type { StyleId } from './styles'
import { LEADS, endingPart, lane, withAlts } from './laneKit'
import { leadAlts, moveAlts } from './moves'
import type { HistoryStep } from './history'
import { TASK100_REWRITE, TASK119_POLSKA_DRONE, TASK120_POLSKA_SOUND, TASK127_IRISH_GUITAR, TASK135_WALTZ } from './history'

const FROM_CARD: HistoryStep = { code: 'from-card', date: '2026-12-06', task: 'Task 14', note: 'the Nordic dance cards', sources: ['docs/patterns/recommended.md'] }

// ---------- Pelimannivalssi: the fiddlers' waltz ----------
// Card: the bass held on 1, short soft chords on 2 and 3; the bass alternates root and fifth per
// bar (genres.yaml waltz). The guitar's "pah"s, an accordion's in the chorus and a mandolin's 8ths.

const PV_BASS = withAlts(lane({ 1: 92, 5: 82 }, '1...........', '5...........'), [...moveAlts('1.......?...', { P: 2, H: 1, 5: 2 })])

/**
 * The guitar (Task 135, the user: "pelimannivalssi would need this new guitar style there"): a
 * guitar's shapes and strum as in Polska (Task 123), strums on 2 and 3 ringing with the rhythm, the
 * 3 lighter. The spice now and then (feel.yaml waltz-spice): a light upstroke on the and of 3 into
 * the next 1, the 3 left out so the 2 rings, a light push on the and of 2. Velocities x 0.92 for
 * the guitar's six strings, the light strums x 0.75 more (Polska's levels).
 */
const PV_GUITAR = (x: number, g: number) => ({
  inst: 'steelgtr',
  lane: withAlts(lane({ x: Math.round(x * 0.92), g: Math.round(g * 0.92 * 0.75) }, '....x...g...'), [
    { id: 'turn', steps: '....x...x.g.', weight: 2 },
    { id: 'no3', steps: '....x.......', weight: 1 },
    { id: 'push', steps: '....x.g.x...', weight: 1 },
    ...leadAlts('....x...n...', LEADS),
  ]),
  len: 0.3, ring: 0.9, guitar: true,
})
/** The mandolin's double stops on 2 and 3, as in Polska (no running 8ths), a pickup now and then. */
const PV_MANDOLIN = withAlts(lane({ 2: 42 }, '....2...2...'), [{ id: 'pickup', steps: '....2...2.2.', weight: 2 }])

const PELIMANNIVALSSI: FunStyle = {
  id: 'pelimannivalssi',
  history: [FROM_CARD, ...TASK100_REWRITE, TASK135_WALTZ],
  time: '3/4',
  bpm: 92,
  voicing: 'triad',
  syncopate: false,
  // The spinning wheel (Task 135, feel.yaml waltz-beats dance): beat 2 early; a player's small
  // unevenness as in Polska.
  beatMap: [0, 0.305, 0.67],
  human: { vol: 0.08, skip: 0, time: 0.025 },
  parts: {
    intro: { drums: {}, bass: { inst: 'upright', lane: lane({ 1: 80 }, '1...........'), len: 1.6 }, chords: [{ inst: 'steelgtr', lane: lane({ x: 46, g: 32 }, '....x...g...'), len: 0.3, ring: 0.9, guitar: true }], pump: 0 },
    verse: {
      drums: { hatPedal: lane({ x: 34 }, '....x...x...') },
      bass: { inst: 'upright', lane: PV_BASS, len: 1.6 },
      chords: [PV_GUITAR(58, 50)],
      pump: 0,
    },
    chorus: {
      drums: { kickSoft: lane({ x: 50 }, 'x...........'), brush: lane({ x: 36, g: 26 }, '....x...g...') },
      bass: { inst: 'upright', lane: PV_BASS, len: 1.6 },
      chords: [
        PV_GUITAR(62, 52),
        { inst: 'accordion', lane: withAlts(lane({ x: 56, g: 48 }, '....x...g...'), [...leadAlts('....x...n...', LEADS)]), len: 0.35 },
        { inst: 'mandolin', lane: PV_MANDOLIN, len: 0.2, octave: 12 },
      ],
      pump: 0,
    },
    ending: endingPart('kickSoft', null, { inst: 'upright', lane: lane({ 1: 84 }, '1'), len: 3 }, [{ inst: 'steelgtr', lane: lane({ x: 70 }, 'x'), len: 3 }, { inst: 'accordion', lane: lane({ x: 56 }, 'x'), len: 3 }]),
  },
}

// ---------- Hidasvalssi: the slow waltz ----------
// Card: the calm part, one long chord through the bar (harmonium-like), the bass held. The
// accordion holds, the guitar picks the chord in 8ths; the flute's top note in the chorus.

const HIDASVALSSI: FunStyle = {
  id: 'hidasvalssi',
  history: [FROM_CARD, ...TASK100_REWRITE, TASK135_WALTZ],
  time: '3/4',
  bpm: 80,
  voicing: 'seventh',
  syncopate: false,
  // A slow waltz leans less (Task 135, feel.yaml waltz-beats slow).
  beatMap: [0, 0.315, 0.665],
  human: { vol: 0.06, skip: 0, time: 0.02 },
  parts: {
    intro: { drums: {}, chords: [{ inst: 'accordion', lane: lane({ h: 40 }, 'h'), len: 2.9 }], pump: 0 },
    verse: {
      drums: {},
      bass: { inst: 'upright', lane: withAlts(lane({ 1: 84, 5: 74 }, '1...........', '5...........'), [...moveAlts('1.......?...', { 5: 2, P: 2 })]), len: 2.7 },
      chords: [
        { inst: 'accordion', lane: lane({ h: 42 }, 'h'), len: 2.9 },
        { inst: 'steelgtr', lane: withAlts(lane({ a: 48 }, 'a.a.a.a.a.a.'), [{ id: 'rest-on-3', steps: 'a.a.a.a.a...', weight: 2 }, ...leadAlts('a.a.a.a.a.a.', LEADS)]), len: 0.8 },
      ],
      pump: 0,
    },
    chorus: {
      drums: { kickSoft: lane({ x: 44 }, 'x...........'), brush: lane({ x: 28 }, '....x...x...') },
      bass: { inst: 'upright', lane: lane({ 1: 88, 5: 78 }, '1...........', '5...........'), len: 2.7 },
      chords: [
        { inst: 'accordion', lane: lane({ h: 48 }, 'h'), len: 2.9 },
        { inst: 'steelgtr', lane: lane({ a: 52 }, 'a.a.a.a.a.a.'), len: 0.8 },
        { inst: 'flute', lane: lane({ t: 44 }, 't...........'), len: 2.6, octave: 12 },
      ],
      pump: 0,
    },
    ending: endingPart(null, null, { inst: 'upright', lane: lane({ 1: 80 }, '1'), len: 3 }, [{ inst: 'accordion', lane: lane({ h: 50 }, 'h'), len: 3 }]),
  },
}

// ---------- Polska ----------
// The user's polska (2026-12-19, docs/theory-book/genres.yaml nordic.polska): beats 1 and 3 are
// almost always the main beats; a part's last chord ends on 1 and 2; variations decorate, a light
// 2 (g) or a pickup before the next 1. Notes ring with the rhythm (ChordLane.ring): beat 1 rings
// into 3, beat 3 into the next bar, a decoration is short.
// Task 119 (docs/research/folk-patterns.md § 3b): drone sections, about one A or B part in five,
// where the guitar, the accordion and the mandolin play over the key's 1 and 5 (letters o, O;
// docs/theory-book/harmony.yaml drone). A chord that clashes with the drone is played plain.
// One bar is 12 steps, four a beat: beat 1 at step 0, beat 2 at 4, beat 3 at 8.

/** A part's last chord ends on 1 and 2 (always: weight 9), for a one-bar and a two-bar chord. */
const ENDS = (hit: string) => [
  { id: 'end', steps: `${hit}...${hit}.......`, weight: 9, mask: { phrase: ['last' as const] } },
  { id: 'end2', steps: `${hit}.......${hit}...${hit}...${hit}.......`, weight: 9, mask: { phrase: ['last' as const] } },
]
/** The decorations of 1 and 3: a light 2, a pickup before the next 1. */
const DECORATIONS = (hit: string) => [
  { id: 'light2', steps: `${hit}...g...${hit}...`, weight: 2 },
  { id: 'pickup', steps: `${hit}.......${hit}.g.`, weight: 2 },
]

const POLSKA_BASS = withAlts(lane({ 1: 92, 5: 84 }, '1.......5...'), [
  ...moveAlts('1.......?...', { 5: 3, P: 1, H: 1 }),
  { id: 'end', steps: '1...5.......', weight: 9, mask: { phrase: ['last'] } },
])

/**
 * The guitar on 1 and 3, strummed and ringing; in the drone sections the low open strings ring (O:
 * the drone with the chord's top two notes; o: the drone alone).
 */
const POLSKA_GUITAR = (x: number, g: number) => withAlts(lane({ x, g, o: x, O: x + 4 }, 'x.......x...'), [
  ...DECORATIONS('x'),
  ...leadAlts('x.......x...', LEADS),
  ...ENDS('x'),
  { id: 'ring', steps: 'O.......o...', weight: 6 },
  { id: 'pulse', steps: 'O...o...O...', weight: 2 },
])
// A guitar (Task 123): guitar chord shapes, a hand's strum, the next strum chokes the strings; the
// hits ring with the rhythm (Task 121). Five or six strings sum about 3 dB over the old three:
// the velocities were x 0.8, then x 0.92 ("guitar is a bit more silent", about +2 dB, 2026-12-19).
// The callers' numbers stay the old ones.
// The light strums (g) x 0.75 more, about 4 dB (the user 2026-12-19: "polska needs more silent strums, and main beats are fine").
const GUITAR = (x: number, g: number) => ({ inst: 'steelgtr', lane: POLSKA_GUITAR(Math.round(x * 0.92), Math.round(g * 0.92 * 0.75)), len: 0.3, ring: 0.9, droneLen: 1.6, guitar: true })

/**
 * The accordion over the drone (Task 122, the user: "silent chords full length, one chord in a
 * bar, voicing so that the movement of notes stays minimal"): a soft held chord (h) through the
 * bar, voiced into each change by the voice-leading theory (lib/theory/voicing.ts): keep the
 * common notes or move to the nearest; one pattern per chord change (leadAlts), all labelled drone.
 */
const ACCORDION_DRONE = [
  { id: 'drone-held', steps: 'h...........', weight: 4, lead: 'common' as const, drone: true },
  ...leadAlts('h...........', { common: 3, near: 2 }, 'drone').map((p) => ({ ...p, drone: true })),
]

/** The accordion's komp on the polska's 1 and 3 (the bellows breathe a little between: ring 0.8). */
// The accordion only colours (the user 2026-12-19: "the guitar being the pulse and bass"): about
// 6 dB under its first levels (velocity x 0.63; loudness goes with velocity^1.5, lib/audio/funBand.ts),
// and in the verse 3 dB more ("on verse make accordion bit quieter": x 0.79).
const ACCORDION_KOMP = withAlts(lane({ g: 15, x: 21, h: 15 }, 'x.......x...'), [
  ...DECORATIONS('x'),
  ...ENDS('x'),
  ...ACCORDION_DRONE,
])

/**
 * The mandolin's double stops (letter 2, the chord's top two notes), chopped short on 1 and 3,
 * a third stop on 2 or a pickup as decoration; in a drone section the low string drones under them.
 */
const MANDOLIN = withAlts(lane({ 2: 46, o: 40 }, '2.......2...'), [
  { id: 'light2', steps: '2...2...2...', weight: 2 },
  { id: 'pickup', steps: '2.......2.2.', weight: 2 },
  ...ENDS('2'),
  { id: 'drone-stops', steps: 'o.......2...', weight: 5 },
])

const POLSKA: FunStyle = {
  id: 'polska',
  history: [FROM_CARD, ...TASK100_REWRITE, TASK119_POLSKA_DRONE, TASK120_POLSKA_SOUND],
  time: '3/4',
  bpm: 110,
  voicing: 'triad',
  syncopate: false,
  drone: true,
  // Half of the measured unevenness of real polska playing (1,409 bars, the Melodic Beat dataset:
  // beat 1 0.287, beat 2 0.368, beat 3 0.344 of the bar), between even and measured: beat 2 and 3
  // come a little early (docs/theory-book/feel.yaml polska-beats).
  beatMap: [0, 0.31, 0.66],
  // A player: up to 0.025 beats late (about 14 ms), 8 % louder or softer.
  human: { vol: 0.08, skip: 0, time: 0.025 },
  parts: {
    // The opening round on a drone (the arranging book): the bass holds the drone root, the guitar
    // rings the open strings, the accordion's bellows hold the drone.
    intro: {
      drums: {},
      bass: { inst: 'upright', lane: lane({ 1: 82, 5: 76 }, '1.......5...'), len: 1.4 },
      chords: [
        { inst: 'steelgtr', lane: lane({ o: 57, O: 61 }, 'O.......o...'), len: 0.7, droneLen: 1.6, guitar: true },
        // Soft held chords over the bass's drone, one a bar, the nearest voicing (Task 122).
        { inst: 'accordion', lane: lane({ h: 19 }, 'h...........'), len: 2.9 },
      ],
      pump: 0,
      drone: 'always',
    },
    verse: {
      drums: { kickSoft: lane({ x: 46 }, 'x.......x...') },
      bass: { inst: 'upright', lane: POLSKA_BASS, len: 1.4 },
      chords: [
        GUITAR(66, 46),
        { inst: 'accordion', lane: ACCORDION_KOMP, len: 0.3, ring: 0.8 },
      ],
      pump: 0,
    },
    chorus: {
      drums: { kickSoft: lane({ x: 54 }, 'x.......x...'), brush: lane({ x: 30 }, '....x.......') },
      bass: { inst: 'upright', lane: POLSKA_BASS, len: 1.4 },
      chords: [
        GUITAR(70, 50),
        { inst: 'mandolin', lane: MANDOLIN, len: 0.2, droneLen: 0.6, octave: 12 },
        // The bellows hold the chord; in a drone section the drone with the chord's top two notes.
        // The bellows hold the chord; over a drone the same, voiced into each change (Task 122).
        { inst: 'accordion', lane: withAlts(lane({ h: 23 }, 'h'), ACCORDION_DRONE), len: 2.9 },
      ],
      pump: 0,
    },
    ending: endingPart('kickSoft', null, { inst: 'upright', lane: lane({ 1: 86 }, '1'), len: 3 }, [{ inst: 'steelgtr', lane: lane({ x: 72 }, 'x'), len: 3 }]),
  },
}

// ---------- Sottiisi and Jenkka (schottische) ----------
// Card: bouncy and staccato; the bass on 1 and 3 (root, then fifth), the chords on 2 and 4 with a
// soft pickup before 4. Jenkka: the same shape, faster and crisper (shorter notes, no pickup).

const SCHOTTIS = (id: 'sottiisi' | 'jenkka', bpm: number, pickup: boolean, len: number): FunStyle => {
  const chord = pickup ? '....x.....g.x...' : '....x.......x...'
  const bass = withAlts(lane({ 1: 94, 5: 84 }, '1.......5.......'), [
    { id: 'h2', steps: '1.......', weight: 5 },
    ...moveAlts('1.......5...?...', { 1: 2, 5: 1, P: 2 }),
  ])
  const drums = (v: number): PartLanes['drums'] => ({ kickSoft: lane({ x: v }, 'x.......x.......'), brush: lane({ x: v - 18 }, '....x.......x...') })
  // The Irish backing guitar (Task 127; docs/web/folk-peghead-irish-*.txt), a guitar (Task 123):
  // Sottiisi the reel's running 8ths, accented on 2 and 4 where the schottische's chords are;
  // Jenkka, faster, the polka's 123-123-123-123-12-12 accents in one bar.
  const strum = pickup ? 'g.g.x.g.g.g.x.g.' : 'x.gxg.x.gxg.x.x.'
  const guitar = (x: number, g: number) => ({ inst: 'steelgtr', lane: withAlts(lane({ x, g }, strum), [{ id: 'plain', steps: 'g...x...g...x...', weight: 2 }]), len: 0.2, ring: 0.9, guitar: true })
  return {
    id,
    history: [FROM_CARD, ...TASK100_REWRITE, TASK127_IRISH_GUITAR],
    bpm,
    voicing: 'triad',
    syncopate: false,
    parts: {
      intro: { drums: {}, bass: { inst: 'upright', lane: lane({ 1: 82, 5: 76 }, '1.......5.......'), len: len * 2 }, chords: [{ inst: 'accordion', lane: lane({ x: 50, g: 40 }, chord), len }], pump: 0 },
      verse: {
        drums: drums(56),
        bass: { inst: 'upright', lane: bass, len: len * 2 },
        chords: [{ inst: 'accordion', lane: withAlts(lane({ x: 62, g: 46 }, chord), [...leadAlts(chord.slice(0, 14) + 'n.', LEADS)]), len }, guitar(56, 34)],
        pump: 0,
      },
      chorus: {
        drums: drums(66),
        bass: { inst: 'upright', lane: bass, len: len * 2 },
        chords: [
          { inst: 'accordion', lane: lane({ x: 68, g: 50 }, chord), len },
          guitar(60, 36),
          { inst: 'mandolin', lane: lane({ a: 46 }, 'a.a.a.a.a.a.a.a.'), len: 0.15, octave: 12 },
        ],
        pump: 0,
      },
      ending: endingPart('kickSoft', null, { inst: 'upright', lane: lane({ 1: 86 }, '1'), len: 2 }, [{ inst: 'accordion', lane: lane({ x: 70 }, 'x'), len: 2 }], 2),
    },
  }
}

export const NORDIC_STYLES: FunStyle[] = [PELIMANNIVALSSI, HIDASVALSSI, POLSKA, SCHOTTIS('sottiisi', 146, true, 0.35), SCHOTTIS('jenkka', 160, false, 0.22)]

/** The Nordic dances' ids: their pads get the Nordic family's colour (styles.ts familyOf). */
export const NORDIC_IDS = new Set<StyleId>(NORDIC_STYLES.map((s) => s.id))
