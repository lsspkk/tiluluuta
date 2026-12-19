import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { setFunMix } from '../lib/audio/funBand'
import type { Levels } from '../lib/audio/mix'
import { levelOf } from '../lib/audio/mix'

/**
 * The device's mix (Task 118): a level per channel (the kit, each instrument by name) for every
 * song and style, set on Soitto's style panel; heard at once, also while playing
 * (lib/audio/funBand.ts setFunMix). A channel never moved plays at normal.
 */
interface MixState {
  levels: Levels
  setLevel: (channel: string, level: number) => void
}

export const useMixStore = create<MixState>()(
  persist(
    (set, get) => ({
      levels: {},
      setLevel: (channel, level) => {
        const levels = { ...get().levels, [channel]: levelOf({ [channel]: level }, channel) }
        set({ levels })
        setFunMix(levels)
      },
    }),
    {
      name: 'tiluluuta-mix',
      version: 2,
      // Version 1 had three groups (drums, bass, piano): start again at normal.
      migrate: () => ({ levels: {} }),
      partialize: (s) => ({ levels: s.levels }),
      // The saved mix reaches the band as soon as it is read.
      onRehydrateStorage: () => (state) => setFunMix(state?.levels ?? {}),
    },
  ),
)
