import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Drum, Music, Play, Square } from 'lucide-react'
import { Button, VARIANT_CLASSES } from '../components/ui/Button'
import { ChordSheet } from '../components/ui/ChordSheet'
import { IconButton } from '../components/ui/IconButton'
import { ScreenHeader } from '../components/ui/ScreenHeader'
import { SongNav } from '../components/ui/SongNav'
import { arrange } from '../lib/audio/arrange'
import { onBandProgress } from '../lib/audio/band'
import { getPlayback, play, setBpm, stop, subscribe } from '../lib/audio/player'
import { createTapTempo } from '../lib/audio/tapTempo'
import { MAX_BPM, MIN_BPM } from '../lib/song/song'
import { useNavStore } from '../stores/navStore'
import { useCurrentSong, useSongStore } from '../stores/songStore'
import { T } from '../lib/texts/fi'

/** Play: one big button, the current chord big, the tempo one control. The band keeps playing when you leave this tab. */
export function Soitto() {
  const song = useCurrentSong()
  const updateSong = useSongStore((s) => s.updateSong)
  const go = useNavStore((s) => s.go)
  const { status, position, arrangement } = useSyncExternalStore(subscribe, getPlayback)
  const [progress, setProgress] = useState(0)
  const [taps, setTaps] = useState(0)
  /** While playing the header and tabs hide; a tap on the sheet shows them again. */
  const [revealed, setRevealed] = useState(false)
  const tapTempo = useRef(createTapTempo())

  useEffect(() => onBandProgress(setProgress), [])
  useEffect(() => {
    if (status === 'stopped') setRevealed(false)
  }, [status])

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

  function handlePlay() {
    if (!song) return
    if (status !== 'stopped') stop()
    else void play(song)
  }

  const bar = position?.bar
  const beatIndex = bar != null && bar >= 0 && position ? bar * arr.meter + position.beat : -1
  const countIn = bar != null && bar < 0
  const focus = status !== 'stopped' && !revealed

  if (bars.length === 0) {
    return (
      <div className="mx-auto min-h-dvh max-w-md pb-28">
        <ScreenHeader title={song.name} onBack={() => go('laulut')} />
        <div className="px-4 pt-10">
          <Button variant="filled" size="lg" icon={Music} onClick={() => go('soinnut')} className="w-full">
            {T.soitto.firstChord}
          </Button>
        </div>
        <SongNav />
      </div>
    )
  }

  return (
    <div className={`mx-auto flex h-dvh max-w-md flex-col ${focus ? 'pb-[env(safe-area-inset-bottom)]' : 'pb-[calc(3.5rem+env(safe-area-inset-bottom))]'}`}>
      {!focus && <ScreenHeader title={song.name} onBack={() => go('laulut')} />}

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

      {/* One transport row: [−10 over −1] | number + tap | [+10 over +1] | Tyyli | play (ux-patterns §4 Soitto) */}
      <div className="flex items-center gap-1 border-t border-ink/10 px-2 py-1.5 whitespace-nowrap">
        <div className="flex shrink-0 flex-col gap-1">
          <IconButton icon={ChevronsLeft} label={T.soitto.slower} onClick={() => changeBpm(song.bpm - 10)} />
          <IconButton icon={ChevronLeft} label={T.soitto.slower} onClick={() => changeBpm(song.bpm - 1)} />
        </div>
        <button type="button" onClick={handleTap} className="flex h-14 min-w-0 flex-1 flex-col items-center justify-center rounded-xl bg-primary/10 leading-none text-ink">
          <span className="font-display-fun text-2xl font-extrabold">{taps > 0 && taps < 4 ? `${taps}/4` : song.bpm}</span>
          <span className="text-xs font-semibold">{T.soitto.tap}</span>
        </button>
        <div className="flex shrink-0 flex-col gap-1">
          <IconButton icon={ChevronsRight} label={T.soitto.faster} onClick={() => changeBpm(song.bpm + 10)} />
          <IconButton icon={ChevronRight} label={T.soitto.faster} onClick={() => changeBpm(song.bpm + 1)} />
        </div>
        <button
          type="button"
          onClick={() => go('tyyli')}
          className={`ml-1 inline-flex h-14 w-14 shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl active:translate-y-px ${VARIANT_CLASSES.tonal}`}
        >
          <Drum size={22} aria-hidden />
          <span className="text-xs leading-none font-semibold">{T.nav.style}</span>
        </button>
        <button
          type="button"
          onClick={handlePlay}
          aria-label={status === 'stopped' ? T.soitto.play : T.soitto.stop}
          className={`ml-1 inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-white shadow-md active:translate-y-px ${status === 'stopped' ? 'bg-primary' : 'bg-ink'}`}
        >
          {status === 'loading' ? (
            <span className="text-sm font-bold">{Math.round(progress * 100)}%</span>
          ) : status === 'stopped' ? (
            <Play size={28} fill="currentColor" className="translate-x-0.5" aria-hidden />
          ) : (
            <Square size={22} fill="currentColor" aria-hidden />
          )}
        </button>
      </div>

      {!focus && <SongNav />}
    </div>
  )
}
