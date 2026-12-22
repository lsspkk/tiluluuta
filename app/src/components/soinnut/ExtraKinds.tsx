import type { Chord } from '../../lib/theory/chords'
import { ChordName } from '../ui/ChordName'
import { ROOT_COLORS, rootNames } from '../../lib/theory/chords'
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
 * as whole symbols, then the bass-note keys in the root colours (the chord's own root = no slash).
 */
export function ExtraKinds({ chord, songKey, onChange }: ExtraKindsProps) {
  const names = rootNames(songKey)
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
      <div className="grid grid-cols-6 gap-1">
        {names.map((name, pc) => {
          const chosen = pc === (chord.bass ?? chord.root)
          return (
            <button
              key={name}
              type="button"
              aria-pressed={chosen}
              onClick={() => {
                const { bass: _old, ...plain } = chord
                onChange(pc === chord.root ? plain : { ...plain, bass: pc })
              }}
              className={`font-chord h-11 rounded-lg text-xl font-bold whitespace-nowrap ${ROOT_COLORS[pc]} ${chosen ? 'ring-4 ring-ink ring-inset' : ''}`}
            >
              {pc === chord.root ? name : `/${name}`}
            </button>
          )
        })}
      </div>
    </>
  )
}
