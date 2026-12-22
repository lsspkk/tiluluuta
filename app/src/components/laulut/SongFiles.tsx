import { useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { Download, Upload } from 'lucide-react'
import { Button } from '../ui/Button'
import { deliverSongs } from '../../lib/songFile/deliver'
import { readSongFile } from '../../lib/songFile/read'
import { worthSaving } from '../../lib/songFile/write'
import { useSongStore } from '../../stores/songStore'
import { fill, T } from '../../lib/texts/fi'

/** Text files, and the names ChordPro files go by. */
const ACCEPT = 'text/plain,.txt,.cho,.crd,.chopro,.chordpro,.pro'
/** Hundreds of songs fit; a bigger file is something else. */
const MAX_BYTES = 2_000_000

/** Import from a file and export every song (ux-patterns § Kappaleet, song files). */
export function SongFiles() {
  const songs = useSongStore((s) => s.songs)
  const addSongs = useSongStore((s) => s.addSongs)
  const [message, setMessage] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const saved = songs.filter(worthSaving)

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    // So that choosing the same file again is a change too.
    e.target.value = ''
    if (!file) return
    const text = file.size > MAX_BYTES ? '' : await file.text().catch(() => '')
    const read = readSongFile(text)
    if (!read.ok) return setMessage(T.tiedosto[read.problem])
    const names = addSongs(read.songs)
    const unknown = read.unknownChords.length ? ` ${fill(T.tiedosto.unknown, { chords: read.unknownChords.slice(0, 8).join(', ') })}` : ''
    setMessage(fill(T.tiedosto.added, { names: names.join(', ') }) + unknown)
  }

  async function handleExport() {
    const ok = await deliverSongs(saved, T.tiedosto.allName)
    setMessage(ok ? '' : T.tiedosto.failed)
  }

  return (
    <section className="mt-1.5 flex flex-col gap-1.5">
      <div className="grid grid-cols-2 gap-1.5">
        <Button icon={Upload} onClick={() => input.current?.click()} className="px-2">
          {T.tiedosto.importFile}
        </Button>
        <Button icon={Download} disabled={!saved.length} onClick={() => void handleExport()} className="px-2">
          {T.tiedosto.exportAll}
        </Button>
      </div>
      <input ref={input} type="file" accept={ACCEPT} onChange={(e) => void handleFile(e)} className="hidden" />
      <p role="status" className="px-1 text-sm leading-snug break-words text-ink-muted">
        {message}
      </p>
    </section>
  )
}
