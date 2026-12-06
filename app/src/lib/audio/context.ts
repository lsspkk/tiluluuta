/**
 * The one shared AudioContext for the band. Created on first use (samples can decode while it is
 * suspended) and resumed on every user tap, which is what iOS Safari needs.
 */

let ctx: AudioContext | null = null

interface NavigatorWithAudioSession {
  audioSession?: { type: string }
}

export function getAudioContext(): AudioContext {
  if (!ctx) {
    // iOS 17+: "playback" lets the band sound even when the ring/silent switch is on.
    const nav = navigator as Navigator & NavigatorWithAudioSession
    if (nav.audioSession) nav.audioSession.type = 'playback'
    ctx = new AudioContext({ latencyHint: 'playback' })
  }
  return ctx
}

/** Call inside a tap handler before playing anything. */
export function unlockAudio(): AudioContext {
  const ac = getAudioContext()
  if (ac.state !== 'running') void ac.resume()
  return ac
}
