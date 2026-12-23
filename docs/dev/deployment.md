# Deployment

**Status: plan** (workflow file ready, app not yet built). Same approach as scales' GitHub Pages
deploy, but **CI builds**, so `dist/` is not tracked here (scales tracks it for its Azure deploy).

- Workflow: `.github/workflows/deploy-to-github-pages.yml`, runs automatically on a push to `main`
  that changes `app/**` or the workflow file (doc-only pushes don't redeploy), and can be run by
  hand (Actions → *Deploy to GitHub Pages* → *Run workflow*). It runs `npm ci && npm run build` in `app/` with
  `VITE_BASE_PATH=/tiluluuta/` and publishes `dist/` to the `gh-pages` branch (one orphan commit).
- Before a push, `.githooks/pre-push` runs `tsc` and `vite build` at the same time (about 6 s) and stops
  the push on an error. Turn it on once per clone: `git config core.hooksPath .githooks`; skip it once
  with `git push --no-verify`. It checks the files on disk, not the commit.
- `app/vite.config.ts` must read `base: process.env.VITE_BASE_PATH ?? '/'` and output to `../dist`.
- Runtime asset URLs (patterns, samples, soundbank manifests) are built from
  `import.meta.env.BASE_URL`, never from `/`.
- First-time setup: create the GitHub repo `tiluluuta`, push, then *Settings → Pages → Source:
  Deploy from a branch → `gh-pages` / root*. Published at `https://lsspkk.github.io/tiluluuta/`.
- Large soundbanks are **not** in the repo or on Pages if their size or licence argues against it;
  they are downloaded at runtime from their own host (decided in Epic R2/5).
