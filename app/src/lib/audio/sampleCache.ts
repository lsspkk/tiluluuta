/**
 * Keeps the sound files on the device, one entry per file, labelled by its path under sounds/
 * ("piano/Mp C4.m4a", "fun/drums/kick.m4a"), in one Cache API store (Task 54).
 *
 * - `sounds/files.json` (scripts/sound-files.mjs) lists every file with its sha1. On app start
 *   `startSoundSync()` compares it with the store: downloads only new or changed files (each kept
 *   with its sha1), then deletes files the list no longer names, so an update downloads just what
 *   changed and the store never holds two copies.
 * - `sampleStorage` is smplr's `storage` (and the dance band's loader): it answers from the store
 *   when the stored copy is the listed one, else downloads and stores. Only a good response (200)
 *   is kept: a failed download is tried again next time.
 * - Keeping the store: `requestPersist()` asks the browser not to evict it. Firefox shows its
 *   prompt only on a user gesture, so it is called from a tap (the sound status panel), never on
 *   load (docs/web/store-webdev-persistent-storage.txt).
 * - The Cache API exists only in a secure context (https, localhost): on the dev server over the
 *   LAN this falls back to plain fetch and the browser's HTTP cache, and the status says so.
 */

const CACHE = 'tiluluuta-sounds'
const BASE = `${import.meta.env.BASE_URL}sounds/`
const SHA = 'x-tiluluuta-sha1'
const PARALLEL = 4

export interface SoundFile {
  path: string
  bytes: number
  sha1: string
}

export type SyncPhase = 'idle' | 'checking' | 'downloading' | 'ready' | 'offline' | 'unsupported' | 'error'

/** What the sound status panel shows. */
export interface SoundStatus {
  phase: SyncPhase
  /** Files in the set, and how many of them are on the device as listed. */
  total: number
  stored: number
  bytesTotal: number
  bytesStored: number
  /** The file downloading now (its path), if any. */
  current: string | null
  /** Whether the browser keeps the store (persisted), null where it can't tell. */
  persisted: boolean | null
  /** How long the band took to decode its samples last time (ms), null before the first load. */
  decodeMs: number | null
}

const supported = typeof window !== 'undefined' && window.isSecureContext && 'caches' in window

let status: SoundStatus = {
  phase: supported ? 'idle' : 'unsupported',
  total: 0, stored: 0, bytesTotal: 0, bytesStored: 0, current: null, persisted: null, decodeMs: null,
}
const listeners = new Set<() => void>()

