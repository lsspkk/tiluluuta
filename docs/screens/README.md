# docs/screens — one spec per screen

**Status: plan** (2026-12-06). Names and jobs are proposals, locked in Epic 0. A screen gets its
own `<name>.md` when its epic starts. Read `../design/ux-principles.md` first.

| Screen (proposal) | Job in one sentence | Epic |
| ----------------- | ------------------- | ---- |
| **Koti** (home) | Big buttons to the song list and the screens below; the current song in one tap | 1 |
| **Soinnut** (chords) | Tap a root, then a kind; the chord lands in the bar grid of the current part | 2 |
| **Kappale** (song form) | Arrange parts as letter blocks: Intro, A, A, B, A, Loppu | 4 |
| **Tyyli** (style) | Pick the song style from picture cards; hear a preview | 6 |
| **Soittimet** (instruments) | Per role (rummut, basso, komppi, lisä): pick an instrument picture, on/off, simple/busy | 6 |
| **Soitto** (play) | Play / stop, tempo with tap tempo, the current and next chord big, which part and bar | 3 |
| **Viritin** (tuner) | The scales tuner | 8 |
| **Tietoa** (credits) | Licences and credits of every pattern and sound | 5 |

## First sketch of Soinnut

```
┌──────────────────────────────┐
│  A-osa      ▶  ↶             │  part tabs, play, undo
│ ┌─────┬─────┬─────┬─────┐    │
│ │  C  │  Am │  F  │  G7 │    │  bar grid, 4 bars a row,
│ ├─────┼─────┼─────┼─────┤    │  root colour fills the bar,
│ │  C  │  Am │  F  │ [ ] │    │  selected bar outlined
│ └─────┴─────┴─────┴─────┘    │
│                              │
│  1. Pohjasävel               │
│  (C)(C♯)(D)(E♭)(E)(F)        │  12 coloured round buttons
│  (F♯)(G)(A♭)(A)(B♭)(H)       │  (H for B, Finnish style?)
│                              │
│  2. Laji                     │
│  [ duuri ] [ molli ] [Lisää] │  big; Lisää opens 7, maj7…
└──────────────────────────────┘
```

Open question: Finnish **H** for B and **B** for B♭, as Finnish music schools teach, or the
international names? (Scales' `noteOctave.ts` already handles Finnish names.)
