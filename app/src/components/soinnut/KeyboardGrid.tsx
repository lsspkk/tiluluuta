import { useEffect, useRef, useState } from 'react'
import type { ClipboardEvent, KeyboardEvent } from 'react'
import { ChevronLeft } from 'lucide-react'
import { ScreenHeader } from '../ui/ScreenHeader'
import { SongNav } from '../ui/SongNav'
import { GridPart } from './GridPart'
import { SuggestList } from './SuggestList'
import { previewChord } from '../../lib/audio/tapSounds'
import type { Chord } from '../../lib/theory/chords'
import { chordSymbol } from '../../lib/theory/chords'
import type { Song } from '../../lib/song/song'
import { keyOf, meterOf } from '../../lib/song/song'
import type { Cell } from '../../lib/song/keyboardEntry'
import {
  GRID_PARTS,
  nextBar,
  pasteBars,
  readPasted,
  readTyped,
  removeBar,
  rootOfTyped,
  rowCell,
  rowEnd,
  shownBars,
  stepCell,
  suggestions,
  writeCell,
} from '../../lib/song/keyboardEntry'
import { useNavStore } from '../../stores/navStore'
import { useCurrentSong, useSongStore } from '../../stores/songStore'
import { T, fill } from '../../lib/texts/fi'

const cellId = (c: Cell) => `kg-${c.part}-${c.bar}-${c.slot}`
const LIST_ID = 'kg-suggest'

/** The open song as the store has it now (after a write in the same key press). */
function latest(): Song | undefined {
  const { songs, currentId } = useSongStore.getState()
  return songs.find((s) => s.id === currentId)
}

/** The chord sounding at a cell: the last one written at or before it in its part. */
function soundingAt(song: Song, at: Cell): Chord | null {
  const bars = song.parts[at.part]
  for (let b = Math.min(at.bar, bars.length - 1); b >= 0; b--) {
    for (let s = b === at.bar ? at.slot : bars[b].length - 1; s >= 0; s--) if (bars[b][s]) return bars[b][s]
  }
  return null
}

/**
 * Soinnut on a laptop (Task 95, ux-patterns § the keyboard grid): every part's bars as a grid of
 * beats, chords typed as text, Space to the next beat, Tab for the kinds of the typed root.
 */
