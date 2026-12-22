/**
 * Valssi, Kehtolaulu, Polkka, Marssi, 6/8-marssi and Tuutulaulu 6/8 (Task 100): MMA's Waltz,
 * ArpeggioWaltz, Polka, March, 68March and Arpeggio68 grooves rewritten as lane styles from the
 * theory book (docs/theory-book/genres.yaml waltz, lullaby, polka, march, sixeight). The old-time
 * band: tuba or double bass on the "oom", accordion, brass or piano on the "pah". These keep their
 * beats where they are (no anticipations). Written by us, GPL-3.0-or-later; same ids as the MMA
 * styles they replace.
 */
import type { FunStyle, PartLanes } from './fun'
import { LEADS, endingPart, lane, withAlts } from './laneKit'
import { FROM_MMA_68, FROM_MMA_V1, TASK100_REWRITE, TASK127_IRISH_GUITAR, TASK135_WALTZ } from './history'
import { leadAlts, moveAlts } from './moves'

// ---------- Valssi: the old-time waltz (genres.yaml waltz) ----------
// ONE two three: the bass on 1, the root in one bar and the fifth in the next (Dummies' alternating
// bass); the chord on 2 and 3, the 3 lighter; brushes on 2 and 3 and a soft kick on 1 (drums.yaml
// waltz). The accordion joins in the chorus with the strings.

const WALTZ_BASS = withAlts(lane({ 1: 92, 5: 82 }, '1...........', '5...........'), [
  { id: 'r5', steps: '1.......5...', weight: 2 },
  ...moveAlts('1.......?...', { P: 2, H: 1, 5: 2 }),
])
// The spice (Task 135, feel.yaml waltz-spice): now and then a light upbeat on the and of 3 into the
// next 1, the 3 left out, or the chord broken into its notes; the plain pah-pah stays the likeliest.
const WALTZ_PAH = (v: number) =>
  withAlts(lane({ x: v, g: v - 10, a: v - 14 }, '....x...g...'), [
    { id: 'pahs', steps: '....x...x...', weight: 3 },
    { id: 'turn', steps: '....x...g.g.', weight: 2 },
    { id: 'no3', steps: '....x.......', weight: 1 },
    { id: 'broken', steps: '....a.a.a...', weight: 1 },
    ...leadAlts('....x...n...', LEADS),
  ])
const WALTZ_DRUMS = (v: number): PartLanes['drums'] => ({
  kickSoft: lane({ x: v }, 'x...........'),
  brush: lane({ x: v - 20, g: v - 32 }, '....x...g...'),
})
const VALSSI: FunStyle = {
  id: 'valssi',
  history: [FROM_MMA_V1, ...TASK100_REWRITE, TASK135_WALTZ],
  time: '3/4',
  bpm: 132,
  voicing: 'triad',
  syncopate: false,
  // The spinning wheel (Task 135, feel.yaml waltz-beats dance): beat 2 early, the Viennese way.
  beatMap: [0, 0.305, 0.67],
  human: { vol: 0.06, skip: 0, time: 0.02 },
  parts: {
    intro: { drums: WALTZ_DRUMS(48), bass: { inst: 'upright', lane: lane({ 1: 80 }, '1...........'), len: 0.9 }, chords: [{ inst: 'piano', lane: lane({ x: 50, g: 42 }, '....x...g...'), len: 0.4 }], pump: 0 },
    verse: {
      drums: WALTZ_DRUMS(58),
      bass: { inst: 'upright', lane: WALTZ_BASS, len: 0.9 },
      chords: [{ inst: 'piano', lane: WALTZ_PAH(60), len: 0.4 }],
      pump: 0,
    },
    chorus: {
      drums: { ...WALTZ_DRUMS(68), acrash: lane({ c: 56 }, 'c', '.', '.', '.') },
      bass: { inst: 'upright', lane: WALTZ_BASS, len: 0.9 },
      chords: [
        { inst: 'piano', lane: WALTZ_PAH(64), len: 0.4 },
        { inst: 'accordion', lane: WALTZ_PAH(58), len: 0.5 },
        { inst: 'strings', lane: lane({ h: 34 }, 'h'), len: 2.9 },
      ],
      pump: 0,
    },
    ending: endingPart('kickSoft', 'acrash', { inst: 'upright', lane: lane({ 1: 88 }, '1'), len: 3 }, [{ inst: 'piano', lane: lane({ x: 76 }, 'x'), len: 3 }, { inst: 'accordion', lane: lane({ x: 60 }, 'x'), len: 3 }]),
  },
}

