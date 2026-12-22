/**
 * Guitar chord shapes (Task 123): a strummed guitar's voicing is not a piano's. A guitarist plays
 * 4–6 strings in a hand shape on a standard-tuned neck, with open strings ringing where they can,
 * the root on the lowest string played, spread over two octaves (Am: x02210 = A2 E3 A3 C4 E4).
 * The shape is found on the fretboard, the way a guitarist finds it:
 *   1. the open position: frets 0–3, each string the chord tone at its lowest fret, the strings
 *      under the root muted, every chord tone present, at most three fingers (C x32010, G 320003,
 *      D xx0232, Am x02210; F with five fingers and Bm with fret 4 are not open chords);
 *   2. else a barre (the CAGED E and A shapes moved up the neck), the lower position first.
 * Pure: no audio, no React.
 */
import type { Chord } from './chords'
import { baseOf, playedTones, toneIntervals, type BaseKind } from './kinds'

/** Standard tuning, low E to high E (MIDI). */
export const TUNING = [40, 45, 50, 55, 59, 64]

/** The chord's tones over the root in one octave (a chart's 9 or 13 folded down; Task 96). */
const tonesOf = (chord: Chord) => playedTones(toneIntervals(chord.quality))

const pc = (n: number) => ((n % 12) + 12) % 12

/** A shape: a fret per string, null = not played. */
export type Shape = (number | null)[]

/** The open-position shape (frets 0–4), or null when the chord has none a hand can hold. */
function openShape(chord: Chord): Shape | null {
  const tones = tonesOf(chord).map((i) => pc(chord.root + i))
  const FRETS = [0, 1, 2, 3]
  const bass = TUNING.findIndex((open) => FRETS.some((f) => pc(open + f) === chord.root))
  if (bass < 0 || bass > 2) return null
  const shape: Shape = TUNING.map(() => null)
  shape[bass] = FRETS.find((f) => pc(TUNING[bass] + f) === chord.root)!
  for (let s = bass + 1; s < 6; s++) {
    const f = FRETS.find((fret) => tones.includes(pc(TUNING[s] + fret)))
    shape[s] = f ?? null
  }
  const fingers = shape.filter((f) => f !== null && f > 0).length
  // A strum cannot skip a string between the bass and the top.
  const gap = shape.slice(bass).some((f) => f === null)
  return fingers <= 3 && !gap && playable(shape, chord) ? shape : null
}

/** Every chord tone sounds, at least four strings, the fretted notes within four frets. */
function playable(shape: Shape, chord: Chord): boolean {
  const notes = shape.flatMap((f, s) => (f === null ? [] : [pc(TUNING[s] + f)]))
  const tones = tonesOf(chord).map((i) => pc(chord.root + i))
  // A seventh chord may leave out its fifth, as guitarists do.
  const needed = tones.filter((_, k) => !(tones.length === 4 && k === 2))
  if (notes.length < 4 || !needed.every((t) => notes.includes(t))) return false
  const fretted = shape.filter((f): f is number => f !== null && f > 0)
  return !fretted.length || Math.max(...fretted) - Math.min(...fretted) <= 3
}

/** The barre shapes: frets above the barre per string, from the E-string root (E) or the A-string root (A). */
const E_SHAPES: Record<BaseKind, Shape> = {
  maj: [0, 2, 2, 1, 0, 0], min: [0, 2, 2, 0, 0, 0], '7': [0, 2, 0, 1, 0, 0], m7: [0, 2, 0, 0, 0, 0],
  maj7: [0, null, 1, 1, 0, null], dim: [0, 1, 2, 0, null, null], sus4: [0, 2, 2, 2, 0, 0],
}
const A_SHAPES: Record<BaseKind, Shape> = {
  maj: [null, 0, 2, 2, 2, 0], min: [null, 0, 2, 2, 1, 0], '7': [null, 0, 2, 0, 2, 0], m7: [null, 0, 2, 0, 1, 0],
  maj7: [null, 0, 2, 1, 2, 0], dim: [null, 0, 1, 2, 1, null], sus4: [null, 0, 2, 2, 3, 0],
}

function barreShape(chord: Chord): Shape {
  const onE = pc(chord.root - TUNING[0])
  const onA = pc(chord.root - TUNING[1])
  // The lower barre of the two, at least fret 1 (fret 0 is the open position).
  // A chart's kind without a barre shape of its own plays its nearest of the seven (Task 96).
  const kind = baseOf(chord.quality)
  const [shape, at] = (onE || 12) <= (onA || 12) ? [E_SHAPES[kind], onE || 12] : [A_SHAPES[kind], onA || 12]
  return withColours(shape.map((f) => (f === null ? null : f + at)), chord)
}

/**
 * A chart kind on its base's barre shape (Task 97): each colour tone the shape lacks (the 9 of a
 * C9, the 6 of a C6, the ♭5 of a m7♭5) replaces a doubled note, top string first, one or two frets
 * away, as a guitarist moves a finger. A tone with no such string stays out.
 */
function withColours(shape: Shape, chord: Chord): Shape {
  const want = tonesOf(chord).map((i) => pc(chord.root + i))
  const out = [...shape]
  const notes = () => out.map((f, s) => (f === null ? null : pc(TUNING[s] + f)))
  for (const tone of want) {
    if (notes().includes(tone)) continue
    for (let s = 5; s > 0; s--) {
      const f = out[s]
      const n = notes()
      if (f === null || s === n.findIndex((x) => x !== null)) continue
      const doubled = n.filter((x) => x === n[s]).length > 1 || !want.includes(n[s]!)
      const move = [-2, -1, 1, 2].find((d) => f + d >= 0 && pc(TUNING[s] + f + d) === tone)
      if (doubled && move !== undefined) {
        out[s] = f + move
        break
      }
    }
  }
  return out
}

