import { useEffect, useRef } from 'react'
import type { Arrangement } from '../../lib/audio/arrange'
import { chordSymbol } from '../../lib/theory/chords'
import { PART_COLORS, PART_LABELS } from '../../lib/song/song'

interface ChordSheetProps {
  arrangement: Arrangement
  /** Song beat now playing (bar * meter + beat), or -1 when stopped. */
  beatIndex: number
}

interface Row {
  /** Set on the first row of a part. */
  formIndex: number
  startsPart: boolean
  bars: number[]
}

/** Lays the bars out like a fake book: 4 bars per row, every part starts a new row. */
function layoutRows(arrangement: Arrangement): Row[] {
  const rows: Row[] = []
  arrangement.bars.forEach((info, i) => {
    const prev = arrangement.bars[i - 1]
    const last = rows[rows.length - 1]
    const newPart = !prev || prev.formIndex !== info.formIndex
    if (newPart || last.bars.length === 4) rows.push({ formIndex: info.formIndex, startsPart: newPart, bars: [i] })
    else last.bars.push(i)
  })
  return rows
}

/**
 * Accompaniment chord sheet: chord symbols on the beats where they change, bar lines, part labels.
 * The bar and chord playing now are highlighted and the sheet scrolls along.
 */
export function ChordSheet({ arrangement, beatIndex }: ChordSheetProps) {
  const { meter, beatChords, bars } = arrangement
  const rows = layoutRows(arrangement)
  const currentBar = beatIndex >= 0 ? Math.floor(beatIndex / meter) : -1
  const rowRefs = useRef<(HTMLDivElement | null)[]>([])
  const currentRow = rows.findIndex((r) => r.bars.includes(currentBar))

  useEffect(() => {
    if (currentRow >= 0) rowRefs.current[currentRow]?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [currentRow])

  return (
    <div className="flex flex-col gap-2">
      {rows.map((row, r) => {
        const part = bars[row.bars[0]].part
        return (
          <div key={r} ref={(el) => void (rowRefs.current[r] = el)}>
            {row.startsPart && (
              <span className={`mb-1 inline-block rounded-lg px-2 text-sm font-bold ${PART_COLORS[part]}`}>{PART_LABELS[part]}</span>
            )}
            <div className="grid grid-cols-4 border-r-2 border-ink">
              {row.bars.map((barIndex, k) => (
                <div
                  key={barIndex}
                  className={`grid h-11 border-l-2 border-ink ${meter === 4 ? 'grid-cols-4' : meter === 3 ? 'grid-cols-3' : 'grid-cols-2'} ${
                    barIndex === currentBar ? 'bg-highlight/15' : ''
                  }`}
                >
                  {Array.from({ length: meter }, (_, beat) => {
                    const g = barIndex * meter + beat
                    const chord = beatChords[g]
                    const changes = chord && (g === 0 || !beatChords[g - 1] || chordSymbol(beatChords[g - 1]!) !== chordSymbol(chord))
                    const show = chord && (changes || (beat === 0 && k === 0))
                    const now = g === beatIndex
                    return (
                      <span
                        key={beat}
                        className={`font-display-fun flex items-center overflow-visible pl-0.5 text-lg font-extrabold whitespace-nowrap ${
                          now ? 'text-highlight' : 'text-ink'
                        }`}
                      >
                        {show ? chordSymbol(chord) : now ? '•' : ''}
                      </span>
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
