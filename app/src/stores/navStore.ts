import { create } from 'zustand'

export type Screen = 'laulut' | 'soinnut' | 'kappale' | 'tyyli' | 'soitto' | 'viritin' | 'tietoa'

interface NavState {
  screen: Screen
  go: (screen: Screen) => void
}

/** Which screen is shown. Few screens, no router. */
export const useNavStore = create<NavState>((set) => ({
  screen: 'laulut',
  go: (screen) => {
    set({ screen })
    window.scrollTo(0, 0)
  },
}))
