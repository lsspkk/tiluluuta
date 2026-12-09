# Tiluluuta

A backing-track maker for phones, simple enough for a 9-year-old: tap the chords, put them into
parts (A, B, intro, ending), pick a style and the instruments, and play along. The band plays real
recorded instruments, and the sounds stay on the phone.

Try it: https://lsspkk.github.io/tiluluuta/ (works best on a phone).

*Tilulii* is the old poetic way to say "I'm playing a little tune"; *luuta* is a broom. Together
they make one funny word that nobody else uses.

Status: a working app, growing one small task at a time. Songs are kept on the device. Styles
range from pop, rock and waltz to Nordic folk dances, 6/8 styles and a Dancepop group (disco-pop,
Eurovision, synth-pop, future bass). There is also a pitch tuner. Plans: [`docs/epics.md`](docs/epics.md).

## How it is made

Tiluluuta is a hobby project by a single developer. Much of the code and the research is written
by AI agents working for the developer, who tests every change on a phone and decides what goes in.
Before building a feature we look at how other apps and open-source projects do it, and we keep
those notes in the open: [`docs/research/`](docs/research/README.md). Then we choose our own way.

We follow every licence and use only what is allowed. Anything the app uses from others (sounds,
some of the styles) is used as its licence permits and credited: see Licence below. If you think
we got something wrong, please open an issue and we will fix it.

## Sibling projects

Tiluluuta reuses ideas and code from two open-source projects by the same author. Docs and agents
expect them cloned next to this folder (same parent directory):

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

The app:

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

### Sounds from other projects

The audio samples in `app/public/sounds/` are not ours, except the synths we rendered ourselves:

- piano: Splendid Grand Piano (Akai, Public Domain)
- double bass: D. Smolken (CC0)
- drums: Hydrogen kits (GPL-2.0)
- the Dancepop band (`fun/`): instruments from GeneralUser GS by S. Christian Collins (GeneralUser
  GS License), a Hydrogen TR-808 kit (GPL), and our own synths

What exactly was copied, from where, who made it and why its licence lets us copy it:
[`app/public/sounds/README.md`](app/public/sounds/README.md) and
[`app/public/sounds/fun/README.md`](app/public/sounds/fun/README.md); every single file with its
source URL: [`app/public/sounds/FILES.md`](app/public/sounds/FILES.md). The licence texts are next
to the files.

### Styles from other projects

Many of the acoustic styles are adapted from Bob van der Poel's MMA (Musical MIDI Accompaniment,
GPL-2.0-or-later). The Dancepop styles are our own; the disco drum dynamics were measured from
Google's Groove MIDI Dataset (CC BY 4.0). Each style's source: [`docs/patterns/sources.md`](docs/patterns/sources.md).
