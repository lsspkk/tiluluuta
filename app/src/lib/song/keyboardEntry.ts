/**
 * The keyboard grid's logic (Task 95, ux-patterns § Soinnut on a laptop): reading a typed chord,
 * the suggestion list, moving the cursor over every part's beats, and writing bars. Pure, no React.
 * The parser is the songbook's (lib/songbook/chart.ts), with the app's Finnish names in front of it.
 */
import type { Chord, Quality } from '../theory/chords'
import { QUALITIES } from '../theory/chords'
import { readBars, readChord } from '../songbook/chart'
import type { Meter } from '../styles/styles'
import type { Bar, PartId, Song } from './song'
import { emptyBar, keyOf } from './song'

/** The parts in playing order, as the grid shows them. */
export const GRID_PARTS: PartId[] = ['intro', 'A', 'B', 'C', 'D', 'vali', 'vali2', 'loppu']

/** The parts that show even when empty. */
const ALWAYS: PartId[] = ['intro', 'A', 'loppu']

/** The parts the grid shows: the always-there ones, those with bars, and those `opened` by hand. */
export function shownParts(song: Song, opened: PartId[]): PartId[] {
  return GRID_PARTS.filter((p) => ALWAYS.includes(p) || song.parts[p].length > 0 || opened.includes(p))
}

/** Bars per grid row. */
export const ROW_BARS = 4

export interface Cell {
  part: PartId
  bar: number
  slot: number
}

export type Typed = { kind: 'chord'; chord: Chord; exact: boolean } | { kind: 'hold' } | { kind: 'error'; message: string }

/**
 * One symbol as the app's Finnish names read: H is H, B is B♭ (the app shows B♭ as B), Bb too;
 * the first letter may be lower case. `.` holds the chord before.
 */
export function finnishSymbol(text: string): string {
  const t = text.trim()
  if (!t) return t
  const s = t[0].toUpperCase() + t.slice(1)
  const root = s[0] === 'B' && s[1] !== 'b' && s[1] !== '♭' ? `Bb${s.slice(1)}` : s
  // The slash bass too (C/B = C over B♭; Task 96).
  return root.replace(/\/[Bb](?![b♭])/, '/Bb')
}

/** What a typed text means: a chord, a held beat, or why it can't be read. */
export function readTyped(text: string): Typed {
  const t = text.trim()
  if (t === '.') return { kind: 'hold' }
  try {
    const { chord, exact } = readChord(t, 'finnish')
    return { kind: 'chord', chord, exact }
  } catch (e) {
    return { kind: 'error', message: (e as Error).message }
  }
}