export function subscribeSoundStatus(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function getSoundStatus(): SoundStatus {
  return status
}

function setStatus(next: Partial<SoundStatus>) {
  status = { ...status, ...next }
  listeners.forEach((l) => l())
}

/** The band reports how long decoding took (shown in the panel, for the Firefox measurement). */
export function reportDecode(ms: number): void {
  setStatus({ decodeMs: Math.round(ms) })
}

// ---------- paths and the store ----------

/** A URL (as smplr or the app builds it) → its path under sounds/, or null if it isn't a sound. */
export function pathOf(url: string): string | null {
  const pathname = decodeURIComponent(new URL(url, 'http://x' + BASE).pathname)
  return pathname.startsWith(BASE) ? pathname.slice(BASE.length) : null
}

/** The store's key for a path: the file's own URL on this site. */
function keyOf(path: string): string {
  return new URL(BASE + path.split('/').map(encodeURIComponent).join('/'), location.href).href
}

let opened: Promise<Cache | null> | null = null

function openStore(): Promise<Cache | null> {
  if (opened) return opened
  if (!supported) return (opened = Promise.resolve(null))
  opened = (async () => {
    // The old whole-set stores (tiluluuta-sounds-<version>) go away: their files are downloaded
    // into the per-file store as needed.
    const names = await caches.keys()
    await Promise.all(names.filter((n) => n.startsWith(`${CACHE}-`)).map((n) => caches.delete(n)))
    return caches.open(CACHE)
  })().catch(() => null)
  return opened
}

/** sha1 per path from files.json, once it has been read. */
const listed = new Map<string, SoundFile>()
/** Downloads in flight per path, so the sync and a band load never fetch a file twice. */
const inFlight = new Map<string, Promise<Response>>()

async function download(path: string, store: Cache | null): Promise<Response> {
  const running = inFlight.get(path)
  if (running) return (await running).clone()
  const job = (async () => {
    // no-cache: the HTTP cache may still hold the old bytes of a changed file.
    const response = await fetch(keyOf(path), { cache: store ? 'no-cache' : 'default' })
    if (!store || !response.ok) return response
    const body = await response.blob()
    const kept = new Response(body, {
      headers: { 'content-type': response.headers.get('content-type') ?? 'application/octet-stream', [SHA]: listed.get(path)?.sha1 ?? '' },
    })
    await store.put(keyOf(path), kept.clone()).catch(() => undefined)
    return kept
  })()
  inFlight.set(path, job)
  try {
    return (await job).clone()
  } finally {
    inFlight.delete(path)
  }
}

/** fetch() that answers from the device when the stored copy is the listed one. */
async function cachedFetch(url: string): Promise<Response> {
  const path = pathOf(url)
  if (!path) return fetch(url)
  const store = await openStore()
  const hit = await store?.match(keyOf(path)).catch(() => undefined)
  const want = listed.get(path)?.sha1
  if (hit && (!want || hit.headers.get(SHA) === want)) return hit
  return download(path, store)
}

/** smplr's storage interface; the dance band and the bass sfz use it too. */
export const sampleStorage = { fetch: cachedFetch }

// ---------- the sync on app start ----------

/**
 * What a sync must do: download the listed files the store lacks or holds with another sha1,
 * delete the stored paths the list no longer names. Pure, for the test.
 */
export function planSync(files: SoundFile[], held: Map<string, string>): { download: SoundFile[]; remove: string[] } {
  const names = new Set(files.map((f) => f.path))
  return { download: files.filter((f) => held.get(f.path) !== f.sha1), remove: [...held.keys()].filter((p) => !names.has(p)) }
}

let syncing: Promise<void> | null = null

async function refreshStorageInfo() {
  try {
    const persisted = (await navigator.storage?.persisted?.()) ?? null
    setStatus({ persisted })
  } catch {
    /* not available */
  }
}

/**
 * Brings the device's sounds up to date with files.json: downloads what is new or changed, in the
 * list's order (piano, bass and drums first), then deletes what is no longer listed. Started once
 * when the app opens; later calls return the same run.
 */
export function startSoundSync(): Promise<void> {
  syncing ??= runSync().catch(() => setStatus({ phase: 'error', current: null }))
  return syncing
}

async function runSync(): Promise<void> {
  if (status.phase !== 'unsupported') setStatus({ phase: 'checking' })
  let files: SoundFile[]
  try {
    const response = await fetch(BASE + 'files.json', { cache: 'no-cache' })
    files = ((await response.json()) as { files: SoundFile[] }).files
  } catch {
    // Offline: what the device has is what plays.
    const store = await openStore()
    const keys = (await store?.keys()) ?? []
    setStatus({ phase: store ? 'offline' : 'unsupported', stored: keys.length })
    await refreshStorageInfo()
    return
  }
  files.forEach((f) => listed.set(f.path, f))
  const bytesTotal = files.reduce((sum, f) => sum + f.bytes, 0)
  const store = await openStore()
  if (!store) {
    setStatus({ phase: 'unsupported', total: files.length, bytesTotal })
    return
  }

  // What the store holds, and with which sha1.
  const held = new Map<string, string>()
  for (const request of await store.keys()) {
    const path = pathOf(request.url)
    const response = path ? await store.match(request) : undefined
    if (path && response) held.set(path, response.headers.get(SHA) ?? '')
  }
  const { download: todo, remove } = planSync(files, held)
  let stored = files.length - todo.length
  let bytesStored = bytesTotal - todo.reduce((sum, f) => sum + f.bytes, 0)
  setStatus({ phase: todo.length ? 'downloading' : 'ready', total: files.length, stored, bytesTotal, bytesStored })

  // A few at a time, in the list's order.
  let next = 0
  const worker = async () => {
    while (next < todo.length) {
      const file = todo[next++]
      setStatus({ current: file.path })
      const response = await download(file.path, store).catch(() => null)
      if (response?.ok) {
        stored++
        bytesStored += file.bytes
        setStatus({ stored, bytesStored })
      }
    }
  }
  await Promise.all(Array.from({ length: PARALLEL }, worker))

  // Only now, with the new files in: drop what the list no longer names.
  for (const path of remove) await store.delete(keyOf(path))
  setStatus({ phase: stored === files.length ? 'ready' : 'error', current: null })
  await refreshStorageInfo()
}

/**
 * Empties the store, for downloading every file again (the sound panel's reload button,
 * ux-patterns §3 Sound status): waits for a sync that is running; the next `startSoundSync()`
 * runs anew and shows in the status as the first did.
 */
export async function emptySoundStore(): Promise<void> {
  await syncing?.catch(() => undefined)
  if (supported) await caches.delete(CACHE).catch(() => false)
  opened = null
  listed.clear()
  setStatus({ phase: supported ? 'idle' : 'unsupported', stored: 0, bytesStored: 0, current: null })
  syncing = null
}

/**
 * Asks the browser to keep the sounds (persistent storage). Call it from a tap: Firefox shows its
 * prompt only then; Chrome and Safari decide by themselves.
 */
export async function requestPersist(): Promise<boolean> {
  const granted = (await navigator.storage?.persist?.().catch(() => false)) ?? false
  await refreshStorageInfo()
  return granted
}
