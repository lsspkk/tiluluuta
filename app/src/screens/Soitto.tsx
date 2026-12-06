import { useEffect, useRef, useState } from 'react'
import { ChordSheet } from '../components/ui/ChordSheet'
import { ScreenHeader } from '../components/ui/ScreenHeader'
import { SongNav } from '../components/ui/SongNav'
import type { Arrangement } from '../lib/audio/arrange'
import { arrange } from '../lib/audio/arrange'
import { onBandProgress } from '../lib/audio/band'
import { play, setBpm, stop } from '../lib/audio/player'
import { createTapTempo } from '../lib/audio/tapTempo'
import { MAX_BPM, MIN_BPM } from '../lib/song/song'
import { useNavStore } from '../stores/navStore'
import { useCurrentSong, useSongStore } from '../stores/songStore'
import { T } from '../lib/texts/fi'

type Status = 'stopped' | 'loading' | 'playing'

interface WakeLockSentinelLike {
  release: () => Promise<void>
}

/** Keeps the screen on while the band plays (no-op where unsupported). */
async function requestWakeLock(): Promise<WakeLockSentinelLike | null> {
  try {
    const nav = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<WakeLockSentinelLike> } }
    return (await nav.wakeLock?.request('screen')) ?? null
  } catch {
    return null
  }
}

/** Play: one big button, the current chord big, the tempo one control. */
export function Soitto() {
  const song = useCurrentSong()
  const updateSong = useSongStore((s) => s.updateSong)
  const go = useNavStore((s) => s.go)
  const [status, setStatus] = useState<Status>('stopped')
  const [position, setPosition] = useState<{ bar: number; beat: number } | null>(null)
  const [arrangement, setArrangement] = useState<Arrangement | null>(null)
  const [progress, setProgress] = useState(0)
  const [taps, setTaps] = useState(0)
  /** While playing the header and tabs hide; a tap on the sheet shows them again. */
  const [revealed, setRevealed] = useState(false)
  const tapTempo = useRef(createTapTempo())
  const wakeLock = useRef<WakeLockSentinelLike | null>(null)

  useEffect(() => onBandProgress(setProgress), [])
  useEffect(
    () => () => {
      stop()
      void wakeLock.current?.release()
    },
    [],
  )

  if (!song) return null
  const arr = arrangement ?? arrange(song)
  const bars = arr.bars

  function changeBpm(bpm: number) {
    const clamped = Math.max(MIN_BPM, Math.min(MAX_BPM, Math.round(bpm)))
    updateSong((s) => ({ ...s, bpm: clamped }), false)
    setBpm(clamped)
  }

  function handleTap() {
    const bpm = tapTempo.current.tap()
    setTaps(tapTempo.current.count())
    if (bpm) changeBpm(bpm)
  }

  async function handlePlay() {
    if (!song) return
    if (status !== 'stopped') {
      stop()
      setStatus('stopped')
      setRevealed(false)
      setPosition(null)
      void wakeLock.current?.release()
      wakeLock.current = null
      return
    }
    setStatus('loading')
    setRevealed(false)
    wakeLock.current = await requestWakeLock()
    const arr = await play(song, {
      onBeat: (bar, beat) => {
        setStatus('playing')
        setPosition({ bar, beat })
      },
      onEnd: () => {
        setStatus('stopped')
        setRevealed(false)
        setPosition(null)
        void wakeLock.current?.release()
        wakeLock.current = null
      },
    })
    setArrangement(arr)
  }

  const bar = position?.bar
  const beatIndex = bar != null && bar >= 0 && position ? bar * arr.meter + position.beat : -1
  const countIn = bar != null && bar < 0
  const focus = status !== 'stopped' && !revealed

  if (bars.length === 0) {
    return (
      <div className="mx-auto min-h-dvh max-w-md pb-28">
        <ScreenHeader title={T.nav.play} subtitle={song.name} onBack={() => go('laulut')} />
        <button
          type="button"
          onClick={() => go('soinnut')}
          className="mx-4 mt-10 w-[calc(100%-2rem)] rounded-3xl border-4 border-dashed border-control bg-surface p-8 text-2xl font-bold"
        >
          {T.soitto.firstChord}
        </button>
        <SongNav />
      </div>
    )
  }

  return (
    <div className={`mx-auto flex h-dvh max-w-md flex-col ${focus ? 'pb-[env(safe-area-inset-bottom)]' : 'pb-[calc(3rem+env(safe-area-inset-bottom))]'}`}>
      {!focus && <ScreenHeader title={song.name} onBack={() => go('laulut')} compact />}

      {/* The sheet gets all the room; the count-in shows big on top of it */}
      <section
        className="relative min-h-0 flex-1 overflow-y-auto px-2"
        onClick={() => status !== 'stopped' && setRevealed((r) => !r)}
      >
        {status === 'loading' && (
          <p className="mb-1 rounded-lg bg-surface px-2 py-1 text-center text-sm text-ink-muted">{T.soitto.loadingLine}</p>
        )}
        <ChordSheet arrangement={arr} beatIndex={beatIndex} />
        {countIn && (
          <div className="font-display-fun pointer-events-none absolute inset-0 flex items-center justify-center text-8xl font-extrabold text-primary/70">
            {(position?.beat ?? 0) + 1}
          </div>
        )}
      </section>

      {/* One transport row: tempo − | number + tap | tempo + | play */}
      <div className="flex items-center gap-1 border-t border-control/10 px-2 py-1.5 whitespace-nowrap">
        <button type="button" onClick={() => changeBpm(song.bpm - 10)} aria-label={T.soitto.slower} className="h-11 w-10 shrink-0 rounded-lg bg-surface text-sm font-bold">−10</button>
        <button type="button" onClick={() => changeBpm(song.bpm - 1)} aria-label={T.soitto.slower} className="h-11 w-10 shrink-0 rounded-lg bg-surface text-sm font-bold">−1</button>
        <button type="button" onClick={handleTap} className="flex h-11 min-w-0 flex-1 flex-col items-center justify-center rounded-lg bg-amber-300 leading-none text-ink">
          <span className="font-display-fun text-xl font-extrabold">{taps > 0 && taps < 4 ? `${taps}/4` : song.bpm}</span>
          <span className="text-[10px] font-semibold">{T.soitto.tap}</span>
        </button>
        <button type="button" onClick={() => changeBpm(song.bpm + 1)} aria-label={T.soitto.faster} className="h-11 w-10 shrink-0 rounded-lg bg-surface text-sm font-bold">+1</button>
        <button type="button" onClick={() => changeBpm(song.bpm + 10)} aria-label={T.soitto.faster} className="h-11 w-10 shrink-0 rounded-lg bg-surface text-sm font-bold">+10</button>
        <button
          type="button"
          onClick={handlePlay}
          aria-label={status === 'stopped' ? T.soitto.play : T.soitto.stop}
          className={`h-11 w-16 shrink-0 rounded-lg text-xl font-bold text-white ${status === 'stopped' ? 'bg-highlight' : 'bg-ink'}`}
        >
          {status === 'stopped' ? '▶' : status === 'loading' ? `${Math.round(progress * 100)}%` : '■'}
        </button>
      </div>

      {!focus && <SongNav />}
    </div>
  )
}
