/**
 * K-pop club: ten grooves to choose two from. Each is one groove family 2020s K-pop borrows from;
 * sources in docs/research/fun-patterns.md § 7. Intro, build and ending come from frame().
 */
import { FOUR, frame, t, type BassPart, type ChordPart, type Part, type Variant, type VoicingKind, type Family } from '../engine'

function v(
  id: string, name: string, bpm: number, voicing: VoicingKind, info: string,
  verse: Part, chorus: Part, held: ChordPart, extra: Partial<Variant> = {},
): Variant {
  return { id, name, bpm, voicing, info, ...extra, parts: { verse, chorus, ...frame(verse, held, (verse.bass ?? chorus.bass) as BassPart | undefined) } }
}

const PAD: ChordPart = { inst: 'supersaw', t: t({ h: 50 }, 'h'), len: 3.9, voicing: 'wide' }
const STR: ChordPart = { inst: 'strings', t: t({ h: 50 }, 'h'), len: 3.9 }
const HATS8 = t({ x: 48, g: 28 }, 'x.g.x.g.x.g.x.g.')
const HATS16 = t({ x: 50, g: 28 }, 'xgxgxgxgxgxgxgxg')
const OPEN = t({ o: 85 }, '..o...o...o...o.')
const CRASH = t({ c: 100 }, 'c', '.')
const SHAKER = t({ a: 58, x: 36 }, 'axaxaxaxaxaxaxax')

const JERSEY_KICK = t({ x: 115 }, 'x...x...x..x..x.')
const JERSEY_KICK_FILL = t({ x: 115 }, 'x...x...x..x..x.', 'x...x...x..x..x.', 'x...x...x..x..x.', 'x.....x.....x.....x.x.x.')

