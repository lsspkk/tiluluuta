import { useState } from 'react'
import { ScreenHeader } from '../components/ui/ScreenHeader'
import { chordSymbol } from '../lib/theory/chords'
import { chordsOf } from '../lib/song/song'
import { getBand } from '../lib/audio/band'
import { useNavStore } from '../stores/navStore'
import { useSongStore } from '../stores/songStore'
import { T } from '../lib/texts/fi'

/** Home: the song list gets the space; new song, tuner and about sit in a small bottom bar. */
export function Laulut() {
  const songs = useSongStore((s) => s.songs)
  const createSong = useSongStore((s) => s.createSong)
  const openSong = useSongStore((s) => s.openSong)
  const deleteSong = useSongStore((s) => s.deleteSong)
  const go = useNavStore((s) => s.go)
  const [confirmId, setConfirmId] = useState<string | null>(null)

  function handleNew() {
    getBand() // start loading the sounds now, so the first chord tap plays at once
    createSong()
    go('soinnut')
  }

  function handleOpen(id: string) {
    getBand()
    openSong(id)
    go('soitto')
  }

  return (
    <div className="mx-auto min-h-dvh max-w-md pb-20">
      <ScreenHeader title="tiluluuta" subtitle={T.laulut.tagline} />

      <main className="flex flex-col gap-1.5 px-3">
        {songs.length === 0 && <p className="rounded-xl bg-surface p-3 text-center text-ink-muted">{T.laulut.empty}</p>}
        {songs.map((song) => (
          <div key={song.id} className="flex items-stretch gap-1.5">
            <button
              type="button"
              onClick={() => handleOpen(song.id)}
              className="flex h-14 min-w-0 flex-1 flex-col justify-center rounded-xl bg-surface px-3 text-left"
            >
              <span className="font-display-fun truncate text-lg leading-tight font-bold">{song.name}</span>
              <span className="truncate text-sm leading-tight text-ink-muted">
                {chordsOf(song.parts.A).slice(0, 8).map(chordSymbol).join(' · ') || T.laulut.noChords}
              </span>
            </button>
            {confirmId === song.id ? (
              <button
                type="button"
                onClick={() => deleteSong(song.id)}
                className="w-20 shrink-0 rounded-xl bg-red-600 text-sm font-bold whitespace-nowrap text-white"
              >
                {T.laulut.deleteConfirm}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmId(song.id)}
                aria-label={T.laulut.deleteLabel}
                className="w-11 shrink-0 rounded-xl bg-surface text-base text-ink-muted"
              >
                🗑️
              </button>
            )}
          </div>
        ))}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-10 border-t-2 border-control/10 bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <div className="mx-auto flex max-w-md gap-1 p-1.5">
          <button
            type="button"
            onClick={handleNew}
            className="h-12 flex-[2] rounded-xl bg-highlight text-base font-bold whitespace-nowrap text-white"
          >
            {T.laulut.newSong}
          </button>
          <button
            type="button"
            onClick={() => go('viritin')}
            className="h-12 flex-[1.4] rounded-xl bg-background text-sm font-bold whitespace-nowrap"
          >
            {T.laulut.tuner}
          </button>
          <button type="button" onClick={() => go('tietoa')} className="h-12 flex-1 rounded-xl bg-background text-sm font-bold whitespace-nowrap">
            {T.laulut.about}
          </button>
        </div>
      </nav>
    </div>
  )
}
