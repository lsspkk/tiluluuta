import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

// Public base path. Defaults to the site root (dev server); GitHub Pages serves
// the app from a subpath, so its workflow sets VITE_BASE_PATH=/tiluluuta/.
// Must have a trailing slash.
const base = process.env.VITE_BASE_PATH ?? '/'

// The commit the app is built from, shown on Tietoa. GitHub Actions gives it as GITHUB_SHA.
function commitHash(): string {
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA
  try {
    return execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim()
  } catch {
    return 'tuntematon'
  }
}

// The listening room (dev only) reads the task list to say which styles wait for the ear (Task 156).
const TODO = fileURLToPath(new URL('../docs/todo.md', import.meta.url))
const labTodo = {
  name: 'lab-todo',
  apply: 'serve' as const,
  resolveId: (id: string) => (id === 'virtual:lab-todo' ? '\0virtual:lab-todo' : undefined),
  load(this: { addWatchFile(file: string): void }, id: string) {
    if (id !== '\0virtual:lab-todo') return undefined
    this.addWatchFile(TODO)
    return `export default ${JSON.stringify(readFileSync(TODO, 'utf8'))}`
  },
}

export default defineConfig(({ command }) => ({
  base,
  define: {
    __APP_VERSION__: JSON.stringify(commitHash()),
    __APP_DEV__: JSON.stringify(command === 'serve'),
  },
  plugins: [
    labTodo,
    react(),
    tailwindcss(),
    // Offline app shell and home-screen install (Task 58). The worker precaches
    // only the shell; sounds/ stays in the per-file sound store (sampleCache.ts),
    // so the worker never touches it. Off on the dev server.
    VitePWA({
      // The worker takes over open pages at once; src/lib/app/appUpdate.ts registers it, checks for
      // new versions when the app comes to the front and reloads only while nothing plays.
      registerType: 'autoUpdate',
      injectRegister: false,
      devOptions: { enabled: false },
      includeAssets: ['favicon.svg', 'icons/apple-touch-icon.png'],
      manifest: {
        name: 'Tiluluuta',
        short_name: 'Tiluluuta',
        lang: 'fi',
        start_url: base,
        scope: base,
        display: 'standalone',
        theme_color: '#3F7FE0',
        background_color: '#f4f7fc',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        globIgnores: ['sounds/**', 'demo/**'],
        navigateFallbackDenylist: [/\/sounds\//],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
      },
    }),
  ],
  build: {
    outDir: '../dist',
    emptyOutDir: true,
  },
}))
