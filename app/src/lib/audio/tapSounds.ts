/**
 * The sounds a tap makes at once, outside a song (Task 105): the chord on every tap in Soinnut and
 * the keyboard grid, and the tuner's reference tone. Played on the lane band's piano and upright
 * bass (lib/audio/funBand.ts), loaded when the app opens (`preloadTapSounds`).
 */
import type { Chord } from '../theory/chords'
import { bassRoot, pianoVoicing } from '../theory/chords'
import { unlockAudio } from './context'
import { funInstrument, isFunReady, loadFun } from './funBand'
import { reportDecode } from './sampleCache'

/** The instruments a tap needs, and the kit for the count-in: loaded first when the app opens. */
const TAP = ['piano', 'upright', 'drums']

/** Loads them; the first real load reports its time to the sound status panel. */
export function preloadTapSounds(): Promise<void> {
  if (isFunReady(TAP)) return Promise.resolve()
  const started = performance.now()
  return loadFun(TAP).then(() => reportDecode(performance.now() - started))
}

/**
 * True when the tap sounds are decoded. Before that a tap is silent (and starts the load): a chord
 * heard seconds after its tap, or a pile of them at once, would be worse than none.
 */
function ready(): boolean {
  if (isFunReady(TAP)) return true
  void preloadTapSounds()
  return false
}

/** Plays a chord at once (piano strum + bass root): the "hear it on every tap" sound. */
export function previewChord(chord: Chord): void {
  const ac = unlockAudio()
  if (!ready()) return
  const now = ac.currentTime + 0.02
  const piano = funInstrument('piano')
  pianoVoicing(chord).forEach((note, i) => piano.start({ note, time: now + i * 0.025, duration: 1.2, velocity: 80 }))
  funInstrument('upright').start({ note: bassRoot(chord.bass ?? chord.root) + 12, time: now, duration: 1.2, velocity: 90 })
}

/** Plays one piano note (the tuner's reference tone). */
export function playNote(midi: number): void {
  const ac = unlockAudio()
  if (ready()) funInstrument('piano').start({ note: midi, time: ac.currentTime + 0.02, duration: 2.5, velocity: 90 })
}
