# docs/dev — how the app is built

| File | Contents |
| ---- | -------- |
| `react-instructions.md` | React 19, Zustand + persist, lazy screens, Vitest rules, language policy (code English, UI Finnish) — copied from scales — **read before any work in `app/src/`** |
| `reuse.md` | What we take from `../scales` and `../downtempo` (GitHub links, licences), file by file, incl. the listening features built on scales' pitch detection |
| `texts.md` | Finnish UI texts: all in `app/src/lib/texts/fi.ts`, marked `new` until the human checks them; the chat review loop with `scripts/texts.mjs` — **read before adding any UI text** |
| `player-performance.md` | How Soitto shows the beat and moves the sheet without taking main-thread time from the sound: lookahead, no React render per beat, transform-only cursor (Task 62) |
| `deployment.md` | GitHub Pages: base path, the manual workflow, first-time repo setup |
| `architecture.md` | *(Epic 1+)* the built app: modules, data flow, audio pipeline |
