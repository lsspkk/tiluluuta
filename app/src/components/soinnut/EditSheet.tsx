import type { Chord } from '../../lib/theory/chords'
import type { Key } from '../../lib/theory/key'
import { ChordSymbol } from '../ui/ChordSymbol'
import { BAR_HEIGHT, BAR_LINE, BAR_LINE_END, BEAT_COLS, BEAT_HIT, rowBand } from '../ui/sheetLook'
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
  /** The song's key: sharps or flats in the names. */
  songKey: Key | null
}

/**
 * The editing view of the chord sheet: the same look as the player's sheet (4 bars per row,
 * short bar lines, ChordSymbol on the beat it starts), every beat a tap target. Like iReal Pro's editor:
 * tap a measure, then the keypad.
 */
export function EditSheet({ bars, carried, label, selectedBar, selectedSlot, onTapSlot, songKey }: EditSheetProps) {
  const rows: number[][] = []
  bars.forEach((_, i) => (i % 4 === 0 ? rows.push([i]) : rows[rows.length - 1].push(i)))

  return (
    <div className="flex flex-col gap-2.5">
      {rows.map((row, r) => (
        <div key={r} className={`grid grid-cols-4 ${rowBand(r)}`}>
          {row.map((barIndex, k) => {
            const bar = bars[barIndex]
            const selected = barIndex === selectedBar
            return (
              <div
                key={barIndex}
                className={`grid ${BAR_HEIGHT} ${BEAT_COLS[bar.length] ?? 'grid-cols-4'} ${BAR_LINE} ${k === row.length - 1 ? BAR_LINE_END : ''} ${
                  selected ? 'bg-highlight/20' : ''
                }`}
              >
                {bar.map((chord, slot) => {
                  const mark = selected && selectedSlot === slot ? 'bg-highlight/40' : ''
                  const placeholder = slot === 0 && !carried[barIndex] && !bar.some(Boolean)
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => onTapSlot(barIndex, slot)}
                      className={`flex items-center overflow-visible pl-1.5 ${BEAT_HIT} ${mark}`}
                    >
                      {chord ? (
                        <ChordSymbol chord={chord} withKind={label === 'symbol'} songKey={songKey} />
                      ) : placeholder ? (
                        <span className="font-display-fun text-lg text-ink-muted/40">·</span>
                      ) : null}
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
