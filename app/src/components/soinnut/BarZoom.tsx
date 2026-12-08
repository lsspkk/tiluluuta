import type { ReactNode } from 'react'
import type { Chord } from '../../lib/theory/chords'
import { rootName } from '../../lib/theory/chords'
import type { Key } from '../../lib/theory/key'
import type { Bar } from '../../lib/song/song'

interface BarZoomProps {
  bar: Bar
  /** Chord sounding when the bar starts (from the bars before), shown dim on an empty beat 1. */
  carried: Chord | undefined
  /** Chosen beat; null = the whole bar (a note then fills it all). */
  slot: number | null
  onTapBeat: (slot: number) => void
  /** Buttons at the end of the row (undo, clear, delete). */
  children?: ReactNode
  /** The song's key: sharps or flats in the names. */
  songKey: Key | null
}

/** The selected bar, big, one row: tap a beat, then a note. */
export function BarZoom({ bar, carried, slot, onTapBeat, children, songKey }: BarZoomProps) {
  return (
    <div className="flex items-center gap-1">
    <div className={`grid min-w-0 flex-1 gap-1 rounded-xl p-1 ${slot === null ? 'bg-highlight/25' : 'bg-surface'}`} style={{ gridTemplateColumns: `repeat(${bar.length}, 1fr)` }}>
      {bar.map((chord, i) => {
        const shown = chord ?? (i === 0 ? carried : undefined)
        return (
          <button
            key={i}
            type="button"
            onClick={() => onTapBeat(i)}
            className={`relative h-14 rounded-lg ${slot === i ? 'bg-highlight text-white' : 'bg-background'}`}
          >
            <span className="absolute top-0.5 left-1.5 text-xs text-ink-muted">{i + 1}</span>
            <span className={`font-display-fun text-2xl font-extrabold ${chord ? '' : 'opacity-30'}`}>{shown ? rootName(shown.root, songKey) : '–'}</span>
          </button>
        )
      })}
    </div>
    {children}
    </div>
  )
}
