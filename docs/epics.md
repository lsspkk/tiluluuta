# Epics

**Status: plan** (2026-12-06, rewritten for the MVP). The big blocks of work. Two tracks:

- **MVP (M1–M6)** — done in order, as fast as possible, under the strict rules of
  [`mvp.md`](mvp.md). **Read `mvp.md` first.** One task per epic is the target.
- **v2** — everything else, grouped by topic. Not planned, not built until the MVP is done.
  Anything cut from the MVP lands here as one line.

Each epic is broken into tasks in [`todo.md`](todo.md) only when it is next.

The MVP acceptance test is the flow in [`mvp.md`](mvp.md): a 16-bar A + B song, Intro / Väli /
Loppu made from it in a tap, saved with a silly Finnish name, three styles, play.

---

# MVP

## Where we are (2026-12-06): big picture

The MVP flow exists end to end, but the user's phone tests show it isn't usable yet. Before new
features, close these, in order:

1. **Playing works** (Task 11): the core promise. Nothing else matters if Soitto fails.
2. **Sound is good** (Task 9): real MMA grooves, at least 3 per time signature, and a measured
   mix.
3. **Entering a real song is easy** (Task 10 review, then Task 12 repeats). Test with a real
   song, not a 4-bar toy.
4. **Every screen fits a phone with large text** (ux-principles 13–14), checked screen by screen.
5. **Clean up the task list:** Tasks 4, 6, 7 and 10 wait in `review`; Tasks 1–3 and 5 are stale
   drafts. Mark each done or drop it, so `todo.md` shows only the real open work.

## M1 — App skeleton, theme and deploy

- `app/` scaffold copied from scales' setup ([dev/reuse.md](dev/reuse.md)): React 19, Vite,
  TypeScript, Tailwind 4, Zustand with persist, lucide icons; phone-first shell (~390 px centred).
- The theme from scales, adapted: one colour per root note, big sticker-like buttons. Looks
  finished from day one.
- The four MVP screens as empty routes with navigation: *Laulut*, *Soinnut*, *Kappale*, *Soitto*.
- GitHub Pages deploy works end to end (`/tiluluuta/` base path).

## M2 — Sound pick (time-boxed) and the playback core

The only research in the MVP. Pick by ear, then build on it. Two tasks:

- **Research (todo Task 3, runs before M1):** licences are checked; finalists smplr and
  SpessaSynth. Desk check of fit and size, best allowed sound per role, the user listens to the
  projects' demos on the phone, pick written to `docs/audio/engine-decision.md`.
- **Build:** the core on the winner: Web Audio clock with look-ahead scheduling, note events in beats,
  play / stop / tempo, audio unlock on first tap.
- Licence: decided 2026-12-06, GPL-3.0-or-later (`LICENSE`), so the GPL sounds are allowed.
- Listening 2026-12-06: the user preferred the smplr demo. smplr is the MVP engine; SpessaSynth
  goes to *v2 Sound*.
- Output: `docs/audio/engine-decision.md`, `docs/audio/sound-library.md` rows.

## M3 — Chords (Soinnut)

Flow step 1.

- Parts A and B, each a bar grid (4 bars a row, 8 bars by default, add/remove a bar).
- Tap a bar, tap a root (12 coloured buttons), tap a kind (duuri / molli / 7). The chord sounds.
- The root's colour fills the bar.

## M4 — Song form and saving (Kappale, Laulut)

Flow steps 2–4.

- One-tap frame parts: **Intro** = last N bars of B (default 4), **Väli** = last N bars
  (default 2), **Loppu** = one held home chord. Each can be edited like A and B.
- The form as a row of big letter blocks, built by tapping: default
  `Intro · A · B · Väli · A · B · Loppu`; tap a block to remove it.
- Save with a name; the name is pre-filled with a silly Finnish song name, one tap for another.
- *Laulut*: list of saved songs on the device, new / open / delete.

## M5 — Styles and the band plays (Soitto)

Flow steps 5–6.