// ---------- Kehtolaulu: the cradle song in 3 (genres.yaml lullaby) ----------
// The piano's constant broken chord in 8ths (Dummies: root, fifth, octave up and down), the bass a
// dotted half; no drums in the verse, a celesta's top note and held strings in the chorus.

const KEHTOLAULU: FunStyle = {
  id: 'kehtolaulu',
  history: [FROM_MMA_V1, ...TASK100_REWRITE],
  time: '3/4',
  bpm: 84,
  voicing: 'wide',
  syncopate: false,
  parts: {
    intro: { drums: {}, chords: [{ inst: 'piano', lane: lane({ a: 46 }, 'a.a.a.a.a.a.'), len: 1 }], pump: 0 },
    verse: {
      drums: {},
      bass: { inst: 'upright', lane: withAlts(lane({ 1: 78 }, '1...........'), [...moveAlts('1.......?...', { 5: 2, P: 1 })]), len: 2.7 },
      chords: [{ inst: 'piano', lane: withAlts(lane({ a: 52 }, 'a.a.a.a.a.a.'), [{ id: 'rock', steps: 'a.a.a.a.....', weight: 2 }, ...leadAlts('a.a.a.a.a.a.', LEADS)]), len: 1 }],
      pump: 0,
    },
    chorus: {
      drums: { kickSoft: lane({ x: 40 }, 'x...........') },
      bass: { inst: 'upright', lane: lane({ 1: 82 }, '1...........'), len: 2.7 },
      chords: [
        { inst: 'piano', lane: lane({ a: 56 }, 'a.a.a.a.a.a.'), len: 1 },
        { inst: 'celesta', lane: lane({ t: 44 }, 't.......t...'), len: 1.2, octave: 12 },
        { inst: 'strings', lane: lane({ h: 32 }, 'h'), len: 2.9 },
      ],
      pump: 0,
    },
    ending: endingPart(null, null, { inst: 'upright', lane: lane({ 1: 80 }, '1'), len: 3 }, [{ inst: 'piano', lane: lane({ x: 60 }, 'x'), len: 3 }, { inst: 'strings', lane: lane({ h: 40 }, 'h'), len: 3 }]),
  },
}

// ---------- Polkka: polka in 2/4 (genres.yaml polka) ----------
// A bar of 2/4 is 8 steps. Oom-pah: the tuba on both beats, root then fifth (the next bar root and
// third), the accordion's short chords on each off-beat 8th; the kick on the beats, the snare on
// the off-beats.

const POLKA_TUBA = withAlts(lane({ 1: 96, 5: 86, 3: 84 }, '1...5...', '1...3...'), [
  ...moveAlts('1...?...', { 5: 3, P: 2, H: 1 }),
])
const POLKA_DRUMS = (v: number): PartLanes['drums'] => ({
  akick: lane({ x: v }, 'x...x...'),
  asnare: lane({ x: v - 18 }, '..x...x.'),
  ahat: lane({ x: 40 }, 'x.x.x.x.'),
})
/**
 * The Irish backing guitar's polka strum (Task 127; Flynn Cohen's lesson, docs/web/folk-peghead-irish-polka.txt):
 * accents grouped 123-123-123-123-12-12 over two 2/4 bars (8ths of 16ths: steps 0, 3, 6, 9, 12, 14),
 * light strums between; a guitar (Task 123): shapes, the measured strum, choked strings.
 */
