/**
 * Fits the chord symbols of one bar into the bar (docs/design/chord-symbols.md). Pure, no React.
 *
 * Every chord wants the full size and the full width of the letters. When they don't fit, in order:
 * the beats give way (a beat with a chord takes room from the empty ones), the letters get narrower,
 * then smaller; under ONE_LINE the kind goes under the root, if that keeps the letters bigger.
 */
import { CHORD_WIDTHS } from './chordWidths'

export interface SymbolText {
  /** The root's name: "F♯". */
  root: string
  /** What stands on the line after it: "m", "dim", "aug", or nothing. */
  kind: string
  /** What is raised: "7", "maj7", "sus4", "7♭5", or nothing. */
  raised: string
  /** The bass note, on the line again: "/E", or nothing. */
  bass: string
}

/** A written symbol in its parts; `root` is the name it starts with. */
export function splitSymbol(symbol: string, root: string): SymbolText {
  const [, kind, raised, bass] = symbol.slice(root.length).match(/^(m(?!aj)|dim|aug)?(.*?)(\/[A-H][♯♭]?)?$/)!
  return { root, kind: kind ?? '', raised, bass: bass ?? '' }
}

export interface BarFit {
  /** The root's font size, px. */
  size: number
  /** The kind's font size, px. */
  kindSize: number
  /** Width of the letters, % (75–100). */
  stretch: number
  /** The kind under the root. */
  stacked: boolean
  /** Each beat's share of the bar, px. */
  beats: number[]
}

/** The size every chord has when there is room, px. */
export const FULL_SIZE = 18
/** The kind (m, 7, maj7) is this much of the root's size on one line, but no smaller than KIND_MIN px. */
const KIND_SCALE = 0.78
const KIND_MIN = 11
/** One line gets no smaller than this before two lines are tried. */
const ONE_LINE = 14
const SMALLEST = 9
const NARROWEST = 75
/** Room before a symbol (after the bar line or the chord before it) and after it, px. */
export const PAD_LEFT = 4
const PAD_RIGHT = 2
/** An empty beat keeps this much, so the ball and the beat lights still have a place. */
const EMPTY_BEAT = 5

const letters = (text: string, narrow: 0 | 1) => [...text].reduce((sum, c) => sum + (CHORD_WIDTHS[c] ?? [0.6, 0.45])[narrow], 0)

/** Two lines: the same size, both small already. One line: the kind smaller, while it can be read. */
const kindSizeOf = (size: number, stacked: boolean) => (stacked ? size : Math.max(size * KIND_SCALE, Math.min(size, KIND_MIN)))

/** A symbol's width, px. */
function widthOf(s: SymbolText, size: number, stretch: number, stacked: boolean): number {
  const at = (text: string) => {
    const [full, narrow] = [letters(text, 0), letters(text, 1)]
    return narrow + ((full - narrow) * (stretch - NARROWEST)) / (100 - NARROWEST)
  }
  const [root, kind] = [size * at(s.root), kindSizeOf(size, stacked) * at(s.kind + s.raised + s.bass)]
  return stacked ? Math.max(root, kind) : root + kind
}

/** The chords of a bar with the beats each has to itself; beats before the first chord come first. */
function spans(symbols: (SymbolText | null)[]): { symbol: SymbolText | null; beats: number }[] {
  const out: { symbol: SymbolText | null; beats: number }[] = []
  for (const symbol of symbols) {
    if (symbol || !out.length) out.push({ symbol, beats: 1 })
    else out[out.length - 1].beats++
  }
  return out
}

/** `symbols`: one per beat, null where the chord before goes on. `width`: the bar's, px. */
export function fitBar(symbols: (SymbolText | null)[], width: number): BarFit {
  const parts = spans(symbols)
  const equal = symbols.map(() => width / symbols.length)
  const plain: BarFit = { size: FULL_SIZE, kindSize: kindSizeOf(FULL_SIZE, false), stretch: 100, stacked: false, beats: equal }
  if (width <= 0 || !symbols.some(Boolean)) return plain

  const needs = (size: number, stretch: number, stacked: boolean) =>
    parts.map((p) => Math.max(p.beats * EMPTY_BEAT, p.symbol ? PAD_LEFT + PAD_RIGHT + widthOf(p.symbol, size, stretch, stacked) : 0))
  const fits = (size: number, stretch: number, stacked: boolean) => needs(size, stretch, stacked).reduce((a, b) => a + b, 0) <= width

  /** The first that fits: narrower letters, then smaller ones. */
  const search = (from: number, stacked: boolean): BarFit => {
    let [size, stretch] = [from, 100]
    while (stretch > NARROWEST && !fits(size, stretch, stacked)) stretch -= 5
    while (size > SMALLEST && !fits(size, stretch, stacked)) size -= 0.5
    return { size, kindSize: kindSizeOf(size, stacked), stretch, stacked, beats: equal }
  }

  let best = search(FULL_SIZE, false)
  if (best.size < ONE_LINE) {
    const two = search(ONE_LINE, true)
    if (two.size > best.size) best = two
  }

  // Even beats while every chord fits its own; else each chord what it needs, the rest shared by beats.
  const need = needs(best.size, best.stretch, best.stacked)
  const beat = width / symbols.length
  if (parts.every((p, i) => need[i] <= p.beats * beat)) return best
  const spare = Math.max(0, width - need.reduce((a, b) => a + b, 0))
  return { ...best, beats: parts.flatMap((p, i) => Array<number>(p.beats).fill((need[i] + (spare * p.beats) / symbols.length) / p.beats)) }
}
