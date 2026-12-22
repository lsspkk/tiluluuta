/**
 * Player: plays an arrangement on the lane band (funBand.ts) with smplr's Sequencer. Small face: play, stop, setBpm.
 * Beat callbacks are delayed to the moment the beat is heard, so the screen matches the sound.
 */
import { Sequencer } from 'smplr'
import type { SequencerNote } from 'smplr'
import type { Song } from '../song/song'
import type { PreviewSlot } from '../song/preview'
import { previewSong } from '../song/preview'
import { arrange, FUN_DRUMS, funNeeds, PPQ } from './arrange'
import type { Arrangement, ArrangeOptions } from './arrange'
import { closeAudioContext, peekAudioContext, unlockAudio } from './context'
import { forgetFun, funInstrument, isFunReady, loadFun, setFunEcho, setFunRoom, silenceFun } from './funBand'
import { lookOf, type FamilyId } from '../styles/families'
import { getStyle } from '../styles/styles'
import { timeOf } from '../song/song'
import { emptySoundStore, startSoundSync } from './sampleCache'
import { fitStudio } from './studio'
import { preloadTapSounds } from './tapSounds'

/** Whether the sounds this arrangement uses are loaded (arrange.ts funNeeds). */
const soundReady = (a: Arrangement) => isFunReady(funNeeds(a))
/** Waits for the instruments this arrangement uses. */
const loadSound = (a: Arrangement) => Promise.all([loadFun(funNeeds(a)), fitStudio()]).then(() => undefined)

export type PlayStatus = 'stopped' | 'loading' | 'playing'

/** The beat being heard. `bar` is negative during the count-in, then an index into `arrangement.bars`. */
export interface Position {
  bar: number
  beat: number
}

/** What the screens show. Changes on play, stop and a new style, never per beat (see Position). */
export interface Playback {
  status: PlayStatus
  arrangement: Arrangement | null
  /** True while a style preview plays (Tyyli, the style panel): not the song, so the sheet ignores it. */
  preview: boolean
}

type Seq = ReturnType<typeof Sequencer>

interface WakeLockSentinelLike {
  release: () => Promise<void>
}

let seq: Seq | null = null
let timers: number[] = []
let session = 0
let wakeLock: WakeLockSentinelLike | null = null
/** The song beat the current play started at (a Kappale block); a restyle during the count-in starts there. */
let startBeat = 0
let state: Playback = { status: 'stopped', arrangement: null, preview: false }
const listeners = new Set<() => void>()
/**
 * The beat being heard: a transient value with its own listeners, so no screen re-renders per
 * beat; the sheet's cursor moves itself (docs/dev/player-performance.md).
 */
let position: Position | null = null
const positionListeners = new Set<(p: Position | null) => void>()

/** The player outlives the screens: playing goes on while you move between the song tabs. */
export function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function getPlayback(): Playback {
  return state
}

function setState(next: Partial<Playback>) {
  state = { ...state, ...next }
  listeners.forEach((l) => l())
}

/** The beat being heard: called on every beat, outside React. Returns the unsubscribe. */
export function subscribePosition(listener: (p: Position | null) => void): () => void {
  positionListeners.add(listener)
  return () => positionListeners.delete(listener)
}

export function getPosition(): Position | null {
  return position
}

function setPosition(next: Position | null) {
  if (next === position) return
  position = next
  positionListeners.forEach((l) => l(next))
}

function clearTimers() {
  timers.forEach((t) => clearTimeout(t))
  timers = []
}

/** Keeps the screen on while the band plays (no-op where unsupported). Not waited for by play(). */
async function requestWakeLock(): Promise<void> {
  try {
    const nav = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<WakeLockSentinelLike> } }
    const lock = (await nav.wakeLock?.request('screen')) ?? null
    // Stopped while the request was on its way: let go at once.
    if (!seq && state.status !== 'loading') void lock?.release()
    else wakeLock = lock
  } catch {
    wakeLock = null
  }
}

function releaseWakeLock() {
  void wakeLock?.release()
  wakeLock = null
}

/**
 * Starts the sequencer at song beat `fromSongBeat`; notes already sounding at that beat are dropped.
 * `withCountIn` plays the arrangement's count-in first (also before a later block: Kappale's
 * "Soita"). The arrangement is always the whole song, so the sheet shows the whole form.
 */