- 3–4 small styles written by us as code data (e.g. Pop, Rock, Balladi, Swing): drums, bass,
  chord comping patterns per style; chords × pattern → note events.
- Three style slots on Kappale: frame (Intro / Väli / Loppu), A, B. Picture cards, preview on tap.
- *Soitto*: play / stop, tempo, count-in, the whole form in order; the current chord and part big,
  the next chord small.
- Rows in `docs/patterns/sources.md` for every style.

## M6 — MVP polish on the phone

- Run the MVP flow on the user's phone (and the 9-year-old's); fix what confuses or sounds bad.
- No clicks, no drop-outs, iOS ring switch handled, screen stays on while playing.
- Credit lines for sounds that need them (a small *Tietoa* view).

---

# v2

Topics, not ordered. Each becomes one or more epics when the MVP is done. Add one line here for
anything cut from the MVP.

## v2 Decisions

- Finnish **H** / B naming, or a setting. UI in English too (Paraglide, like downtempo).
- Tuning reference setting (A=440 / 442).

## v2 Research

- Research toolkit: try `repo-study.mjs` on a first repo, add cross-clone search and style-file
  summaries.
- Study the band-in-a-box family ([research/candidates.md](research/candidates.md)): MMA,
  Impro-Visor, JJazzLab — style representation, A/B variations, fills, endings, licences.
- Our own pattern format proposal (`docs/patterns/format.md`).
- MMA groove licence → can the app ship them (the old todo Task 2).

## v2 Chords

- Two chords per bar; 6/8 and other compound meters; changing meter inside a song (4/4, 3/4, 2/4 shipped in Task 6).
- More kinds: maj7, m7, sus4, dim, aug, 6, 9 — behind a "Lisää" button.
- Long-press to copy a bar; copy a whole row; undo.
- Transpose the whole song; Roman-numeral view; chord-shape helper (guitar, ukulele, piano, kantele).
- "Surprise me": a random but musical progression.

## v2 Song form
- 1st and 2nd endings (volta brackets) for repeats; the MVP has plain repeats only (Task 12).

- Drag blocks, repeat counts, a C part, custom part names.
- Fills at part ends, a real ending pattern instead of a held chord.

## v2 Sound

- Soundbanks downloaded on first use into device storage (Cache API / OPFS), progress,
  "works offline", free space, `navigator.storage.persist()`
  ([web/mdn-storage-quotas.txt](web/mdn-storage-quotas.txt), [web/mdn-opfs.txt](web/mdn-opfs.txt)).
- Mixer: per-instrument volume, reverb.
- Better or more banks; own curated sample sets for the main roles.
- Reverb on the band (smplr `Reverb`), a guitar for the chords role (FluidR3 CC-BY).
- Second engine: **SpessaSynth** (Apache-2.0, SF2/SF3 + GeneralUser GS), behind the same
  note-event interface as smplr, so a soundbank picks its engine. The user liked it; smplr won
  for the MVP (2026-12-06).

## v2 Styles and instruments (Tyyli, Soittimet)

- Many more styles; MMA grooves if licence allows; Finnish folk: polkka, jenkka, masurkka,
  humppa, valssi; Marssi, Bossa, Blues.
- *Soittimet* screen: per role (rummut, basso, komppi, lisä) an instrument picture, on/off,
  simple / busy. A fourth role (pad, melody).
- Hear a style before picking it (one bar preview on tap).

## v2 Keep and share

- Ready example songs. Copy a song.
- Export / import as a small file or link (no server); export MIDI or audio.

## v2 Practice helpers

Reuses scales' pitch detection and downtempo's tap tempo ([dev/reuse.md](dev/reuse.md)).

- Tempo trainer (start slow, speed up each round). (Tap tempo and the tuner shipped in Task 4.)
- Loop a part or the whole song while practising.
- Play a note, get a chord; record a bass line or melody by playing it; follow the player.
- Big music-stand view while playing.
- Melody line tapped by the kid; record yourself over the track.

## v2 Polish

- PWA: install to home screen, offline with downloaded banks.
- Mascot, animations, sounds (cf. scales' pelican).
