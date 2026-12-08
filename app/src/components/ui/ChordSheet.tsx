import { useEffect, useRef } from 'react'
import type { Arrangement } from '../../lib/audio/arrange'
import { chordSymbol } from '../../lib/theory/chords'
import type { Key } from '../../lib/theory/key'
import { ChordSymbol } from './ChordSymbol'
import { PartBadge } from './PartBadge'
import { BAR_HEIGHT, BAR_LINE, BAR_LINE_END, BEAT_COLS, rowBand } from './sheetLook'

interface ChordSheetProps {
  arrangement: Arrangement
  /** Song beat now playing (bar * meter + beat), or -1 when stopped. */
  beatIndex: number
  /** The song's key: sharps or flats in the names. */
  songKey: Key | null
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
 * Accompaniment chord sheet: chord symbols on the beats where they change, short bar lines, a
 * part's rehearsal mark in the gutter of its first row (ux-patterns §3).
 * The bar and chord playing now are highlighted and the sheet scrolls along.
 */
export function ChordSheet({ arrangement, beatIndex, songKey }: ChordSheetProps) {
  const { meter, beatChords, bars } = arrangement
  const rows = layoutRows(arrangement)
  const currentBar = beatIndex >= 0 ? Math.floor(beatIndex / meter) : -1
  const rowRefs = useRef<(HTMLDivElement | null)[]>([])
  const currentRow = rows.findIndex((r) => r.bars.includes(currentBar))

  useEffect(() => {
    // The playing row goes near the top, one row of what was just played above it (scroll-mt-12),
    // so the rest of the screen shows the rows coming next (ux-patterns §4 Soitto).
    if (currentRow >= 0) rowRefs.current[currentRow]?.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }, [currentRow])

  return (
    <div className="flex flex-col gap-2.5">
      {rows.map((row, r) => {
        const part = bars[row.bars[0]].part
        return (
          <div key={r} ref={(el) => void (rowRefs.current[r] = el)} className="flex scroll-mt-12 items-center gap-1">
            {/* The gutter: a part's rehearsal mark on its first row */}
            <div className="flex w-11 shrink-0 justify-center">{row.startsPart && <PartBadge part={part} />}</div>
            {/* The stripe covers the bars only, not the part gutter */}
            <div className={`grid min-w-0 flex-1 grid-cols-4 ${rowBand(r)}`}>
              {row.bars.map((barIndex, k) => (
                <div
                  key={barIndex}
                  className={`grid ${BAR_HEIGHT} ${BEAT_COLS[meter]} ${BAR_LINE} ${k === row.bars.length - 1 ? BAR_LINE_END : ''} ${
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
                      <span key={beat} className="flex items-center overflow-visible pl-1.5">
                        {show ? (
                          <ChordSymbol chord={chord} now={now} songKey={songKey} />
                        ) : now ? (
                          <span className="font-display-fun text-lg font-extrabold text-highlight">•</span>
                        ) : null}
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
