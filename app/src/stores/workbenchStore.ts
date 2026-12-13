import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { FunStyle } from '../lib/styles/fun'
import type { FunEdits, LaneEdit, PartName } from '../lib/styles/funEdits'
import type { Listen } from '../lib/audio/laneFilter'
import { setFunEdits } from '../lib/styles/styles'

/**
 * The pattern workbench (Task 61): what is chosen on it, and this device's edits to the dance
 * styles. The edits are put into the styles every song plays as soon as the app loads (this module
 * is imported by App.tsx) and on every change.
 */
interface WorkbenchState {
  edits: FunEdits
  styleId: FunStyle['id']
  part: PartName
  laneKey: string
  patternId: string
  listen: Listen
  choose: (pick: Partial<Pick<WorkbenchState, 'styleId' | 'part' | 'laneKey' | 'patternId' | 'listen'>>) => void
  /** Replaces one lane's edit (its whole bars, weight and alternatives). */
  editLane: (edit: LaneEdit) => void
  /** Replaces the edit of any lane (the style worlds' choices, Task 56). */
  setLaneEdit: (styleId: FunStyle['id'], part: PartName, laneKey: string, edit: LaneEdit) => void
  /** Replaces every edit (the studio's imported file). */
  setEdits: (edits: FunEdits) => void
  /** Forgets this device's edit of the chosen lane. */
  resetLane: () => void
}

export const useWorkbenchStore = create<WorkbenchState>()(
  persist(
    (set, get) => ({
      edits: {},
      styleId: 'diskopop',
      part: 'verse',
      laneKey: 'bass',
      patternId: 'bar0',
      listen: 'all',
      choose: (pick) => set(pick),
      editLane: (edit) => {
        const { styleId, part, laneKey } = get()
        get().setLaneEdit(styleId, part, laneKey, edit)
      },
      setLaneEdit: (styleId, part, laneKey, edit) => {
        const { edits } = get()
        const style = edits[styleId] ?? {}
        set({ edits: { ...edits, [styleId]: { ...style, [part]: { ...(style[part] ?? {}), [laneKey]: edit } } } })
      },
      setEdits: (edits) => set({ edits }),
      resetLane: () => {
        const { edits, styleId, part, laneKey } = get()
        const partEdits = { ...(edits[styleId]?.[part] ?? {}) }
        delete partEdits[laneKey]
        set({ edits: { ...edits, [styleId]: { ...(edits[styleId] ?? {}), [part]: partEdits } } })
      },
    }),
    {
      name: 'tiluluuta-paja',
      partialize: (s) => ({ edits: s.edits, styleId: s.styleId, part: s.part, laneKey: s.laneKey, patternId: s.patternId, listen: s.listen }),
    },
  ),
)

setFunEdits(useWorkbenchStore.getState().edits)
useWorkbenchStore.subscribe((s, prev) => {
  if (s.edits !== prev.edits) setFunEdits(s.edits)
})
