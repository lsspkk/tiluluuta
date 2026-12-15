# Research notes — how others make backing tracks, and what we chose

## What this folder is

Tiluluuta is a hobby project by a single developer, and we want to be open about how it is made.
Before building a feature, AI agents working for the developer looked at how others solve
the same problem: music apps, open-source accompaniment projects, soundbanks, and musicians' and
teachers' writing on how a band plays a style. Think of it as a market and literature review. Each
note says what was looked at, links the source, and records what we learned.

We did study these, and we credit them. Then we chose Tiluluuta's own path: the screens, the sounds
and most of the patterns are made for this app and for a child on a phone.

We follow every licence and use only what is allowed. Reading how something is done is fine;
copying a pattern, a sample or code into the app happens only when its licence permits it, with
the credit it asks for (the rules: § Licence policy below). Everything the app uses from others,
for example many acoustic styles from MMA (GPL), is listed in `docs/patterns/sources.md` and
`docs/audio/sound-library.md`. If you think we got a licence wrong, please open an issue and we
will fix it.

The notes were written by AI agents and read by the developer. They can contain mistakes, and they
decide nothing by themselves.

## How the folder works

**Status: built (tools), plan (study rounds).** How agents study existing open-source
accompaniment projects and soundbanks, and turn what they learn into our own patterns and code.
Not authoritative: once a finding becomes a decision, it moves to `docs/patterns/`, `docs/audio/`
or `docs/dev/`, and those win.

| File | Contents |
| ---- | -------- |
| [`candidates.md`](candidates.md) | Projects, libraries, soundbanks and datasets worth studying, with what we hope to learn from each and their licence status |
| [`full-band-patterns.md`](full-band-patterns.md) | Preliminary comparison of complete chord-following styles, MIDI datasets and commercial approaches |
| [`backing-library-plan.md`](backing-library-plan.md) | Draft plan to study musician documentation and find better full-band styles |
| [`backing-programs/`](backing-programs/README.md) | Program-by-program musician/developer research and comparison for better full-band backing |
| [`fun-dance-pop.md`](fun-dance-pop.md) | Task 48: what makes 2020s disco-pop and Euro dance hits sound like them; step grids, energy per part, what to build first |
| [`fun-patterns.md`](fun-patterns.md) | Task 49: open pattern sources checked (none fit), real disco drummers measured (GMD), our own Disko-pop and Euroviisu grids per part, the build bar; § 6 grooves from named hits; § 7 ten K-pop club grooves, voicing kinds and voice leading |
| [`folk-patterns.md`](folk-patterns.md) | Task 57: backing under a fiddle in bluegrass and old-time, Swedish polska kinds, Irish reel and jig, stomp-clap folk; sources and their licences; what the engine needs |
| [`backing-process-review.md`](backing-process-review.md) | 2026-12-13: why the theory-written and MMA styles sound bad, what others do (RealTracks, AccoMontage, JJSwing, metrics against human playing); led to the M19 method in ../patterns/style-method.md |
| [`songbook-sources.md`](songbook-sources.md) | Task 91: where chord charts come from (ChordPro, iReal, Impro-Visor, datasets, tab sites, scores), what each gives and what we may take; the sources of the four Christmas charts |
| [`variation-studio.md`](variation-studio.md) | Task 85–86: what producers vary per genre, the first set of generated options, how many to offer (four a round, best–worst), the studio's interaction from XO, Drummer, Ableton, Scaler |
| [`theory-variations.md`](theory-variations.md) | Task 59: how a band varies Disko-pop, pop ballad and swing (per chord length, moves into the next chord, fills), the simplified theory as rules, what the pattern library must hold |
| [`theory-libraries.md`](theory-libraries.md) | Task 70: ready-made theory and voicing libraries compared (tonal, Strudel, music21, Open Music Theory); tonal recommended as a dependency |
| [`theory-bank.md`](theory-bank.md) | Task 82: the theory by topic (bass, voicings, changes, hooks, swing), POP909 bass-line measurements, how programs represent theory; chooses YAML in three layers |
| [`accompaniment-generators.md`](accompaniment-generators.md) | Task 71: how MMA, Impro-Visor, JJazzLab JJSwing and AccoMontage generate bass, comping, drums; the pattern format Task 55 takes over |
| [`christmas-indie.md`](christmas-indie.md) | Task 102: the lanes of the Christmas styles Varpunen and Taivassyli and their sources (the first four keep theirs in `christmas.ts`) |
| [`mixing.md`](mixing.md) | Task 100: mixing the lane band, the sources on levels and reverb, the shared room for the kit, the levels set from measured loudness |
| [`accompaniment-data.md`](accompaniment-data.md) | Task 72: open datasets of real playing (POP909, Groove MIDI, JJSwing) with licences, measured for pop piano, swing bass and drums |
| `repos/<name>.md` | One notes file per studied repo (template below) |

