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

// ---------- Folk: soft singer-songwriter folk ----------
// Task 157 (the user 2026-12-20 picked it: "we can use the soft folk version"): Task 139's
// after-wagon-wheel made gentle. The chords ring until the pick strikes the strings again (ringOut),
// on the top four strings (the double bass has the low end), a quick even strum (sweep 0.7); the
// verse down on 1 and 3 with a light up, the chorus wagon-wheel's D DU UDU; a tambourine on 2 and 4
// in place of a snare ("the snare sounds like its from another world ... with snare tambourine was
// great"), a soft kick and a quiet shaker in the chorus; the bass and the guitar a little down ("the
// bass and guitar is loud compared to other instruments"). 92 bpm.

const ALT_BASS = (v: number) =>
  withAlts(lane({ 1: v, 5: v - 10 }, '1.......5.......'), [
    { id: 'h2', steps: '1.......', weight: 5 },
    { id: 'r5r5', steps: '1...5...1...5...', weight: 2 },
    ...moveAlts('1.......5...?...', { 1: 2, 5: 2 }),
    ...lineAlts('1.......#...?...', ['3', '5'], { P: 3, H: 1 }),
  ])
/** The guitar: ringing chords on the top four strings, a steady quick strum. */
const FOLK_GUITAR = { inst: 'steelgtr', len: 1.5, ring: 1, ringOut: true, sweep: 0.7, guitar: true, top: 4 }
/** The verse: down on 1 and 3, a light up after 3; now and then one more light up. */
const FOLK_VERSE_STRUM = (x: number) => withAlts(lane({ x, g: x - 14 }, 'x.......x...g...'), [
  { id: 'half', steps: 'x.......', weight: 5 },
  { id: 'two-ups', steps: 'x.......x.g.g...', weight: 2 },
  { id: 'one', steps: 'x...............', weight: 1 },
  ...leadAlts('x.......x...n...', LEADS),
])
/** The chorus: D DU UDU (after Wagon Wheel's strum, GuitarChalk), softer and ringing. */
const FOLK_CHORUS_STRUM = (x: number) => withAlts(lane({ x, g: x - 14 }, 'x...x.g...g.x.g.'), [
  { id: 'two', steps: 'x...x.g.', weight: 5 },
  { id: 'calm', steps: 'x...x.g.x...x...', weight: 2 },
  ...leadAlts('x...x.g...g.x.n.', LEADS),
])
const FOLK_VERSE: PartLanes = {
  drums: { tamb: lane({ x: 46 }, '....x.......x...') },
  bass: { inst: 'upright', lane: withAlts(lane({ 1: 76, 5: 68 }, '1.......5.......'), [{ id: 'two', steps: '1.......', weight: 5 }, ...lineAlts('1.......#...?...', ['3', '5'], { P: 2, H: 1 })]), len: 1.8 },
  chords: [{ ...FOLK_GUITAR, lane: FOLK_VERSE_STRUM(48) }],
  pump: 0,
}
const FOLK_CHORUS: PartLanes = {
  drums: { kickSoft: lane({ x: 50 }, 'x.......x.......'), tamb: lane({ x: 54, g: 32 }, '..g.x...g.g.x...'), shaker: lane({ a: 32, x: 22 }, 'axaxaxaxaxaxaxax') },
  bass: { inst: 'upright', lane: withAlts(lane({ 1: 82, 5: 74 }, '1.......5...1...'), [{ id: 'two', steps: '1...5...', weight: 5 }, ...lineAlts('1...5...#...?...', ['1', '3'], { P: 2, H: 1 })]), len: 1.2 },
  chords: [{ ...FOLK_GUITAR, lane: FOLK_CHORUS_STRUM(56) }],
  pump: 0,
}
const FOLK: FunStyle = {
  id: 'folk',
  history: [
    FROM_MMA_V1, ...TASK100_REWRITE,
    { code: 'compared', date: '2026-12-20', task: 'Task 139', note: "after Wagon Wheel's strum (GuitarChalk): D DU UDU, the chords ringing", sources: ['docs/research/styles/folk.yaml', 'docs/web/folk-guitarchalk-easy-strums.txt'] },
    { code: 'human-edit', date: '2026-12-20', task: 'Task 157', note: 'made soft: ringing chords on the top four strings, a steady strum, 92 bpm; a tambourine on 2 and 4 in place of the snare; the bass and guitar down' },
    { code: 'human-ear', date: '2026-12-20', task: 'Task 157', note: 'the user picked the soft version over code, mma-folk, after-jet-plane and after-wagon-wheel' },
  ],
  bpm: 92,
  voicing: 'triad',
  human: { vol: 0.04, skip: 0, time: 0.006 },
  parts: {
    intro: introOf(FOLK_VERSE, ['tamb'], true, 0.85),
    verse: FOLK_VERSE,
    chorus: FOLK_CHORUS,
    ending: endingPart(null, null, FOLK_VERSE.bass, [{ ...FOLK_GUITAR, lane: lane({ x: 50 }, 'x') }], 4),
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