function startAt(song: Song, arrangement: Arrangement, fromSongBeat: number, withCountIn: boolean, loop = false) {
  const mySession = ++session
  const context = unlockAudio()
  const { meter } = arrangement
  const countInTicks = arrangement.countInBars * meter * PPQ
  /** Beats of count-in this start plays before the song beat. */
  const lead = withCountIn ? arrangement.countInBars * meter : 0
  const cut = countInTicks + fromSongBeat * PPQ
  const shift = lead * PPQ - cut
  const from = (notes: SequencerNote[]) => notes.filter((n) => Number(n.at) >= cut).map((n) => ({ ...n, at: Number(n.at) + shift }))
  const countInNotes = lead ? arrangement.countIn.filter((n) => Number(n.at) < countInTicks) : []

  // A long lookahead: notes reach the audio thread 0.5 s early, so a busy main thread doesn't
  // make them late (docs/dev/player-performance.md). A tempo change is heard that much later.
  const s = Sequencer(context, {
    bpm: song.bpm,
    ppq: PPQ,
    timeSignature: meter,
    loop,
    loopEnd: arrangement.totalTicks + shift,
    lookaheadMs: 500,
    intervalMs: 25,
  })
  const kit = [...countInNotes, ...from(arrangement.fun[FUN_DRUMS] ?? [])]
  if (kit.length) s.addTrack(funInstrument(FUN_DRUMS), kit, { id: `fun-${FUN_DRUMS}` })
  for (const [name, notes] of Object.entries(arrangement.fun)) {
    if (name !== FUN_DRUMS) s.addTrack(funInstrument(name), from(notes), { id: `fun-${name}` })
  }
  /** Sequencer beats until the end: smplr reports beats up to its lookahead past the end too. */
  const endBeat = (arrangement.totalTicks + shift) / PPQ
  s.on('beat', (beatNumber: number, time: number) => {
    const delay = Math.max(0, (time - context.currentTime) * 1000)
    const seqBeat = beatNumber - 1
    if (!loop && seqBeat >= endBeat - 1e-6) return
    // Count-in beats are negative bars; then song bars of the whole arrangement.
    const beatPosition =
      seqBeat < lead
        ? { bar: Math.floor(seqBeat / meter) - arrangement.countInBars, beat: seqBeat % meter }
        : { bar: Math.floor((fromSongBeat + seqBeat - lead) / meter) % (loop ? arrangement.bars.length : Infinity), beat: (fromSongBeat + seqBeat - lead) % meter }
    timers.push(
      window.setTimeout(() => {
        // Ended (seq cleared by 'end') or replaced: a late beat must not start "playing" again.
        if (mySession !== session || seq !== s) return
        if (state.status !== 'playing') setState({ status: 'playing' })
        setPosition(beatPosition)
      }, delay),
    )
  })
  s.on('end', () => {
    if (mySession === session) {
      seq = null
      releaseWakeLock()
      setPosition(null)
      setState({ status: 'stopped' })
    }
  })
  seq = s
  s.start()
}

/** The song beat where form block `formIndex` starts (its first bar), or 0. */
function blockStartBeat(arrangement: Arrangement, formIndex: number): number {
  const bar = arrangement.bars.findIndex((b) => b.formIndex >= formIndex)
  return bar > 0 ? bar * arrangement.meter : 0
}

/**
 * Builds the arrangement, waits for the samples, and starts playing from the count-in.
 * `fromForm` starts at that block of the form (Kappale's "Soita"); `fromBeat`, when given, at that
 * song beat instead (a chord tapped on Soitto's sheet, Task 116).
 */
export async function play(song: Song, fromForm = 0, fromBeat?: number): Promise<void> {
  stop()
  const mySession = session
  const arrangement = arrange(song)
  useEcho(song)
  // The wake lock is not waited for, and a loaded band starts at once: "loading" shows only while
  // the samples really load (Task 39).
  void requestWakeLock()
  if (!soundReady(arrangement)) {
    setPosition(null)
    setState({ status: 'loading', arrangement, preview: false })
    await loadSound(arrangement)
    if (mySession !== session) return
  } else setState({ arrangement, preview: false })
  startBeat = fromBeat !== undefined && fromBeat < arrangement.beatChords.length ? fromBeat : blockStartBeat(arrangement, fromForm)
  startAt(song, arrangement, startBeat, true)
}

/**
 * While the song plays: carry on from song beat `beat` at once, no count-in (a chord tapped on
 * Soitto's sheet, Task 116). False when the song isn't playing (stopped, loading, a style preview).
 */
export function jumpTo(song: Song, beat: number): boolean {
  if (state.status !== 'playing' || !state.arrangement || state.preview) return false
  const arrangement = state.arrangement
  if (beat < 0 || beat >= arrangement.beatChords.length) return true
  session++
  clearTimers()
  seq?.stop()
  silenceFun()
  startAt(song, arrangement, beat, false)
  return true
}

/**
 * Hear a style at once (Tyyli): while the band plays, the new styles take over on the next beat;
 * when stopped, the part being chosen plays for a few bars without a count-in (previewSong).
 */
