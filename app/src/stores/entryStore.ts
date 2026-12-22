import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/** How much one note fills and how far the cursor moves in round 1 (Task 44). */
export type Step = 'bar' | 'half' | 'beat'

interface EntryState {
  step: Step
  /** The row of chord kinds over round 1's keypad (Task 172); off, the two rounds are the way. */
  kinds: boolean
  setStep: (step: Step) => void
  toggleKinds: () => void
}

/** How the child likes to enter chords, kept on the device. */
export const useEntryStore = create<EntryState>()(
  persist(
    (set) => ({
      step: 'bar',
      kinds: false,
      setStep: (step) => set({ step }),
      toggleKinds: () => set((s) => ({ kinds: !s.kinds })),
    }),
    { name: 'tiluluuta-entry', partialize: (s) => ({ step: s.step, kinds: s.kinds }) },
  ),
)
