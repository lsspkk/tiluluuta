/**
 * A band's master bus: a gain into one compressor / limiter, into the speakers (Task 65). Each
 * band (the acoustic one in band.ts, the dance band in funBand.ts) plays into its own; one native
 * DynamicsCompressorNode costs the phone little, unlike live reverbs or EQs, which are baked into
 * the samples offline (docs/dev/player-performance.md).
 */

/** Settled on the dance band's bench (app/demo/engine.ts): catches peaks, hardly pumps. */
const LIMIT = { threshold: -6, ratio: 8, attack: 0.002, release: 0.12 }

/** Makes the bus on this context; returns its input. `level` is the gain before the limiter. */
export function masterBus(ctx: BaseAudioContext, level = 1, destination: AudioNode = ctx.destination): GainNode {
  const limiter = ctx.createDynamicsCompressor()
  limiter.threshold.value = LIMIT.threshold
  limiter.ratio.value = LIMIT.ratio
  limiter.attack.value = LIMIT.attack
  limiter.release.value = LIMIT.release
  limiter.connect(destination)
  const input = ctx.createGain()
  input.gain.value = level
  input.connect(limiter)
  return input
}
