import { memo } from 'react'
import type { Arrangement } from '../../lib/audio/arrange'
import { chordSymbol } from '../../lib/theory/chords'
import type { Key } from '../../lib/theory/key'
import { ChordSymbol } from './ChordSymbol'
import { PartBadge } from './PartBadge'
import { BAR_HEIGHT, BAR_LINE, BAR_LINE_END, BEAT_COLS, rowBand } from './sheetLook'

export interface Row {
  formIndex: number
  /** Set on the first row of a part. */
  startsPart: boolean
  bars: number[]
}

interface SheetRowProps {
  row: Row
  /** The row's place in the sheet, for the zebra band. */
  index: number
  arrangement: Arrangement
  songKey: Key | null
}

/**
 * One row of the chord sheet: up to 4 bars, a part's rehearsal mark in the gutter of its first
 * row. Static while playing: the playing beat is drawn by PlayCursor over it, found by the
 * `data-beat` of each beat cell (docs/dev/player-performance.md).
 */
export const SheetRow = memo(function SheetRow({ row, index, arrangement, songKey }: SheetRowProps) {
  const { meter, beatChords, bars } = arrangement
  const part = bars[row.bars[0]].part
  return (
    <div className="flex items-center gap-1">
      {/* The gutter: a part's rehearsal mark on its first row */}
      <div className="flex w-11 shrink-0 justify-center">{row.startsPart && <PartBadge part={part} />}</div>
      {/* The stripe covers the bars only, not the part gutter */}
      <div className={`grid min-w-0 flex-1 grid-cols-4 ${rowBand(index)}`}>
        {row.bars.map((barIndex, k) => (
          <div key={barIndex} className={`grid ${BAR_HEIGHT} ${BEAT_COLS[meter]} ${BAR_LINE} ${k === row.bars.length - 1 ? BAR_LINE_END : ''}`}>
            {Array.from({ length: meter }, (_, beat) => {
              const g = barIndex * meter + beat
              const chord = beatChords[g]
              const changes = chord && (g === 0 || !beatChords[g - 1] || chordSymbol(beatChords[g - 1]!) !== chordSymbol(chord))
              const show = chord && (changes || (beat === 0 && k === 0))
              return (
                <span key={beat} data-beat={g} className="relative flex items-center pl-1.5">
                  {show && <ChordSymbol chord={chord} songKey={songKey} />}
                </span>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
})
