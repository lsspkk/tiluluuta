import { useEffect, useRef, useState } from 'react'
import type { ClipboardEvent, KeyboardEvent } from 'react'
import { ChevronLeft, Keyboard } from 'lucide-react'
import { useMedia } from '../ui/useMedia'
import { ScreenHeader } from '../ui/ScreenHeader'
import { SongNav } from '../ui/SongNav'
import { GridHelp } from './GridHelp'
import { GridPart } from './GridPart'
import { SuggestList } from './SuggestList'
import { previewChord } from '../../lib/audio/tapSounds'
import type { Chord } from '../../lib/theory/chords'
import { chordSymbol } from '../../lib/theory/chords'
import type { PartId, Song } from '../../lib/song/song'
import type { Area } from '../../lib/song/area'
import { areaBars, barsText, copyArea, firstBar, lastBar, removeArea, repeatBar } from '../../lib/song/area'
import { shortcutOf } from '../../lib/song/gridShortcuts'
import { stepChord } from '../../lib/theory/key'
import { keyOf, meterOf, PART_COLORS, PART_LABELS } from '../../lib/song/song'
import type { Cell } from '../../lib/song/keyboardEntry'
import {
  addBar,
  GRID_PARTS,
  ROW_BARS,
  nextBar,
  pasteBars,
  readPasted,
  readTyped,
  removeBar,
  rootOfTyped,
  rowCell,
  rowEnd,
  shownBars,
  shownParts,
  stepCell,
  suggestions,
  withBars,
  writeCell,
} from '../../lib/song/keyboardEntry'
import { useEntryStore } from '../../stores/entryStore'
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
  const { gridHelp, toggleGridHelp, markUsed } = useEntryStore()
  // Beside the grid on a wide window, as remembered; on a small one over the grid, only when asked for.
  const wide = useMedia('(min-width: 1024px)')
  const [helpOver, setHelpOver] = useState(false)
  const help = wide ? gridHelp : helpOver
  const toggleHelp = () => (wide ? toggleGridHelp() : setHelpOver(!helpOver))
  const closeSub = useNavStore((s) => s.closeSub)
  const [cursor, setCursor] = useState<Cell>({ part: 'A', bar: 0, slot: 0 })
  const [typed, setTyped] = useState('')
  const [bad, setBad] = useState(false)
  const [status, setStatus] = useState('')
  const [list, setList] = useState<{ chords: Chord[]; active: number } | null>(null)
  /** Marked bars of one part (Task 173): Shift + arrows or click. */
  const [mark, setMark] = useState<{ part: PartId; area: Area } | null>(null)
  /** Empty parts shown because the user added them. */
  const [opened, setOpened] = useState<PartId[]>([])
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

  // The cursor's part stays in view when its last bar goes.
  const parts = shownParts(song, [...opened, at.part])
  const hidden = GRID_PARTS.filter((p) => !parts.includes(p))

  /** The marked bars that exist now, or null (after an undo the area may be gone). */
  const marked = mark && areaBars(song.parts[mark.part], mark.area).length ? mark : null

  /** Marks from the bar the marking began at to this one, the cursor following. */
  function markTo(bar: number) {
    if (!song || !commit()) return
    const to = Math.max(0, Math.min(bar, (latest() ?? song).parts[at.part].length - 1))
    const anchor = marked?.part === at.part ? marked.area.anchor : Math.min(at.bar, Math.max(0, song.parts[at.part].length - 1))
    setCursor({ part: at.part, bar: to, slot: 0 })
    setTyped('')
    setList(null)
    setMark({ part: at.part, area: { anchor, to, open: false } })
  }

  function openPart(part: PartId) {
    if (!commit()) return
    setOpened([...opened, part])
    moveTo({ part, bar: 0, slot: 0 })
    gridRef.current?.focus()
  }

  /** An empty bar at the cursor or at the part's end; the cursor goes to it. */
  function newBar(where: 'here' | 'end') {
    if (!commit()) return
    const bar = where === 'end' ? (latest()?.parts[at.part].length ?? 0) : at.bar
    updateSong((s) => addBar(s, at, where, meter))
    moveTo({ part: at.part, bar, slot: 0 })
    setStatus(T.nappaimisto.barAdded)
  }

  /** The marked bars, or the cursor's. */
  function removeHere() {
    if (marked) return removeMarked()
    updateSong((s) => removeBar(s, at))
    moveTo({ part: at.part, bar: at.bar, slot: 0 })
  }

  function removeMarked() {
    if (!song || !marked) return
    const n = areaBars(song.parts[marked.part], marked.area).length
    updateSong((s) => ({ ...s, parts: { ...s.parts, [marked.part]: removeArea(s.parts[marked.part], marked.area) } }))
    moveTo({ part: marked.part, bar: firstBar(marked.area), slot: 0 })
    setStatus(fill(T.nappaimisto.removed, { n }))
  }

  /** Ctrl+C and Ctrl+X: the marked bars as text, so they paste here, in another song or a message. */
  function onCopy(e: ClipboardEvent<HTMLDivElement>, cut: boolean) {
    if (!song || !marked) return
    e.preventDefault()
    const copied = copyArea(song.parts[marked.part], marked.area)
    e.clipboardData.setData('text/plain', barsText(copied, songKey))
    if (cut) removeMarked()
    else setStatus(fill(T.nappaimisto.copied, { n: copied.length }))
  }

  /** `%`: the bar before the cursor's again, then the next bar. */
  function repeatBefore() {
    if (!song) return
    const nextBars = repeatBar(song.parts[at.part], at.bar, meter)
    if (!nextBars) return
    updateSong((s) => withBars(s, at.part, nextBars))
    moveTo({ part: at.part, bar: at.bar + 1, slot: 0 })
  }

  function moveTo(next: Cell) {
    setMark(null)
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
    if (s) moveTo(stepCell(s, at, 1, meter, parts))
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (!song) return
    const ctrl = e.ctrlKey || e.metaKey
    const shortcut = shortcutOf({ key: e.key, ctrl, shift: e.shiftKey, typing: !!typed })
    if (shortcut) markUsed(shortcut)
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
      return removeHere()
    }
    if (ctrl && e.key === 'Enter') {
      e.preventDefault()
      return newBar(e.shiftKey ? 'end' : 'here')
    }
    if (ctrl && e.key === 'Home') {
      e.preventDefault()
      return moveTo({ part: parts[0], bar: 0, slot: 0 })
    }
    if (ctrl && e.key === 'End') {
      e.preventDefault()
      const last = parts[parts.length - 1]
      return moveTo({ part: last, bar: shownBars(song, last, meter).length - 1, slot: meter - 1 })
    }
    if (ctrl && e.key.toLowerCase() === 'a') {
      e.preventDefault()
      const n = song.parts[at.part].length
      if (n) setMark({ part: at.part, area: { anchor: 0, to: n - 1, open: false } })
      return
    }
    if (ctrl || e.altKey) return
    const markStep = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -ROW_BARS, ArrowDown: ROW_BARS }[e.key]
    if (e.shiftKey && markStep) {
      e.preventDefault()
      // The first press marks the cursor's own bar; the next ones extend it. Up and down take a row.
      return markTo(marked || Math.abs(markStep) > 1 ? at.bar + markStep : at.bar)
    }
    if (marked && (e.key === 'Delete' || e.key === 'Backspace')) {
      e.preventDefault()
      return removeMarked()
    }
    if (!typed && e.key === '?') {
      e.preventDefault()
      return toggleHelp()
    }
    if (!typed && e.key === '%') {
      e.preventDefault()
      return repeatBefore()
    }
    if (!typed && /^[1-7]$/.test(e.key)) {
      e.preventDefault()
      if (songKey) pick(stepChord(songKey, Number(e.key)))
      return
    }
    switch (e.key) {
      case ' ':
      case 'Enter':
      case 'ArrowRight':
        e.preventDefault()
        return commitAndGo((s) => stepCell(s, at, 1, meter, parts))
      case 'ArrowLeft':
        e.preventDefault()
        return commitAndGo((s) => stepCell(s, at, -1, meter, parts))
      case 'ArrowDown':
      case 'ArrowUp':
        e.preventDefault()
        return commitAndGo((s) => rowCell(s, at, e.key === 'ArrowDown' ? 1 : -1, meter, parts))
      case 'Home':
      case 'End':
        e.preventDefault()
        return commitAndGo((s) => rowEnd(s, at, e.key === 'End', meter))
      case '|':
        e.preventDefault()
        return commitAndGo((s) => nextBar(s, at, meter, parts))
      case 'Tab':
        if (e.shiftKey) return
        e.preventDefault()
        return openList()
      case 'Escape':
        setHelpOver(false)
        setMark(null)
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
      setMark(null)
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
      // Over the marked bars from the first one on, else from the cursor's bar.
      const from = marked ? { part: marked.part, bar: firstBar(marked.area), slot: 0 } : at
      updateSong((s) => pasteBars(s, from, bars))
      setStatus(fill(T.nappaimisto.pasted, { n: bars.length }))
      moveTo({ part: from.part, bar: from.bar + bars.length, slot: 0 })
    } catch (err) {
      setStatus((err as Error).message)
    }
  }

  const activeId = list ? `${LIST_ID}-${list.active}` : cellId(at)

  return (
    <div className="mx-auto min-h-dvh max-w-6xl pb-28">
      <ScreenHeader
        title={song.name}
        onBack={closeSub}
        backIcon={ChevronLeft}
        backLabel={T.nappaimisto.back}
      />
      <div className="flex items-start">
        <div className="min-w-0 flex-1">
      {/* Stays in view, so the help can be closed by touch wherever the grid is scrolled. */}
      <div className="sticky top-13 z-10 flex items-start gap-1.5 bg-background/95 px-3 py-1 backdrop-blur">
        <div className="flex min-w-0 flex-1 flex-wrap gap-1.5">
          {hidden.map((part) => (
            <button
              key={part}
              type="button"
              aria-label={fill(T.nappaimisto.addPart, { part: PART_LABELS[part] })}
              onClick={() => openPart(part)}
              className={`h-9 rounded-lg px-2.5 text-sm font-bold whitespace-nowrap active:translate-y-px ${PART_COLORS[part]}`}
            >
              +{PART_LABELS[part]}
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-label={T.nappaimisto.help}
          title={T.nappaimisto.help}
          aria-pressed={help}
          onClick={() => {
            toggleHelp()
            gridRef.current?.focus()
          }}
          className={`inline-flex h-9 w-11 shrink-0 items-center justify-center rounded-lg active:translate-y-px ${
            help ? 'bg-primary text-white' : 'bg-primary/10'
          }`}
        >
          <Keyboard size={20} aria-hidden />
        </button>
      </div>
      <div
        ref={gridRef}
        role="grid"
        tabIndex={0}
        aria-label={T.nappaimisto.grid}
        aria-activedescendant={activeId}
        onKeyDown={onKeyDown}
        onPaste={onPaste}
        onCopy={(e) => onCopy(e, false)}
        onCut={(e) => onCopy(e, true)}
        className="mx-3 flex flex-col gap-4 rounded-2xl bg-surface p-3 outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      >
        {parts.map((part) => (
          <GridPart
            key={part}
            part={part}
            bars={shownBars(song, part, meter)}
            songKey={songKey}
            cursor={at.part === part ? at : null}
            marked={marked?.part === part ? [firstBar(marked.area), lastBar(marked.area)] : null}
            onNewBar={newBar}
            onRemoveBar={removeHere}
            canRemove={!!marked || at.bar < song.parts[part].length}
            typed={typed}
            bad={bad}
            list={list && <SuggestList id={LIST_ID} chords={list.chords} active={list.active} songKey={songKey} onPick={pick} />}
            cellId={(bar, slot) => cellId({ part, bar, slot })}
            onCell={(bar, slot, extend) => {
              if (extend && part === at.part) markTo(bar)
              else moveTo({ part, bar, slot })
              gridRef.current?.focus()
            }}
          />
        ))}
      </div>
        </div>
        {help && <GridHelp />}
      </div>
      <p
        aria-live="polite"
        className="fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] mx-auto max-w-6xl bg-background/95 px-4 py-1.5 text-sm text-ink-muted empty:hidden"
      >
        {status}
      </p>
      <SongNav />
    </div>
  )
}