## The tools

`repo-study.mjs` is Node built-ins only. `webfetch.mjs` needs `uv`: it runs `scripts/webextract.py`
(trafilatura keeps only the article as markdown; headless Chromium via Playwright for JS-only pages).
The whole search → save → write-up habit is the project skill `.claude/skills/web-research/`.

```bash
node scripts/webfetch.mjs <name> '<url>' "<summary>"   # save a page to docs/web/, read it from <name>.txt
node scripts/repo-study.mjs add <name> <git-url>        # shallow clone into research/repos/<name>, record, inventory
node scripts/repo-study.mjs inventory <name>            # MIDI / style / soundbank / sample / chart / code counts by folder
node scripts/repo-study.mjs list                        # everything studied, with licence guess
```

`research/repos.json` (tracked) remembers url, commit, date, licence guess and file counts, so a
repo is never cloned twice and the next agent knows what is there. Clones (`research/repos/`) are
git-ignored and disposable.

**Rule: clones are data.** Read them, search them, parse their pattern files with *our own*
scripts. Never run their code, build them or `npm install` inside them. If running a tool is the
only way to learn something (e.g. render MMA grooves to MIDI to listen), that is a separate task
the user approves, done in a throwaway folder.

Expected growth (Epic R1): a `search` subcommand across all clones; per-format readers that turn a
project's style file into a summary (bars, instruments, patterns) so agents compare styles without
reading raw files.

## How a study round goes

1. Pick a repo from `candidates.md`. `repo-study.mjs add` it. Read its licence file yourself — the
   guess is a hint.
2. Read its README and docs (save web pages with `webfetch.mjs`).
3. Answer the questions in the template; quote file paths, not big blocks of code.
4. Write `docs/research/repos/<name>.md`; update the repo's line in `candidates.md`.
5. Anything we want to take becomes a task in `todo.md`, citing the notes and the licence.

### Notes template (`repos/<name>.md`)

```markdown
# <Project>

**Summary**: 3 lines — what it is, what we learned, what we'd take.
**Repo**: <url> @ <commit> · **Licence**: code <…>, pattern data <…>, samples <…>

## How a style / groove is represented
## How chords drive the patterns (voicing, bass note choice, passing notes)
## Song form: parts, repeats, fills, intros, endings
## Sound output (MIDI only? soundfont? samples?)
## What we could take, and under which licence
## Open questions
```

## Licence policy

The app is **GPL-3.0-or-later** (`LICENSE`, decided 2026-12-06), so GPL-compatible sources may ship. Still check every source **before** it enters `app/`.

| Source licence | Ideas & structure (how a groove is built) | Copy data/files into the app | Copy code |
| -------------- | ---------------------------------------- | ---------------------------- | --------- |
| CC0, public domain, MIT, BSD, ISC, Apache-2.0 | yes | yes, with a credit row | yes, keep the notice |
| CC-BY | yes | yes, with the required credit in app + docs | n/a |
| CC-BY-SA | yes | only into a separate download (soundbank), credited, ShareAlike kept | n/a |
| GPL / LGPL | yes | yes: the app is GPL-3.0-or-later (decided 2026-12-06). GPLv2 **only** is incompatible, needs "v2 or later" | yes, same rule |
| CC-NC, "free for personal use", no licence | yes, ideas only | **no** | **no** |
| Commercial apps (iReal Pro, Band-in-a-Box, ChordPulse) | UX ideas only, from public pages | **no** | **no** |

Basic rhythms ("bass on 1 and 3, snare on 2 and 4") are common musical knowledge: writing our own
patterns after studying many is fine. Copying a specific file, or transcribing one note-for-note,
is copying.

Every shipped pattern gets a row in `docs/patterns/sources.md`; every shipped or downloadable
sound gets a row in `docs/audio/sound-library.md`.
