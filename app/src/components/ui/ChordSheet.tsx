import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { Arrangement } from '../../lib/audio/arrange'
import type { Key } from '../../lib/theory/key'
import type { MarkerLook } from '../../stores/markerStore'
import { PlayCursor } from '../soitto/PlayCursor'
import type { Row } from './SheetRow'
import { SheetRow } from './SheetRow'

interface ChordSheetProps {
  arrangement: Arrangement
  /** The song's key: sharps or flats in the names. */
  songKey: Key | null
  /** How the playing beat shows (Task 31): a bouncing ball, beat lights, or the tint only. */
  marker?: MarkerLook
  /** One beat in seconds, for the ball's hop. */
  beatSeconds?: number
  /** Playing: a window of at most 12 rows that glides along, with the cursor (ux-patterns §4 Soitto). */
  playing?: boolean
}

/** Rows in the playing window at most, and rows kept in view below the playing row. */
const WINDOW_ROWS = 12
const AHEAD_ROWS = 6
/** A row's height and the gap under it (h-8 + gap-2.5): every window row gets this, as when stopped (px). */
const SLOT = 42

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
 * The first row shown in a window of `visible` rows: the playing row keeps AHEAD_ROWS rows below
 * it; near the end the window stops at the last row.
 */
export function windowTop(currentRow: number, visible: number, total: number): number {
  if (currentRow < 0) return 0
  const above = visible > AHEAD_ROWS + 1 ? visible - AHEAD_ROWS - 1 : Math.min(1, visible - 1)
  return Math.max(0, Math.min(currentRow - above, total - visible))
}

/**
 * Accompaniment chord sheet: chord symbols on the beats where they change, short bar lines, a
 * part's rehearsal mark in the gutter of its first row (ux-patterns §3). Stopped, a plain list.
 * Playing, at most 12 rows that glide up with a transform; the rows render only when the
 * arrangement changes and PlayCursor draws the beat (docs/dev/player-performance.md).
 */
export function ChordSheet({ arrangement, songKey, marker = 'tint', beatSeconds = 0.5, playing = false }: ChordSheetProps) {
  const rows = useMemo(() => layoutRows(arrangement), [arrangement])
  const rowList = (slotClass: string) =>
    rows.map((row, r) => (
      <div key={r} data-row={r} className={slotClass}>
        <SheetRow row={row} index={r} arrangement={arrangement} songKey={songKey} />
      </div>
    ))

  const viewport = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState(0)
  const [currentRow, setCurrentRow] = useState(-1)
  useLayoutEffect(() => {
    const el = viewport.current
    if (!playing || !el) return setCurrentRow(-1)
    const observer = new ResizeObserver(([entry]) => setHeight(entry.contentRect.height))
    observer.observe(el)
    return () => observer.disconnect()
  }, [playing])
  // A new row: the only render while playing (the window moves).
  const onRow = useCallback((r: number) => setCurrentRow(r), [])

  if (!playing) return <div className="flex flex-col gap-2.5">{rowList('')}</div>

  // The stopped spacing, not stretched: on a tall screen the height left over stays empty below.
  const visible = Math.max(1, Math.min(WINDOW_ROWS, Math.floor(height / SLOT)))
  const slot = SLOT
  const top = windowTop(currentRow, visible, rows.length)
  return (
    // pt-6: room for the ball's hop over the first row (it rises 24 px over its bar); the
    // measured height leaves the padding out, so the 12 rows still fit.
    <div ref={viewport} className="h-full overflow-hidden pt-6">
      <div
        ref={list}
        className="relative -translate-y-[calc(var(--top)*var(--slot))] transition-transform duration-500 ease-out will-change-transform motion-reduce:transition-none"
        style={{ '--slot': `${slot}px`, '--top': top } as React.CSSProperties}
      >
        {rowList('flex h-[var(--slot)] flex-col justify-center')}
        <PlayCursor list={list} meter={arrangement.meter} marker={marker} beatSeconds={beatSeconds} onRow={onRow} />
      </div>
    </div>
  )
}
