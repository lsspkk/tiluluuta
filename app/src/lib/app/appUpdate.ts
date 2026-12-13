/**
 * New app versions. The service worker (vite-plugin-pwa, skipWaiting + clientsClaim) caches the
 * app shell, so a reload can still show the old version: the new worker installs in the
 * background. Here we check for a new version on start and whenever the app comes back to the
 * front, and reload when the new worker takes over, but never while the band plays (ux-patterns
 * § Viritin, Tietoa). Off on the dev server, where the worker isn't built.
 */
import { getPlayback, subscribe } from '../audio/player'

export function startAppUpdates(): void {
  if (!('serviceWorker' in navigator)) return
  if (__APP_DEV__) {
    // A worker left by an earlier build on this address would serve that build instead of the dev server.
    navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => r.unregister()))
    return
  }
  const base = import.meta.env.BASE_URL
  // The first worker on a fresh visit also "takes over", but the page is already new then.
  const hadWorker = navigator.serviceWorker.controller !== null
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadWorker) reloadWhenQuiet()
  })
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register(`${base}sw.js`, { scope: base, updateViaCache: 'none' })
      .then((reg) => {
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') reg.update().catch(() => {})
        })
      })
      .catch(() => {})
  })
}

let reloading = false

function reloadWhenQuiet(): void {
  if (reloading) return
  if (getPlayback().status === 'stopped') {
    reloading = true
    window.location.reload()
    return
  }
  const off = subscribe(() => {
    if (getPlayback().status !== 'stopped') return
    off()
    reloadWhenQuiet()
  })
}
