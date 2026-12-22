/**
 * Which recording a note plays (Task 151): the studio bank has a sound recorded soft to loud
 * (layers) and more than once (takes). A soft note is a soft stroke, not a loud one turned down,
 * and the same stroke twice in a row is two recordings, so a run of hats is not a machine gun.
 */

/** The velocity (0..1) from which the last layer plays; the others share what is under it. */
const LOUD = 0.76

/** The layer for a velocity: the layers from soft to loud. */
export function layerOf<T>(layers: readonly T[], velocity: number): T {
  const under = layers.length - 1
  return velocity >= LOUD ? layers[under] : layers[Math.floor((velocity / LOUD) * under)]
}

const turns = new Map<string, number>()
/** The sound's takes in turn. */
export function nextTake<T>(sound: string, takes: readonly T[]): T {
  const turn = turns.get(sound) ?? 0
  turns.set(sound, turn + 1)
  return takes[turn % takes.length]
}
