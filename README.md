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

Not chosen yet — it depends on which patterns and soundbanks we ship (see
[`docs/research/README.md`](docs/research/README.md) § Licence policy). Decided right after the
research epics R1 and R2 (`docs/todo.md` Task 2). We want to ship ready-made tools and data, MMA's
grooves first, so GPL is on the table.
