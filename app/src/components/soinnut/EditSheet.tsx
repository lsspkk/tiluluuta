import { useRef } from 'react'
import type { Chord } from '../../lib/theory/chords'
import type { Key } from '../../lib/theory/key'
import { fitBar } from '../../lib/sheet/fitBar'
import { ChordSymbol, symbolText } from '../ui/ChordSymbol'
import { useLongPress } from './useLongPress'
import { useWidth } from '../ui/useWidth'
import { BAR_HEIGHT, BAR_LINE, BAR_LINE_END, BEAT_HIT, beatColumns, rowBand } from '../ui/sheetLook'
import type { Bar } from '../../lib/song/song'

interface EditSheetProps {
  bars: Bar[]
  /** Chord sounding at the start of each bar (carried from earlier bars). */
  carried: (Chord | undefined)[]
  selectedBar: number | null
  /** Beat marked inside the selected bar; null = the bar as a whole. */
  selectedSlot: number | null
  onTapSlot: (bar: number, slot: number) => void
  /** Marked bars, first and last (Task 172). */
  marked?: [number, number] | null
  onLongPress?: (bar: number) => void
  /** The song's key: sharps or flats in the names. */
  songKey: Key | null
}

/**
 * The editing view of the chord sheet: the same look as the player's sheet (4 bars per row,
 * short bar lines, ChordSymbol on the beat it starts), every beat a tap target. Like iReal Pro's editor:
 * tap a measure, then the keypad.
 */
export function EditSheet({ bars, carried, selectedBar, selectedSlot, onTapSlot, marked, onLongPress, songKey }: EditSheetProps) {
  const sheet = useRef<HTMLDivElement>(null)
  const barWidth = useWidth(sheet) / 4
  const longPress = useLongPress(onLongPress)
  const rows: number[][] = []
  bars.forEach((_, i) => (i % 4 === 0 ? rows.push([i]) : rows[rows.length - 1].push(i)))

  return (
    <div ref={sheet} className="flex flex-col gap-2.5">
      {rows.map((row, r) => (
        <div key={r} className={`grid grid-cols-4 ${rowBand(r)}`}>
          {row.map((barIndex, k) => {
            const bar = bars[barIndex]
            const selected = barIndex === selectedBar
            const inArea = marked != null && barIndex >= marked[0] && barIndex <= marked[1]
            const texts = bar.map((chord) => (chord ? symbolText(chord, songKey) : null))
            const fit = fitBar(texts, barWidth)
            return (
              <div
                key={barIndex}
                {...longPress(barIndex)}
                className={`grid select-none [-webkit-touch-callout:none] ${BAR_HEIGHT} ${BAR_LINE} ${k === row.length - 1 ? BAR_LINE_END : ''} ${
                  inArea ? 'bg-primary/25' : selected ? 'bg-highlight/20' : ''
                }`}
                style={{ gridTemplateColumns: beatColumns(fit.beats) }}
              >
                {texts.map((text, slot) => {
                  const mark = selected && selectedSlot === slot ? 'bg-highlight/40' : ''
                  const placeholder = slot === 0 && !carried[barIndex] && !bar.some(Boolean)
                  return (
                    <button
                      key={slot}
                      type="button"
                      aria-pressed={marked === undefined ? undefined : inArea}
                      onClick={() => onTapSlot(barIndex, slot)}
                      className={`flex items-center overflow-visible pl-1 ${BEAT_HIT} ${mark}`}
                    >
                      {text ? (
                        <ChordSymbol text={text} fit={fit} />
                      ) : placeholder ? (
                        <span className="font-chord text-lg text-ink-muted/40">·</span>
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
