/**
 * Player: plays an arrangement on the band with smplr's Sequencer. Small face: play, stop, setBpm.
 * Beat callbacks are delayed to the moment the beat is heard, so the screen matches the sound.
 */
import { Sequencer } from 'smplr'
import type { SequencerNote } from 'smplr'
import type { Song } from '../song/song'
import { meterOf, wholeBar } from '../song/song'
import type { StyleId } from '../styles/styles'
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
}

type Seq = ReturnType<typeof Sequencer>

interface WakeLockSentinelLike {
  release: () => Promise<void>
}

let seq: Seq | null = null
let timers: number[] = []
let session = 0
let wakeLock: WakeLockSentinelLike | null = null
let state: Playback = { status: 'stopped', position: null, arrangement: null }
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

/** Builds the arrangement, waits for the samples, and starts playing from the count-in. */
export async function play(song: Song): Promise<void> {
  stop()
  const mySession = session
  const arrangement = arrange(song)
  setState({ status: 'loading', position: null, arrangement })
  await requestWakeLock()
  await getBand().ready
  if (mySession !== session) return
  setMix(song.mix)
  startAt(song, arrangement, null)
}

/**
 * Hear a style at once (Tyyli): while the band plays, it switches on the next beat; when
 * stopped, the first 4 bars of A (or C F G C) play in that style without a count-in, the last
 * bar as the style's ending.
 */
export async function preview(song: Song, id: StyleId): Promise<void> {
  const styled = { ...song, styles: { frame: id, A: id, B: id } }
  if (state.status === 'playing') return restyle(styled)
  stop()
  const mySession = session
  const meter = meterOf(song)
  const C = (root: number, quality: 'maj' | '7' = 'maj') => wholeBar({ root, quality }, meter)
  const A = song.parts.A.length ? song.parts.A.slice(0, 4) : [C(0), C(5), C(7, '7'), C(0)]
  const short = { ...styled, form: ['A' as const], parts: { ...song.parts, A } }
  const arrangement = arrange(short, { countIn: false })
  setState({ status: 'loading', position: null, arrangement })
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
  if (state.status !== 'playing' || !state.arrangement) return
  const arrangement = arrange(song)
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
