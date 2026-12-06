/**
 * Player: plays an arrangement on the band with smplr's Sequencer. Small face: play, stop, setBpm.
 * Beat callbacks are delayed to the moment the beat is heard, so the screen matches the sound.
 */
import { Sequencer } from 'smplr'
import type { Song } from '../song/song'
import { arrange, PPQ } from './arrange'
import type { Arrangement } from './arrange'
import { getBand, silenceBand } from './band'
import { unlockAudio } from './context'

export interface PlayCallbacks {
  /** `bar` is negative during the count-in (-2, -1 in 2/4), then the index into `arrangement.bars`. */
  onBeat: (bar: number, beat: number) => void
  onEnd: () => void
}

type Seq = ReturnType<typeof Sequencer>

let seq: Seq | null = null
let timers: number[] = []
let session = 0

function clearTimers() {
  timers.forEach((t) => clearTimeout(t))
  timers = []
}

/** Builds the arrangement, waits for the samples, and starts playing. Returns the arrangement. */
export async function play(song: Song, callbacks: PlayCallbacks): Promise<Arrangement> {
  stop()
  const mySession = ++session
  const context = unlockAudio()
  const band = getBand()
  const arrangement = arrange(song)
  await band.ready
  if (mySession !== session) return arrangement

  const s = Sequencer(context, { bpm: song.bpm, ppq: PPQ, timeSignature: arrangement.meter, loop: false, loopEnd: arrangement.totalTicks })
  s.addTrack(band.drums, arrangement.drums, { id: 'drums' })
  s.addTrack(band.bass, arrangement.bass, { id: 'bass' })
  s.addTrack(band.piano, arrangement.piano, { id: 'piano' })
  s.on('beat', (beatNumber: number, time: number) => {
    const delay = Math.max(0, (time - context.currentTime) * 1000)
    const index = beatNumber - 1
    const { meter } = arrangement
    const bar = Math.floor(index / meter) - arrangement.countInBars
    timers.push(window.setTimeout(() => callbacks.onBeat(bar, index % meter), delay))
  })
  s.on('end', () => {
    if (mySession === session) {
      seq = null
      callbacks.onEnd()
    }
  })
  seq = s
  s.start()
  return arrangement
}

export function stop(): void {
  session++
  clearTimers()
  if (seq) {
    seq.stop()
    seq = null
  }
  silenceBand()
}

/** Changes the tempo, also while playing. */
export function setBpm(bpm: number): void {
  if (seq) seq.bpm = bpm
}
