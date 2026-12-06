import type { Chord } from '../../lib/theory/chords'
import { chordSymbol, ROOT_COLORS, ROOT_NAMES } from '../../lib/theory/chords'
import type { Bar } from '../../lib/song/song'

interface BarViewProps {
  bar: Bar
  /** The chord still sounding from the bar before, shown faded until a chord starts here. */
  carried?: Chord
  /** Show only the root ("A") or the full symbol ("Am"). */
  label: 'root' | 'symbol'
  selected?: boolean
  /** Beat slot to mark inside a selected bar; null marks the bar as a whole. */
  selectedSlot?: number | null
  onTapSlot: (slot: number) => void
}

/**
 * One bar as a row of beat cells. A chord colours its cells until the next chord starts, so a
 * whole-bar chord looks like one block; inside a selected bar the beat lines show.
 */
export function BarView({ bar, carried, label, selected = false, selectedSlot = null, onTapSlot }: BarViewProps) {
  let sounding: Chord | undefined = carried
  let started = false
  const cells = bar.map((slotChord, slot) => {
    const starts = slotChord != null
    if (starts) {
      sounding = slotChord
      started = true
    }
    return { slot, chord: sounding, starts, faded: !started }
  })

  return (
    <div className={`h-16 rounded-2xl ${selected ? 'ring-4 ring-control ring-offset-2' : ''}`}>
      <div className={`grid h-full ${bar.length === 4 ? 'grid-cols-4' : bar.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
        {cells.map((cell) => {
          const color = cell.chord ? ROOT_COLORS[cell.chord.root] : 'bg-surface text-ink-muted'
          const first = cell.slot === 0
          const last = cell.slot === bar.length - 1
          const line = !first && (selected || cell.starts) ? 'border-l-2 border-white/80' : ''
          const mark = selected && selectedSlot === cell.slot ? 'ring-4 ring-inset ring-control' : ''
          return (
            <button
              key={cell.slot}
              type="button"
              onClick={() => onTapSlot(cell.slot)}
              className={`font-display-fun flex items-center justify-start overflow-visible pl-1.5 text-2xl font-extrabold whitespace-nowrap ${color} ${line} ${mark} ${
                first ? 'rounded-l-2xl' : ''
              } ${last ? 'rounded-r-2xl' : ''} ${cell.faded && cell.chord ? 'opacity-40' : ''}`}
            >
              {cell.starts && cell.chord ? (label === 'root' ? ROOT_NAMES[cell.chord.root] : chordSymbol(cell.chord)) : ''}
              {first && !cell.starts && !cell.chord ? '·' : ''}
            </button>
          )
        })}
      </div>
    </div>
  )
}