export const KPOP: Family = {
  id: 'kpop',
  name: 'K-pop club',
  info: 'Ten 2020s K-pop grooves to pick two from. The chords are coloured by the style (9ths, wide future-bass spread) and voice-led: each chord moves to the nearest inversion.',
  variants: [
    v('jersey', 'Jersey club', 140, 'ninth',
      'The five-kick Jersey club bar (steps 1 5 9 12 15) of Super Shy, 808 bass on the kicks. Verse e-piano chops now 0.22 s with a soft release (was 86 ms, cut hard). Chorus: the bright pluck on the off-beats, rootless 9th chords.',
      {
        drums: { kick: JERSEY_KICK, snare: t({ x: 92, g: 62 }, '........x..x....', '........x.gx....'), hat: HATS8 },
        bass: { inst: 'bass808', t: t({ 1: 105, 8: 92 }, '1...1...1..1..8.'), len: 0.9 },
        chords: [{ inst: 'epiano', t: t({ x: 78 }, '..x...x...x..x..'), len: 0.5 }],
        pump: 0.2,
      },
      {
        drums: { kick: JERSEY_KICK, snare: t({ x: 98, g: 70 }, '........x..x....', '........x.gx....'), clap: t({ x: 88 }, '....x.......x...'), hat: HATS16, hatOpen: OPEN, crash: CRASH },
        bass: { inst: 'bass808', t: t({ 1: 110, 8: 98 }, '1...1...1..1..8.'), len: 0.9 },
        chords: [
          { inst: 'pluck', t: t({ x: 85 }, '..x...x...x..x..'), len: 0.4, octave: 12 },
          { ...PAD, t: t({ h: 55 }, 'h') },
        ],
        pump: 0.5,
      },
      PAD),

    v('jersey-triplet', 'Jersey, triplet chops', 140, 'ninth',
      'Jersey club again, with its triplet kick run at the end of every 4th bar and the chorus chords chopped in 8th-note triplets against the straight kicks.',
      {
        drums: { kick: JERSEY_KICK_FILL, snare: t({ x: 92 }, '........x..x....'), hat: HATS8 },
        bass: { inst: 'bass808', t: t({ 1: 105, 8: 92 }, '1...1...1..1..8.'), len: 0.9 },
        chords: [{ inst: 'epiano', t: t({ x: 76 }, 'x', '......x.....'), len: 1.2 }],
        pump: 0.2,
      },
      {
        drums: { kick: JERSEY_KICK_FILL, snare: t({ x: 98 }, '........x..x....'), clap: t({ x: 88 }, '....x.......x...'), hat: HATS16, crash: CRASH },
        bass: { inst: 'bass808', t: t({ 1: 110, 8: 98 }, '1...1...1..1..8.'), len: 0.9 },
        chords: [
          { inst: 'pluck', t: t({ x: 85, a: 65 }, '......x.a.a.......x.a.a.', '......x.a.a.....x.a.x.a.'), len: 0.3, octave: 12, voicing: 'sus2' },
          { ...PAD, t: t({ h: 50 }, 'h') },
        ],
        pump: 0.45,
      },
      PAD),

    v('garage', '2-step garage', 132, 'ninth',
      'UK garage 2-step (the other half of the NewJeans sound): kick on 1 and the "and" of 3, snare on 2 and 4, swung 16ths (56 %), organ-like e-piano stabs on the off-beats.',
      {
        drums: { kick: t({ x: 110 }, 'x.........x.....', 'x.........x...x.'), clap: t({ x: 90 }, '....x.......x...'), shaker: SHAKER, hat: t({ x: 50 }, '..x...x...x...x.') },
        bass: { inst: 'synthbass', t: t({ 1: 100, 8: 88, p: 92 }, '1.....1...1..8..', '1.....1...1....p'), len: 0.4 },
        chords: [{ inst: 'epiano', t: t({ x: 80 }, '...x..x.....x...', '...x..x...x.....'), len: 0.4 }],
        pump: 0.2,
      },
      {
        drums: { kick: t({ x: 115 }, 'x.........x.....', 'x.........x...x.'), clap: t({ x: 98 }, '....x.......x...'), snare: t({ g: 45 }, '.......g.......g'), shaker: SHAKER, hatOpen: OPEN, crash: CRASH },
        bass: { inst: 'synthbass', t: t({ 1: 108, 8: 95, p: 100 }, '1.....1...1..8..', '1.....1...1....p'), len: 0.4 },
        chords: [
          { inst: 'epiano', t: t({ x: 85 }, '...x..x.....x...', '...x..x...x.....'), len: 0.4 },
          { ...STR, t: t({ h: 45 }, 'h') },
        ],
        pump: 0.3,
      },
      STR, { swing: 0.56 }),

    v('dembow', 'Dembow', 100, 'seventh',
      'Reggaeton dembow (MusicRadar, UJAM): kick on every beat, snares on 16ths 4, 7, 12 and 15 (plus 10 in the chorus), shaker in pairs soft-soft-loud-loud with light swing; the pluck plays the 3+3+2 tresillo.',
      {
        drums: { kick: FOUR(108), snare: t({ x: 88 }, '...x..x....x..x.'), shaker: t({ a: 55, x: 32 }, 'xxaaxxaaxxaaxxaa'), hat: t({ x: 45 }, 'x...x...x...x...') },
        bass: { inst: 'bass808', t: t({ 1: 105 }, '1.......1.......'), len: 1.8 },
        chords: [{ inst: 'pluck', t: t({ a: 75 }, 'a..a..a.a..a..a.'), len: 0.3, octave: 12 }],
        pump: 0.15,
      },
      {
        drums: { kick: FOUR(112), snare: t({ x: 95, g: 60 }, '...x..x..g.x..x.'), clap: t({ x: 80 }, '...x............'), shaker: t({ a: 60, x: 34 }, 'xxaaxxaaxxaaxxaa'), hat: t({ x: 45 }, 'x...x...x...x...'), crash: CRASH },
        bass: { inst: 'bass808', t: t({ 1: 110, 8: 95 }, '1.......1..8....'), len: 1.2 },
        chords: [
          { inst: 'pluck', t: t({ a: 78 }, 'a..a..a.a..a..a.'), len: 0.3, octave: 12 },
          { ...PAD, voicing: 'seventh', t: t({ h: 50 }, 'h') },
        ],
        pump: 0.3,
      },
      { ...PAD, voicing: 'seventh' }, { swing: 0.54 }),

    v('futurebass', 'Future bass stabs', 150, 'wide',
      'Future bass (Music Production Wiki): half-time, snare on beat 3, wide supersaw chords (root and 5th low, 3rd, 7th and 9th an octave up) played as a rhythm and pumped by the kick.',
      {
        drums: { kick: t({ x: 108 }, 'x.........x.....'), clap: t({ x: 95 }, '........x.......'), hat: HATS8 },
        bass: { inst: 'bass808', t: t({ 1: 100 }, '1.........1.....'), len: 1.6 },
        chords: [{ inst: 'pluck', t: t({ a: 72 }, 'a.a.a.a.a.a.a.a.'), len: 0.3, octave: 12, voicing: 'ninth' }],
        pump: 0.25,
      },
      {
        drums: { kick: t({ x: 118 }, 'x.........x.....', 'x.........x..x..'), clap: t({ x: 105 }, '........x.......'), snare: t({ g: 50 }, '...............g'), hat: HATS16, crash: CRASH },
        bass: { inst: 'bass808', t: t({ 1: 108 }, '1.........1.....'), len: 1.6 },
        chords: [{ inst: 'supersaw', t: t({ x: 95 }, 'x..x..x...x..x..', 'x..x..x...x.x.x.'), len: 0.5 }],
        pump: 0.55,
      },
      PAD),

    v('futureswell', 'Future bass swell', 150, 'wide',
      'Future bass the other way: the wide chord held all bar and pumped on every 8th note, so it breathes; the top note picks out a little line.',
      {
        drums: { kick: t({ x: 108 }, 'x.........x.....'), clap: t({ x: 95 }, '........x.......'), hat: HATS8 },
        bass: { inst: 'synthbass', t: t({ 1: 95 }, '1.........1.....'), len: 1.6 },
        chords: [{ ...PAD, t: t({ h: 50 }, 'h') }],
        pump: 0.3,
      },
      {
        drums: { kick: t({ x: 118 }, 'x.........x.....'), clap: t({ x: 105 }, '........x.......'), hat: HATS16, duck: t({ x: 1 }, '..x...x.x...x.x.'), crash: CRASH },
        bass: { inst: 'bass808', t: t({ 1: 108 }, '1.........1.....'), len: 1.6 },
        chords: [
          { ...PAD, t: t({ h: 80 }, 'h') },
          { inst: 'pluck', t: t({ t: 80 }, '..t...t..t..t...'), len: 0.4, octave: 12, voicing: 'ninth' },
        ],
        pump: 0.6,
      },
      PAD),

    v('trap', 'Trap half-time', 140, 'seventh',
      'Trap (eMastered, MusicRadar): clap on beat 3 only, 808 under the kick, hi-hats switching between 8ths, 16th triplets and 32nd rolls. Chorus brass stabs in triads for punch.',
      {
        drums: { kick: t({ x: 110 }, 'x......x..x.....'), clap: t({ x: 100 }, '........x.......'), hat: t({ x: 50, g: 30 }, 'x.x.x.x.x.x.x.x.', 'x...x...x...x...x...x...x.x.xxxx', 'x..x..x..x..x..x..xxxxxx', 'x.x.x.x.x.x.x.x.') },
        bass: { inst: 'bass808', t: t({ 1: 108 }, '1......1..1.....'), len: 1.2 },
        chords: [{ ...STR, t: t({ h: 48 }, 'h') }],
        pump: 0.15,
      },
      {
        drums: { kick: t({ x: 118 }, 'x......x..x.....', 'x......x..x...x.'), clap: t({ x: 108 }, '........x.......'), snare: t({ g: 55 }, '.........g......', '...............g'), hat: t({ x: 52, g: 30 }, 'x.x.x.x.x.x.x.x.', 'x...x...x...x...x...x...x.x.xxxx', 'x..x..x..x..x..x..xxxxxx', 'xgxgxgxgxgxgxgxg'), crash: CRASH },
        bass: { inst: 'bass808', t: t({ 1: 112, 8: 100 }, '1......1..1...8.'), len: 1.0 },
        chords: [
          { inst: 'brass', t: t({ x: 105 }, '..x.....x..x....', '..x.....x.....x.'), len: 0.3, voicing: 'triad' },
          { ...STR, t: t({ h: 45 }, 'h') },
        ],
        pump: 0.25,
      },
      STR),

    v('afro', 'Afrobeats', 108, 'ninth',
      'Afrobeats (Audeobox, Soundtrap): kick on 1, the "and" of 2 and a lighter 3, a soft rim (snare) on 2 and 4, 16th shaker softer on the off-beats, a 3-2 clave on the hi-hat, guitar picking.',
      {
        drums: { kick: t({ x: 105, y: 80 }, 'x.....x.y.......', 'x.....x.y.....x.'), snare: t({ r: 55 }, '....r.......r...'), shaker: t({ a: 55, x: 30 }, 'axaxaxaxaxaxaxax'), hat: t({ x: 62 }, 'x.x...x.....x.x.') },
        bass: { inst: 'bass', t: t({ 1: 100, 5: 88, 8: 85 }, '1.....1.5.....8.'), len: 0.45 },
        chords: [{ inst: 'guitar', t: t({ a: 75 }, '..a.a..a..a.a..a'), len: 0.2, octave: 12 }],
        pump: 0.1,
      },
      {
        drums: { kick: t({ x: 110, y: 85 }, 'x.....x.y.......', 'x.....x.y.....x.'), snare: t({ r: 60 }, '....r.......r...'), clap: t({ x: 85 }, '....x.......x...'), shaker: t({ a: 60, x: 32 }, 'axaxaxaxaxaxaxax'), hat: t({ x: 65 }, 'x.x...x.....x.x.'), crash: CRASH },
        bass: { inst: 'bass', t: t({ 1: 108, 5: 92, 8: 90 }, '1.....1.5.....8.'), len: 0.45 },
        chords: [
          { inst: 'guitar', t: t({ a: 78 }, '..a.a..a..a.a..a'), len: 0.2, octave: 12 },
          { inst: 'epiano', t: t({ x: 75 }, 'x.....x.........'), len: 1.2 },
        ],
        pump: 0.15,
      },
      { inst: 'epiano', t: t({ h: 50 }, 'h'), len: 3.9 }),

    v('dnb', 'Liquid DnB', 174, 'ninth',
      'Liquid drum and bass (EDMProd): kick on 1 and the "and" of 3, snare on 2 and 4 (the two-step). The verse runs half-time (one snare on 3), the chorus doubles up. Held 9th chords and strings.',
      {
        drums: { kick: t({ x: 105 }, 'x.........x.....'), snare: t({ x: 95 }, '........x.......'), hat: HATS8 },
        bass: { inst: 'synthbass', t: t({ 1: 95 }, '1.........1.....'), len: 1.8 },
        chords: [{ inst: 'epiano', t: t({ h: 70 }, 'h'), len: 3.9 }],
        pump: 0.15,
      },
      {
        drums: { kick: t({ x: 112 }, 'x.........x.....', 'x.........x..x..'), snare: t({ x: 100, g: 40 }, '....x.......x...', '....x..g....x..g'), hat: HATS8, shaker: SHAKER, crash: CRASH },
        bass: { inst: 'synthbass', t: t({ 1: 105, 8: 90 }, '1......1..1.....', '1......1..1...8.'), len: 0.9 },
        chords: [
          { inst: 'epiano', t: t({ h: 72 }, 'h'), len: 3.9 },
          { ...STR, t: t({ h: 48 }, 'h'), octave: 12 },
          { inst: 'pluck', t: t({ a: 62 }, 'a.a.a.a.a.a.a.a.'), len: 0.25, octave: 12 },
        ],
        pump: 0.2,
      },
      { inst: 'epiano', t: t({ h: 50 }, 'h'), len: 3.9 }),

    v('synthpop', 'Synth-pop four', 124, 'ninth',
      'Four-on-the-floor synth pop: off-beat synth bass (the Euroviisu chorus bass), the bright pluck on the off-beats from the Jersey chorus, rootless 9ths. The safe one.',
      {
        drums: { kick: FOUR(108), clap: t({ x: 88 }, '....x.......x...'), hat: HATS8 },
        bass: { inst: 'synthbass', t: t({ 1: 100, 8: 90 }, '..1...1...1...8.'), len: 0.3 },
        chords: [{ inst: 'epiano', t: t({ x: 76 }, 'x.....x.........'), len: 1.2 }],
        pump: 0.3,
      },
      {
        drums: { kick: FOUR(116), clap: t({ x: 100 }, '....x.......x...'), hatOpen: OPEN, shaker: SHAKER, crash: CRASH },
        bass: { inst: 'synthbass', t: t({ 1: 108, 8: 96 }, '..1...1...1...8.'), len: 0.3 },
        chords: [
          { inst: 'pluck', t: t({ x: 85 }, '..x...x...x..x..'), len: 0.4, octave: 12 },
          { ...PAD, t: t({ h: 60 }, 'h') },
        ],
        pump: 0.5,
      },
      PAD),
  ],
}
