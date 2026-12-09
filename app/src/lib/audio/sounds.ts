/**
 * Where the band's samples live: our own site, under `sounds/` (Task 5). Which files are there is
 * decided by sounds.json, read here and by scripts/fetch-sounds.mjs, which copies them from
 * smplr's sample host. Licences: docs/audio/sound-library.md.
 */
import config from './sounds.json'

export const SOUNDS = config

/** URL of a folder under public/sounds/, with a trailing slash; works under the GitHub Pages subpath. */
export function soundsUrl(folder: 'piano' | 'bass' | 'drums' | 'fun'): string {
  return `${import.meta.env.BASE_URL}sounds/${folder}/`
}

/** Every MIDI note from low to high, for smplr's `notesToLoad`. */
export function noteRange({ low, high }: { low: number; high: number }): number[] {
  return Array.from({ length: high - low + 1 }, (_, i) => low + i)
}
