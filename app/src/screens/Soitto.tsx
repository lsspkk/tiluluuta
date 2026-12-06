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
import { fill, T } from '../lib/texts/fi'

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
      setPosition(null)
      void wakeLock.current?.release()
      wakeLock.current = null
      return
    }
    setStatus('loading')
    wakeLock.current = await requestWakeLock()
    const arr = await play(song, {
      onBeat: (bar, beat) => {
        setStatus('playing')
        setPosition({ bar, beat })
      },
      onEnd: () => {
        setStatus('stopped')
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
    <div className="mx-auto flex min-h-dvh max-w-md flex-col pb-28">
      <ScreenHeader title={T.nav.play} subtitle={song.name} onBack={() => go('laulut')} />

      {/* Count-in: the only extra line, shown while the drummer counts */}
      <div className="font-display-fun h-8 px-4 text-center text-2xl leading-8 font-extrabold text-primary">
        {countIn ? (position?.beat ?? 0) + 1 : ''}
      </div>

      {/* Chord sheet, 4 bars per row */}
      <section className="mx-3 mb-2 min-h-0 flex-1 overflow-y-auto rounded-2xl bg-surface p-2">
        <ChordSheet arrangement={arr} beatIndex={beatIndex} />
      </section>

      {/* Play / stop */}
      <div className="px-4">
        <button
          type="button"
          onClick={handlePlay}
          className={`font-display-fun min-h-20 w-full rounded-3xl border-4 border-control text-3xl font-extrabold text-white shadow-[0_6px_0_0_var(--color-control)] active:translate-y-1.5 active:shadow-none ${
            status === 'stopped' ? 'bg-highlight' : 'bg-ink'
          }`}
        >
          {status === 'stopped'
            ? T.soitto.play
            : status === 'loading'
              ? fill(T.soitto.loading, { n: Math.round(progress * 100) })
              : T.soitto.stop}
        </button>
      </div>

      {/* Tempo: −10 −1 [number + tap tempo] +1 +10, one row that never wraps */}
      <section className="mt-1 px-4">
        <div className="flex items-stretch gap-1.5 whitespace-nowrap">
          {[-10, -1].map((step) => (
            <button
              key={step}
              type="button"
              onClick={() => changeBpm(song.bpm + step)}
              aria-label={T.soitto.slower}
              className="h-20 w-14 shrink-0 rounded-2xl border-2 border-control bg-surface text-xl font-bold"
            >
              −{Math.abs(step)}
            </button>
          ))}
          <div className="flex min-w-0 flex-1 flex-col items-center justify-center gap-1">
            <div className="font-display-fun text-4xl leading-none font-extrabold">{song.bpm}</div>
            <div className="text-xs leading-none text-ink-muted">{T.soitto.bpm}</div>
            <button
              type="button"
              onClick={handleTap}
              className="flex h-8 items-center gap-1 rounded-full bg-amber-300 px-3 leading-none text-ink"
            >
              <span className="text-xs font-semibold">{T.soitto.tap}</span>
              <span className="text-sm font-bold">{taps > 0 && taps < 4 ? `${taps}/4` : T.soitto.tapTempo}</span>
            </button>
          </div>
          {[1, 10].map((step) => (
            <button
              key={step}
              type="button"
              onClick={() => changeBpm(song.bpm + step)}
              aria-label={T.soitto.faster}
              className="h-20 w-14 shrink-0 rounded-2xl border-2 border-control bg-surface text-xl font-bold"
            >
              +{step}
            </button>
          ))}
        </div>
      </section>

      <SongNav />
    </div>
  )
}
