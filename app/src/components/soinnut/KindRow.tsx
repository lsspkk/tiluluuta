import type { Chord, Quality } from '../../lib/theory/chords'
import { QUALITIES } from '../../lib/theory/chords'
import type { Key } from '../../lib/theory/key'
import { ChordName } from '../ui/ChordName'

/** The kinds a child's songs use most; the rest are in rounds 2 and 3. */
const COMMON: Quality[] = ['maj', 'min', '7', 'maj7', 'm7']

interface KindRowProps {
  /** The chord just placed, or the tapped one; null = none yet. */
  chord: Chord | null
  songKey: Key | null
  onKind: (quality: Quality) => void
}

/** A row over the note keypad: the chord and its common kinds (Task 172). */
export function KindRow({ chord, songKey, onKind }: KindRowProps) {
  return (
    <div className="grid grid-cols-6 items-center gap-1">
      <span className="font-chord text-center text-xl font-semibold whitespace-nowrap">{chord ? <ChordName chord={chord} songKey={songKey} /> : '–'}</span>
      {QUALITIES.filter((q) => COMMON.includes(q.id)).map((q) => (
        <button
          key={q.id}
          type="button"
          disabled={!chord}
          aria-pressed={chord?.quality === q.id}
          onClick={() => onKind(q.id)}
          className={`h-11 rounded-lg text-base font-bold whitespace-nowrap disabled:opacity-40 ${chord?.quality === q.id ? 'bg-primary text-white' : 'bg-primary/10'}`}
        >
          {q.label}
        </button>
      ))}
    </div>
  )
}
