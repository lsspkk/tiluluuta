import { useState } from 'react'
import { C_MAJOR, playChord } from '../lib/audio/playChord'

/** Home screen: the name, a tagline and one big button that plays a chord. */
export function Koti() {
  const [taps, setTaps] = useState(0)

  function handlePlay() {
    playChord(C_MAJOR)
    setTaps((n) => n + 1)
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-between px-6 pt-16 pb-12 text-center">
      <header>
        <h1 className="font-display-fun text-6xl font-extrabold text-primary">tiluluuta</h1>
        <p className="mt-3 text-xl text-ink-muted">Tee oma taustabändi, soinnut sinä valitset!</p>
      </header>

      <div className="flex w-full flex-col items-center gap-4">
        <button
          type="button"
          onClick={handlePlay}
          className="flex aspect-square w-64 max-w-full flex-col items-center justify-center rounded-full border-4 border-control bg-highlight text-white shadow-[0_8px_0_0_var(--color-control)] transition-transform select-none active:translate-y-2 active:shadow-[0_0_0_0_var(--color-control)]"
        >
          <span className="font-display-fun text-8xl leading-none font-extrabold">C</span>
          <span className="mt-1 text-2xl font-semibold">Soita!</span>
        </button>
        <p className="h-6 text-lg text-ink-muted" aria-live="polite">
          {taps > 0 ? 'C-duuri soi.' : 'Napauta nappia.'}
        </p>
      </div>
    </main>
  )
}
