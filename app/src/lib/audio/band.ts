/**
 * The band: piano (chords), double bass and an acoustic drum kit, loaded once through smplr.
 * Sources and licences: docs/audio/sound-library.md.
 */
import { Sampler, SplendidGrandPiano } from 'smplr'
import type { Chord } from '../theory/chords'
import { bassRoot, pianoVoicing } from '../theory/chords'
import type { DrumName } from '../styles/groove'
import { getAudioContext, unlockAudio } from './context'
import { DoubleBass } from './doubleBass'
import type { Mix } from './mix'
import { sampleStorage } from './sampleCache'
import { SOUNDS, noteRange, soundsUrl } from './sounds'
import { levelOf, volumeFor } from './mix'

/**
 * Hydrogen "GMRockKit" samples, the -Med layer (GPL-2.0), plus three from its TR-808 set for
 * shaker, clave and conga. File list in sounds.json; served from our own site (sounds.ts).
 */
const DRUM_FILES: Record<DrumName, string> = SOUNDS.drums

export interface Band {
  piano: ReturnType<typeof SplendidGrandPiano>
  bass: ReturnType<typeof DoubleBass>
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

  const piano = SplendidGrandPiano(context, {
    baseUrl: soundsUrl('piano'),
    storage: sampleStorage,
    formats: ['m4a'],
    notesToLoad: { notes: noteRange(SOUNDS.piano), fallback: 'nearest' },
    volume: volumeFor('piano'),
    decayTime: 0.4,
    onLoadProgress: track('piano'),
  })
  const bass = DoubleBass(context, { storage: sampleStorage, volume: volumeFor('bass'), onLoadProgress: track('bass') })
  const buffers = Object.fromEntries(Object.entries(DRUM_FILES).map(([name, file]) => [name, soundsUrl('drums') + file]))
  // The drums load after piano and bass, which a chord tap needs first. Counted from the start, so
  // the progress doesn't jump back when they begin.
  const drums = Sampler(context, { buffers: {}, storage: sampleStorage, volume: volumeFor('drums'), onLoadProgress: track('drums') })
  counts.set('drums', { loaded: 0, total: Object.keys(buffers).length })

  const ready = Promise.all([piano.ready, bass.ready, drums.ready])
    .then(() => drums.reload(buffers))
    .then(() => {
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

/** Sets the child's level per instrument; works while playing. */
export function setMix(mix?: Partial<Mix>): void {
  const { piano, bass, drums } = getBand()
  piano.output.volume = volumeFor('piano', levelOf(mix, 'piano'))
  bass.output.volume = volumeFor('bass', levelOf(mix, 'bass'))
  drums.output.volume = volumeFor('drums', levelOf(mix, 'drums'))
}

/** Stops everything that sounds or is scheduled. */
export function silenceBand(): void {
  if (!band) return
  band.piano.stop()
  band.bass.stop()
  band.drums.stop()
}
