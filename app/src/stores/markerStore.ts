import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/** The player's where-are-we marker (Task 31, ux-patterns §4 Soitto): a bouncing ball, beat lights, or the tint only. */
export type MarkerLook = 'ball' | 'lights' | 'tint'

export const MARKER_LOOKS: MarkerLook[] = ['ball', 'lights', 'tint']

interface MarkerState {
  look: MarkerLook
  /** The next look, in the order of MARKER_LOOKS. */
  cycle: () => void
}

export const useMarkerStore = create<MarkerState>()(
  persist(
    (set) => ({
      look: 'ball',
      cycle: () => set((s) => ({ look: MARKER_LOOKS[(MARKER_LOOKS.indexOf(s.look) + 1) % MARKER_LOOKS.length] })),
    }),
    { name: 'tiluluuta-marker', partialize: (s) => ({ look: s.look }) },
  ),
)
