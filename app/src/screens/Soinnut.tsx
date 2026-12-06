import { useState } from 'react'
import { EditSheet } from '../components/soinnut/EditSheet'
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
  const [help, setHelp] = useState(false)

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
    <div className={`mx-auto min-h-dvh max-w-md ${round === 'roots' ? 'pb-56' : 'pb-24'}`}>
      <ScreenHeader title={T.nav.chords} subtitle={song.name} onBack={() => go('laulut')} />

      {/* One compact row: rounds + help */}
      <div className="flex gap-1.5 px-3 pb-1.5">
        {(['roots', 'chords'] as Round[]).map((r) => (
          <button
            key={r}
            type="button"
            disabled={r === 'chords' && !songHasChords}
            onClick={() => chooseRound(r)}
            className={`h-10 flex-1 rounded-xl text-base font-bold whitespace-nowrap disabled:opacity-30 ${r === round ? 'bg-control text-white' : 'bg-surface'}`}
          >
            {r === 'roots' ? T.soinnut.roundRoots : T.soinnut.roundChords}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setHelp(!help)}
          aria-label="?"
          className={`h-10 w-10 shrink-0 rounded-xl text-lg font-bold ${help ? 'bg-primary text-white' : 'bg-surface'}`}
        >
          ⓘ
        </button>
      </div>

      <div className="flex gap-1 overflow-x-auto px-3 pb-2">
        {PART_IDS.map((p) => (
          <button
            key={p}
            type="button"
            disabled={round === 'chords' && !hasChords(song.parts[p])}
            onClick={() => choosePart(p)}
            className={`h-9 shrink-0 rounded-lg px-2.5 text-base font-bold whitespace-nowrap disabled:opacity-30 ${
              p === part ? PART_COLORS[p] : 'bg-surface text-ink'
            }`}
          >
            {PART_LABELS[p]}
            <span className="ml-1 text-xs opacity-70">{song.parts[p].length || ''}</span>
          </button>
        ))}
      </div>

      {help && (
        <p className="mx-3 mb-2 rounded-xl bg-surface p-2 text-sm leading-snug text-ink-muted">
          {round === 'roots' ? (
            <>
              {T.soinnut.rootsHint} {T.soinnut.slotHint} {T.soinnut.beatHint}
            </>
          ) : (
            T.soinnut.chordsHint
          )}
        </p>
      )}

      {round === 'chords' && songKey && <KeyPanel songKey={songKey} onChange={(k) => save(applyKey(song, k))} />}

      <section className="mx-3 rounded-2xl bg-surface p-2">
        <EditSheet
          bars={shown}
          carried={carried}
          label={round === 'roots' ? 'root' : 'symbol'}
          selectedBar={round === 'roots' ? cursor.bar : null}
          selectedSlot={open ? cursor.slot : null}
          onTapSlot={tapSlot}
        />
      </section>

      {round === 'roots' && fills && !hasChords(bars) && (
        <section className="flex flex-wrap gap-1.5 px-3 pt-2">
          {fills.map((fill) => (
            <button
              key={fill.label}
              type="button"
              onClick={() => quickFill(fill)}
              className="h-10 rounded-xl border-2 border-control bg-surface px-3 text-sm font-bold whitespace-nowrap"
            >
              ✨ {fill.label}
            </button>
          ))}
        </section>
      )}

      {round === 'roots' && (
        <section className="fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-10 border-t border-control/10 bg-background/95 backdrop-blur">
          <div className="mx-auto flex max-w-md flex-col gap-1 p-2">
            <div className="grid grid-cols-6 gap-1">
              {ROOT_NAMES.map((name, root) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => tapRoot(root)}
                  className={`font-display-fun h-11 rounded-lg text-lg font-extrabold ${ROOT_COLORS[root]}`}
                >
                  {name}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-1">
              <button type="button" disabled={!canUndo} onClick={undo} className="h-9 rounded-lg bg-surface text-sm font-semibold whitespace-nowrap disabled:opacity-30">
                {T.soinnut.undo}
              </button>
              <button
                type="button"
                disabled={cursor.bar >= bars.length}
                onClick={clearSelected}
                className="h-9 rounded-lg bg-surface text-sm font-semibold whitespace-nowrap disabled:opacity-30"
              >
                {T.soinnut.clear}
              </button>
              <button
                type="button"
                disabled={cursor.bar >= bars.length}
                onClick={removeBar}
                className="h-9 rounded-lg bg-surface text-sm font-semibold whitespace-nowrap disabled:opacity-30"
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
