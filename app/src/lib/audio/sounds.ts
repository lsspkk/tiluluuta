/**
 * Where the band's samples live: our own site, under `sounds/` (Task 5). Since Task 105 only the
 * lane band's folder is there (public/sounds/fun, scripts/render-fun-sounds.py); its
 * manifest.json lists the files. Licences: docs/audio/sound-library.md.
 */

/** URL of a folder under public/sounds/, with a trailing slash; works under the GitHub Pages subpath. */
export function soundsUrl(folder: 'fun'): string {
  return `${import.meta.env.BASE_URL}sounds/${folder}/`
}