export async function preview(song: Song, slot: PreviewSlot = 'A'): Promise<void> {
  // The song is playing: the new style takes over on the next beat. A preview is just restarted.
  if (state.status === 'playing' && !state.preview) return restyle(song)
  stop()
  const mySession = session
  const short = previewSong(song, slot)
  useEcho(song)
  const arrangement = arrange(short, { countIn: false })
  if (!soundReady(arrangement)) {
    setPosition(null)
    setState({ status: 'loading', arrangement, preview: true })
    await loadSound(arrangement)
    if (mySession !== session) return
  } else setState({ arrangement, preview: true })
  startAt(short, arrangement, 0, false)
}

/**
 * Plays a short song round and round until stop() (the pattern workbench, Task 61): no count-in,
 * no ending, styles from `styleOf`; `filter` may take lanes out (solo, mute).
 */
export async function loop(song: Song, styleOf: ArrangeOptions['styleOf'], filter: (a: Arrangement) => Arrangement = (a) => a): Promise<void> {
  stop()
  const mySession = session
  const arrangement = filter(arrange(song, { countIn: false, ending: false, styleOf }))
  if (!soundReady(arrangement)) {
    setPosition(null)
    setState({ status: 'loading', arrangement, preview: true })
    await loadSound(arrangement)
    if (mySession !== session) return
  } else setState({ arrangement, preview: true })
  startAt(song, arrangement, 0, false, true)
}

export function stop(): void {
  session++
  clearTimers()
  if (seq) {
    seq.stop()
    seq = null
  }
  silenceFun()
  releaseWakeLock()
  setPosition(null)
  if (state.status !== 'stopped') setState({ status: 'stopped' })
}

/**
 * The song changed (a new style) while playing: arrange it again and carry on from the next beat,
 * without stopping. Nothing to do when stopped. A different time signature changes every bar, so
 * that stops the band.
 */
export function restyle(song: Song): void {
  if (state.status !== 'playing' || !state.arrangement || state.preview) return
  const arrangement = arrange(song)
  useEcho(song)
  if (arrangement.time !== state.arrangement.time || arrangement.bars.length !== state.arrangement.bars.length) {
    stop()
    return
  }
  const next = position && position.bar >= 0 ? position.bar * arrangement.meter + position.beat + 1 : startBeat
  if (next >= arrangement.beatChords.length) return
  session++
  clearTimers()
  seq?.stop()
  silenceFun()
  // A new dance style while playing: its instruments come in as soon as they are loaded.
  void loadFun(funNeeds(arrangement))
  setState({ arrangement })
  startAt(song, arrangement, next, false)
}

/** Changes the tempo, also while playing (the drum echo follows it). */
export function setBpm(bpm: number): void {
  if (seq) seq.bpm = bpm
  setFunEcho(echoStyle, bpm)
  setFunRoom(roomStyle, bpm)
}

/** The main style's drum echo (Task 158), kept so a tempo change can retime it. */
let echoStyle: ReturnType<typeof getStyle>['echo']
/** The family whose room the song is mixed in (studio.ts): part A's style, as the echo. */
let roomStyle: FamilyId = 'pop'
function useEcho(song: Song) {
  echoStyle = getStyle(song.styles.A, timeOf(song)).echo
  setFunEcho(echoStyle, song.bpm)
  roomStyle = lookOf(song.styles.A)
  setFunRoom(roomStyle, song.bpm)
}

/**
 * Starts the sound engine afresh: the AudioContext is closed and a new one made on the next sound
 * (the lane band builds its buses on it again; decoded samples play in any context of their rate).
 * What closing the browser did for the user (Task 45: crackling after a long session).
 */
function resetEngine(): void {
  silenceFun()
  closeAudioContext()
  void preloadTapSounds()
}

/** Stops and starts the sound engine afresh ("Korjaa ääni" on Soita; Task 45). */
export function resetSound(): void {
  stop()
  resetEngine()
}

/**
 * Downloads every sound file again and starts the band afresh on them (the sound panel's reload
 * button): the store is emptied first, so the band's loads fetch the files anew.
 */
export async function reloadSounds(): Promise<void> {
  stop()
  forgetFun()
  await emptySoundStore()
  resetEngine()
  await startSoundSync()
}

/** Away this long (ms) while stopped, and the engine starts afresh on return. */
const STALE_AFTER_MS = 5 * 60 * 1000
let hiddenAt = 0

/**
 * Back from the background: a phone may leave the AudioContext interrupted or in a bad state (a
 * changed audio route, a long sleep). While nothing plays, start the engine afresh then.
 */
function onVisibility() {
  if (document.hidden) {
    hiddenAt = Date.now()
    return
  }
  const context = peekAudioContext()
  if (!context || state.status !== 'stopped') return
  const broken = context.state !== 'running' && context.state !== 'suspended'
  if (broken || Date.now() - hiddenAt > STALE_AFTER_MS) resetEngine()
}

if (typeof document !== 'undefined') document.addEventListener('visibilitychange', onVisibility)

// Dev only: a hot reload of this file would leave the old sequencer playing with no way to stop it.
if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    stop()
    document.removeEventListener('visibilitychange', onVisibility)
  })
}
