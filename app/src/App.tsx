import { lazy, Suspense, useEffect } from 'react'
import { useNavStore } from './stores/navStore'
import { useCurrentSong } from './stores/songStore'
// This device's pattern workbench edits go into the dance styles before anything plays (Task 61).
import './stores/workbenchStore'
// The device's mix reaches the band before anything plays, from any screen (Task 118).
import './stores/mixStore'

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
const Paja = lazy(() => import('./screens/Paja').then((m) => ({ default: m.Paja })))
const Kokoelmat = lazy(() => import('./screens/Kokoelmat').then((m) => ({ default: m.Kokoelmat })))
const Studio = lazy(() => import('./screens/Studio').then((m) => ({ default: m.Studio })))
// Dev server only: the build never includes it (__APP_DEV__ is false there, so the import is dropped).
const Kehitys = __APP_DEV__ ? lazy(() => import('./screens/Kehitys').then((m) => ({ default: m.Kehitys }))) : null

/** App root: picks the screen from the nav store. Song screens fall back to the list without a song. */
export function App() {
  const screen = useNavStore((s) => s.screen)
  const song = useCurrentSong()
  const hasSong = song != null
  const songScreen = screen === 'soinnut' || screen === 'kappale' || screen === 'tyyli' || screen === 'soitto'
  const shown = songScreen && !hasSong ? 'laulut' : screen

  // When the app opens, on any screen (Task 54): the sounds on the device are brought up to date
  // (only new or changed files download), and the lane band decodes its tap sounds in the background
  // (piano, upright bass, the kit), so a chord tap or play doesn't wait. Decoding doesn't wait for a tap
  // (Task 66: context.ts decodes offline); the first tap anywhere wakes the context.
  useEffect(() => {
    const begin = () => {
      void import('./lib/audio/sampleCache').then((m) => m.startSoundSync())
      void import('./lib/audio/tapSounds').then((m) => m.preloadTapSounds())
      void import('./lib/audio/context').then((m) => m.unlockOnFirstTap())
    }
    // After the first paint, so the screen comes first.
    const id = window.setTimeout(begin, 300)
    return () => window.clearTimeout(id)
  }, [])

  // The band plays across the song tabs; leaving the song (list, tuner, about) stops it.
  useEffect(() => {
    if (!songScreen || !hasSong) void import('./lib/audio/player').then((m) => m.stop())
  }, [songScreen, hasSong])

  // Inside a song that uses the dance band, its instruments decode at once, so play doesn't wait.
  const styles = song ? `${song.styles.A} ${song.styles.B} ${song.styles.frame}` : ''
  useEffect(() => {
    if (!songScreen || !song) return
    void Promise.all([import('./lib/audio/arrange'), import('./lib/audio/funBand')]).then(([a, f]) => f.loadFun(Object.keys(a.arrange(song).fun)))
    // Only a style change matters here, not every chord edit.
  }, [songScreen, styles])

  return (
    <Suspense fallback={<LoadingSpinner />}>
      {shown === 'laulut' && <Laulut />}
      {shown === 'soinnut' && <Soinnut />}
      {shown === 'kappale' && <Kappale />}
      {shown === 'tyyli' && <Tyyli />}
      {shown === 'soitto' && <Soitto />}
      {shown === 'viritin' && <Viritin />}
      {shown === 'tietoa' && <Tietoa />}
      {shown === 'paja' && <Paja />}
      {shown === 'studio' && <Studio />}
      {shown === 'kokoelmat' && <Kokoelmat />}
      {shown === 'kehitys' && Kehitys && <Kehitys />}
    </Suspense>
  )
}