export function KeyboardGrid() {
  const song = useCurrentSong()
  const updateSong = useSongStore((s) => s.updateSong)
  const undo = useSongStore((s) => s.undo)
  const closeSub = useNavStore((s) => s.closeSub)
  const [cursor, setCursor] = useState<Cell>({ part: 'A', bar: 0, slot: 0 })
  const [typed, setTyped] = useState('')
  const [bad, setBad] = useState(false)
  const [status, setStatus] = useState('')
  const [list, setList] = useState<{ chords: Chord[]; active: number } | null>(null)
  const gridRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    gridRef.current?.focus()
  }, [])

  useEffect(() => {
    document.getElementById(cellId(cursor))?.scrollIntoView({ block: 'nearest' })
  }, [cursor])

  if (!song) return null
  const meter = meterOf(song)
  const songKey = keyOf(song)
  // After an undo or a removed bar the cursor may point past the part's end: keep it on the end bar.
  const at: Cell = { ...cursor, bar: Math.min(cursor.bar, shownBars(song, cursor.part, meter).length - 1) }

  function moveTo(next: Cell) {
    setCursor(next)
    setTyped('')
    setBad(false)
    setList(null)
  }

  /** Writes a chord (or a held beat) at the at and hears it; the status says what the band plays. */
  function put(chord: Chord | null, exact = true) {
    updateSong((s) => writeCell(s, at, chord, meter))
    if (chord) previewChord(chord)
    setStatus(exact || !chord ? '' : fill(T.nappaimisto.simpler, { chord: chordSymbol(chord, songKey) }))
  }

  /** Takes what is typed; false when it can't be read (the cell stays open, red). */
  function commit(): boolean {
    if (!typed) return true
    const read = readTyped(typed)
    if (read.kind === 'error') {
      setBad(true)
      setStatus(fill(T.nappaimisto.unknown, { text: typed }))
      return false
    }
    put(read.kind === 'chord' ? read.chord : null, read.kind === 'chord' ? read.exact : true)
    return true
  }

  /** Takes what is typed, then moves (the move reads the song after the write: a new end bar). */
  function commitAndGo(move: (s: Song) => Cell) {
    if (!commit()) return
    const s = latest()
    if (s) moveTo(move(s))
  }

  function openList() {
    if (!song) return
    const here = song.parts[at.part][at.bar]?.[at.slot] ?? null
    const read = typed ? readTyped(typed) : null
    const root = rootOfTyped(typed) ?? here?.root ?? soundingAt(song, at)?.root ?? songKey?.tonic ?? 0
    const chords = suggestions(root)
    const want = read?.kind === 'chord' ? read.chord.quality : here?.root === root ? here.quality : null
    setList({ chords, active: Math.max(0, chords.findIndex((c) => c.quality === want)) })
  }

  function pick(chord: Chord) {
    put(chord)
    const s = latest()
    if (s) moveTo(stepCell(s, at, 1, meter))
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (!song) return
    const ctrl = e.ctrlKey || e.metaKey
    if (list) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        const n = list.chords.length
        setList({ ...list, active: (list.active + (e.key === 'ArrowDown' ? 1 : n - 1)) % n })
        return
      }
      if (e.key === 'Enter' || (e.key === 'Tab' && !e.shiftKey)) {
        e.preventDefault()
        pick(list.chords[list.active])
        return
      }
      if (e.key === 'Escape') {
        e.preventDefault()
        setList(null)
        return
      }
      setList(null)
    }
    if (ctrl && e.key.toLowerCase() === 'z' && !e.shiftKey) {
      e.preventDefault()
      undo()
      setTyped('')
      return
    }
    if (ctrl && e.key === 'Backspace') {
      e.preventDefault()
      updateSong((s) => removeBar(s, at))
      setTyped('')
      return
    }
    if (ctrl && e.key === 'Home') {
      e.preventDefault()
      return moveTo({ part: GRID_PARTS[0], bar: 0, slot: 0 })
    }
    if (ctrl && e.key === 'End') {
      e.preventDefault()
      const last = GRID_PARTS[GRID_PARTS.length - 1]
      return moveTo({ part: last, bar: shownBars(song, last, meter).length - 1, slot: meter - 1 })
    }
    if (ctrl || e.altKey) return
    switch (e.key) {
      case ' ':
      case 'Enter':
      case 'ArrowRight':
        e.preventDefault()
        return commitAndGo((s) => stepCell(s, at, 1, meter))
      case 'ArrowLeft':
        e.preventDefault()
        return commitAndGo((s) => stepCell(s, at, -1, meter))
      case 'ArrowDown':
      case 'ArrowUp':
        e.preventDefault()
        return commitAndGo((s) => rowCell(s, at, e.key === 'ArrowDown' ? 1 : -1, meter))
      case 'Home':
      case 'End':
        e.preventDefault()
        return commitAndGo((s) => rowEnd(s, at, e.key === 'End', meter))
      case '|':
        e.preventDefault()
        return commitAndGo((s) => nextBar(s, at, meter))
      case 'Tab':
        if (e.shiftKey) return
        e.preventDefault()
        return openList()
      case 'Escape':
        setTyped('')
        setBad(false)
        return
      case 'Backspace':
        e.preventDefault()
        if (typed) {
          setTyped(typed.slice(0, -1))
          setBad(false)
        } else put(null)
        return
      case 'Delete':
        e.preventDefault()
        setTyped('')
        return put(null)
    }
    if (e.key.length === 1) {
      e.preventDefault()
      setTyped(typed + e.key)
      setBad(false)
      setStatus('')
    }
  }

  function onPaste(e: ClipboardEvent<HTMLDivElement>) {
    e.preventDefault()
    try {
      const bars = readPasted(e.clipboardData.getData('text'), meter)
      if (!bars.length) return
      updateSong((s) => pasteBars(s, at, bars))
      setStatus(fill(T.nappaimisto.pasted, { n: bars.length }))
      moveTo({ part: at.part, bar: at.bar + bars.length, slot: 0 })
    } catch (err) {
      setStatus((err as Error).message)
    }
  }

  const activeId = list ? `${LIST_ID}-${list.active}` : cellId(at)

  return (
    <div className="mx-auto min-h-dvh max-w-4xl pb-28">
      <ScreenHeader title={song.name} onBack={closeSub} backIcon={ChevronLeft} backLabel={T.nappaimisto.back} />
      <div className="px-3 pb-2 text-sm leading-snug text-ink-muted">
        <p>{T.nappaimisto.keys}</p>
        <p>{T.nappaimisto.keys2}</p>
      </div>
      <div
        ref={gridRef}
        role="grid"
        tabIndex={0}
        aria-label={T.nappaimisto.grid}
        aria-activedescendant={activeId}
        onKeyDown={onKeyDown}
        onPaste={onPaste}
        className="mx-3 flex flex-col gap-4 rounded-2xl bg-surface p-3 outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      >
        {GRID_PARTS.map((part) => (
          <GridPart
            key={part}
            part={part}
            bars={shownBars(song, part, meter)}
            songKey={songKey}
            cursor={at.part === part ? at : null}
            typed={typed}
            bad={bad}
            list={list && <SuggestList id={LIST_ID} chords={list.chords} active={list.active} songKey={songKey} onPick={pick} />}
            cellId={(bar, slot) => cellId({ part, bar, slot })}
            onCell={(bar, slot) => {
              moveTo({ part, bar, slot })
              gridRef.current?.focus()
            }}
          />
        ))}
      </div>
      <p
        aria-live="polite"
        className="fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] mx-auto max-w-4xl bg-background/95 px-4 py-1.5 text-sm text-ink-muted empty:hidden"
      >
        {status}
      </p>
      <SongNav />
    </div>
  )
}
