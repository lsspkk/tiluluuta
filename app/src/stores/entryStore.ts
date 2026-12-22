import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Shortcut } from '../lib/song/gridShortcuts'

/** How much one note fills and how far the cursor moves in round 1 (Task 44). */
export type Step = 'bar' | 'half' | 'beat'

interface EntryState {
  step: Step
  /** The row of chord kinds over round 1's keypad (Task 172); off, the two rounds are the way. */
  kinds: boolean
  /** The keyboard grid's help panel is shown. */
  gridHelp: boolean
  /** The grid's shortcuts used so far: lit in the help panel. */
  used: Shortcut[]
  setStep: (step: Step) => void
  toggleKinds: () => void
  toggleGridHelp: () => void
  markUsed: (shortcut: Shortcut) => void
}

/** How the child likes to enter chords, kept on the device. */
export const useEntryStore = create<EntryState>()(
  persist(
    (set) => ({
      step: 'bar',
      kinds: false,
      gridHelp: true,
      used: [],
      setStep: (step) => set({ step }),
      toggleKinds: () => set((s) => ({ kinds: !s.kinds })),
      toggleGridHelp: () => set((s) => ({ gridHelp: !s.gridHelp })),
      markUsed: (shortcut) => set((s) => (s.used.includes(shortcut) ? s : { used: [...s.used, shortcut] })),
    }),
    { name: 'tiluluuta-entry', partialize: (s) => ({ step: s.step, kinds: s.kinds, gridHelp: s.gridHelp, used: s.used }) },
  ),
)
