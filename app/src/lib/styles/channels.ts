/**
 * The mixer's channels for a song (Task 118): the kit, then every instrument its styles play, the
 * basses first, each once. The levels are the device's, by instrument name, so a fader set here
 * holds in every style that plays that instrument (lib/audio/mix.ts Levels). Pure.
 */
import { DRUMS_CHANNEL } from '../audio/mix'
import type { Groove, TimeSig } from './groove'
import type { StyleId } from './styles'
import { getStyle } from './styles'

export function channelsOf(ids: StyleId[], time: TimeSig): string[] {
  const basses = new Set<string>()
  const others = new Set<string>()
  for (const id of new Set(ids)) {
    for (const groove of Object.values(getStyle(id, time).variants)) {
      for (const t of groove?.tracks ?? []) {
        if (!t.fun || t.role === 'drums') continue
        ;(t.role === 'bass' ? basses : others).add(t.fun)
      }
    }
  }
  return [DRUMS_CHANNEL, ...basses, ...others]
}

/** Does any of the styles play drums anywhere (a kit lane in any part)? The mixer dims the kit's fader when not. */
export function playsDrums(ids: StyleId[], time: TimeSig): boolean {
  return [...new Set(ids)].some((id) => Object.values(getStyle(id, time).variants).some((g) => (g as Groove | undefined)?.tracks.some((t) => t.role === 'drums')))
}
