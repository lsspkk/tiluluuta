/**
 * Tap tempo, following the rule used in ../downtempo: taps reset after 2 s of silence, the tempo
 * is the average of the last 8 intervals, and it is reported from the 4th tap on.
 */

const RESET_MS = 2000
const MAX_TAPS = 8
const MIN_TAPS = 4

export interface TapTempo {
  /** Records a tap; returns the tempo in BPM once there are enough taps, else null. */
  tap: (now?: number) => number | null
  /** Taps so far in the current run. */
  count: () => number
}

export function createTapTempo(): TapTempo {
  let taps: number[] = []
  return {
    tap(now = performance.now()) {
      if (taps.length && now - taps[taps.length - 1] > RESET_MS) taps = []
      taps = [...taps, now].slice(-(MAX_TAPS + 1))
      if (taps.length < MIN_TAPS) return null
      const avg = (taps[taps.length - 1] - taps[0]) / (taps.length - 1)
      return Math.round(60000 / avg)
    },
    count: () => taps.length,
  }
}
