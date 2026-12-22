/**
 * Hands a song file to the person: the phone's share sheet when it takes text files, else a
 * download (docs/patterns/song-file-format.md § Sharing).
 */
import type { Song } from '../song/song'
import { fileName, writeSongs } from './write'

/** Shares or downloads; false only when neither worked. Must be called from a tap. */
export async function deliverSongs(songs: Song[], name: string): Promise<boolean> {
  const file = new File([writeSongs(songs)], fileName(name), { type: 'text/plain' })
  // A laptop's share dialog is a detour: there a download is what people expect.
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] })
      return true
    } catch (e) {
      // Closed by the person: nothing more to do. Any other failure: the download below.
      if ((e as Error).name === 'AbortError') return true
    }
  }
  try {
    const url = URL.createObjectURL(file)
    const a = Object.assign(document.createElement('a'), { href: url, download: file.name })
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 10_000)
    return true
  } catch {
    return false
  }
}
