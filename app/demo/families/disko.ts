/** Disko-pop (Task 50 round 2): sources in docs/research/fun-patterns.md § 6. */
import { BUILD_DRUMS, FOUR, t, type Family } from '../engine'

export const DISKO: Family = {
  id: 'disko',
  name: 'Disko-pop',
  info: '2020s disco pop (Dua Lipa, Dynamite). Sampled finger bass, muted guitar, e-piano, strings, brass.',
  variants: [
    {
      id: 'chic',
      name: 'Chic bass',
      bpm: 116,
      voicing: 'seventh',
      info: 'Bass: Chic / Bernard Edwards school (dead notes, 7th → octave, the next root pushed a 16th early; MusicRadar, Attack Daft Punk guide). Chords pushed a 16th before the bar (Around the World). Dynamite: funky horns and guitars, disco claps.',
      parts: {
        intro: {
          drums: { kick: FOUR(95), hat: t({ x: 40, a: 70, g: 25 }, 'xgagxgagxgagxgag') },
          bass: { inst: 'bass', t: t({ 1: 100, 8: 85, 7: 85, d: 40, p: 95 }, '................', '1..8.18.1..8.78p'), len: 0.22 },
          chords: [{ inst: 'strings', t: t({ h: 55 }, 'h'), len: 3.9 }],
          pump: 0.15,
        },
        verse: {
          drums: {
            kick: FOUR(108),
            clap: t({ x: 95 }, '....x.......x...'),
            snare: t({ x: 70, g: 32 }, '....x..g....x...', '....x..g....x..g'),
            hat: t({ x: 45, a: 80, g: 28 }, 'xgagxgagxgagxgag'),
          },
          bass: { inst: 'bass', t: t({ 1: 110, 8: 92, 7: 88, 5: 85, d: 38, p: 100 }, '1.d8.18.1.d87.8p', '.d18.18.1.58d78p'), len: 0.22 },
          chords: [
            { inst: 'guitar', t: t({ x: 55, a: 85, n: 80 }, 'x.xa.xa.x.xa.x.n'), len: 0.12, top: 2, octave: 12 },
            { inst: 'epiano', t: t({ x: 80, n: 85 }, '......x........n'), len: 0.5 },
          ],
          pump: 0.2,
        },
        chorus: {
          drums: {
            kick: FOUR(115),
            clap: t({ x: 108 }, '....x.......x...'),
            snare: t({ x: 80, g: 35 }, '....x..g....x..g'),
            hat: t({ x: 45, g: 28 }, 'xg.gxg.gxg.gxg.g'),
            hatOpen: t({ o: 95 }, '..o...o...o...o.'),
            shaker: t({ a: 60, x: 38 }, 'axaxaxaxaxaxaxax'),
            crash: t({ c: 100 }, 'c', '.'),
          },
          bass: { inst: 'bass', t: t({ 1: 115, 8: 100, 7: 92, 5: 90, d: 40, p: 105 }, '1.d8.18.1d887.8p', '.d18.18.1.58d78p'), len: 0.22 },
          chords: [
            { inst: 'guitar', t: t({ x: 55, a: 85, n: 80 }, 'x.xa.xa.x.xa.x.n'), len: 0.12, top: 2, octave: 12 },
            { inst: 'strings', t: t({ x: 85 }, 'x'), len: 1.2, octave: 12 },
            { inst: 'strings', t: t({ h: 48 }, 'h'), len: 3.9 },
            { inst: 'brass', t: t({ x: 100, n: 105 }, '......x........n', '..x...x.........'), len: 0.25 },
          ],
          pump: 0.3,
        },
        build: { drums: BUILD_DRUMS, chords: [{ inst: 'strings', t: t({ h: 60 }, 'h'), len: 3.9 }], pump: 0 },
        ending: {
          drums: { kick: t({ x: 115 }, 'x'), clap: t({ x: 100 }, 'x'), crash: t({ c: 110 }, 'c') },
          bass: { inst: 'bass', t: t({ 1: 110 }, '1'), len: 2 },
          chords: [{ inst: 'strings', t: t({ h: 70 }, 'h'), len: 3 }, { inst: 'brass', t: t({ x: 110 }, 'x'), len: 0.5 }],
          pump: 0,
        },
      },
    },
  ],
}
