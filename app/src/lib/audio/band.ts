/**
 * The band: piano (chords), double bass and an acoustic drum kit, loaded once through smplr.
 * Sources and licences: docs/audio/sound-library.md.
 */
import { Sampler, Smolken, SplendidGrandPiano } from 'smplr'
import type { Chord } from '../theory/chords'
import { bassRoot, pianoVoicing } from '../theory/chords'
import type { DrumName } from '../styles/styles'
import { getAudioContext, unlockAudio } from './context'

/** Hydrogen "GMRockKit" samples (GPL-2.0-or-later), hosted by smplr's sample site. */
/**
 * Instrument volumes (0..127). smplr squares them: gain = (v/127)², so +6 dB = ×1.41 in v.
 * Phone test 2026-12-06: the bass was far too loud and the piano inaudible, so bass −9 dB and
 * piano +6 dB against the first guesses (bass 120, piano 85). One place to trim by ear; the
 * measured sample loudness is in docs/todo.md Task 9.
 */
const MIX = { piano: 120, bass: 70, drums: 95 }

const KIT_URL = 'https://smpldsnds.github.io/hydrogen-drum-samples/'
const DRUM_FILES: Record<DrumName, string> = {
  kick: 'h2ogmbd/Kick-Med.m4a',
  snare: 'h2ogmsn/Snare-Med.m4a',
  stick: 'h2ogmsn/SideStick-Med.m4a',
  hat: 'h2ogmhh/HatClosed-Med.m4a',
  hatOpen: 'h2ogmhh/HatOpen-Med.m4a',
  hatPedal: 'h2ogmhh/HatPedal-Med.m4a',
  ride: 'h2ogmcy/Ride-Med.m4a',
  crash: 'h2ogmcy/Crash-Med.m4a',
}

export interface Band {
  piano: ReturnType<typeof SplendidGrandPiano>
  bass: ReturnType<typeof Smolken>
  drums: ReturnType<typeof Sampler>
  ready: Promise<void>
}

let band: Band | null = null
let loaded = 0
let total = 0
const progressListeners = new Set<(fraction: number) => void>()

function reportProgress() {
  const fraction = total ? loaded / total : 0
  progressListeners.forEach((fn) => fn(fraction))
}

/** Subscribe to the loading progress (0..1). Returns the unsubscribe function. */
export function onBandProgress(fn: (fraction: number) => void): () => void {
  progressListeners.add(fn)
  fn(total ? loaded / total : 0)
  return () => progressListeners.delete(fn)
}

/** Loads the band on first call, then returns the same instance. */
export function getBand(): Band {
  if (band) return band
  const context = getAudioContext()
  const counts = new Map<string, { loaded: number; total: number }>()
  const track = (key: string) => (p: { loaded: number; total: number }) => {
    counts.set(key, p)
    loaded = [...counts.values()].reduce((sum, c) => sum + c.loaded, 0)
    total = [...counts.values()].reduce((sum, c) => sum + c.total, 0)
    reportProgress()
  }

  const piano = SplendidGrandPiano(context, { volume: MIX.piano, decayTime: 0.4, onLoadProgress: track('piano') })
  const bass = Smolken(context, { instrument: 'Pizzicato', volume: MIX.bass, onLoadProgress: track('bass') })
  const buffers = Object.fromEntries(Object.entries(DRUM_FILES).map(([name, file]) => [name, KIT_URL + file]))
  const drums = Sampler(context, { buffers, volume: MIX.drums, onLoadProgress: track('drums') })

  const ready = Promise.all([piano.ready, bass.ready, drums.ready]).then(() => {
    loaded = total
    reportProgress()
  })
  band = { piano, bass, drums, ready }
  return band
}

/** Plays a chord at once (piano strum + bass root): the "hear it on every tap" sound. */
export function previewChord(chord: Chord): void {
  const ac = unlockAudio()
  const { piano, bass } = getBand()
  const now = ac.currentTime + 0.02
  pianoVoicing(chord).forEach((note, i) => piano.start({ note, time: now + i * 0.025, duration: 1.2, velocity: 80 }))
  bass.start({ note: bassRoot(chord.root) + 12, time: now, duration: 1.2, velocity: 90 })
}

/** Plays one piano note (the tuner's reference tone). */
export function playNote(midi: number): void {
  const ac = unlockAudio()
  getBand().piano.start({ note: midi, time: ac.currentTime + 0.02, duration: 2.5, velocity: 90 })
}

/** Stops everything that sounds or is scheduled. */
export function silenceBand(): void {
  if (!band) return
  band.piano.stop()
  band.bass.stop()
  band.drums.stop()
}