/** The root a text starts with (for the suggestion list), or null. */
export function rootOfTyped(text: string): number | null {
  const m = /^[A-Ha-h][#♯b♭]?/.exec(finnishSymbol(text))
  if (!m) return null
  const read = readTyped(m[0])
  return read.kind === 'chord' ? read.chord.root : null
}

/** The seven kinds the app plays, on one root, in the order of the kind buttons. */
export function suggestions(root: number): Chord[] {
  return QUALITIES.map((q) => ({ root, quality: q.id as Quality }))
}

/** Every part's bars plus the one empty bar to type into at its end. */
export function shownBars(song: Song, part: PartId, meter: Meter): Bar[] {
  return [...song.parts[part], emptyBar(meter)]
}

/** The cell one step on (`dir` 1) or back (-1), across bars and parts; stays put at either end. */
export function stepCell(song: Song, at: Cell, dir: 1 | -1, meter: Meter, parts: PartId[] = GRID_PARTS): Cell {
  const count = (p: PartId) => shownBars(song, p, meter).length
  let { part, bar, slot } = at
  slot += dir
  if (slot >= meter) {
    slot = 0
    bar++
  } else if (slot < 0) {
    slot = meter - 1
    bar--
  }
  const pi = parts.indexOf(part)
  if (bar >= count(part)) {
    if (pi === parts.length - 1) return at
    return { part: parts[pi + 1], bar: 0, slot: 0 }
  }
  if (bar < 0) {
    if (pi === 0) return at
    part = parts[pi - 1]
    return { part, bar: count(part) - 1, slot: meter - 1 }
  }
  return { part, bar, slot }
}

/** The first beat of the next bar (`|`). */
export function nextBar(song: Song, at: Cell, meter: Meter, parts: PartId[] = GRID_PARTS): Cell {
  return stepCell(song, { ...at, slot: meter - 1 }, 1, meter, parts)
}

/** One grid row up (-1) or down (1): the same column, into the part before or after at the ends. */
export function rowCell(song: Song, at: Cell, dir: 1 | -1, meter: Meter, parts: PartId[] = GRID_PARTS): Cell {
  const count = (p: PartId) => shownBars(song, p, meter).length
  const col = at.bar % ROW_BARS
  const target = at.bar + dir * ROW_BARS
  if (target >= 0 && target < count(at.part)) return { ...at, bar: target }
  const pi = parts.indexOf(at.part) + dir
  if (pi < 0 || pi >= parts.length) return at
  const part = parts[pi]
  const n = count(part)
  // Into the part's first row going down, its last row going up, the nearest column there.
  const rowStart = dir === 1 ? 0 : Math.floor((n - 1) / ROW_BARS) * ROW_BARS
  return { part, bar: Math.min(rowStart + col, n - 1), slot: at.slot }
}

/** The first (`end` false) or last beat of the cursor's row. */
export function rowEnd(song: Song, at: Cell, end: boolean, meter: Meter): Cell {
  const n = shownBars(song, at.part, meter).length
  const start = at.bar - (at.bar % ROW_BARS)
  return end ? { ...at, bar: Math.min(start + ROW_BARS - 1, n - 1), slot: meter - 1 } : { ...at, bar: start, slot: 0 }
}

/** The song with the part's bars replaced; the first chord written fixes the key (Task 95). */
export function withBars(song: Song, part: PartId, bars: Bar[]): Song {
  const next = { ...song, parts: { ...song.parts, [part]: bars } }
  return next.key ? next : { ...next, key: keyOf(next) ?? undefined }
}

/** Writes a chord (or null: the chord before holds) into one beat; a beat of the empty end bar adds the bar. */
export function writeCell(song: Song, at: Cell, chord: Chord | null, meter: Meter): Song {
  const bars = song.parts[at.part].map((b) => [...b])
  if (at.bar >= bars.length) {
    if (!chord) return song
    bars.push(emptyBar(meter))
  }
  bars[at.bar][at.slot] = chord
  return withBars(song, at.part, bars)
}

/** An empty bar at the cursor (the bars from there on move one on), or at the part's end. */
export function addBar(song: Song, at: Cell, where: 'here' | 'end', meter: Meter): Song {
  const bars = song.parts[at.part]
  const to = where === 'end' ? bars.length : Math.min(at.bar, bars.length)
  return { ...song, parts: { ...song.parts, [at.part]: [...bars.slice(0, to), emptyBar(meter), ...bars.slice(to)] } }
}

/** Removes the cursor's bar (nothing on the empty end bar). */
export function removeBar(song: Song, at: Cell): Song {
  const bars = song.parts[at.part]
  if (at.bar >= bars.length) return song
  return { ...song, parts: { ...song.parts, [at.part]: bars.filter((_, i) => i !== at.bar) } }
}

/**
 * A pasted line of bars (`C | G7 | Am F | C`, the songbook's syntax with Finnish names) as bars of
 * `meter` beats: a bar with fewer chords than beats spreads them evenly when they divide the bar
 * (two chords in 4/4 take two beats each), else fills from the first beat.
 */
export function readPasted(text: string, meter: Meter): Bar[] {
  const line = text
    .replace(/\r?\n/g, ' | ')
    .split('|')
    .map((cell) =>
      cell
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((tok) => (tok === '.' || tok === '%' || /^\(\d+\/\d+\)$/.test(tok) ? tok : finnishSymbol(tok)))
        .join(' '),
    )
    .filter(Boolean)
    .join(' | ')
  if (!line) return []
  return readBars(line).bars.map(({ slots }) => {
    const bar = emptyBar(meter)
    const n = slots.length
    if (n < meter && meter % n === 0) slots.forEach((c, i) => (bar[(i * meter) / n] = c))
    else slots.slice(0, meter).forEach((c, i) => (bar[i] = c))
    return bar
  })
}

/** Writes pasted bars into the part from the cursor's bar on (over bars that are there, then new ones). */
export function pasteBars(song: Song, at: Cell, pasted: Bar[]): Song {
  if (!pasted.length) return song
  const bars = song.parts[at.part].map((b) => [...b])
  pasted.forEach((b, i) => (bars[at.bar + i] = b))
  return withBars(song, at.part, bars)
}
