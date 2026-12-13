/**
 * Folk, Country and Kantrivalssi (Task 100): MMA's Folk, CountrySwing and CountryWaltz grooves
 * rewritten as lane styles from the theory book (docs/theory-book/genres.yaml folk, waltz; drums.yaml
 * folk and waltz, measured from the Groove MIDI Dataset's country, rock and pop drummers). The
 * boom-chuck and the alternating bass (ArtistWorks, Wikipedia), the train beat on brushes, the
 * chord picking of the country waltz (Dummies). Written by us, GPL-3.0-or-later; same ids as the
 * MMA styles they replace. No fiddle, no banjo, no stomp-clap (the user's taste).
 */
import type { FunStyle, PartLanes } from './fun'
import { LEADS, endingPart, introOf, lane, withAlts } from './laneKit'
import { FROM_MMA_V1, TASK100_REWRITE } from './history'
import { leadAlts, lineAlts, moveAlts } from './moves'

// ---------- Folk: singer-songwriter folk-rock ----------
// Beside Akustinen folk's band: the boom-chuck (the bass on 1 and 3, the guitar's strum on 2 and 4)
// in the verse, down-up 8ths in the chorus with a mandolin's chop on the backbeat; a kick and a
// cross-stick with a tambourine in the verse, the snare in the chorus.

const ALT_BASS = (v: number) =>
  withAlts(lane({ 1: v, 5: v - 10 }, '1.......5.......'), [
    { id: 'h2', steps: '1.......', weight: 5 },
    { id: 'r5r5', steps: '1...5...1...5...', weight: 2 },
    ...moveAlts('1.......5...?...', { 1: 2, 5: 2 }),
    ...lineAlts('1.......#...?...', ['3', '5'], { P: 3, H: 1 }),
  ])
const FOLK_VERSE: PartLanes = {
  drums: {
    kickSoft: lane({ x: 62 }, 'x.......x.......'),
    rim: lane({ x: 58 }, '....x.......x...'),
    tamb: lane({ x: 40, g: 26 }, 'g.g.x.g.g.g.x.g.'),
  },
  bass: { inst: 'upright', lane: ALT_BASS(92), len: 1.4 },
  chords: [
    {
      inst: 'steelgtr',
      lane: withAlts(lane({ x: 62, g: 48 }, '....x.g.....x.g.'), [
        { id: 'chuck', steps: '....x.......x...', weight: 3 },
        { id: 'q2', steps: '....x.g.', weight: 5 },
        ...leadAlts('....x.g.....x.n.', LEADS),
      ]),
      len: 0.3,
      strum: 0.012,
    },
  ],
  pump: 0,
}
const FOLK_CHORUS: PartLanes = {
  drums: {
    akick: lane({ x: 82 }, 'x.......x.x.....'),
    asnare: lane({ x: 84 }, '....x.......x...'),
    tamb: lane({ x: 50, g: 32 }, 'gggxgggxgggxgggx'),
    acrash: lane({ c: 66 }, 'c', '.', '.', '.'),
  },
  bass: { inst: 'upright', lane: ALT_BASS(98), len: 0.9 },
  chords: [
    {
      inst: 'steelgtr',
      lane: withAlts(lane({ x: 68, g: 52 }, 'x.g.x.ggx.g.x.gg'), [
        { id: 'dduudu', steps: 'x...x.x...x.x.x.', weight: 3 },
        { id: 'q2', steps: 'x.g.x.gg', weight: 5 },
        ...leadAlts('x.g.x.ggx.g.x.n.', LEADS),
      ]),
      len: 0.3,
      strum: 0.012,
    },
    { inst: 'mandolin', lane: lane({ x: 56 }, '....x.......x...'), len: 0.12, top: 3, octave: 12 },
  ],
  pump: 0,
}
const FOLK: FunStyle = {
  id: 'folk',
  history: [FROM_MMA_V1, ...TASK100_REWRITE],
  bpm: 100,
  voicing: 'triad',
  parts: {
    intro: introOf(FOLK_VERSE, ['kickSoft', 'rim'], false),
    verse: FOLK_VERSE,
    chorus: FOLK_CHORUS,
    ending: endingPart('kickSoft', 'acrash', FOLK_VERSE.bass, [{ inst: 'steelgtr', lane: lane({ x: 80 }, 'x'), len: 3 }]),
  },
}

// ---------- Country: country swing, the train beat ----------
// The train beat on brushes (16ths with the backbeat accented: genres.yaml folk), a soft kick on 1
// and 3; the bass alternating root and fifth with a walk into each change; the acoustic guitar's
// boom-chuck; honky-tonk piano off-beats in the chorus and a mandolin's chop. A light swing.

