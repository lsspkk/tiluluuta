import { useState } from 'react'
import { FlaskConical, Gauge, Info, LibraryBig, Plus, Trash2 } from 'lucide-react'
import { Button, VARIANT_CLASSES } from '../components/ui/Button'
import { IconButton } from '../components/ui/IconButton'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { SongFiles } from '../components/laulut/SongFiles'
import { ScreenHeader } from '../components/ui/ScreenHeader'
import { chordSymbol } from '../lib/theory/chords'
import { chordsOf, keyOf } from '../lib/song/song'
import { useNavStore } from '../stores/navStore'
import { useSongStore } from '../stores/songStore'
import { T } from '../lib/texts/fi'

/** Home: the song list gets the space; new song and tuner sit in a small bottom bar, about in the header. */
export function Laulut() {
  const songs = useSongStore((s) => s.songs)
  const createSong = useSongStore((s) => s.createSong)
  const openSong = useSongStore((s) => s.openSong)
  const deleteSong = useSongStore((s) => s.deleteSong)
  const go = useNavStore((s) => s.go)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const confirmSong = songs.find((s) => s.id === confirmId)

  function handleNew() {
    createSong()
    go('soinnut')
  }

  function handleOpen(id: string) {
    openSong(id)
    go('soitto')
  }

  return (
    <div className="mx-auto min-h-dvh max-w-md pb-24">
      <ScreenHeader
        title="Tiluluuta"
        large
        subtitle={T.laulut.tagline}
        action={
          <>
            {/* Dev server only (ux-patterns § Kappaleet, the dev link). */}
            {__APP_DEV__ && <IconButton icon={FlaskConical} label={T.kehitys.title} onClick={() => go('kehitys')} className="text-ink-muted" />}
            <button
              type="button"
              onClick={() => go('tietoa')}
              className="flex h-11 min-w-11 shrink-0 flex-col items-center justify-center text-ink-muted"
            >
              <Info size={16} aria-hidden="true" />
              <span className="text-xs leading-tight">{T.laulut.about}</span>
            </button>
          </>
        }
      />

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
                {chordsOf(song.parts.A).slice(0, 8).map((c) => chordSymbol(c, keyOf(song))).join(' · ') || T.laulut.noChords}
              </span>
            </button>
            <IconButton icon={Trash2} label={T.laulut.deleteLabel} onClick={() => setConfirmId(song.id)} className="h-14 bg-surface text-ink-muted" />
          </div>
        ))}
        <button
          type="button"
          onClick={() => go('kokoelmat')}
          className={`mt-1.5 flex h-14 items-center gap-3 rounded-xl px-3 text-left font-bold active:translate-y-px ${VARIANT_CLASSES.tonal}`}
        >
          <LibraryBig size={22} aria-hidden className="shrink-0 text-primary" />
          <span className="truncate text-lg">{T.laulut.songbook}</span>
        </button>
        <SongFiles />
      </main>

      {confirmSong && (
        <ConfirmDialog
          title={T.laulut.deleteAsk}
          detail={confirmSong.name}
          cancelLabel={T.laulut.deleteCancel}
          confirmLabel={T.laulut.deleteYes}
          onCancel={() => setConfirmId(null)}
          onConfirm={() => {
            deleteSong(confirmSong.id)
            setConfirmId(null)
          }}
        />
      )}

      <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-ink/10 bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <div className="mx-auto flex max-w-md items-center gap-2 p-2">
          <Button icon={Gauge} onClick={() => go('viritin')} size="lg">
            {T.laulut.tuner}
          </Button>
          <Button icon={Plus} variant="filled" size="lg" onClick={handleNew} className="ml-auto">
            {T.laulut.newSong}
          </Button>
        </div>
      </nav>
    </div>
  )
}
