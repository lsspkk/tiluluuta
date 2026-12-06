import { useEffect, useRef, useState } from 'react'
import { ScreenHeader } from '../components/ui/ScreenHeader'
import { SongNav } from '../components/ui/SongNav'
import type { Arrangement } from '../lib/audio/arrange'
import { arrange } from '../lib/audio/arrange'
import { onBandProgress } from '../lib/audio/band'
import { play, setBpm, stop } from '../lib/audio/player'
import { createTapTempo } from '../lib/audio/tapTempo'
import { chordSymbol, ROOT_COLORS } from '../lib/theory/chords'
import { MAX_BPM, MIN_BPM, PART_COLORS, PART_LABELS } from '../lib/song/song'
import { useNavStore } from '../stores/navStore'
import { useCurrentSong, useSongStore } from '../stores/songStore'
import { fill, T } from '../lib/texts/fi'

const PRESETS = [
  { label: T.soitto.slow, bpm: 70 },
  { label: T.soitto.medium, bpm: 100 },
  { label: T.soitto.fast, bpm: 130 },
]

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
  const bars = arrangement?.bars ?? arrange(song).bars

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

  const bar = position?.bar ?? -2
  const now = bar >= 0 ? bars[bar] : undefined
  const next = bar >= -1 ? bars[bar + 1] : bars[0]
  const countIn = bar === -1

  if (bars.length === 0) {
    return (
      <div className="mx-auto min-h-dvh max-w-md pb-28">
        <ScreenHeader title={song.name} onBack={() => go('laulut')} />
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
      <ScreenHeader title={song.name} onBack={() => go('laulut')} />

      {/* Form strip: where we are in the song */}
      <div className="flex flex-wrap gap-1.5 px-4">
        {song.form.map((p, i) => (
          <span
            key={i}
            className={`rounded-lg px-2 py-1 text-sm font-bold ${PART_COLORS[p]} ${
              now && now.formIndex === i ? 'ring-4 ring-control' : now ? 'opacity-50' : ''
            }`}
          >
            {PART_LABELS[p]}
          </span>
        ))}
      </div>

      {/* Now and next */}
      <section className="flex flex-1 flex-col items-center justify-center gap-3 px-4 py-4">
        {countIn ? (
          <div className="font-display-fun flex h-48 w-full items-center justify-center rounded-[2.5rem] bg-surface text-9xl font-extrabold text-primary">
            {(position?.beat ?? 0) + 1}
          </div>
        ) : now ? (
          <div
            className={`font-display-fun flex h-48 w-full flex-col items-center justify-center rounded-[2.5rem] ${ROOT_COLORS[now.chord.root]}`}
          >
            <span className="text-9xl leading-none font-extrabold">{chordSymbol(now.chord)}</span>
            <span className="mt-1 text-lg font-semibold opacity-80">
              {fill(T.soitto.bar, { part: PART_LABELS[now.part], n: now.partBar + 1 })}
            </span>
          </div>
        ) : (
          <div className="flex h-48 w-full flex-col items-center justify-center rounded-[2.5rem] bg-surface text-center">
            <span className="font-display-fun text-4xl font-extrabold text-primary">{T.soitto.ready}</span>
            <span className="mt-1 text-lg text-ink-muted">{T.soitto.countIn}</span>
          </div>
        )}

        <div className="flex gap-3" aria-hidden>
          {[0, 1, 2, 3].map((b) => (
            <span
              key={b}
              className={`h-4 w-4 rounded-full ${position && position.beat === b ? 'bg-highlight' : 'bg-ink-muted/25'}`}
            />
          ))}
        </div>

        <p className="text-xl text-ink-muted">
          {T.soitto.next}{' '}
          {next ? <b className="font-display-fun text-3xl text-ink">{chordSymbol(next.chord)}</b> : <b className="text-ink">{T.soitto.end}</b>}
        </p>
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

      {/* Tempo */}
      <section className="mt-4 px-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => changeBpm(song.bpm - 5)}
            className="h-16 w-16 rounded-2xl border-2 border-control bg-surface text-3xl font-bold"
            aria-label={T.soitto.slower}
          >
            −
          </button>
          <div className="flex-1 text-center">
            <div className="font-display-fun text-4xl leading-none font-extrabold">{song.bpm}</div>
            <div className="text-sm text-ink-muted">{T.soitto.bpm}</div>
          </div>
          <button
            type="button"
            onClick={() => changeBpm(song.bpm + 5)}
            className="h-16 w-16 rounded-2xl border-2 border-control bg-surface text-3xl font-bold"
            aria-label={T.soitto.faster}
          >
            +
          </button>
        </div>
        <div className="mt-2 grid grid-cols-4 gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => changeBpm(p.bpm)}
              className={`min-h-12 rounded-2xl text-lg font-semibold ${song.bpm === p.bpm ? 'bg-primary text-white' : 'bg-surface'}`}
            >
              {p.label}
            </button>
          ))}
          <button type="button" onClick={handleTap} className="min-h-12 rounded-2xl bg-amber-300 text-lg font-bold text-ink">
            {taps > 0 && taps < 4 ? `👆 ${taps}/4` : T.soitto.tap}
          </button>
        </div>
      </section>

      <SongNav />
    </div>
  )
}
