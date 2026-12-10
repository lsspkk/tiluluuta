/**
 * Solo or mute one dance band lane in an arrangement (the pattern workbench, Task 61). A drum lane
 * is the kit's hits of that drum; a bass or chord lane is its instrument's notes (two chord lanes
 * on one instrument go together). The pump (the chords' ducking) always stays. Pure.
 */
import type { Arrangement } from './arrange'
import { FUN_DRUMS, PUMP } from './arrange'

export type Listen = 'all' | 'solo' | 'mute'

export function filterLane(a: Arrangement, listen: Listen, lane: { kind: 'drum' | 'bass' | 'chord'; name: string }): Arrangement {
  if (listen === 'all') return a
  const solo = listen === 'solo'
  const fun: Arrangement['fun'] = {}
  for (const [name, notes] of Object.entries(a.fun)) {
    if (name === PUMP) fun[name] = notes
    else if (name === FUN_DRUMS) {
      // Euroviisu's kick lane plays the long 808 kick.
      const mine = (note: unknown) => lane.kind === 'drum' && (note === lane.name || (lane.name === 'kick' && note === 'kickLong'))
      const kept = notes.filter((n) => mine(n.note) === solo)
      if (kept.length) fun[name] = kept
    } else if ((lane.kind !== 'drum' && name === lane.name) === solo) fun[name] = notes
  }
  return { ...a, fun, drums: solo ? [] : a.drums, bass: solo ? [] : a.bass, piano: solo ? [] : a.piano }
}
