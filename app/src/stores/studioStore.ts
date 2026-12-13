import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { FunStyleId } from '../lib/styles/fun'
import type { PartName } from '../lib/styles/funEdits'
import type { PartWork, Work } from '../lib/studio/bands'

/**
 * The style studio (Task 86, ux-patterns §4 Tyylistudio): the chosen style and part, and every
 * part's band patterns and chord-change patterns, kept on this device. Each change is also
 * written into the workbench edits at once (the screen does it).
 */
interface StudioState {
  styleId: FunStyleId
  part: PartName
  work: Work
  choose: (pick: Partial<Pick<StudioState, 'styleId' | 'part'>>) => void
  setWork: (key: string, w: PartWork) => void
  /** Replaces all work (an imported file). */
  setAllWork: (work: Work) => void
}

export const useStudioStore = create<StudioState>()(
  persist(
    (set, get) => ({
      styleId: 'popballad',
      part: 'verse',
      work: {},
      choose: (pick) => set(pick),
      setWork: (key, w) => set({ work: { ...get().work, [key]: w } }),
      setAllWork: (work) => set({ work }),
    }),
    {
      name: 'tiluluuta-studio',
      version: 4,
      // Versions 0–3 kept per-instrument marks or favourites; band patterns replaced them.
      migrate: (old) => {
        const { styleId, part } = old as Partial<StudioState>
        return { styleId: styleId ?? 'popballad', part: part ?? 'verse', work: {} } as unknown as StudioState
      },
      partialize: (s) => ({ styleId: s.styleId, part: s.part, work: s.work }),
    },
  ),
)
