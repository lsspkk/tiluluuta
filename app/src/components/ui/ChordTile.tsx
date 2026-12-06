import type { Chord } from '../../lib/theory/chords'
import { chordSymbol, ROOT_COLORS } from '../../lib/theory/chords'

interface ChordTileProps {
  chord: Chord
  selected?: boolean
  onClick?: () => void
  size?: 'normal' | 'small'
}

/** One bar's chord as a coloured tile; the colour is the root's colour. */
export function ChordTile({ chord, selected = false, onClick, size = 'normal' }: ChordTileProps) {
  const sizeClass = size === 'small' ? 'h-10 min-w-10 text-lg px-1' : 'h-16 text-2xl'
  return (
    <button
      type="button"
      onClick={onClick}
      className={`font-display-fun flex items-center justify-center rounded-2xl font-extrabold ${sizeClass} ${ROOT_COLORS[chord.root]} ${
        selected ? 'ring-4 ring-control ring-offset-2' : ''
      }`}
    >
      {chordSymbol(chord)}
    </button>
  )
}
