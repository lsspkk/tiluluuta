/**
 * Passing notes into the next bass note, computed from the note the line actually played before
 * (the user, 2026-12-11: "C to G … the bass might play C and E … and on the 4th beat F, the C major
 * scale passing tone to the root of V"). A passing tone fills the gap between two notes by step,
 * in the same direction ([theory-omt-embellishing-tones](../../../../docs/web/theory-omt-embellishing-tones.txt)).
 * Pure, MIDI numbers.
 *
 * - scale: the scale tone strictly between `prev` and `target` nearest the target, so the line
 *   steps into it from the side it comes from (E → F → G; C up high → A → G).
 * - half: the half step next to the target on the side the line comes from (E → F# → G,
 *   B → G# → G).
 * When there is no room between (the line is already a step away or on the target), the scale
 * kind takes the half step if it lies between, else the target's lower scale neighbour; the half
 * kind takes the half step on the other side.
 */

/** Pitch classes of the scale the line walks in: the key's, else the chord's (`fallback`). */
export function scalePcs(tonic: number, intervals: readonly number[]): Set<number> {
  return new Set(intervals.map((i) => (((tonic + i) % 12) + 12) % 12))
}

const pc = (n: number) => ((n % 12) + 12) % 12

export function passingNote(prev: number, target: number, kind: 'scale' | 'half', scale: Set<number>): number {
  const dir = Math.sign(target - prev) || 1
  if (kind === 'half') {
    const near = target - dir
    return near === prev ? target + dir : near
  }
  // Scale tones strictly between, nearest the target first.
  for (let n = target - dir; dir > 0 ? n > prev : n < prev; n -= dir) if (scale.has(pc(n))) return n
  const half = target - dir
  if (half !== prev && (dir > 0 ? half > prev : half < prev)) return half
  for (let n = target - 1; n >= target - 2; n--) if (scale.has(pc(n))) return n
  return target - 1
}
