import { create } from 'zustand'
import type { Bar } from '../lib/song/song'

interface ClipState {
  /** The bars copied last, for any part of any song. Not saved. */
  bars: Bar[]
  /** The song they came from. */
  songId: string | null
  copy: (bars: Bar[], songId: string) => void
}

export const useClipStore = create<ClipState>()((set) => ({
  bars: [],
  songId: null,
  copy: (bars, songId) => set({ bars, songId }),
}))
