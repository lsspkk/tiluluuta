/**
 * Where the band's samples live: our own site, under `sounds/` (Task 5). Two banks, each with a
 * manifest.json that lists its files: `studio` (Tasks 151-152, scripts/render-studio-sounds.py),
 * which the band plays where it has the sound, and `fun` (scripts/render-fun-sounds.py) for the rest. Licences: docs/audio/sound-library.md.
 */

/** URL of a folder under public/sounds/, with a trailing slash; works under the GitHub Pages subpath. */
export function soundsUrl(folder: 'fun' | 'studio'): string {
  return `${import.meta.env.BASE_URL}sounds/${folder}/`
}
