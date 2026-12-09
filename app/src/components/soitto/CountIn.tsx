import { useSyncExternalStore } from 'react'
import { getPosition, subscribePosition } from '../../lib/audio/player'

/** Whole-number count-in beat (1, 2, 3 …) or 0 once the song plays: changes only during the count-in. */
const countInBeat = () => {
  const p = getPosition()
  return p && p.bar < 0 ? p.beat + 1 : 0
}

/** The count-in as a big number over the sheet; renders only on the count-in's beats. */
export function CountIn() {
  const beat = useSyncExternalStore(subscribePosition, countInBeat)
  if (!beat) return null
  return (
    <div className="font-display-fun pointer-events-none absolute inset-0 flex items-center justify-center text-8xl font-extrabold text-primary/70">
      {beat}
    </div>
  )
}
