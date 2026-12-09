/** Euroviisu (Task 50 round 2): sources in docs/research/fun-patterns.md § 6. */
import { BUILD_DRUMS, FOUR, t, type Family } from '../engine'

export const EURO: Family = {
  id: 'euro',
  name: 'Euroviisu',
  info: '2020s Eurovision dance pop (Tattoo, Euphoria): dynamics, a sparse verse breaking into a pumping four-on-the-floor chorus.',
  variants: [
    {
      id: 'tattoo',
      name: 'Half-time → four',
      bpm: 150,
      voicing: 'triad',
      longKick: true,
      info: 'Tattoo: over 150 BPM, a chorus that "builds frantically", "Loreen dynamics" (ESC Insight). Verse half-time, chorus four-on-the-floor with a supersaw pumped hard; off-beat bass.',
      parts: {
        intro: {
          drums: { kick: t({ x: 100 }, '................', 'x.......x.......') },
          chords: [
            { inst: 'supersaw', t: t({ h: 45 }, 'h'), len: 3.9, voicing: 'wide' },
            { inst: 'pluck', t: t({ a: 70 }, 'a.a.a.a.a.a.a.a.'), len: 0.25, octave: 12 },
          ],
          pump: 0,
        },
        verse: {
          drums: {
            kick: t({ x: 110 }, 'x.........x.....'),
            clap: t({ x: 100 }, '........x.......'),
            hat: t({ x: 50, g: 30 }, 'x.g.x.g.x.g.x.g.'),
          },
          bass: { inst: 'synthbass', t: t({ 1: 100, p: 95 }, '1.........1....p'), len: 1.2 },
          chords: [
            { inst: 'pluck', t: t({ a: 75 }, 'a.a.a.a.a.a.a.a.'), len: 0.25, octave: 12 },
            { inst: 'supersaw', t: t({ h: 40 }, 'h'), len: 3.9, voicing: 'wide' },
          ],
          pump: 0.25,
        },
        chorus: {
          drums: {
            kick: FOUR(120),
            clap: t({ x: 110 }, '....x.......x...'),
            hatOpen: t({ o: 100 }, '..o...o...o...o.'),
            shaker: t({ a: 62, x: 42 }, 'axaxaxaxaxaxaxax'),
            crash: t({ c: 105 }, 'c', '.'),
          },
          bass: { inst: 'synthbass', t: t({ 1: 110, 8: 100 }, '..1...1...1...8.'), len: 0.3 },
          chords: [
            { inst: 'supersaw', t: t({ h: 80 }, 'h'), len: 3.9, voicing: 'wide' },
            { inst: 'pluck', t: t({ a: 70 }, 'a.a.a.a.a.a.a.a.'), len: 0.25, octave: 12 },
          ],
          pump: 0.6,
        },
        build: { drums: BUILD_DRUMS, chords: [{ inst: 'supersaw', t: t({ h: 60 }, 'h'), len: 3.9, voicing: 'wide' }], pump: 0 },
        ending: {
          drums: { kick: t({ x: 120 }, 'x'), clap: t({ x: 105 }, 'x'), crash: t({ c: 110 }, 'c') },
          bass: { inst: 'synthbass', t: t({ 1: 110 }, '1'), len: 2 },
          chords: [{ inst: 'supersaw', t: t({ h: 80 }, 'h'), len: 3, voicing: 'wide' }],
          pump: 0,
        },
      },
    },
  ],
}