const POLKA_GUITAR = (x: number, g: number) => ({
  inst: 'steelgtr', lane: withAlts(lane({ x, g }, 'x.gxg.x.', 'gxg.x.x.'), [{ id: 'plain', steps: 'x.g.x.g.', weight: 2 }]), len: 0.2, ring: 0.9, guitar: true,
})
const POLKKA: FunStyle = {
  id: 'polkka',
  history: [FROM_MMA_V1, ...TASK100_REWRITE, TASK127_IRISH_GUITAR],
  time: '2/4',
  bpm: 116,
  voicing: 'triad',
  syncopate: false,
  parts: {
    intro: { drums: { asnare: lane({ x: 56 }, '..x...x.') }, bass: { inst: 'tuba', lane: lane({ 1: 86, 5: 78 }, '1...5...'), len: 0.4 }, chords: [{ inst: 'accordion', lane: lane({ x: 56 }, '..x...x.'), len: 0.2 }], pump: 0 },
    verse: {
      drums: POLKA_DRUMS(80),
      bass: { inst: 'tuba', lane: POLKA_TUBA, len: 0.4 },
      chords: [{ inst: 'accordion', lane: withAlts(lane({ x: 62 }, '..x...x.'), [...leadAlts('..x...n.', LEADS)]), len: 0.2 }, POLKA_GUITAR(58, 36)],
      pump: 0,
    },
    chorus: {
      drums: { ...POLKA_DRUMS(90), acrash: lane({ c: 62 }, 'c', '.', '.', '.') },
      bass: { inst: 'tuba', lane: POLKA_TUBA, len: 0.4 },
      chords: [
        { inst: 'accordion', lane: withAlts(lane({ x: 70 }, '..x...x.'), [...leadAlts('..x...n.', LEADS)]), len: 0.2 },
        { inst: 'piano', lane: lane({ x: 58 }, '..x...x.'), len: 0.2, octave: 12 },
        { inst: 'clarinet', lane: lane({ t: 50 }, 't...t...'), len: 0.8, octave: 12 },
        POLKA_GUITAR(62, 38),
      ],
      pump: 0,
    },
    ending: endingPart('akick', 'acrash', { inst: 'tuba', lane: lane({ 1: 90 }, '1'), len: 2 }, [{ inst: 'accordion', lane: lane({ x: 76 }, 'x'), len: 0.5 }], 2),
  },
}

// ---------- Marssi: march in 2/4 (genres.yaml march) ----------
// The bass drum on both beats, the snare's 8ths with the second beat accented and a 16th pickup
// into the next bar (Soundbrenner: "and a ONE"), a crash every other bar in the chorus; the tuba
// alternating root and fifth; brass and piano on the off-beats (the "pah"); a clarinet holds the
// melody's top note.

const MARCH_TUBA = withAlts(lane({ 1: 98, 5: 88 }, '1...5...'), [...moveAlts('1...?...', { 5: 3, P: 2, H: 1 })])
const MARCH_DRUMS = (v: number): PartLanes['drums'] => ({
  akick: lane({ x: v }, 'x...x...'),
  asnare: lane({ x: v - 20, a: v - 4, g: v - 36 }, 'x.g.a.g.', 'x.g.a.gg'),
})
const MARSSI: FunStyle = {
  id: 'marssi',
  history: [FROM_MMA_V1, ...TASK100_REWRITE],
  time: '2/4',
  bpm: 112,
  voicing: 'triad',
  syncopate: false,
  parts: {
    intro: { drums: { asnare: lane({ x: 70, a: 86, g: 50 }, 'x.g.a.g.', 'x.g.a.gg') }, chords: [], pump: 0 },
    verse: {
      drums: MARCH_DRUMS(90),
      bass: { inst: 'tuba', lane: MARCH_TUBA, len: 0.45 },
      chords: [{ inst: 'brass', lane: withAlts(lane({ x: 60 }, '..x...x.'), [...leadAlts('..x...n.', LEADS)]), len: 0.2 }],
      pump: 0,
    },
    chorus: {
      drums: { ...MARCH_DRUMS(100), acrash: lane({ c: 70 }, 'c', '.') },
      bass: { inst: 'tuba', lane: MARCH_TUBA, len: 0.45 },
      chords: [
        { inst: 'brass', lane: withAlts(lane({ x: 68 }, '..x...x.'), [...leadAlts('..x...n.', LEADS)]), len: 0.2 },
        { inst: 'piano', lane: lane({ x: 56 }, '..x...x.'), len: 0.2 },
        { inst: 'clarinet', lane: lane({ t: 52 }, 't'), len: 1.9, octave: 12 },
      ],
      pump: 0,
    },
    ending: endingPart('akick', 'acrash', { inst: 'tuba', lane: lane({ 1: 96 }, '1'), len: 2 }, [{ inst: 'brass', lane: lane({ x: 84 }, 'x'), len: 2 }], 2),
  },
}

// ---------- 6/8-marssi: the quick march in 6/8 (genres.yaml march, sixeight) ----------
// ONE la li TWO la li: the bass drum on both groups, the snare on the groups and their third 8ths
// with a roll into the next bar now and then; the tuba root and fifth; the brass "pah" on each
// group's third 8th.

