/**
 * The chord kinds (Task 96): what each kind is made of, in one table. The first seven are the ones
 * the child picks today (chords.ts QUALITIES); the rest come from charts: the jazz group's needs
 * (docs/theory-book/jazz.yaml § needs-kinds) and the extras real pop and folk songs use (POP909's
 * chord labels: sus2 4.8 % of chords, 7sus4 1.0 %, 6 0.6 %, aug 0.15 %; slash chords 9.5 %).
 * Pure, no audio, no React.
 *
 * `base` is the nearest of the seven: what a part that knows only those plays (a guitar's barre
 * shape, a style's chord mask), until the band learns the kind itself (Task 97).
 */

export type BaseKind = 'maj' | 'min' | '7' | 'maj7' | 'm7' | 'dim' | 'sus4'
export type ChartKind =
  | 'sus2' | '7sus4' | '6' | '69' | 'add9' | 'maj9' | '9' | '13' | '7b9' | '7#9' | 'aug'
  | 'm6' | 'm9' | 'mMaj7' | 'm7b5' | 'dim7'
export type Kind = BaseKind | ChartKind

export interface KindInfo {
  /** Semitones over the root, root first; above 12 = an extension (9 = 14, 13 = 21). */
  intervals: number[]
  /**
   * The scale a bass line uses over the chord, 7 steps from the root (degree 1-7). Degrees 3, 5 and
   * 7 are the chord's own notes where it has them (sus: the 2nd or 4th stands in for the 3rd).
   */
  scale: number[]
  /** How the app writes it after the root ("" for major). */
  suffix: string
  base: BaseKind
  /** The 3rd is minor (a minor key's tonic, a minor chord's colour). */
  minor: boolean
}

const IONIAN = [0, 2, 4, 5, 7, 9, 11]
const MIXO = [0, 2, 4, 5, 7, 9, 10]
const DORIAN = [0, 2, 3, 5, 7, 9, 10]

export const KINDS: Record<Kind, KindInfo> = {
  maj: { intervals: [0, 4, 7], scale: IONIAN, suffix: '', base: 'maj', minor: false },
  min: { intervals: [0, 3, 7], scale: [0, 2, 3, 5, 7, 8, 10], suffix: 'm', base: 'min', minor: true },
  '7': { intervals: [0, 4, 7, 10], scale: MIXO, suffix: '7', base: '7', minor: false },
  maj7: { intervals: [0, 4, 7, 11], scale: IONIAN, suffix: 'maj7', base: 'maj7', minor: false },
  m7: { intervals: [0, 3, 7, 10], scale: DORIAN, suffix: 'm7', base: 'm7', minor: true },
  dim: { intervals: [0, 3, 6], scale: [0, 2, 3, 5, 6, 8, 9], suffix: 'dim', base: 'dim', minor: true },
  sus4: { intervals: [0, 5, 7], scale: [0, 2, 5, 5, 7, 9, 10], suffix: 'sus4', base: 'sus4', minor: false },

  sus2: { intervals: [0, 2, 7], scale: [0, 2, 2, 5, 7, 9, 11], suffix: 'sus2', base: 'maj', minor: false },
  '7sus4': { intervals: [0, 5, 7, 10], scale: [0, 2, 5, 5, 7, 9, 10], suffix: '7sus4', base: '7', minor: false },
  '6': { intervals: [0, 4, 7, 9], scale: IONIAN, suffix: '6', base: 'maj', minor: false },
  '69': { intervals: [0, 4, 7, 9, 14], scale: IONIAN, suffix: '6/9', base: 'maj', minor: false },
  add9: { intervals: [0, 4, 7, 14], scale: IONIAN, suffix: 'add9', base: 'maj', minor: false },
  maj9: { intervals: [0, 4, 7, 11, 14], scale: IONIAN, suffix: 'maj9', base: 'maj7', minor: false },
  '9': { intervals: [0, 4, 7, 10, 14], scale: MIXO, suffix: '9', base: '7', minor: false },
  '13': { intervals: [0, 4, 7, 10, 14, 21], scale: MIXO, suffix: '13', base: '7', minor: false },
  // Phrygian dominant: the b9 dominant leads to a minor chord (jazz.yaml dominant-colours).
  '7b9': { intervals: [0, 4, 7, 10, 13], scale: [0, 1, 4, 5, 7, 8, 10], suffix: '7♭9', base: '7', minor: false },
  '7#9': { intervals: [0, 4, 7, 10, 15], scale: MIXO, suffix: '7♯9', base: '7', minor: false },
  aug: { intervals: [0, 4, 8], scale: [0, 2, 4, 6, 8, 9, 11], suffix: 'aug', base: 'maj', minor: false },
  m6: { intervals: [0, 3, 7, 9], scale: DORIAN, suffix: 'm6', base: 'min', minor: true },
  m9: { intervals: [0, 3, 7, 10, 14], scale: DORIAN, suffix: 'm9', base: 'm7', minor: true },
  // Melodic minor: the line cliché's second chord (Am → Am(maj7) → Am7).
  mMaj7: { intervals: [0, 3, 7, 11], scale: [0, 2, 3, 5, 7, 9, 11], suffix: 'm(maj7)', base: 'min', minor: true },
  m7b5: { intervals: [0, 3, 6, 10], scale: [0, 1, 3, 5, 6, 8, 10], suffix: 'm7♭5', base: 'dim', minor: true },
  dim7: { intervals: [0, 3, 6, 9], scale: [0, 2, 3, 5, 6, 8, 9], suffix: 'dim7', base: 'dim', minor: true },
}

export function kindInfo(kind: Kind): KindInfo {
  return KINDS[kind]
}

export function baseOf(kind: Kind): BaseKind {
  return KINDS[kind].base
}

/** The kind's tones inside one octave (extensions folded down), root first, no repeats. */
export function toneIntervals(kind: Kind): number[] {
  return [...new Set(KINDS[kind].intervals.map((i) => i % 12))].sort((a, b) => a - b)
}

/**
 * The tones a hand plays when the kind has more than four (Task 97, docs/theory-book/jazz.yaml §
 * voicings): the colour notes stay, the 5th goes first (the 13th replaces it), then the root (the
 * bass has it; the 9th replaces it). C13 → 3, 13, ♭7, 9 (the rootless A); C9 → R, 3, ♭7, 9.
 */
export function playedTones(intervals: number[]): number[] {
  let out = [...intervals]
  if (out.length > 4 && out.includes(7)) out = out.filter((i) => i !== 7)
  if (out.length > 4 && out.includes(0)) out = out.filter((i) => i !== 0)
  return out
}

const MAJOR_EXTRAS: ChartKind[] = ['sus2', '7sus4', '6', '69', 'add9', 'maj9', '9', '13', '7b9', '7#9', 'aug']
const MINOR_EXTRAS: ChartKind[] = ['m6', 'm9', 'mMaj7', 'm7b5', 'dim7']

/** The chart kinds offered for a chord of this kind (Soinnut's round 3, Task 98): its family's. */
export function extrasFor(kind: Kind): ChartKind[] {
  return KINDS[kind].minor ? MINOR_EXTRAS : MAJOR_EXTRAS
}
