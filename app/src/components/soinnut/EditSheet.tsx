import type { Chord } from '../../lib/theory/chords'
import { chordSymbol, ROOT_NAMES } from '../../lib/theory/chords'
import type { Bar } from '../../lib/song/song'

interface EditSheetProps {
  bars: Bar[]
  /** Chord sounding at the start of each bar (carried from earlier bars). */
  carried: (Chord | undefined)[]
  label: 'root' | 'symbol'
  selectedBar: number | null
  /** Beat marked inside the selected bar; null = the bar as a whole. */
  selectedSlot: number | null
  onTapSlot: (bar: number, slot: number) => void
}

/**
 * The editing view of the chord sheet: the same look as the player's sheet (4 bars per row,
 * bar lines, symbols on the beat they start), every beat a tap target. Like iReal Pro's editor:
 * tap a measure, then the keypad.
 */
export function EditSheet({ bars, carried, label, selectedBar, selectedSlot, onTapSlot }: EditSheetProps) {
  const rows: number[][] = []
  bars.forEach((_, i) => (i % 4 === 0 ? rows.push([i]) : rows[rows.length - 1].push(i)))

  return (
    <div className="flex flex-col gap-1.5">
      {rows.map((row, r) => (
        <div key={r} className="grid grid-cols-4 border-r-2 border-ink">
          {row.map((barIndex) => {
            const bar = bars[barIndex]
            const selected = barIndex === selectedBar
            return (
              <div
                key={barIndex}
                className={`grid h-11 border-l-2 border-ink ${bar.length === 4 ? 'grid-cols-4' : bar.length === 3 ? 'grid-cols-3' : 'grid-cols-2'} ${
                  selected ? 'bg-highlight/20' : ''
                }`}
              >
                {bar.map((chord, slot) => {
                  const shown = chord
                  const mark = selected && selectedSlot === slot ? 'bg-highlight/40' : ''
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => onTapSlot(barIndex, slot)}
                      className={`font-display-fun flex items-center overflow-visible pl-0.5 text-lg font-extrabold whitespace-nowrap ${mark}`}
                    >
                      {shown ? (label === 'root' ? ROOT_NAMES[shown.root] : chordSymbol(shown)) : slot === 0 && !carried[barIndex] && !bar.some(Boolean) ? (
                        <span className="text-ink-muted/40">·</span>
                      ) : (
                        ''
                      )}
                    </button>
                  )
                })}
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
