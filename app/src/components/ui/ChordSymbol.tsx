import type { Chord } from '../../lib/theory/chords'
import { chordSymbol, ROOT_NAMES } from '../../lib/theory/chords'

interface ChordSymbolProps {
  chord: Chord
  /** false = the root only (the roots round on Soinnut). */
  withKind?: boolean
  /** The chord playing now. */
  now?: boolean
}

/** A chord on the sheet: root and kind on one line, one size ("Am", "G7"; ux-patterns §3 Chord symbol). */
export function ChordSymbol({ chord, withKind = true, now = false }: ChordSymbolProps) {
  return (
    <span className={`font-display-fun text-lg font-extrabold whitespace-nowrap ${now ? 'text-highlight' : 'text-ink'}`}>
      {withKind ? chordSymbol(chord) : ROOT_NAMES[chord.root]}
    </span>
  )
}
