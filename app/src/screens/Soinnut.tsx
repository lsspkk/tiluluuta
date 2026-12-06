import { useState } from 'react'
import { ChordTile } from '../components/ui/ChordTile'
import { ScreenHeader } from '../components/ui/ScreenHeader'
import { SongNav } from '../components/ui/SongNav'
import { previewChord } from '../lib/audio/band'
import type { Chord, Quality } from '../lib/theory/chords'
import { QUALITIES, ROOT_COLORS, ROOT_NAMES } from '../lib/theory/chords'
import type { PartId, Song } from '../lib/song/song'
import { homeChord, introFromEnd, PART_COLORS, PART_IDS, PART_LABELS, valiFromEnd } from '../lib/song/song'
import { useNavStore } from '../stores/navStore'
import { useCurrentSong, useSongStore } from '../stores/songStore'
import { T } from '../lib/texts/fi'

interface QuickFill {
  label: string
  make: (song: Song) => Chord[]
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

/** Chords: pick a part, tap a root, then the kind. Every tap sounds. */
export function Soinnut() {
  const song = useCurrentSong()
  const updateSong = useSongStore((s) => s.updateSong)
  const undo = useSongStore((s) => s.undo)
  const canUndo = useSongStore((s) => s.past.length > 0)
  const go = useNavStore((s) => s.go)
  const [part, setPart] = useState<PartId>('A')
  const [cursor, setCursor] = useState(() => song?.parts.A.length ?? 0)

  if (!song) return null
  const chords = song.parts[part]
  const at = Math.min(cursor, chords.length)
  const current = chords[at] as Chord | undefined

  function setChords(next: Chord[]) {
    updateSong((s) => ({ ...s, parts: { ...s.parts, [part]: next } }))
  }

  function choosePart(p: PartId) {
    setPart(p)
    setCursor(song ? song.parts[p].length : 0)
  }

  function tapRoot(root: number) {
    const chord: Chord = { root, quality: current?.quality ?? 'maj' }
    const next = [...chords]
    next[at] = chord
    setChords(next)
    previewChord(chord)
  }

  function tapQuality(quality: Quality) {
    if (!current) return
    const chord = { ...current, quality }
    const next = [...chords]
    next[at] = chord
    setChords(next)
    previewChord(chord)
    setCursor(at + 1)
  }

  function tapTile(i: number) {
    setCursor(i)
    previewChord(chords[i])
  }

  function removeCurrent() {
    if (!current) return
    setChords(chords.filter((_, i) => i !== at))
  }

  function quickFill(fill: QuickFill) {
    if (!song) return
    const made = fill.make(song)
    if (!made.length) return
    setChords(made)
    setCursor(made.length)
    previewChord(made[0])
  }

  const fills = QUICK_FILLS[part]

  return (
    <div className="mx-auto min-h-dvh max-w-md pb-[25rem]">
      <ScreenHeader title={song.name} onBack={() => go('laulut')} />

      <div className="flex gap-2 overflow-x-auto px-4 pb-2">
        {PART_IDS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => choosePart(p)}
            className={`min-h-14 min-w-16 shrink-0 rounded-2xl px-3 text-xl font-bold ${
              p === part ? `${PART_COLORS[p]} ring-4 ring-control/30` : 'bg-surface text-ink'
            }`}
          >
            {PART_LABELS[p]}
            <span className="ml-1 text-sm opacity-70">{song.parts[p].length || ''}</span>
          </button>
        ))}
      </div>

      <section className="grid grid-cols-4 gap-2 px-4 pt-2">
        {chords.map((chord, i) => (
          <ChordTile key={i} chord={chord} selected={i === at} onClick={() => tapTile(i)} />
        ))}
        <button
          type="button"
          onClick={() => setCursor(chords.length)}
          className={`h-16 rounded-2xl border-4 border-dashed text-3xl text-ink-muted ${
            at === chords.length ? 'border-control bg-surface' : 'border-ink-muted/30'
          }`}
          aria-label={T.soinnut.newBar}
        >
          +
        </button>
      </section>

      {fills && chords.length === 0 && (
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

      <section className="fixed inset-x-0 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-10 border-t-2 border-control/10 bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-md flex-col gap-2 p-3">
          <p className="text-center font-semibold text-ink-muted">
            {current ? T.soinnut.pickKind : T.soinnut.pickRoot}
          </p>
          <div className="grid grid-cols-6 gap-1.5">
            {ROOT_NAMES.map((name, root) => (
              <button
                key={name}
                type="button"
                onClick={() => tapRoot(root)}
                className={`font-display-fun h-14 rounded-xl text-2xl font-extrabold ${ROOT_COLORS[root]} ${
                  current?.root === root ? 'ring-4 ring-control' : ''
                }`}
              >
                {name}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {QUALITIES.map((q) => (
              <button
                key={q.id}
                type="button"
                disabled={!current}
                onClick={() => tapQuality(q.id)}
                className={`min-h-14 rounded-2xl border-2 border-control text-xl font-bold disabled:opacity-30 ${
                  current?.quality === q.id ? 'bg-control text-white' : 'bg-surface'
                }`}
              >
                {q.label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2">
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
              disabled={!current}
              onClick={removeCurrent}
              className="min-h-12 rounded-2xl bg-surface text-lg font-semibold disabled:opacity-30"
            >
              {T.soinnut.remove}
            </button>
          </div>
        </div>
      </section>

      <SongNav />
    </div>
  )
}
