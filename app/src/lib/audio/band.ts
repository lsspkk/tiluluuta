/**
 * The band: piano (chords), double bass and an acoustic drum kit, loaded once through smplr.
 * Sources and licences: docs/audio/sound-library.md.
 */
import { Sampler } from 'smplr'
import type { Chord } from '../theory/chords'
import { bassRoot, pianoVoicing } from '../theory/chords'
import type { DrumName } from '../styles/groove'
import { closeAudioContext, getAudioContext, unlockAudio } from './context'
import { DoubleBass } from './doubleBass'
import { masterBus } from './masterBus'
import { setFunMix, silenceFun } from './funBand'
import { Piano } from './piano'
import type { Mix } from './mix'
import { reportDecode, sampleStorage } from './sampleCache'
import { SOUNDS, soundsUrl } from './sounds'
import { levelOf, volumeFor } from './mix'

/**
 * Hydrogen "GMRockKit" samples, the -Med layer (GPL-2.0), plus three from its TR-808 set for
 * shaker, clave and conga. File list in sounds.json; served from our own site (sounds.ts).
 */
const DRUM_FILES: Record<DrumName, string> = SOUNDS.drums

/**
 * Caps on voices sounding at once per instrument (smplr's `maxVoices`), so long piano decays and
 * quick restyles can't pile up voices until a phone's audio thread runs late and crackles (Task 45).
 * A 4-note chord with its release tail is 8 piano voices; the band never needs more than these.
 */
const MAX_VOICES = { piano: 32, bass: 8, drums: 24 }

export interface Band {
  piano: ReturnType<typeof Piano>
  bass: ReturnType<typeof DoubleBass>
  drums: ReturnType<typeof Sampler>
  ready: Promise<void>
}

let band: Band | null = null
/** True once every sample is decoded: a play then starts at once, without a "loading" state. */
let ready = false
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
  const started = performance.now()
  const context = getAudioContext()
  const counts = new Map<string, { loaded: number; total: number }>()
  const track = (key: string) => (p: { loaded: number; total: number }) => {
    counts.set(key, p)
    loaded = [...counts.values()].reduce((sum, c) => sum + c.loaded, 0)
    total = [...counts.values()].reduce((sum, c) => sum + c.total, 0)
    reportProgress()
  }

  // One master compressor / limiter for the band, as the dance band has (Task 65).
  const bus = masterBus(context)
  const piano = Piano(context, {
    destination: bus,
    storage: sampleStorage,
    volume: volumeFor('piano'),
    decayTime: 0.4,
    maxVoices: MAX_VOICES.piano,
    onLoadProgress: track('piano'),
  })
  const bass = DoubleBass(context, {
    destination: bus,
    storage: sampleStorage,
    volume: volumeFor('bass'),
    maxVoices: MAX_VOICES.bass,
    onLoadProgress: track('bass'),
  })
  const buffers = Object.fromEntries(Object.entries(DRUM_FILES).map(([name, file]) => [name, soundsUrl('drums') + file]))
  // The drums load after piano and bass, which a chord tap needs first. Counted from the start, so
  // the progress doesn't jump back when they begin.
  const drums = Sampler(context, {
    buffers: {},
    destination: bus,
    storage: sampleStorage,
    volume: volumeFor('drums'),
    maxVoices: MAX_VOICES.drums,
    onLoadProgress: track('drums'),
  })
  counts.set('drums', { loaded: 0, total: Object.keys(buffers).length })

  const mine = { piano, bass, drums, ready: Promise.resolve() }
  mine.ready = Promise.all([piano.ready, bass.ready, drums.ready])
    .then(() => drums.reload(buffers))
    .then(() => {
      // A reset while loading made a new band: this one no longer counts.
      if (band !== mine) return
      ready = true
      loaded = total
      reportProgress()
      reportDecode(performance.now() - started)
    })
  band = mine
  return band
}

/** True when the band is loaded and decoded (Task 39: only a real load shows "loading"). */
export function isBandReady(): boolean {
  return ready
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
  setFunMix(mix)
}

/** Stops everything that sounds or is scheduled, the dance band too. */
export function silenceBand(): void {
  silenceFun()
  if (!band) return
  band.piano.stop()
  band.bass.stop()
  band.drums.stop()
}

/**
 * Starts the sound engine afresh: the band is thrown away, the AudioContext closed and a new one
 * made, and the samples load again (from the device: Cache API or the HTTP cache, so mostly
 * decoding). What closing the browser did for the user (Task 45: crackling after a long session).
 */
export function resetBand(): void {
  if (band) {
    band.piano.dispose()
    band.bass.dispose()
    band.drums.dispose()
  }
  band = null
  ready = false
  loaded = 0
  total = 0
  reportProgress()
  closeAudioContext()
  getBand()
}
