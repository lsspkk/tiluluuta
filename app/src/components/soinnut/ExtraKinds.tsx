import type { Chord } from '../../lib/theory/chords'
import { NoteKeypad } from './NoteKeypad'
import { ChordName } from '../ui/ChordName'
import { extrasFor } from '../../lib/theory/kinds'
import type { Key } from '../../lib/theory/key'
import { T } from '../../lib/texts/fi'

interface ExtraKindsProps {
  chord: Chord
  songKey: Key | null
  /** The changed chord: a new kind, or a bass note (none when the root is tapped). */
  onChange: (chord: Chord) => void
}

/**
 * Soinnut's round 3, Lisää (Task 98, ux-patterns § Soinnut): the extra kinds of the chord's family
 * as whole symbols, then the bass-note keys (the chord's own root = no slash).
 */
export function ExtraKinds({ chord, songKey, onChange }: ExtraKindsProps) {
  return (
    <>
      <div className="grid grid-cols-4 gap-1">
        {extrasFor(chord.quality).map((kind) => (
          <button
            key={kind}
            type="button"
            onClick={() => onChange({ ...chord, quality: kind })}
            className={`font-chord h-11 rounded-lg text-base font-semibold whitespace-nowrap ${kind === chord.quality ? 'bg-primary text-white' : 'bg-primary/10'}`}
          >
            <ChordName chord={{ root: chord.root, quality: kind }} songKey={songKey} />
          </button>
        ))}
      </div>
      <p className="px-1 text-xs font-bold text-ink-muted">{T.soinnut.bass}</p>
      <NoteKeypad
        songKey={songKey}
        chosen={chord.bass ?? chord.root}
        label={(name, pc) => (pc === chord.root ? name : `/${name}`)}
        onNote={(pc) => {
          const { bass: _old, ...plain } = chord
          onChange(pc === chord.root ? plain : { ...plain, bass: pc })
        }}
      />
    </>
  )
}
