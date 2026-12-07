import { lazy, Suspense, useEffect } from 'react'
import { useNavStore } from './stores/navStore'
import { useCurrentSong } from './stores/songStore'

/** Shown while a lazy screen chunk loads. */
function LoadingSpinner() {
  return <div className="min-h-dvh" aria-busy="true" />
}

const Laulut = lazy(() => import('./screens/Laulut').then((m) => ({ default: m.Laulut })))
const Soinnut = lazy(() => import('./screens/Soinnut').then((m) => ({ default: m.Soinnut })))
const Kappale = lazy(() => import('./screens/Kappale').then((m) => ({ default: m.Kappale })))
const Tyyli = lazy(() => import('./screens/Tyyli').then((m) => ({ default: m.Tyyli })))
const Soitto = lazy(() => import('./screens/Soitto').then((m) => ({ default: m.Soitto })))
const Tietoa = lazy(() => import('./screens/Tietoa').then((m) => ({ default: m.Tietoa })))
const Viritin = lazy(() => import('./screens/Viritin').then((m) => ({ default: m.Viritin })))

/** App root: picks the screen from the nav store. Song screens fall back to the list without a song. */
export function App() {
  const screen = useNavStore((s) => s.screen)
  const hasSong = useCurrentSong() != null
  const songScreen = screen === 'soinnut' || screen === 'kappale' || screen === 'tyyli' || screen === 'soitto'
  const shown = songScreen && !hasSong ? 'laulut' : screen

  // The band plays across the song tabs; leaving the song (list, tuner, about) stops it.
  useEffect(() => {
    if (!songScreen || !hasSong) void import('./lib/audio/player').then((m) => m.stop())
    // Inside a song the instruments load at once (piano and bass first), so a chord tap or play
    // doesn't wait; the first call starts the download, later calls do nothing.
    else void import('./lib/audio/band').then((m) => m.getBand())
  }, [songScreen, hasSong])

  return (
    <Suspense fallback={<LoadingSpinner />}>
      {shown === 'laulut' && <Laulut />}
      {shown === 'soinnut' && <Soinnut />}
      {shown === 'kappale' && <Kappale />}
      {shown === 'tyyli' && <Tyyli />}
      {shown === 'soitto' && <Soitto />}
      {shown === 'viritin' && <Viritin />}
      {shown === 'tietoa' && <Tietoa />}
    </Suspense>
  )
}
