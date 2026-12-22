import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { ChevronDown, ChevronUp, Drum, LoaderCircle, Music, Play, Sparkles, Square } from 'lucide-react'
import { Button, VARIANT_CLASSES } from '../components/ui/Button'
import { ChordSheet } from '../components/ui/ChordSheet'
import { CountIn } from '../components/soitto/CountIn'
import { StylePanel } from '../components/soitto/StylePanel'
import { TempoPanel } from '../components/soitto/TempoPanel'
import { ScreenHeader } from '../components/ui/ScreenHeader'
import { SongNav } from '../components/ui/SongNav'
import { arrange } from '../lib/audio/arrange'
import { onFunProgress } from '../lib/audio/funBand'
import { getPlayback, jumpTo, play, preview, setBpm, stop, subscribe } from '../lib/audio/player'
import { keyOf, styleTempo, withHandBpm, withStyle, withStyleTempo } from '../lib/song/song'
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
  // The playback changes on play, stop and a new style only; the beat never renders this screen.
  const { status, arrangement } = playback.preview ? { status: 'stopped' as const, arrangement: null } : playback
  const [progress, setProgress] = useState(0)
  /** The one open panel above the transport row, if any (ux-patterns §4 Soitto). */
  const [panel, setPanel] = useState<'tempo' | 'style' | null>(null)
  // Where Play starts (Task 116): a chord tapped while stopped; 0 the song's start. Per song.
  const [start, setStart] = useState<{ songId: string; beat: number } | null>(null)
  const toggle = (p: 'tempo' | 'style') => setPanel((open) => (open === p ? null : p))
  const tempoOpen = panel === 'tempo'
  const styleOpen = panel === 'style'
  const marker = useMarkerStore((s) => s.look)
  const cycleMarker = useMarkerStore((s) => s.cycle)

  useEffect(() => onFunProgress(setProgress), [])

  const songArrangement = useMemo(() => (song ? arrange(song) : null), [song])
  const songKey = useMemo(() => (song ? keyOf(song) : null), [song])

  if (!song || !songArrangement) return null
  const arr = status !== 'stopped' && arrangement ? arrangement : songArrangement
  const bars = arr.bars

  /** A tempo set by hand: the song keeps it over style changes (Task 156). */
  function changeBpm(bpm: number) {
    if (!song) return
    const next = withHandBpm(song, bpm)
    updateSong(() => next, false)
    setBpm(next.bpm)
  }

  /** Back to the style's tempo; the style decides it again. */
  function styleBpm() {
    if (!song) return
    const next = withStyleTempo(song)
    updateSong(() => next, false)
    setBpm(next.bpm)
  }

  /** One style for the whole song, with its tempo unless set by hand: heard on the next beat while playing, as a preview when stopped. */
  function pickStyle(id: StyleId) {
    if (!song) return
    const next = withStyle(song, id)
    updateSong(() => next)
    setBpm(next.bpm)
    void preview(next)
  }

  const startBeat = start && song && start.songId === song.id ? start.beat : 0

  /** A chord tapped (Task 116): playing, the band moves there; stopped, Play will start there. */
  function playFromChord(beat: number) {
    if (!song || status === 'loading') return
    if (status === 'stopped' || !jumpTo(song, beat)) setStart({ songId: song.id, beat })
  }

  function handlePlay() {
    if (!song) return
    if (status !== 'stopped') stop()
    else void play(song, 0, startBeat)
  }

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
    // Header and tabs stay while playing (Task 64); the sheet window measures what is left.
    <div className="mx-auto flex h-dvh max-w-md flex-col pb-[calc(3.5rem+env(safe-area-inset-bottom))]">
      <ScreenHeader title={song.name} onBack={() => go('laulut')} />

      {/* The sheet gets all the room; the count-in shows big on top of it */}
      <section className={`relative min-h-0 flex-1 px-2 ${status === 'stopped' ? 'overflow-y-auto' : 'overflow-hidden'}`}>
        <ChordSheet arrangement={arr} songKey={songKey} marker={marker} beatSeconds={60 / song.bpm} playing={status === 'playing'} onChordTap={playFromChord} startBeat={startBeat > 0 ? startBeat : undefined} />
        {status === 'playing' && <CountIn />}
      </section>

      {tempoOpen && <TempoPanel bpm={song.bpm} styleBpm={styleTempo(song.styles.A)} onChange={changeBpm} onStyleBpm={styleBpm} />}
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

      <SongNav />
    </div>
  )
}
