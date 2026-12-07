/**
 * Keeps the band's samples on the device (Cache API).
 * Used as smplr's `storage` option and for the bass sfz.
 *
 * A small advantage only, on GitHub Pages as it is: the browser's own HTTP cache already keeps the
 * files, and Pages lets it reuse them for 10 minutes and then re-check each one (a short request
 * per file, the bytes are not downloaded again). What this adds: no re-check requests (about 240,
 * so the band starts sooner on a slow line), and the files survive the HTTP cache filling up.
 * Safari may still clear it after about a week without visits, unless the app is on the home screen.
 *
 * Like smplr's own `CacheStorage`, but only a good response (200) is saved: a failed download is
 * tried again next time instead of being kept. The cache name carries the sounds version that
 * scripts/fetch-sounds.mjs writes into sounds.json: a new set of sounds gets a new cache and the
 * old one is deleted.
 * The Cache API exists only on https and localhost; elsewhere (the dev server over the LAN) this
 * falls back to plain fetch, and the browser's own HTTP cache.
 */
import { SOUNDS } from './sounds'

const CACHE_NAME = `tiluluuta-sounds-${SOUNDS.version}`

const supported = typeof window !== 'undefined' && 'caches' in window

let cache: Promise<Cache | null> | null = null

function openCache(): Promise<Cache | null> {
  if (cache) return cache
  if (!supported) return (cache = Promise.resolve(null))
  cache = (async () => {
    // Old versions of the sound files go away; ask the browser not to evict the new ones.
    const names = await caches.keys()
    await Promise.all(names.filter((n) => n.startsWith('tiluluuta-sounds-') && n !== CACHE_NAME).map((n) => caches.delete(n)))
    void navigator.storage?.persist?.().catch(() => false)
    return caches.open(CACHE_NAME)
  })().catch(() => null)
  return cache
}

/** fetch() that answers from the device when it can and saves what it downloads. */
async function cachedFetch(url: string): Promise<Response> {
  const store = await openCache()
  const hit = await store?.match(url).catch(() => undefined)
  if (hit) return hit
  const response = await fetch(url)
  if (store && response.ok) await store.put(url, response.clone()).catch(() => undefined)
  return response
}

/** smplr's storage interface. */
export const sampleStorage = { fetch: cachedFetch }

