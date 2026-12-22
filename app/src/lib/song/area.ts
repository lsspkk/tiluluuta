/**
 * An area of whole bars in one part: marking it, copying, pasting, removing, repeating a bar
 * (Tasks 172–173, ux-patterns § Soinnut). Pure, no React.
 */
import { chordSymbol } from '../theory/chords'
import type { Key } from '../theory/key'
import type { Meter } from '../styles/styles'
import type { Bar } from './song'
import { emptyBar } from './song'

/** Marked bars, from `anchor` (tapped first) to `to`, either way round. `open`: the next tap extends it. */
export interface Area {
  anchor: number
  to: number
  open: boolean
}

export const firstBar = (a: Area) => Math.min(a.anchor, a.to)
export const lastBar = (a: Area) => Math.max(a.anchor, a.to)

/** The area after a tap on a bar: marks it, extends to it, clears the only bar, or starts again. */
export function tapArea(area: Area | null, bar: number): Area | null {
  if (!area) return { anchor: bar, to: bar, open: true }
  if (area.open) return bar === area.anchor ? null : { ...area, to: bar, open: false }
  return { anchor: bar, to: bar, open: true }
}

/** The marked bars that exist (the empty end bar is only a place to paste). */
export function areaBars(bars: Bar[], area: Area): Bar[] {
  return bars.slice(firstBar(area), lastBar(area) + 1)
}

/** A copy of the marked bars. One that starts on a held chord takes that chord along. */
export function copyArea(bars: Bar[], area: Area): Bar[] {
  const copy = areaBars(bars, area).map((b) => [...b])
  if (copy.length && !copy[0][0]) copy[0][0] = bars.slice(0, firstBar(area)).flat().reduce((held, c) => c ?? held, null)
  return copy
}

/** The clip written over the bars from `at` on, longer if needed; bars of another meter are cut or filled. */
export function pasteAt(bars: Bar[], at: number, clip: Bar[], meter: Meter): Bar[] {
  const out = bars.map((b) => [...b])
  const from = Math.min(at, out.length)
  clip.forEach((b, i) => (out[from + i] = [...b, ...emptyBar(meter)].slice(0, meter)))
  return out
}

export function removeArea(bars: Bar[], area: Area): Bar[] {
  return bars.filter((_, i) => i < firstBar(area) || i > lastBar(area))
}

/** The bar before `at` written again at `at`, or null when there is none. */
export function repeatBar(bars: Bar[], at: number, meter: Meter): Bar[] | null {
  if (at < 1 || at > bars.length) return null
  return pasteAt(bars, at, copyArea(bars, { anchor: at - 1, to: at - 1, open: false }), meter)
}

/** Bars as text in the app's note names, as the keyboard grid pastes them: "| C . . . | Am . F . |". */
export function barsText(bars: Bar[], key: Key | null): string {
  return `| ${bars.map((b) => b.map((c) => (c ? chordSymbol(c, key) : '.')).join(' ')).join(' | ')} |`
}
