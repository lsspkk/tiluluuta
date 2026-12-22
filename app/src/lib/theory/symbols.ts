/**
 * Chord symbols (Task 96): one parser, text → chord and chord → text, for the songbook import, the
 * keyboard grid and the display. A chord is a root, a kind and an optional bass note (C/E, Am/G).
 * Spellings as charts write them (MuseScore's chord symbol syntax, docs/web/ux-musescore-chord-symbols.txt;
 * iReal Pro's "-", "Δ", "ø", "o"): m mi min -, M Ma maj Δ, dim o °, ø 0 m7b5, aug +, sus, add,
 * b ♭ # ♯, parentheses and commas ignored. Pure, no React.
 *
 * Note names: the app writes Finnish ones (H = the note below C, B = the one below H, Task 46).
 * Reading takes `b`: 'finnish' (B = B♭), 'english' (B = H) or 'refuse' (a bare B is an error: the
 * songbook's rule, where the text may come from either tradition).
 */
import type { Chord } from './chords'
import { rootName } from './chords'
import type { Key } from './key'
import { KINDS, type Kind } from './kinds'

export type BNaming = 'finnish' | 'english' | 'refuse'

const LETTERS: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, H: 11 }

/** Written kinds, after `normalise`, → the app's kind. */
const WRITTEN: Record<string, Kind> = {
  '': 'maj', maj: 'maj',
  m: 'min',
  '7': '7', dom7: '7',
  maj7: 'maj7', 'maj7#11': 'maj7',
  m7: 'm7',
  dim: 'dim',
  sus4: 'sus4', sus: 'sus4', 4: 'sus4',
  sus2: 'sus2', 2: 'sus2',
  '7sus4': '7sus4', '7sus': '7sus4', '9sus4': '7sus4', '9sus': '7sus4',
  6: '6', maj6: '6', '6/9': '69', 69: '69', '6add9': '69',
  add9: 'add9', add2: 'add9',
  maj9: 'maj9',
  9: '9', 13: '13', '7add13': '13', '9/13': '13',
  '7b9': '7b9', '7#9': '7#9',
  aug: 'aug', '#5': 'aug',
  m6: 'm6', m9: 'm9',
  mmaj7: 'mMaj7',
  m7b5: 'm7b5', 'm7-5': 'm7b5',
  dim7: 'dim7',
}

/** Written kinds the app has no kind for, read as the nearest one it has (played simpler). */
const SIMPLER: Record<string, Kind> = { madd9: 'min', 11: '7sus4', '7#5': 'aug', '7b5': '7' }

/** One spelling for every way of writing the same thing. */
function normalise(kind: string): string {
  let k = kind.replace(/[()\s,]/g, '').replace(/♭/g, 'b').replace(/♯/g, '#')
  k = k.replace(/^ø7?/, 'm7b5').replace(/^0$/, 'm7b5').replace(/^[o°]/, 'dim')
  k = k.replace(/^\+$/, 'aug').replace(/^\+/, 'aug').replace(/^aug5?/, 'aug')
  // Major words before minor ones: "Maj7", "Ma7", "M7", "Δ" (and "mMaj7", "m/maj7", "mM7").
  k = k.replace(/^(m|mi|min|-)\/?(Maj|maj|Ma|ma|M|Δ)7?$/, 'mmaj7')
  // A bare triangle is a maj7 (iReal Pro, jazz charts); "M" or "maj" alone is a plain major.
  k = k.replace(/^Δ$/, 'maj7')
  k = k.replace(/^(Maj|maj|Ma|ma|M|Δ)(?=\d|$)/, 'maj')
  k = k.replace(/^(min|mi|-)/, 'm')
  if (k === 'maj') return ''
  if (k === 'dim' || k === 'dim5') return 'dim'
  return k
}

/** A note name: a letter and accidentals; what follows is the kind. */
function readNote(text: string, b: BNaming): { pc: number; rest: string } {
  const letter = text[0]?.toUpperCase()
  let i = 1
  let pc: number
  if (letter === 'B') {
    if (text[1] === 'b' || text[1] === '♭') {
      // English Bb, also understood in Finnish text ("Bb" can only mean B♭).
      pc = 10
      i = 2
    } else if (b === 'refuse') throw new Error(`"${text}": write H or Bb, a bare B is ambiguous`)
    else pc = b === 'finnish' ? 10 : 11
  } else if (letter && letter in LETTERS) pc = LETTERS[letter]
  else throw new Error(`"${text}": unknown note`)
  // Accidentals come straight after the letter ("Eb", "F#m"); a "b" later belongs to the kind (m7b5).
  while (text[i] === '#' || text[i] === '♯' || text[i] === 'b' || text[i] === '♭') {
    pc += text[i] === '#' || text[i] === '♯' ? 1 : -1
    i++
  }
  // Finnish -is / -es names (Fis, Es, As) are not read: charts write F# and Eb.
  return { pc: (pc + 12) % 12, rest: text.slice(i) }
}

/** The kind's written text → the app's kind, or null when the app does not know it. */
export function readKind(text: string): Kind | null {
  const k = normalise(text)
  return WRITTEN[k] ?? SIMPLER[k] ?? null
}

/** True when the written kind is read as a simpler one the app has (Cmadd9 → Cm). */
export function isSimpler(text: string): boolean {
  const k = normalise(text)
  return !(k in WRITTEN) && k in SIMPLER
}

/** Reads a chord symbol ("Am7", "F#m7♭5", "Dø", "C6/9", "G/H", "Am/G"); throws on what it doesn't know. */
export function readSymbol(symbol: string, b: BNaming = 'finnish'): Chord {
  const text = symbol.trim()
  // The bass note is after the last slash, unless that slash is "6/9" or "9/13".
  const slash = text.search(/\/(?=[A-Ha-h][#♯b♭]*$)/)
  const main = slash >= 0 ? text.slice(0, slash) : text
  const { pc, rest } = readNote(main, b)
  const kind = readKind(rest)
  if (!kind) throw new Error(`"${symbol}": unknown chord kind "${rest}"`)
  const chord: Chord = { root: pc, quality: kind }
  if (slash >= 0) {
    const bass = readNote(text.slice(slash + 1), b)
    if (bass.rest) throw new Error(`"${symbol}": unknown bass note`)
    if (bass.pc !== pc) chord.bass = bass.pc
  }
  return chord
}

/** The chord as the app writes it: "C", "Am7", "B♭maj7", "F♯m7♭5", "C6/9", "C/E"; spelled for `key`. */
export function writeSymbol(chord: Chord, key?: Key | null): string {
  const bass = chord.bass != null && chord.bass !== chord.root ? '/' + rootName(chord.bass, key) : ''
  return rootName(chord.root, key) + KINDS[chord.quality].suffix + bass
}

/** Moves a chord by `steps` semitones: the root and the bass note together, the kind stays. */
export function transposeChord(chord: Chord, steps: number): Chord {
  const move = (pc: number) => (((pc + steps) % 12) + 12) % 12
  return chord.bass == null ? { ...chord, root: move(chord.root) } : { ...chord, root: move(chord.root), bass: move(chord.bass) }
}
