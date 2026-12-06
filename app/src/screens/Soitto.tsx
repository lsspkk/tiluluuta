import { useEffect, useRef, useState } from 'react'
import { ChordSheet } from '../components/ui/ChordSheet'
import { ScreenHeader } from '../components/ui/ScreenHeader'
import { SongNav } from '../components/ui/SongNav'
import type { Arrangement } from '../lib/audio/arrange'
import { arrange } from '../lib/audio/arrange'
import { onBandProgress } from '../lib/audio/band'
import { play, setBpm, stop } from '../lib/audio/player'
import { createTapTempo } from '../lib/audio/tapTempo'
import { chordSymbol, ROOT_COLORS } from '../lib/theory/chords'
import { MAX_BPM, meterOf, MIN_BPM, PART_LABELS } from '../lib/song/song'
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
  const now = bar != null && bar >= 0 ? bars[bar] : undefined
  const beatIndex = bar != null && bar >= 0 && position ? bar * arr.meter + position.beat : -1
  const nowChord = beatIndex >= 0 ? arr.beatChords[beatIndex] : undefined
  const nextChord = arr.beatChords
    .slice(beatIndex + 1)
    .find((c) => c && (!nowChord || chordSymbol(c) !== chordSymbol(nowChord)))
  const countIn = bar != null && bar < 0
  const beatDots = Array.from({ length: meterOf(song) }, (_, i) => i)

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

      {/* Now and next */}
      <section className="flex items-stretch gap-3 px-4">
        {countIn ? (
          <div className="font-display-fun flex h-24 flex-1 items-center justify-center rounded-3xl bg-surface text-7xl font-extrabold text-primary">
            {(position?.beat ?? 0) + 1}
          </div>
        ) : now && nowChord ? (
          <div className={`font-display-fun flex h-24 flex-1 flex-col items-center justify-center rounded-3xl ${ROOT_COLORS[nowChord.root]}`}>
            <span className="text-6xl leading-none font-extrabold">{chordSymbol(nowChord)}</span>
            <span className="text-sm font-semibold opacity-80">
              {fill(T.soitto.bar, { part: PART_LABELS[now.part], n: now.partBar + 1 })}
            </span>
          </div>
        ) : (
          <div className="flex h-24 flex-1 flex-col items-center justify-center rounded-3xl bg-surface px-2 text-center">
            <span className="font-display-fun text-3xl font-extrabold text-primary">{T.soitto.ready}</span>
            <span className="text-sm leading-tight text-ink-muted">{T.soitto.countIn}</span>
          </div>
        )}
        <div className="flex w-28 flex-col items-center justify-center gap-2 rounded-3xl bg-surface">
          <span className="text-sm text-ink-muted">{T.soitto.next}</span>
          {nextChord ? (
            <b className="font-display-fun text-3xl leading-none">{chordSymbol(nextChord)}</b>
          ) : (
            <b className="text-ink">{T.soitto.end}</b>
          )}
          <div className="flex gap-1.5" aria-hidden>
            {beatDots.map((b) => (
              <span key={b} className={`h-3 w-3 rounded-full ${position && position.beat === b ? 'bg-highlight' : 'bg-ink-muted/25'}`} />
            ))}
          </div>
        </div>
      </section>

      {/* Chord sheet, 4 bars per row */}
      <section className="mx-4 my-3 max-h-[40vh] flex-1 overflow-y-auto rounded-3xl bg-surface p-3">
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
