/**
 * Player: plays an arrangement on the band with smplr's Sequencer. Small face: play, stop, setBpm.
 * Beat callbacks are delayed to the moment the beat is heard, so the screen matches the sound.
 */
import { Sequencer } from 'smplr'
import type { SequencerNote } from 'smplr'
import type { Song } from '../song/song'
import type { PreviewSlot } from '../song/preview'
import { previewSong } from '../song/preview'
import { arrange, PPQ } from './arrange'
import type { Arrangement } from './arrange'
import { getBand, setMix, silenceBand } from './band'
import { unlockAudio } from './context'

export type PlayStatus = 'stopped' | 'loading' | 'playing'

/** What the screens show. `bar` is negative during the count-in, then an index into `arrangement.bars`. */
export interface Playback {
  status: PlayStatus
  position: { bar: number; beat: number } | null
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
/** Where in the form the playing song starts ("Soita tästä" on Kappale); restyle keeps it. */
let formStart = 0
let state: Playback = { status: 'stopped', position: null, arrangement: null, preview: false }
const listeners = new Set<() => void>()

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

function clearTimers() {
  timers.forEach((t) => clearTimeout(t))
  timers = []
}

/** Keeps the screen on while the band plays (no-op where unsupported). */
async function requestWakeLock(): Promise<void> {
  try {
    const nav = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<WakeLockSentinelLike> } }
    wakeLock = (await nav.wakeLock?.request('screen')) ?? null
  } catch {
    wakeLock = null
  }
}

function releaseWakeLock() {
  void wakeLock?.release()
  wakeLock = null
}

/** Starts the sequencer at a song beat (null = from the count-in). Notes already sounding at that beat are dropped. */
function startAt(song: Song, arrangement: Arrangement, fromSongBeat: number | null) {
  const mySession = ++session
  const context = unlockAudio()
  const band = getBand()
  const { meter } = arrangement
  const offsetBeats = fromSongBeat === null ? 0 : fromSongBeat + arrangement.countInBars * meter
  const offset = offsetBeats * PPQ
  const from = (notes: SequencerNote[]) => notes.filter((n) => Number(n.at) >= offset).map((n) => ({ ...n, at: Number(n.at) - offset }))

  const s = Sequencer(context, { bpm: song.bpm, ppq: PPQ, timeSignature: meter, loop: false, loopEnd: arrangement.totalTicks - offset })
  s.addTrack(band.drums, from(arrangement.drums), { id: 'drums' })
  s.addTrack(band.bass, from(arrangement.bass), { id: 'bass' })
  s.addTrack(band.piano, from(arrangement.piano), { id: 'piano' })
  s.on('beat', (beatNumber: number, time: number) => {
    const delay = Math.max(0, (time - context.currentTime) * 1000)
    const index = beatNumber - 1 + offsetBeats
    const bar = Math.floor(index / meter) - arrangement.countInBars
    timers.push(
      window.setTimeout(() => {
        if (mySession === session) setState({ status: 'playing', position: { bar, beat: index % meter } })
      }, delay),
    )
  })
  s.on('end', () => {
    if (mySession === session) {
      seq = null
      releaseWakeLock()
      setState({ status: 'stopped', position: null })
    }
  })
  seq = s
  s.start()
}

/** The song from form block `formStart` on. */
function fromStart(song: Song): Song {
  return formStart > 0 ? { ...song, form: song.form.slice(formStart) } : song
}

/**
 * Builds the arrangement, waits for the samples, and starts playing from the count-in.
 * `fromForm` starts at that block of the form (Kappale's "Soita").
 */
export async function play(song: Song, fromForm = 0): Promise<void> {
  stop()
  const mySession = session
  formStart = Math.max(0, Math.min(fromForm, song.form.length - 1))
  const arrangement = arrange(fromStart(song))
  setState({ status: 'loading', position: null, arrangement, preview: false })
  await requestWakeLock()
  await getBand().ready
  if (mySession !== session) return
  setMix(song.mix)
  startAt(song, arrangement, null)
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
  const arrangement = arrange(short, { countIn: false })
  setState({ status: 'loading', position: null, arrangement, preview: true })
  await getBand().ready
  if (mySession !== session) return
  setMix(song.mix)
  startAt(short, arrangement, null)
}

export function stop(): void {
  session++
  clearTimers()
  if (seq) {
    seq.stop()
    seq = null
  }
  silenceBand()
  releaseWakeLock()
  if (state.status !== 'stopped') setState({ status: 'stopped', position: null })
}

/**
 * The song changed (a new style) while playing: arrange it again and carry on from the next beat,
 * without stopping. Nothing to do when stopped. A different time signature changes every bar, so
 * that stops the band.
 */
export function restyle(song: Song): void {
  if (state.status !== 'playing' || !state.arrangement || state.preview) return
  const arrangement = arrange(fromStart(song))
  if (arrangement.meter !== state.arrangement.meter || arrangement.bars.length !== state.arrangement.bars.length) {
    stop()
    return
  }
  const { position } = state
  const next = position && position.bar >= 0 ? position.bar * arrangement.meter + position.beat + 1 : 0
  if (next >= arrangement.beatChords.length) return
  session++
  clearTimers()
  seq?.stop()
  silenceBand()
  setState({ arrangement })
  startAt(song, arrangement, next)
}

/** Changes the tempo, also while playing. */
export function setBpm(bpm: number): void {
  if (seq) seq.bpm = bpm
}
