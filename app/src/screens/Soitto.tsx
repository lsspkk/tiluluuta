import { useEffect, useState, useSyncExternalStore } from 'react'
import { ChevronDown, ChevronUp, Drum, LoaderCircle, Music, Bot, Play, Sparkles, Square } from 'lucide-react'
import { Button, VARIANT_CLASSES } from '../components/ui/Button'
import { ChordSheet } from '../components/ui/ChordSheet'
import { StylePanel } from '../components/soitto/StylePanel'
import { TempoPanel } from '../components/soitto/TempoPanel'
import { ScreenHeader } from '../components/ui/ScreenHeader'
import { SongNav } from '../components/ui/SongNav'
import { arrange } from '../lib/audio/arrange'
import { onBandProgress } from '../lib/audio/band'
import { getPlayback, play, preview, resetSound, setBpm, stop, subscribe } from '../lib/audio/player'
import { keyOf, MAX_BPM, MIN_BPM } from '../lib/song/song'
import type { StyleId } from '../lib/styles/styles'
import type { MarkerLook } from '../stores/markerStore'
import { useMarkerStore } from '../stores/markerStore'
import { useNavStore } from '../stores/navStore'
import { useCurrentSong, useSongStore } from '../stores/songStore'
import { T } from '../lib/texts/fi'

const MARKER_NAMES: Record<MarkerLook, string> = { ball: T.soitto.markerBall, lights: T.soitto.markerLights, tint: T.soitto.markerTint }

/** Play: one big button, the current chord big, the tempo one control. The band keeps playing when you leave this tab. */
export function Soitto() {
  const song = useCurrentSong()
  const updateSong = useSongStore((s) => s.updateSong)
  const go = useNavStore((s) => s.go)
  const playback = useSyncExternalStore(subscribe, getPlayback)
  // A style preview is not the song: the sheet stays the whole song, stopped, while it plays.
  const { status, position, arrangement } = playback.preview ? { status: 'stopped' as const, position: null, arrangement: null } : playback
  const [progress, setProgress] = useState(0)
  /** The one open panel above the transport row, if any (ux-patterns §4 Soitto). */
  const [panel, setPanel] = useState<'tempo' | 'style' | null>(null)
  const toggle = (p: 'tempo' | 'style') => setPanel((open) => (open === p ? null : p))
  const tempoOpen = panel === 'tempo'
  const styleOpen = panel === 'style'
  const marker = useMarkerStore((s) => s.look)
  const cycleMarker = useMarkerStore((s) => s.cycle)
  /** While playing the header and tabs hide; a tap on the sheet shows them again. */
  const [revealed, setRevealed] = useState(false)

  useEffect(() => onBandProgress(setProgress), [])
  useEffect(() => {
    if (status === 'stopped') setRevealed(false)
  }, [status])

  if (!song) return null
  const arr = status !== 'stopped' && arrangement ? arrangement : arrange(song)
  const bars = arr.bars

  function changeBpm(bpm: number) {
    const clamped = Math.max(MIN_BPM, Math.min(MAX_BPM, Math.round(bpm)))
    updateSong((s) => ({ ...s, bpm: clamped }), false)
    setBpm(clamped)
  }

  /** One style for the whole song: heard on the next beat while playing, as a preview when stopped. */
  function pickStyle(id: StyleId) {
    if (!song) return
    const next = { ...song, styles: { frame: id, A: id, B: id } }
    updateSong(() => next)
    void preview(next)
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
        <ChordSheet arrangement={arr} beatIndex={beatIndex} songKey={keyOf(song)} marker={marker} beatSeconds={60 / song.bpm} />
        {status === 'stopped' && (
          // Out of the way at the song's end: starts the sound engine afresh (Task 45)
          <div className="flex justify-center py-3">
            <Button variant="text" icon={Bot} onClick={resetSound}>
              {T.soitto.repairSound}
            </Button>
          </div>
        )}
        {countIn && (
          <div className="font-display-fun pointer-events-none absolute inset-0 flex items-center justify-center text-8xl font-extrabold text-primary/70">
            {(position?.beat ?? 0) + 1}
          </div>
        )}
      </section>

      {tempoOpen && <TempoPanel bpm={song.bpm} onChange={changeBpm} />}
      {styleOpen && <StylePanel song={song} onPick={pickStyle} />}

      {/* One transport row, one height: Tyyli | tempo (opens the panel) | play (ux-patterns §4 Soitto) */}
      <div className="flex items-center gap-2 border-t border-ink/10 px-2 py-1.5 whitespace-nowrap">
        <button
          type="button"
          onClick={() => toggle('style')}
          aria-expanded={styleOpen}
          className={`inline-flex h-14 w-14 shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl active:translate-y-px ${
            styleOpen ? 'bg-primary/25 text-ink' : VARIANT_CLASSES.tonal
          }`}
        >
          <Drum size={22} aria-hidden />
          <span className="text-xs leading-none font-semibold">{T.nav.style}</span>
        </button>
        <button
          type="button"
          onClick={cycleMarker}
          aria-label={T.soitto.marker}
          className={`inline-flex h-14 w-14 shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl active:translate-y-px ${VARIANT_CLASSES.tonal}`}
        >
          <Sparkles size={22} aria-hidden />
          <span className="text-xs leading-none font-semibold">{MARKER_NAMES[marker]}</span>
        </button>
        <button
          type="button"
          onClick={() => toggle('tempo')}
          aria-expanded={tempoOpen}
          className={`relative flex h-14 min-w-0 flex-1 flex-col items-center justify-center rounded-xl leading-none active:translate-y-px ${VARIANT_CLASSES.tonal}`}
        >
          {status === 'loading' ? (
            // Loading shows right by the play button (ux-patterns §4 Soitto, Task 40)
            <>
              <span className="font-display-fun text-2xl font-extrabold">{Math.round(progress * 100)} %</span>
              <span className="text-xs font-semibold">{T.soitto.loadingLine}</span>
              <span className="absolute inset-x-3 bottom-1 h-1 overflow-hidden rounded-full bg-ink/10">
                <span className="block h-full rounded-full bg-primary transition-[width]" style={{ width: `${Math.round(progress * 100)}%` }} />
              </span>
            </>
          ) : (
            <>
              <span className="font-display-fun text-2xl font-extrabold">{song.bpm}</span>
              <span className="text-xs font-semibold">{T.soitto.tap}</span>
            </>
          )}
          {tempoOpen ? (
            <ChevronDown size={20} className="absolute right-2" aria-hidden />
          ) : (
            <ChevronUp size={20} className="absolute right-2" aria-hidden />
          )}
        </button>
        <button
          type="button"
          onClick={handlePlay}
          aria-label={status === 'stopped' ? T.soitto.play : T.soitto.stop}
          className={`inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-white shadow-md active:translate-y-px ${status === 'stopped' ? 'bg-primary' : 'bg-ink'}`}
        >
          {status === 'loading' ? (
            <LoaderCircle size={26} className="animate-spin" aria-hidden />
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
