import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Public base path. Defaults to the site root (dev server); GitHub Pages serves
  // the app from a subpath, so its workflow sets VITE_BASE_PATH=/tiluluuta/.
  // Must have a trailing slash.
  base: process.env.VITE_BASE_PATH ?? '/',
  plugins: [react(), tailwindcss()],
  build: {
    outDir: '../dist',
    emptyOutDir: true,
  },
})
