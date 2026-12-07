# Sound library

**Status: built** (2026-12-06, Task 4). Every sample set the app plays: source, licence, credit.
Served from our own site since Task 5 (2026-12-07): `scripts/fetch-sounds.mjs` copies only the
notes we play (ranges and drum files in `app/src/lib/audio/sounds.json`), m4a only, from smplr's
sample host `smpldsnds.github.io` into `app/public/sounds/` (about 17 MB), with each set's LICENSE
file and a README. On the device the samples are kept in the Cache API
(`lib/audio/sampleCache.ts`; only on https or localhost, plain fetch elsewhere). On GitHub Pages
as it is, that is a small advantage only: the browser's HTTP cache already keeps the files, and
Pages lets it reuse them for 10 minutes and then re-check each one with a short request (the bytes
are not downloaded again). The Cache API saves those ~240 re-check requests and keeps the files
when the HTTP cache fills up. Safari may still clear it after about a week without visits unless
the app is on the home screen.
When loading starts: as soon as a song screen (Soinnut, Kappale, Tyyli, Soita) is shown
(`App.tsx`), piano and bass first (a chord tap needs both), then the drums (`band.ts`). The
player shows "Ladataan soittimia…" and the percentage if play is pressed before they are ready.
`fetch-sounds.mjs` writes the set's `version` (a hash of the file names and sizes) and `bytes`
into `sounds.json`; a new version means a new cache, the old one is deleted, and the new set
loads the same way when a song screen opens. `scripts/measure-samples.mjs` still reads the same files from the host. The in-app credits are on the *Tietoa* screen (bottom bar of the song list).

| Role | Set | Source | Licence | Credit line | Evidence |
| ---- | --- | ------ | ------- | ----------- | -------- |
| Chords | Splendid Grand Piano (smplr `SplendidGrandPiano`) | https://smpldsnds.github.io/sfzinstruments-splendid-grand-piano/ | Public Domain | "Splendid Grand Piano (PD)" | [lic-splendid-piano-readme](../web/lic-splendid-piano-readme.txt) ("Public Domain samples by AKAI") |
| Bass | Smolken double bass, pizzicato (our sfz reader `lib/audio/doubleBass.ts` on smplr; smplr 1.3 `Smolken` misreads the sfz and stacks ~12 samples per note) | https://smpldsnds.github.io/sfzinstruments-dsmolken-double-bass/ | CC0 1.0 (the repo's LICENSE; the README also says royalty-free for all use) | "Smolken double bass by Dan Smolken" | [lic-smolken-bass-license](../web/lic-smolken-bass-license.txt), [lic-smolken-bass-readme](../web/lic-smolken-bass-readme.txt) |
| Drums | Hydrogen GMRockKit (`h2ogm*` folders, `-Med` layer: kick, snare, side stick, hand clap, three hats, ride, ride bell, crash, three toms, cowbell) plus shaker, clave and conga from Hydrogen's `h2o808` set, via smplr `Sampler` (list in `app/src/lib/audio/sounds.json`) | https://smpldsnds.github.io/hydrogen-drum-samples/ | GPL-2.0 (the repo's LICENSE; upstream Hydrogen is GPL-2.0-or-later; fits our GPL-3.0-or-later) | "Hydrogen drum samples (GPL-2.0+)" | [lic-hydrogen-drums-license](../web/lic-hydrogen-drums-license.txt), [lic-hydrogen-drums-readme](../web/lic-hydrogen-drums-readme.txt) |

Verified from each set's own smpldsnds repository (2026-12-07, Task 5). The piano README wrongly
says it is a version of the jRhodes3d repo (a copy-paste slip); its licence text is the piano's.

Loudness of every sample and how the volumes were set: [mix.md](mix.md).
