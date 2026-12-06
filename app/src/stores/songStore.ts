import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Song } from '../lib/song/song'
import { newSong } from '../lib/song/song'

const UNDO_LIMIT = 50

interface SongState {
  songs: Song[]
  currentId: string | null
  /** Earlier versions of the current song, newest last. Not saved. */
  past: Song[]
  createSong: () => void
  openSong: (id: string) => void
  deleteSong: (id: string) => void
  /** Changes the current song; the old version goes to the undo list unless `record` is false. */
  updateSong: (change: (song: Song) => Song, record?: boolean) => void
  undo: () => void
}

/** All songs, saved on the device, plus which one is open and its undo history. */
export const useSongStore = create<SongState>()(
  persist(
    (set, get) => ({
      songs: [],
      currentId: null,
      past: [],
      createSong: () => {
        const song = newSong()
        set({ songs: [song, ...get().songs], currentId: song.id, past: [] })
      },
      openSong: (id) => set({ currentId: id, past: [] }),
      deleteSong: (id) =>
        set({ songs: get().songs.filter((s) => s.id !== id), currentId: get().currentId === id ? null : get().currentId }),
      updateSong: (change, record = true) => {
        const { songs, currentId, past } = get()
        const old = songs.find((s) => s.id === currentId)
        if (!old) return
        const updated = { ...change(old), updatedAt: Date.now() }
        set({
          songs: songs.map((s) => (s.id === currentId ? updated : s)),
          past: record ? [...past, old].slice(-UNDO_LIMIT) : past,
        })
      },
      undo: () => {
        const { songs, past } = get()
        const previous = past[past.length - 1]
        if (!previous) return
        set({ songs: songs.map((s) => (s.id === previous.id ? previous : s)), past: past.slice(0, -1) })
      },
    }),
    {
      name: 'tiluluuta-songs',
      partialize: (s) => ({ songs: s.songs, currentId: s.currentId }),
    },
  ),
)

/** The open song, or undefined. */
export function useCurrentSong(): Song | undefined {
  return useSongStore((s) => s.songs.find((song) => song.id === s.currentId))
}
