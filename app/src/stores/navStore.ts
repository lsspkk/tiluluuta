import { create } from 'zustand'
import { useSongStore } from './songStore'

export type Screen = 'laulut' | 'soinnut' | 'kappale' | 'tyyli' | 'soitto' | 'viritin' | 'tietoa' | 'paja' | 'studio' | 'kokoelmat' | 'kehitys'

/**
 * Which screen is shown, kept in the address (`#/laulu/<id>/tyyli`) so the phone's back gesture
 * goes back one step inside the app (Task 36, ux-patterns N7). Few screens, no router library:
 * `go()` writes the browser history, and the back gesture (popstate) sets the screen from it.
 *
 * Levels: the song list is 0; a song's tabs, the tuner and About are 1; a sub-view (Tyyli's
 * per-part style list) is 2. The songbook (Task 93) nests by sub: `#/kokoelmat` lists the collections,
 * `#/kokoelmat/joululaulut` one collection, `#/kokoelmat/joululaulut/jouluyo` one chart.
 * Going deeper pushes a history entry; moving sideways (tab to tab)
 * replaces it, so back from any tab goes straight to the song list; going up goes back.
 */
interface NavState {
  screen: Screen
  /** A sub-view of the screen, e.g. the part whose style list is open on Tyyli ('A'). */
  sub: string | null
  go: (screen: Screen) => void
  /** Opens a sub-view as its own history step, so back closes it. */
  openSub: (sub: string) => void
  /** Closes the sub-view: the same as the back gesture. */
  closeSub: () => void
}

const SONG_PATHS: Partial<Record<Screen, string>> = { soinnut: 'soinnut', kappale: 'kappale', tyyli: 'tyyli', soitto: 'soita' }

function isSongScreen(screen: Screen): boolean {
  return screen in SONG_PATHS
}

/** The address of a screen: `#/`, `#/viritin`, `#/kokoelmat/joululaulut`, `#/laulu/<id>/soinnut`, `#/laulu/<id>/tyyli/A`. */
function hashFor(screen: Screen, songId: string | null, sub: string | null): string {
  if (screen === 'laulut') return '#/'
  if (!isSongScreen(screen)) return `#/${screen}${sub ? `/${sub}` : ''}`
  return `#/laulu/${songId ?? ''}/${SONG_PATHS[screen]}${sub ? `/${sub}` : ''}`
}

/** Reads an address back; anything unknown is the song list. */
function parse(hash: string): { screen: Screen; songId: string | null; sub: string | null } {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  if (parts[0] === 'kokoelmat') return { screen: 'kokoelmat', songId: null, sub: parts.slice(1).join('/') || null }
  if (parts[0] === 'viritin' || parts[0] === 'tietoa' || parts[0] === 'paja' || parts[0] === 'studio' || parts[0] === 'kehitys') return { screen: parts[0], songId: null, sub: null }
  if (parts[0] === 'laulu' && parts[1]) {
    const screen = (Object.keys(SONG_PATHS) as Screen[]).find((s) => SONG_PATHS[s] === parts[2])
    if (screen) return { screen, songId: parts[1], sub: parts[3] ?? null }
  }
  return { screen: 'laulut', songId: null, sub: null }
}

/** How many entries this app pushed under the current one (kept in history.state). */
function depth(): number {
  const state = window.history.state as { tl?: number } | null
  return state?.tl ?? 0
}

function push(hash: string) {
  window.history.pushState({ tl: depth() + 1 }, '', hash)
}

function replace(hash: string, tl = depth()) {
  window.history.replaceState({ tl }, '', hash)
}

export const useNavStore = create<NavState>((set, get) => ({
  screen: 'laulut',
  sub: null,
  go: (screen) => {
    const { screen: from } = get()
    const songId = useSongStore.getState().currentId
    const hash = hashFor(screen, songId, null)
    if (screen === 'laulut') {
      // Up to the list: undo our own pushes, so back from the list leaves the app as expected.
      const d = depth()
      if (d > 0) window.history.go(-d)
      else replace(hash, 0)
    } else if (from === 'laulut') push(hash)
    else replace(hash)
    set({ screen, sub: null })
    window.scrollTo(0, 0)
  },
  openSub: (sub) => {
    const songId = useSongStore.getState().currentId
    push(hashFor(get().screen, songId, sub))
    set({ sub })
    window.scrollTo(0, 0)
  },
  closeSub: () => {
    if (depth() > 0) window.history.back()
    else {
      replace(hashFor(get().screen, useSongStore.getState().currentId, null))
      set({ sub: null })
    }
  },
}))

/** Shows what the address says: on start, and on every back or forward gesture. */
function fromAddress() {
  const { screen, songId, sub } = parse(window.location.hash)
  if (isSongScreen(screen)) {
    const songs = useSongStore.getState()
    if (!songId || !songs.songs.some((s) => s.id === songId)) {
      // A deleted song or another phone's link: the song list.
      replace('#/', 0)
      useNavStore.setState({ screen: 'laulut', sub: null })
      return
    }
    if (songs.currentId !== songId) songs.openSong(songId)
  }
  useNavStore.setState({ screen, sub })
}

if (typeof window !== 'undefined') {
  fromAddress()
  if (window.history.state == null) replace(window.location.hash || '#/', 0)
  window.addEventListener('popstate', fromAddress)
}
