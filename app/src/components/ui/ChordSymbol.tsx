import type { Chord } from '../../lib/theory/chords'
import { chordSymbol, rootName } from '../../lib/theory/chords'
import type { Key } from '../../lib/theory/key'

interface ChordSymbolProps {
  chord: Chord
  /** false = the root only (the roots round on Soinnut). */
  withKind?: boolean
  /** The chord playing now. */
  now?: boolean
  /** The song's key: sharps or flats in the name. */
  songKey?: Key | null
}

/** A chord on the sheet: root and kind on one line, one size ("Am", "G7"; ux-patterns §3 Chord symbol). */
export function ChordSymbol({ chord, withKind = true, now = false, songKey = null }: ChordSymbolProps) {
  return (
    <span className={`font-display-fun text-lg font-extrabold whitespace-nowrap ${now ? 'text-highlight' : 'text-ink'}`}>
      {withKind ? chordSymbol(chord, songKey) : rootName(chord.root, songKey)}
    </span>
  )
}