/** The shape a guitarist would play for the chord. */
export function guitarShape(chord: Chord): Shape {
  return openShape(chord) ?? barreShape(chord)
}

/** The chord's guitar voicing, low string to high, as MIDI notes. */
export function guitarVoicing(chord: Chord): number[] {
  return guitarShape(chord).flatMap((f, s) => (f === null ? [] : [TUNING[s] + f]))
}

/**
 * A real strum, measured (Task 125): GuitarSet's singer-songwriter and rock comping, 3806 strums
 * (Xi et al. 2018, CC BY 4.0, sample-crate/measure/guitarset; folk-patterns.md § 3e). A strum is
 * 3+ strings starting within 90 ms. Downstroke: median sweep 24 ms (quartiles 16 and 35), 3
 * strings 42 %, 4 38 %, 5 14 %, 6 5 %. Upstroke: as slow (median 24 ms, quartiles 13 and 37), 3
 * strings 53 %, 4 26 %, 5 14 %, 6 6 %. The gaps between strings are uneven (quartiles 4 and 12 ms).
 */
export const MEASURED_STRUM = {
  down: { median: 0.024, q1: 0.016, q3: 0.035, strings: [[3, 42], [4, 38], [5, 14], [6, 5]] as [number, number][] },
  up: { median: 0.024, q1: 0.013, q3: 0.037, strings: [[3, 53], [4, 26], [5, 14], [6, 6]] as [number, number][] },
}

/**
 * Which strum model plays: the measured one, or Task 123's (the guitar lab compares them).
 * Task 128: `sympathetic`, the shape's unstruck strings ring along quietly (Ample § 4.4, NI Picked
 * Nylon: "plucking one string on a guitar will always set adjacent strings into motion");
 * `damp` (Task 130, replacing Task 128's fixed 60 ms chop): the measured damping, the strings
 * stopped by the next pick when strums are close, by the hand before the next strum when they
 * are far apart (lib/audio/arrange.ts, the choke pass).
 */
export const strumModel = { measured: true, sympathetic: true, damp: true }
/** The strum's adjustments (the guitar lab's sliders, Task 131): the sympathetic strings' loudness
 * against the strum, and a factor on the measured sweep. */
export const strumTune = { sympathy: 0.12, sweep: 1 }

/**
 * The measured damping (Task 130, GuitarSet; folk-patterns.md § 3e), adjustable in the guitar lab
 * (Task 132): under `pickMs` the next pick stops the strings; up to `farMs` the hand damps at `near`
 * of the gap (the missed strings at `nearMissed`); beyond, at `far` (`farMissed`); `missedGaps`: how
 * many gaps a missed string may ring under `pickMs`; `ring`: how much of the time to its stopper a
 * string rings (1 = to the pick).
 */
// By ear in the guitar lab (the user, 2026-12-19, Task 133): farMs 700 → 875, far 0.43 → 0.85,
// missedGaps 2 → 4, ring 1 → 0.9; the rest as measured.
export const dampTune = { pickMs: 400, farMs: 875, near: 0.6, nearMissed: 0.8, far: 0.85, farMissed: 0.4, missedGaps: 4, ring: 0.9 }

export interface StrumPlan {
  /** The strings struck, in the order the pick meets them. */
  notes: number[]
  /** Each string's delay from the first, seconds. */
  delays: number[]
  /** Loudness factor: a fast stroke is harder (Câmara et al. 2024: lower velocity, longer). */
  gain: number
}

/**
 * One strum by the measured model. `shape` low to high; `fromBass`: the stroke starts at the
 * bass string (a bar's downbeat), else the pick meets the top `k` strings. `rnd` gives 0..1.
 * `sweepBy`: a lane's factor on the sweep (Task 157); under 1 the player is also steadier (half the spread).
 */
export function planStrum(shape: number[], up: boolean, fromBass: boolean, rnd: () => number, sweepBy = 1): StrumPlan {
  const m = up ? MEASURED_STRUM.up : MEASURED_STRUM.down
  let r = rnd() * 100
  let k = m.strings[m.strings.length - 1][0]
  for (const [n, share] of m.strings) if ((r -= share) < 0) { k = n; break }
  k = Math.min(shape.length, fromBass && !up ? Math.max(k, 4) : k)
  const struck = fromBass && !up ? shape.slice(0, k) : shape.slice(-k)
  const notes = up ? [...struck].reverse() : struck
  // A log-normal sweep fitted to the quartiles (sigma from the spread between them).
  const sigma = Math.log(m.q3 / m.q1) / 1.349
  const z = Math.sqrt(-2 * Math.log(1 - rnd() * 0.999)) * Math.cos(2 * Math.PI * rnd())
  const sweep = Math.min(0.08, Math.max(0.004, m.median * strumTune.sweep * sweepBy * Math.exp(sigma * z * (sweepBy < 1 ? 0.5 : 1))))
  // Uneven gaps: each a random share of the sweep.
  const parts = notes.slice(1).map(() => 0.4 + rnd() * 1.2)
  const sum = parts.reduce((a, b) => a + b, 0) || 1
  let t = 0
  const delays = [0, ...parts.map((p) => (t += (p / sum) * sweep))]
  const gain = Math.min(1.15, Math.max(0.88, (m.median / sweep) ** 0.12))
  return { notes, delays, gain }
}
