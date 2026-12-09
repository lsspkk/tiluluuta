import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// Public base path. Defaults to the site root (dev server); GitHub Pages serves
// the app from a subpath, so its workflow sets VITE_BASE_PATH=/tiluluuta/.
// Must have a trailing slash.
const base = process.env.VITE_BASE_PATH ?? '/'

export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    // Offline app shell and home-screen install (Task 58). The worker precaches
    // only the shell; sounds/ stays in the per-file sound store (sampleCache.ts),
    // so the worker never touches it. Off on the dev server.
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'script-defer',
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
      },
    }),
  ],
  build: {
    outDir: '../dist',
    emptyOutDir: true,
  },
})
