import type { Chord } from '../../lib/theory/chords'
import type { Key } from '../../lib/theory/key'
import { symbolText } from './ChordSymbol'

interface ChordNameProps {
  chord: Chord
  songKey: Key | null
}

/** A chord's name on a button or a label, set as on the sheet (m on the line, 7 raised), in the size around it. */
export function ChordName({ chord, songKey }: ChordNameProps) {
  const { root, kind, raised, bass } = symbolText(chord, songKey)
  return (
    <span className="font-chord whitespace-nowrap">
      {root}
      <span className="text-[0.78em]">
        {kind}
        {raised && <span className="relative -top-[0.35em]">{raised}</span>}
        {bass}
      </span>
    </span>
  )
}