const TRAIN = (v: number): PartLanes['drums'] => ({
  brush: lane({ x: v, g: v - 34 }, 'ggggxgggggggxggg'),
  kickSoft: lane({ x: v - 6 }, 'x.......x.......'),
})
const COUNTRY_VERSE: PartLanes = {
  drums: TRAIN(72),
  bass: { inst: 'upright', lane: ALT_BASS(94), len: 0.9 },
  chords: [{ inst: 'steelgtr', lane: withAlts(lane({ x: 64 }, '....x.......x...'), [{ id: 'q2', steps: '....x...', weight: 5 }, ...leadAlts('....x.......x.n.', LEADS)]), len: 0.25, strum: 0.01 }],
  pump: 0,
}
const COUNTRY_CHORUS: PartLanes = {
  drums: { ...TRAIN(82), acrash: lane({ c: 64 }, 'c', '.', '.', '.') },
  bass: {
    inst: 'upright',
    lane: withAlts(lane({ 1: 98, 5: 88, 3: 86 }, '1...5...1...5...'), [
      { id: 'q2', steps: '1...5...', weight: 5 },
      ...lineAlts('1...5...#...?...', ['1', '3'], { P: 3, H: 1 }),
    ]),
    len: 0.8,
  },
  chords: [
    { inst: 'steelgtr', lane: lane({ x: 66 }, '....x.......x...'), len: 0.25, strum: 0.01 },
    { inst: 'piano', lane: withAlts(lane({ x: 60 }, '..x...x...x...x.'), [...leadAlts('..x...x...x...n.', LEADS)]), len: 0.25, octave: 12 },
    { inst: 'mandolin', lane: lane({ x: 52 }, '....x.......x...'), len: 0.1, top: 3, octave: 12 },
  ],
  pump: 0,
}
const COUNTRY: FunStyle = {
  id: 'country',
  history: [FROM_MMA_V1, ...TASK100_REWRITE],
  bpm: 118,
  voicing: 'triad',
  swing8: 0.58,
  parts: {
    intro: introOf(COUNTRY_VERSE, [], false),
    verse: COUNTRY_VERSE,
    chorus: COUNTRY_CHORUS,
    ending: endingPart('kickSoft', 'acrash', COUNTRY_VERSE.bass, [{ inst: 'steelgtr', lane: lane({ x: 80 }, 'x'), len: 3 }]),
  },
}

// ---------- Kantrivalssi: the country waltz ----------
// Dummies' chord picking: the root on 1, the top two notes on 2, the fifth below on 3 (here the
// bass plays the root and the fifth; the guitar the top notes on 2 and 3); brushes on 2 and 3, a
// soft kick on 1; a mandolin's tremolo-like 8ths and a held accordion in the chorus.

const CW_BASS = withAlts(lane({ 1: 90, 5: 80 }, '1.......5...'), [
  { id: 'one', steps: '1...........', weight: 2 },
  ...moveAlts('1.......?...', { 5: 3, P: 2, H: 1 }),
])
const CW_DRUMS = (v: number): PartLanes['drums'] => ({
  kickSoft: lane({ x: v }, 'x...........'),
  brush: lane({ x: v - 18, g: v - 30 }, '....x...g...'),
})
const KANTRIVALSSI: FunStyle = {
  id: 'kantrivalssi',
  history: [FROM_MMA_V1, ...TASK100_REWRITE],
  time: '3/4',
  bpm: 100,
  voicing: 'triad',
  syncopate: false,
  parts: {
    intro: { drums: {}, bass: { inst: 'upright', lane: lane({ 1: 80 }, '1...........'), len: 2.6 }, chords: [{ inst: 'steelgtr', lane: lane({ x: 50 }, '....x...x...'), len: 0.4, top: 2 }], pump: 0 },
    verse: {
      drums: CW_DRUMS(60),
      bass: { inst: 'upright', lane: CW_BASS, len: 0.9 },
      chords: [{ inst: 'steelgtr', lane: withAlts(lane({ x: 60, g: 50 }, '....x...g...'), [...leadAlts('....x...n...', LEADS)]), len: 0.4, top: 2 }],
      pump: 0,
    },
    chorus: {
      drums: CW_DRUMS(70),
      bass: { inst: 'upright', lane: CW_BASS, len: 0.9 },
      chords: [
        { inst: 'steelgtr', lane: withAlts(lane({ x: 66, g: 54 }, '....x...g...'), [...leadAlts('....x...n...', LEADS)]), len: 0.4, top: 2 },
        { inst: 'mandolin', lane: lane({ a: 46 }, 'a.a.a.a.a.a.'), len: 0.2, octave: 12 },
        { inst: 'accordion', lane: lane({ h: 32 }, 'h'), len: 2.9 },
      ],
      pump: 0,
    },
    ending: endingPart('kickSoft', null, { inst: 'upright', lane: lane({ 1: 88 }, '1'), len: 3 }, [{ inst: 'steelgtr', lane: lane({ x: 74 }, 'x'), len: 3 }, { inst: 'accordion', lane: lane({ h: 40 }, 'h'), len: 3 }]),
  },
}

export const COUNTRYFOLK_STYLES: FunStyle[] = [FOLK, COUNTRY, KANTRIVALSSI]
