/**
 * The one shared AudioContext for the band. Created on first use and resumed on every user tap,
 * which is what iOS Safari needs.
 *
 * Decoding (Task 66): the app opens with the context suspended (no tap yet), and Firefox leaves a
 * decodeAudioData() on a suspended context pending until the context runs
 * (docs/web/audio-firefox-decode-suspended.txt): on Firefox Android the band only decoded once play
 * was tapped. So every decode goes to an OfflineAudioContext at the same sample rate, which no
 * autoplay rule holds back; an AudioBuffer plays in any context of its rate. smplr and the dance
 * band call `context.decodeAudioData`, so the context's own method is swapped for that one.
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
    decodeOffline(ctx)
  }
  return ctx
}

/** Routes the context's decodeAudioData to an offline context of the same rate (see above). */
function decodeOffline(ac: AudioContext): void {
  if (typeof OfflineAudioContext === 'undefined') return
  let offline: OfflineAudioContext | null = null
  const decode = (data: ArrayBuffer): Promise<AudioBuffer> => {
    offline ??= new OfflineAudioContext(1, 1, ac.sampleRate)
    return offline.decodeAudioData(data)
  }
  ac.decodeAudioData = decode as AudioContext['decodeAudioData']
}

/**
 * The first tap anywhere in the app (the song list, a tab) wakes the context, not only play: a
 * browser that still holds work back for a suspended context gets going before the child plays.
 */
export function unlockOnFirstTap(): void {
  const wake = () => {
    if (ctx && ctx.state !== 'running') void ctx.resume().catch(() => undefined)
    if (ctx?.state === 'running') document.removeEventListener('pointerdown', wake, true)
  }
  document.addEventListener('pointerdown', wake, true)
}

/** Call inside a tap handler before playing anything. */
export function unlockAudio(): AudioContext {
  const ac = getAudioContext()
  if (ac.state !== 'running') void ac.resume()
  return ac
}

/** The context if one exists, without creating it. */
export function peekAudioContext(): AudioContext | null {
  return ctx
}

/** Closes the context; the next getAudioContext() makes a fresh one (Task 45: crackling recovery). */
export function closeAudioContext(): void {
  const old = ctx
  ctx = null
  void old?.close().catch(() => undefined)
}
