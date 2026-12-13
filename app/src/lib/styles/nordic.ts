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
import { TASK100_REWRITE } from './history'

const FROM_CARD: HistoryStep = { code: 'from-card', date: '2026-12-06', task: 'Task 14', note: 'the Nordic dance cards', sources: ['docs/patterns/recommended.md'] }

// ---------- Pelimannivalssi: the fiddlers' waltz ----------
// Card: the bass held on 1, short soft chords on 2 and 3; the bass alternates root and fifth per
// bar (genres.yaml waltz). The guitar's "pah"s, an accordion's in the chorus and a mandolin's 8ths.

const PV_BASS = withAlts(lane({ 1: 92, 5: 82 }, '1...........', '5...........'), [...moveAlts('1.......?...', { P: 2, H: 1, 5: 2 })])
const PELIMANNIVALSSI: FunStyle = {
  id: 'pelimannivalssi',
  history: [FROM_CARD, ...TASK100_REWRITE],
  time: '3/4',
  bpm: 92,
  voicing: 'triad',
  syncopate: false,
  parts: {
    intro: { drums: {}, bass: { inst: 'upright', lane: lane({ 1: 80 }, '1...........'), len: 1.6 }, chords: [{ inst: 'steelgtr', lane: lane({ x: 50 }, '....x...x...'), len: 0.35, top: 3 }], pump: 0 },
    verse: {
      drums: { hatPedal: lane({ x: 34 }, '....x...x...') },
      bass: { inst: 'upright', lane: PV_BASS, len: 1.6 },
      chords: [{ inst: 'steelgtr', lane: withAlts(lane({ x: 58, g: 50 }, '....x...g...'), [...leadAlts('....x...n...', LEADS)]), len: 0.35, top: 3 }],
      pump: 0,
    },
    chorus: {
      drums: { kickSoft: lane({ x: 50 }, 'x...........'), brush: lane({ x: 36, g: 26 }, '....x...g...') },
      bass: { inst: 'upright', lane: PV_BASS, len: 1.6 },
      chords: [
        { inst: 'steelgtr', lane: lane({ x: 62, g: 52 }, '....x...g...'), len: 0.35, top: 3 },
        { inst: 'accordion', lane: withAlts(lane({ x: 56, g: 48 }, '....x...g...'), [...leadAlts('....x...n...', LEADS)]), len: 0.35 },
        { inst: 'mandolin', lane: lane({ a: 44 }, 'a.a.a.a.a.a.'), len: 0.2, octave: 12 },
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
  history: [FROM_CARD, ...TASK100_REWRITE],
  time: '3/4',
  bpm: 80,
  voicing: 'seventh',
  syncopate: false,
  parts: {
    intro: { drums: {}, chords: [{ inst: 'accordion', lane: lane({ h: 40 }, 'h'), len: 2.9 }], pump: 0 },
    verse: {
      drums: {},
      bass: { inst: 'upright', lane: withAlts(lane({ 1: 84, 5: 74 }, '1...........', '5...........'), [...moveAlts('1.......?...', { 5: 2, P: 2 })]), len: 2.7 },
      chords: [
        { inst: 'accordion', lane: lane({ h: 42 }, 'h'), len: 2.9 },
        { inst: 'steelgtr', lane: withAlts(lane({ a: 48 }, 'a.a.a.a.a.a.'), [...leadAlts('a.a.a.a.a.a.', LEADS)]), len: 0.8 },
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
// Card: not a waltz: 1 and 3 lifted, 2 light; the root held, a short fifth on 3. The guitar's
// chord on 2 is light; the mandolin's 16ths in the chorus give the polska's run (Väsen's drive).

const POLSKA_BASS = withAlts(lane({ 1: 92, 5: 84 }, '1.......5...'), [...moveAlts('1.......?...', { 5: 3, P: 1, H: 1 })])
const POLSKA: FunStyle = {
  id: 'polska',
  history: [FROM_CARD, ...TASK100_REWRITE],
  time: '3/4',
  bpm: 110,
  voicing: 'triad',
  syncopate: false,
  parts: {
    intro: { drums: {}, bass: { inst: 'upright', lane: lane({ 1: 82, 5: 76 }, '1.......5...'), len: 1.4 }, chords: [], pump: 0 },
    verse: {
      drums: { kickSoft: lane({ x: 46 }, 'x.......x...') },
      bass: { inst: 'upright', lane: POLSKA_BASS, len: 1.4 },
      chords: [{ inst: 'steelgtr', lane: withAlts(lane({ x: 66, g: 46 }, 'x...g...x...'), [{ id: 'two', steps: '....g.......', weight: 2 }, ...leadAlts('x...g...n...', LEADS)]), len: 0.3 }],
      pump: 0,
    },
    chorus: {
      drums: { kickSoft: lane({ x: 54 }, 'x.......x...'), brush: lane({ x: 30 }, '....x.......') },
      bass: { inst: 'upright', lane: POLSKA_BASS, len: 1.4 },
      chords: [
        { inst: 'steelgtr', lane: lane({ x: 70, g: 50 }, 'x...g...x...'), len: 0.3 },
        { inst: 'mandolin', lane: lane({ a: 50, g: 36 }, 'agagagagagag'), len: 0.1, octave: 12 },
        { inst: 'accordion', lane: lane({ h: 36 }, 'h'), len: 2.9 },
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
  return {
    id,
    history: [FROM_CARD, ...TASK100_REWRITE],
    bpm,
    voicing: 'triad',
    syncopate: false,
    parts: {
      intro: { drums: {}, bass: { inst: 'upright', lane: lane({ 1: 82, 5: 76 }, '1.......5.......'), len: len * 2 }, chords: [{ inst: 'accordion', lane: lane({ x: 50, g: 40 }, chord), len }], pump: 0 },
      verse: {
        drums: drums(56),
        bass: { inst: 'upright', lane: bass, len: len * 2 },
        chords: [{ inst: 'accordion', lane: withAlts(lane({ x: 62, g: 46 }, chord), [...leadAlts(chord.slice(0, 14) + 'n.', LEADS)]), len }],
        pump: 0,
      },
      chorus: {
        drums: drums(66),
        bass: { inst: 'upright', lane: bass, len: len * 2 },
        chords: [
          { inst: 'accordion', lane: lane({ x: 68, g: 50 }, chord), len },
          { inst: 'steelgtr', lane: lane({ x: 60 }, '....x.......x...'), len, top: 3 },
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
