/**
 * Reads the songbook's text: chord symbols ("Am", "G7", "Bb", "D#dim", "C/E") and bar strings
 * ("C . . . | F . G7 ."). The syntax: docs/patterns/songbook-format.md. Pure, no React.
 */
import type { Chord, Quality } from '../theory/chords'
import type { Key } from '../theory/key'

const LETTERS: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, H: 11 }

/** Written kind → app kind, and whether the app plays it exactly. */
const KINDS: Record<string, { quality: Quality; exact: boolean }> = {
  '': { quality: 'maj', exact: true },
  maj: { quality: 'maj', exact: true },
  M: { quality: 'maj', exact: true },
  m: { quality: 'min', exact: true },
  min: { quality: 'min', exact: true },
  '-': { quality: 'min', exact: true },
  '7': { quality: '7', exact: true },
  maj7: { quality: 'maj7', exact: true },
  M7: { quality: 'maj7', exact: true },
  'Δ': { quality: 'maj7', exact: true },
  'Δ7': { quality: 'maj7', exact: true },
  m7: { quality: 'm7', exact: true },
  min7: { quality: 'm7', exact: true },
  '-7': { quality: 'm7', exact: true },
  dim: { quality: 'dim', exact: true },
  o: { quality: 'dim', exact: true },
  '°': { quality: 'dim', exact: true },
  sus4: { quality: 'sus4', exact: true },
  sus: { quality: 'sus4', exact: true },
  '6': { quality: 'maj', exact: false },
  add9: { quality: 'maj', exact: false },
  aug: { quality: 'maj', exact: false },
  '+': { quality: 'maj', exact: false },
  '9': { quality: '7', exact: false },
  '13': { quality: '7', exact: false },
  '7sus4': { quality: '7', exact: false },
  m6: { quality: 'min', exact: false },
  m9: { quality: 'min', exact: false },
  madd9: { quality: 'min', exact: false },
  m7b5: { quality: 'dim', exact: false },
  'ø': { quality: 'dim', exact: false },
  dim7: { quality: 'dim', exact: false },
  o7: { quality: 'dim', exact: false },
}

export interface ReadChord {
  chord: Chord
  /** False when the band plays a simpler chord than the one written (Cadd9 → C). */
  exact: boolean
}

/** One root: a letter (H, or Bb for the black key under it) and accidentals; a bare B is refused. */
function readRoot(text: string): { pc: number; rest: string } {
  const letter = text[0]
  if (letter === 'B') {
    if (text[1] === 'b' || text[1] === '♭') return { pc: 10, rest: text.slice(2) }
    throw new Error(`"${text}": write H or Bb, a bare B is ambiguous`)
  }
  if (!(letter in LETTERS)) throw new Error(`"${text}": unknown root`)
  let pc = LETTERS[letter]
  let i = 1
  // Accidentals come straight after the letter ("Eb", "F#m"); a "b" later on belongs to the kind (m7b5).
  while (text[i] === '#' || text[i] === '♯' || text[i] === 'b' || text[i] === '♭') {
    pc += text[i] === '#' || text[i] === '♯' ? 1 : -1
    i++
  }
  return { pc: (pc + 12) % 12, rest: text.slice(i) }
}

/** Reads one chord symbol; throws on anything it doesn't know. A slash bass is dropped. */
export function readChord(symbol: string): ReadChord {
  const [main] = symbol.split('/')
  const { pc, rest } = readRoot(main)
  const kind = KINDS[rest]
  if (!kind) throw new Error(`"${symbol}": unknown chord kind "${rest}"`)
  return { chord: { root: pc, quality: kind.quality }, exact: kind.exact && !symbol.includes('/') }
}

/** The key from the home chord's symbol: "Am" → A minor, "C" → C major. */
export function readKey(symbol: string): Key {
  const { chord } = readChord(symbol)
  return { tonic: chord.root, mode: chord.quality === 'min' || chord.quality === 'm7' ? 'minor' : 'major' }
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