const MARSSI68: FunStyle = {
  id: 'marssi68',
  history: [FROM_MMA_68, ...TASK100_REWRITE],
  time: '6/8',
  grid: 3,
  bpm: 112,
  voicing: 'triad',
  syncopate: false,
  parts: {
    intro: { drums: { asnare: lane({ x: 74, g: 50 }, 'x.gx.g') }, chords: [], pump: 0 },
    verse: {
      drums: { akick: lane({ x: 90 }, 'x..x..'), asnare: withAlts(lane({ x: 76, g: 50 }, 'x.gx.g'), [{ id: 'roll', steps: 'x.gxgg', weight: 1 }]) },
      bass: { inst: 'tuba', lane: withAlts(lane({ 1: 98, 5: 88 }, '1..5..'), [...moveAlts('1..?..', { 5: 3, P: 2 })]), len: 0.45 },
      chords: [{ inst: 'brass', lane: withAlts(lane({ x: 62 }, '..x..x'), [...leadAlts('..x..n', LEADS)]), len: 0.2 }],
      pump: 0,
    },
    chorus: {
      drums: { akick: lane({ x: 100 }, 'x..x..'), asnare: lane({ x: 86, g: 56 }, 'x.gx.g', 'x.gxgg'), acrash: lane({ c: 70 }, 'c', '.') },
      bass: { inst: 'tuba', lane: withAlts(lane({ 1: 100, 5: 90 }, '1..5..'), [...moveAlts('1..?..', { 5: 3, P: 2 })]), len: 0.45 },
      chords: [
        { inst: 'brass', lane: withAlts(lane({ x: 70 }, '..x..x'), [...leadAlts('..x..n', LEADS)]), len: 0.2 },
        { inst: 'clarinet', lane: lane({ t: 52 }, 't'), len: 1.9, octave: 12 },
      ],
      pump: 0,
    },
    ending: endingPart('akick', 'acrash', { inst: 'tuba', lane: lane({ 1: 96 }, '1'), len: 2 }, [{ inst: 'brass', lane: lane({ x: 84 }, 'x'), len: 2 }], 2),
  },
}

// ---------- Tuutulaulu 6/8: the lullaby in 6/8 (genres.yaml lullaby, sixeight) ----------
// The piano's broken chord in six 8ths, the bass a dotted quarter on each group (root, then root
// or fifth), a celesta and held strings in the chorus, a soft kick and a brush on the second group.

const TUUTU68: FunStyle = {
  id: 'tuutu68',
  history: [FROM_MMA_68, ...TASK100_REWRITE],
  time: '6/8',
  grid: 3,
  bpm: 54,
  voicing: 'wide',
  syncopate: false,
  parts: {
    intro: { drums: {}, chords: [{ inst: 'piano', lane: lane({ a: 46 }, 'aaaaaa'), len: 0.9 }], pump: 0 },
    verse: {
      drums: {},
      bass: { inst: 'upright', lane: withAlts(lane({ 1: 80, 5: 70 }, '1..5..'), [{ id: 'held', steps: '1.....', weight: 2 }, ...moveAlts('1..?..', { 5: 2, 1: 1 })]), len: 1.4 },
      chords: [{ inst: 'piano', lane: withAlts(lane({ a: 52 }, 'aaaaaa'), [{ id: 'groups', steps: 'a..a..', weight: 2 }, ...leadAlts('aaaaaa', LEADS)]), len: 0.9 }],
      pump: 0,
    },
    chorus: {
      drums: { kickSoft: lane({ x: 44 }, 'x.....'), brush: lane({ x: 30 }, '...x..') },
      bass: { inst: 'upright', lane: lane({ 1: 84, 5: 74 }, '1..5..'), len: 1.4 },
      chords: [
        { inst: 'piano', lane: lane({ a: 56 }, 'aaaaaa'), len: 0.9 },
        { inst: 'celesta', lane: lane({ t: 42 }, 't.....'), len: 1.4, octave: 12 },
        { inst: 'strings', lane: lane({ h: 32 }, 'h'), len: 1.9 },
      ],
      pump: 0,
    },
    ending: endingPart(null, null, { inst: 'upright', lane: lane({ 1: 80 }, '1'), len: 2 }, [{ inst: 'piano', lane: lane({ x: 60 }, 'x'), len: 2 }, { inst: 'strings', lane: lane({ h: 40 }, 'h'), len: 2 }], 2),
  },
}

export const OLDTIME_STYLES: FunStyle[] = [VALSSI, KEHTOLAULU, POLKKA, MARSSI, MARSSI68, TUUTU68]
