import type { ReactNode } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import type { Chord } from '../../lib/theory/chords'
import { chordSymbol } from '../../lib/theory/chords'
import type { Key } from '../../lib/theory/key'
import type { Bar, PartId } from '../../lib/song/song'
import { PART_COLORS, PART_LABELS } from '../../lib/song/song'
import { ROW_BARS } from '../../lib/song/keyboardEntry'
import { BAR_LINE, BAR_LINE_END, BEAT_COLS, rowBand } from '../ui/sheetLook'
import { BarButton } from './BarButton'
import { T, fill } from '../../lib/texts/fi'

interface GridPartProps {
  part: PartId
  /** The part's bars plus the empty one to type into. */
  bars: Bar[]
  /** The song's key: sharps or flats in the names. */
  songKey: Key | null
  /** The cursor's bar and beat when it is in this part. */
  cursor: { bar: number; slot: number } | null
  /** What is being typed into the cursor's cell, and whether it can't be read. */
  typed: string
  bad: boolean
  /** The Tab list, drawn under the cursor's cell. */
  list: ReactNode
  cellId: (bar: number, slot: number) => string
  /** `extend`: Shift was down, mark up to this bar. */
  onCell: (bar: number, slot: number, extend: boolean) => void
  /** The bar buttons of the cursor's part. */
  onNewBar: (where: 'here' | 'end') => void
  onRemoveBar: () => void
  canRemove: boolean
  /** The marked bars, first and last. */
  marked: [number, number] | null
}

function cellText(chord: Chord | null, songKey: Key | null): string {
  return chord ? chordSymbol(chord, songKey) : ''
}

/** One part of the keyboard grid: its chip and its bars, four a row, a cell per beat (ux-patterns § the keyboard grid). */
export function GridPart({ part, bars, songKey, cursor, typed, bad, list, cellId, onCell, onNewBar, onRemoveBar, canRemove, marked }: GridPartProps) {
  const rows: number[][] = []
  bars.forEach((_, i) => (i % ROW_BARS === 0 ? rows.push([i]) : rows[rows.length - 1].push(i)))
  const lastBar = bars.length - 1
  // A beat with no chord holds the chord before it, once the part has one; before that it is empty.
  let seen = false
  const holds = bars.map((bar) =>
    bar.map((c) => {
      const held = !c && seen
      if (c) seen = true
      return held
    }),
  )

  return (
    <section className="flex flex-col gap-1.5" aria-label={PART_LABELS[part]}>
      {/* As tall with the buttons as without, so the grid does not jump when the cursor changes part. */}
      <div className="flex min-h-9 flex-wrap items-center gap-1.5">
        <h2 className={`mr-1 rounded-lg px-2.5 py-0.5 text-base font-bold ${PART_COLORS[part]}`}>{PART_LABELS[part]}</h2>
        {cursor && (
          <>
            <BarButton icon={Plus} text={T.nappaimisto.barHere} keys="Ctrl+Enter" onClick={() => onNewBar('here')} />
            <BarButton icon={Plus} text={T.nappaimisto.barEnd} keys="Ctrl+Shift+Enter" onClick={() => onNewBar('end')} />
            <BarButton icon={Trash2} text={T.soinnut.removeBar} keys="Ctrl+Backspace" disabled={!canRemove} onClick={onRemoveBar} />
          </>
        )}
      </div>
      {rows.map((row, r) => (
        <div key={r} role="row" className={`grid grid-cols-4 ${rowBand(r)}`}>
          {row.map((barIndex, k) => {
            const bar = bars[barIndex]
            const isEnd = barIndex === lastBar
            return (
              <div
                key={barIndex}
                className={`grid h-12 ${BEAT_COLS[bar.length] ?? 'grid-cols-4'} ${BAR_LINE} ${k === row.length - 1 ? BAR_LINE_END : ''} ${isEnd ? 'opacity-60' : ''} ${marked && barIndex >= marked[0] && barIndex <= marked[1] ? 'bg-primary/25' : ''}`}
              >
                {bar.map((chord, slot) => {
                  const here = cursor?.bar === barIndex && cursor.slot === slot
                  const shownText = here && typed ? typed : cellText(chord, songKey)
                  const label = fill(T.nappaimisto.cell, {
                    part: PART_LABELS[part],
                    bar: barIndex + 1,
                    beat: slot + 1,
                    chord: chord ? chordSymbol(chord, songKey) : holds[barIndex][slot] && !isEnd ? T.nappaimisto.held : T.nappaimisto.empty,
                  })
                  return (
                    <div
                      key={slot}
                      id={cellId(barIndex, slot)}
                      role="gridcell"
                      aria-label={label}
                      aria-selected={here || (marked != null && barIndex >= marked[0] && barIndex <= marked[1])}
                      onMouseDown={(e) => {
                        e.preventDefault()
                        onCell(barIndex, slot, e.shiftKey)
                      }}
                      className={`relative flex min-w-0 scroll-mt-28 scroll-mb-32 cursor-text items-center pl-2 ${
                        here ? `rounded-md ring-2 ${bad ? 'ring-red-600' : 'ring-primary'} bg-surface` : ''
                      }`}
                    >
                      {shownText ? (
                        <span className={`font-chord font-semibold whitespace-nowrap text-ink ${shownText.length > 4 ? 'text-sm [font-stretch:75%]' : 'text-lg'}`}>
                          {shownText}
                          {here && typed && <span className="ml-px inline-block h-5 w-0.5 animate-pulse bg-primary align-middle" />}
                        </span>
                      ) : (
                        <span className="text-ink/25">·</span>
                      )}
                      {here && list}
                    </div>
                  )
                })}
              </div>
            )
          })}
        </div>
      ))}
    </section>
  )
}
