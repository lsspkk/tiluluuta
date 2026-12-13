import type { Chord } from '../../lib/theory/chords'
import { chordSymbol } from '../../lib/theory/chords'
import type { Key } from '../../lib/theory/key'
import { T } from '../../lib/texts/fi'

interface SuggestListProps {
  id: string
  chords: Chord[]
  active: number
  songKey: Key | null
  onPick: (chord: Chord) => void
}

/** The Tab list under a grid cell (ux-patterns § the keyboard grid): a listbox, the active option marked. */
export function SuggestList({ id, chords, active, songKey, onPick }: SuggestListProps) {
  return (
    <ul
      id={id}
      role="listbox"
      aria-label={T.nappaimisto.suggest}
      className="absolute top-full left-0 z-20 mt-1 w-28 overflow-hidden rounded-xl bg-surface py-1 shadow-lg ring-1 ring-ink/10"
    >
      {chords.map((chord, i) => (
        <li
          key={chord.quality}
          id={`${id}-${i}`}
          role="option"
          aria-selected={i === active}
          // Keep the grid focused: the click picks without moving focus out.
          onMouseDown={(e) => {
            e.preventDefault()
            onPick(chord)
          }}
          className={`font-display-fun cursor-pointer px-3 py-1 text-lg font-extrabold ${i === active ? 'bg-primary text-white' : 'text-ink hover:bg-primary/10'}`}
        >
          {chordSymbol(chord, songKey)}
        </li>
      ))}
    </ul>
  )
}
