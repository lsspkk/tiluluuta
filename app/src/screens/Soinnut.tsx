import { useState } from 'react'
import { BarView } from '../components/ui/BarView'
import { ScreenHeader } from '../components/ui/ScreenHeader'
import { SongNav } from '../components/ui/SongNav'
import { KeyPanel } from '../components/soinnut/KeyPanel'
import { previewChord } from '../lib/audio/band'
import type { Chord, Quality } from '../lib/theory/chords'
import { ROOT_COLORS, ROOT_NAMES } from '../lib/theory/chords'
import type { Bar, PartId, Song } from '../lib/song/song'
import {
  applyKey,
  emptyBar,
  hasChords,
  homeChord,
  introFromEnd,
  keyOf,
  meterOf,
  PART_COLORS,
  PART_IDS,
  PART_LABELS,
  valiFromEnd,
  wholeBar,
} from '../lib/song/song'
import { useNavStore } from '../stores/navStore'
import { useCurrentSong, useSongStore } from '../stores/songStore'
import { T } from '../lib/texts/fi'

type Round = 'roots' | 'chords'

interface QuickFill {
  label: string
  make: (song: Song) => Bar[]
}

/** One-tap ways to fill the frame parts from what's already there. */
const QUICK_FILLS: Partial<Record<PartId, QuickFill[]>> = {
  intro: [
    { label: T.soinnut.fillIntro4, make: (s) => introFromEnd(s, 4) },
    { label: T.soinnut.fillIntro2, make: (s) => introFromEnd(s, 2) },
  ],
  vali: [{ label: T.soinnut.fillVali, make: valiFromEnd }],
  loppu: [{ label: T.soinnut.fillLoppu, make: homeChord }],
}

const NEXT_QUALITY: Record<Quality, Quality> = { maj: 'min', min: '7', '7': 'maj' }

/** Until the key is set in round 2, every chord follows the key found from the roots. */
function withAutoKey(song: Song): Song {
  if (song.key) return song
  const key = keyOf(song)
  return key ? { ...applyKey(song, key), key: undefined } : song
}

/** The chord sounding at the start of each bar, carried over from the bars before (per part). */
function carriedChords(bars: Bar[]): (Chord | undefined)[] {
  let sounding: Chord | undefined
  return bars.map((bar) => {
    const before = sounding
    for (const c of bar) if (c) sounding = c
    return before
  })
}

/**
 * Chords in two rounds. Round 1 (Sävelet): tap note names, each fills a bar, fast. Round 2
 * (Soinnut): the key is found from the roots and gives every chord its kind; tap to change.
 */
