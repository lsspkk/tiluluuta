import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Chord } from '../lib/theory/chords'
import type { PartId, Song } from '../lib/song/song'
import { emptyParts, freeName, meterOf, newSong, wholeBar } from '../lib/song/song'

const UNDO_LIMIT = 50

/** Version 0 stored one chord per bar (`Chord[]`); version 1 stores bars of beat slots. */
function barsFromChords(song: Song): Song {
  const meter = meterOf(song)
  const old = song.parts as unknown as Record<PartId, Chord[]>
  const parts = Object.fromEntries(Object.entries(old).map(([p, chords]) => [p, chords.map((c) => wholeBar(c, meter))]))
  return { ...song, parts: parts as Song['parts'] }
}

interface SongState {
  songs: Song[]
  currentId: string | null
  /** Earlier versions of the current song, newest last. Not saved. */
  past: Song[]
  createSong: () => void
  /** Adds a ready song (a songbook copy) at the top with a free name, opens it, returns its id. */
  addSong: (song: Song) => string
  /** Adds songs from a file at the top, each with a free name, opening none; returns their names. */
  addSongs: (songs: Song[]) => string[]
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
      addSong: (song) => {
        const added = { ...song, name: freeName(song.name, get().songs.map((s) => s.name)), updatedAt: Date.now() }
        set({ songs: [added, ...get().songs], currentId: added.id, past: [] })
        return added.id
      },
      addSongs: (songs) => {
        const taken = get().songs.map((s) => s.name)
        const added = songs.map((song) => {
          const name = freeName(song.name, taken)
          taken.push(name)
          return { ...song, name, updatedAt: Date.now() }
        })
        set({ songs: [...added, ...get().songs] })
        return added.map((s) => s.name)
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
      version: 2,
      partialize: (s) => ({ songs: s.songs, currentId: s.currentId }),
      migrate: (persisted, version) => {
        const state = persisted as { songs: Song[]; currentId: string | null }
        if (version === 0) state.songs = state.songs.map(barsFromChords)
        // Version 2 added the parts C, D and Väli 2.
        if (version < 2) state.songs = state.songs.map((s) => ({ ...s, parts: { ...emptyParts(), ...s.parts } }))
        return state
      },
    },
  ),
)

/** The open song, or undefined. */
export function useCurrentSong(): Song | undefined {
  return useSongStore((s) => s.songs.find((song) => song.id === s.currentId))
}
