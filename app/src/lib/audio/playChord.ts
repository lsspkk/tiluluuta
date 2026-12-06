/**
 * Placeholder sound: plays a chord with plain Web Audio oscillators.
 * Replaced by the real sound path picked in M2.
 */

const A4_HZ = 440

let ctx: AudioContext | null = null

function midiToHz(midi: number): number {
  return A4_HZ * 2 ** ((midi - 69) / 12)
}

/** Returns the shared AudioContext, created and resumed inside a user gesture (iOS needs this). */
function getContext(): AudioContext {
  if (!ctx) ctx = new AudioContext()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

/** C major, close voicing around middle C: C4 E4 G4 C5. */
export const C_MAJOR = [60, 64, 67, 72]

/** Plays the given MIDI notes together as a soft, slightly strummed chord. */
export function playChord(midiNotes: number[], seconds = 1.8): void {
  const ac = getContext()
  const now = ac.currentTime + 0.02
  const master = ac.createGain()
  master.gain.value = 0.5 / midiNotes.length
  master.connect(ac.destination)

  midiNotes.forEach((midi, i) => {
    const start = now + i * 0.03 // a tiny strum
    const end = start + seconds
    const osc = ac.createOscillator()
    osc.type = 'triangle'
    osc.frequency.value = midiToHz(midi)

    const env = ac.createGain()
    env.gain.setValueAtTime(0, start)
    env.gain.linearRampToValueAtTime(1, start + 0.015) // fast attack, no click
    env.gain.exponentialRampToValueAtTime(0.25, start + 0.4)
    env.gain.exponentialRampToValueAtTime(0.0001, end)

    osc.connect(env).connect(master)
    osc.start(start)
    osc.stop(end + 0.05)
  })
}