export function Soinnut() {
  const song = useCurrentSong()
  const updateSong = useSongStore((s) => s.updateSong)
  const undo = useSongStore((s) => s.undo)
  const canUndo = useSongStore((s) => s.past.length > 0)
  const go = useNavStore((s) => s.go)
  const [round, setRound] = useState<Round>('roots')
  const [part, setPart] = useState<PartId>('A')
  const [cursor, setCursor] = useState(() => ({ bar: song?.parts.A.length ?? 0, slot: 0 }))
  /** True after a second tap on the selected bar: then single beats can be picked. */
  const [open, setOpen] = useState(false)

  if (!song) return null
  const meter = meterOf(song)
  const bars = song.parts[part]
  const shown = round === 'roots' ? [...bars, emptyBar(meter)] : bars
  const carried = carriedChords(shown)

  function save(next: Song) {
    updateSong(() => next)
  }

  function setBars(s: Song, nextBars: Bar[]): Song {
    return { ...s, parts: { ...s.parts, [part]: nextBars } }
  }

  function choosePart(p: PartId) {
    setPart(p)
    setCursor({ bar: song ? song.parts[p].length : 0, slot: 0 })
    setOpen(false)
  }

  function chooseRound(r: Round) {
    setRound(r)
    setOpen(false)
    if (r !== 'chords' || !song) return
    // Round 2 only shows parts that have chords: move off an empty one.
    if (!hasChords(song.parts[part])) {
      const filled = PART_IDS.find((p) => hasChords(song.parts[p]))
      if (filled) setPart(filled)
    }
    if (!song.key) {
      const key = keyOf(song)
      if (key) save(applyKey(song, key))
    }
  }

  function tapSlot(barIndex: number, slot: number) {
    const sounding = shown[barIndex]?.slice(0, slot + 1).reduce<Chord | undefined>((c, x) => x ?? c, carried[barIndex])
    if (round === 'chords') {
      const bar = bars[barIndex]
      let start = slot
      while (start > 0 && !bar[start]) start--
      const chord = bar[start]
      if (!chord || !song) return
      const changed = { ...chord, quality: NEXT_QUALITY[chord.quality] }
      const nextBars = bars.map((b) => [...b])
      nextBars[barIndex][start] = changed
      save(setBars(song, nextBars))
      previewChord(changed)
      return
    }
    if (cursor.bar === barIndex) {
      setOpen(true)
      setCursor({ bar: barIndex, slot })
    } else {
      setCursor({ bar: barIndex, slot: 0 })
      setOpen(false)
    }
    if (sounding) previewChord(sounding)
  }

  function tapRoot(root: number) {
    if (!song) return
    const nextBars = bars.map((b) => [...b])
    if (cursor.bar >= nextBars.length) nextBars.push(emptyBar(meter))
    const bar = nextBars[cursor.bar]
    const chord: Chord = { root, quality: 'maj' }
    const split = bar.slice(1).some((c) => c != null)
    if (cursor.slot === 0 && !split && !open) nextBars[cursor.bar] = wholeBar(chord, meter)
    else bar[cursor.slot] = chord
    const next = withAutoKey(setBars(song, nextBars))
    save(next)
    const placed = next.parts[part][cursor.bar][cursor.slot]
    if (placed) previewChord(placed)
    if (open && cursor.slot < meter - 1) setCursor({ bar: cursor.bar, slot: cursor.slot + 1 })
    else {
      setCursor({ bar: cursor.bar + 1, slot: 0 })
      setOpen(false)
    }
  }

  function clearSelected() {
    if (!song || cursor.bar >= bars.length) return
    const nextBars = bars.map((b) => [...b])
    if (open) nextBars[cursor.bar][cursor.slot] = null
    else nextBars[cursor.bar] = emptyBar(meter)
    save(withAutoKey(setBars(song, nextBars)))
  }

  function removeBar() {
    if (!song || cursor.bar >= bars.length) return
    save(withAutoKey(setBars(song, bars.filter((_, i) => i !== cursor.bar))))
    setOpen(false)
  }

  function quickFill(fill: QuickFill) {
    if (!song) return
    const made = fill.make(song)
    if (!made.length) return
    save(setBars(song, made))
    setCursor({ bar: made.length, slot: 0 })
    const first = made[0].find((c) => c)
    if (first) previewChord(first)
  }

  const fills = QUICK_FILLS[part]
  const songHasChords = PART_IDS.some((p) => hasChords(song.parts[p]))
  const songKey = keyOf(song)

  return (
    <div className={`mx-auto min-h-dvh max-w-md ${round === 'roots' ? 'pb-[21rem]' : 'pb-28'}`}>
      <ScreenHeader title={T.nav.chords} subtitle={song.name} onBack={() => go('laulut')} />

      <div className="grid grid-cols-2 gap-2 px-4 pb-3">
        {(['roots', 'chords'] as Round[]).map((r) => (
          <button
            key={r}
            type="button"
            disabled={r === 'chords' && !songHasChords}
            onClick={() => chooseRound(r)}
            className={`min-h-14 rounded-2xl text-xl font-bold disabled:opacity-30 ${r === round ? 'bg-control text-white' : 'bg-surface'}`}
          >
            {r === 'roots' ? T.soinnut.roundRoots : T.soinnut.roundChords}
          </button>
        ))}
      </div>

      <div className="flex gap-2 overflow-x-auto px-4 pb-2">
        {PART_IDS.map((p) => (
          <button
            key={p}
            type="button"
            disabled={round === 'chords' && !hasChords(song.parts[p])}
            onClick={() => choosePart(p)}
            className={`min-h-14 min-w-16 shrink-0 rounded-2xl px-3 text-xl font-bold disabled:opacity-30 ${
              p === part ? `${PART_COLORS[p]} ring-4 ring-control/30` : 'bg-surface text-ink'
            }`}
          >
            {PART_LABELS[p]}
            <span className="ml-1 text-sm opacity-70">{song.parts[p].length || ''}</span>
          </button>
        ))}
      </div>

      {round === 'chords' && (
        <>
          {songKey ? <KeyPanel songKey={songKey} onChange={(k) => save(applyKey(song, k))} /> : null}
          <p className="px-4 pt-2 text-center text-ink-muted">{T.soinnut.chordsHint}</p>
        </>
      )}

      <section className="grid grid-cols-2 gap-x-3 gap-y-4 px-4 pt-3">
        {shown.map((bar, i) => (
          <BarView
            key={i}
            bar={bar}
            carried={carried[i]}
            label={round === 'roots' ? 'root' : 'symbol'}
            selected={round === 'roots' && i === cursor.bar}
            selectedSlot={open ? cursor.slot : null}
            onTapSlot={(slot) => tapSlot(i, slot)}
          />
        ))}
      </section>

      {round === 'roots' && fills && !hasChords(bars) && (
        <section className="flex flex-col gap-2 px-4 pt-4">
          <p className="text-center text-ink-muted">{T.soinnut.oneTap}</p>
          {fills.map((fill) => (
            <button
              key={fill.label}
              type="button"
              onClick={() => quickFill(fill)}
              className="min-h-16 rounded-3xl border-2 border-control bg-surface text-xl font-bold"
            >
              ✨ {fill.label}
            </button>
          ))}
        </section>
      )}

      {round === 'roots' && (
        <section className="fixed inset-x-0 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-10 border-t-2 border-control/10 bg-background/95 backdrop-blur">
          <div className="mx-auto flex max-w-md flex-col gap-2 p-3">
            <p className="text-center leading-tight font-semibold text-ink-muted">
              {open ? T.soinnut.beatHint : T.soinnut.rootsHint}
              {!open && <span className="block text-sm font-normal">{T.soinnut.slotHint}</span>}
            </p>
            <div className="grid grid-cols-6 gap-1.5">
              {ROOT_NAMES.map((name, root) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => tapRoot(root)}
                  className={`font-display-fun h-14 rounded-xl text-2xl font-extrabold ${ROOT_COLORS[root]}`}
                >
                  {name}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                disabled={!canUndo}
                onClick={undo}
                className="min-h-12 rounded-2xl bg-surface text-lg font-semibold disabled:opacity-30"
              >
                {T.soinnut.undo}
              </button>
              <button
                type="button"
                disabled={cursor.bar >= bars.length}
                onClick={clearSelected}
                className="min-h-12 rounded-2xl bg-surface text-lg font-semibold disabled:opacity-30"
              >
                {T.soinnut.clear}
              </button>
              <button
                type="button"
                disabled={cursor.bar >= bars.length}
                onClick={removeBar}
                className="min-h-12 rounded-2xl bg-surface text-lg font-semibold disabled:opacity-30"
              >
                {T.soinnut.removeBar}
              </button>
            </div>
          </div>
        </section>
      )}

      <SongNav />
    </div>
  )
}
