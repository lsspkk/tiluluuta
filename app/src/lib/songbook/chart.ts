/**
 * Reads the songbook's text: chord symbols ("Am", "G7", "Bb", "D#dim", "C/E") and bar strings
 * ("C . . . | F . G7 ."). The syntax: docs/patterns/songbook-format.md. The symbols are read by
 * the one parser, lib/theory/symbols.ts (Task 96). Pure, no React.
 */
import type { Chord } from '../theory/chords'
import type { Key } from '../theory/key'
import { KINDS } from '../theory/kinds'
import { isSimpler, readSymbol, type BNaming } from '../theory/symbols'

export interface ReadChord {
  chord: Chord
  /** False when the band plays a simpler chord than the one written (Cadd9 → C). */
  exact: boolean
}

/**
 * Reads one chord symbol; throws on anything it doesn't know. `b`: how a bare B reads (the
 * songbook refuses it, the app's Finnish keyboard reads B♭). The slash bass is kept on the chord;
 * the band does not play it yet (Task 97), so a slash chord counts as played simpler.
 */
export function readChord(symbol: string, b: BNaming = 'refuse'): ReadChord {
  const chord = readSymbol(symbol, b)
  const kind = symbol.split('/')[0].replace(/^[A-Ha-h][#♯b♭]*/, '')
  return { chord, exact: chord.bass == null && !isSimpler(kind) }
}

/** The key from the home chord's symbol: "Am" → A minor, "C" → C major. */
export function readKey(symbol: string): Key {
  const { chord } = readChord(symbol)
  return { tonic: chord.root, mode: KINDS[chord.quality].minor ? 'minor' : 'major' }
}

/** One bar as written: its slots and an optional own time signature ("(2/4) G7 ."). */
export interface ReadBar {
  slots: (Chord | null)[]
  time?: string
}

export interface ReadBars {
  bars: ReadBar[]
  /** Symbols the band plays simpler, in order of appearance (for the preview). */
  approximations: string[]
}

/**
 * Reads a bar string: bars split by `|`, one token per beat, `.` holds the chord before, `%`
 * repeats the bar before, a leading `(3/4)` names an odd bar's time signature.
 */
export function readBars(text: string): ReadBars {
  const approximations: string[] = []
  const bars: ReadBar[] = []
  const cells = text.split('|').map((c) => c.trim())
  // A leading or trailing bar line leaves an empty cell at the ends.
  if (cells[0] === '') cells.shift()
  if (cells[cells.length - 1] === '') cells.pop()
  for (const cell of cells) {
    if (cell === '') throw new Error(`"${text}": an empty bar`)
    let tokens = cell.split(/\s+/)
    let time: string | undefined
    const own = /^\((\d+\/\d+)\)$/.exec(tokens[0])
    if (own) {
      time = own[1]
      tokens = tokens.slice(1)
    }
    if (tokens.length === 1 && tokens[0] === '%') {
      const before = bars[bars.length - 1]
      if (!before) throw new Error(`"${text}": % with no bar before it`)
      bars.push({ ...before, slots: [...before.slots] })
      continue
    }
    const slots = tokens.map((t) => {
      if (t === '.') return null
      const read = readChord(t)
      if (!read.exact && !approximations.includes(t)) approximations.push(t)
      return read.chord
    })
    bars.push(time ? { slots, time } : { slots })
  }
  return { bars, approximations }
}
