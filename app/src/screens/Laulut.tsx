import { useState } from 'react'
import { chordSymbol } from '../lib/theory/chords'
import { chordsOf } from '../lib/song/song'
import { getBand } from '../lib/audio/band'
import { useNavStore } from '../stores/navStore'
import { useSongStore } from '../stores/songStore'
import { T } from '../lib/texts/fi'

/** Home: the song list, a big "new song" button and the tuner. */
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
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-4 pt-8 pb-10">
      <header className="text-center">
        <h1 className="font-display-fun text-6xl font-extrabold text-primary">tiluluuta</h1>
        <p className="mt-1 text-xl text-ink-muted">{T.laulut.tagline}</p>
      </header>

      <section className="mt-8 flex flex-1 flex-col gap-3">
        {songs.length === 0 && (
          <p className="rounded-3xl bg-surface p-6 text-center text-lg text-ink-muted">
            {T.laulut.empty}
          </p>
        )}
        {songs.map((song) => (
          <div key={song.id} className="flex items-stretch gap-2">
            <button
              type="button"
              onClick={() => handleOpen(song.id)}
              className="flex min-h-20 flex-1 flex-col justify-center rounded-3xl border-2 border-control bg-surface px-5 text-left shadow-[0_4px_0_0_var(--color-control)] active:translate-y-1 active:shadow-none"
            >
              <span className="font-display-fun text-2xl leading-tight font-bold">{song.name}</span>
              <span className="truncate text-ink-muted">
                {chordsOf(song.parts.A).slice(0, 6).map(chordSymbol).join(' · ') || T.laulut.noChords}
              </span>
            </button>
            {confirmId === song.id ? (
              <button
                type="button"
                onClick={() => deleteSong(song.id)}
                className="w-24 rounded-3xl bg-red-600 text-lg font-bold text-white"
              >
                {T.laulut.deleteConfirm}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmId(song.id)}
                aria-label={T.laulut.deleteLabel}
                className="w-16 rounded-3xl bg-background text-2xl text-ink-muted"
              >
                🗑️
              </button>
            )}
          </div>
        ))}
      </section>

      <div className="sticky bottom-4 mt-8 flex flex-col gap-3">
        <button
          type="button"
          onClick={handleNew}
          className="font-display-fun min-h-20 rounded-3xl border-4 border-control bg-highlight text-3xl font-extrabold text-white shadow-[0_6px_0_0_var(--color-control)] active:translate-y-1.5 active:shadow-none"
        >
          {T.laulut.newSong}
        </button>
        <button
          type="button"
          onClick={() => go('viritin')}
          className="min-h-16 rounded-3xl border-2 border-control bg-surface text-xl font-bold"
        >
          {T.laulut.tuner}
        </button>
      </div>

      <footer className="mt-6 text-center text-xs text-ink-muted">
        {T.laulut.credits}
        <br />
        <a className="underline" href="https://github.com/lsspkk/tiluluuta">tiluluuta</a> {T.laulut.licence}
      </footer>
    </main>
  )
}
