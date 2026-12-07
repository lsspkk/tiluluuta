# Tiluluuta

A backing-track maker for phones, simple enough for a 9-year-old: tap the chords, put them into
A and B parts, pick a style and a band, and play along.

*Tilulii* is the old poetic way to say "I'm playing a little tune"; *luuta* is a broom. Together
they make one funny word that nobody else uses.

Status: **project base only** — docs, task workflow and research tools. The app itself starts with
Epic 1 in [`docs/epics.md`](docs/epics.md).

## Sibling projects

Tiluluuta reuses ideas and code from two open-source projects by the same author. Docs and agents
expect them cloned **next to this folder** (same parent directory):

```bash
cd ..        # the parent of tiluluuta/
git clone https://github.com/lsspkk/scales.git      # violin scales app: tuner, note naming, sample tools, task workflow (MIT)
git clone https://github.com/lsspkk/downtempo.git   # slow-down practice player: tap tempo, UX research (AGPL-3.0)
```

```
study/
  tiluluuta/   ← this project
  scales/      ← ../scales
  downtempo/   ← ../downtempo
```

What we take from each, and where it lives there: [`docs/dev/reuse.md`](docs/dev/reuse.md).

## Use

The app (after Epic 1):

```bash
cd app && npm install && npm run dev     # open the printed URL on your phone (same Wi-Fi) or desktop
```

Research tools (Node 22+, `git`; no installs):

```bash
# Save a web page once, read it forever from docs/web/<name>.txt
node scripts/webfetch.mjs mma-home 'https://www.mellowood.ca/mma/' "MMA: Musical MIDI Accompaniment home page"

# Clone an open-source project for study (shallow, once), record it, list its MIDI/style/soundbank files
node scripts/repo-study.mjs add mma <git-url-of-the-project>
node scripts/repo-study.mjs inventory mma
node scripts/repo-study.mjs list
```

Task workflow:

```bash
node scripts/log-task.mjs "Task 3" "<one line: what shipped>"   # append to docs/log.md
node scripts/archive-done-tasks.mjs                              # move done tasks out of todo.md
```

## Licence

Tiluluuta is free software under the [GNU General Public License v3.0 or later](LICENSE)
(`GPL-3.0-or-later`). You may use, change and share it, but anything you ship that is built from
it must also be GPL and come with its source. The bundled sounds and patterns keep their own
licences, listed in `docs/audio/sound-library.md` and `docs/patterns/sources.md`.

### Fonts

Baloo 2 (headings) and Dancing Script (the handwritten tempo words on the player) are bundled from
the `@fontsource` npm packages; both are under the SIL Open Font License 1.1, which allows
bundling them with any software.

### Sounds copied from other projects

The audio samples in `app/public/sounds/` are not ours: the piano (Akai, Public Domain), the
double bass (D. Smolken, CC0) and the drums (Hydrogen kits, GPL-2.0). What exactly was copied,
from where, who made it and why its licence lets us copy it:
[`app/public/sounds/README.md`](app/public/sounds/README.md); every single file with its source
URL: [`app/public/sounds/FILES.md`](app/public/sounds/FILES.md). The licence texts are next to the
files (`bass/LICENSE`, `drums/LICENSE`).
