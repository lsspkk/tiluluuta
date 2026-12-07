# Sound library

**Status: built** (2026-12-06, Task 4). Every sample set the app plays: source, licence, credit.
All are loaded at run time through smplr from its sample host `smpldsnds.github.io` (mirroring them
to our own site is a follow-up task). The in-app credits are on the *Tietoa* screen (bottom bar of the song list).

| Role | Set | Source | Licence | Credit line | Evidence |
| ---- | --- | ------ | ------- | ----------- | -------- |
| Chords | Splendid Grand Piano (smplr `SplendidGrandPiano`) | https://smpldsnds.github.io/sfzinstruments-splendid-grand-piano/ | Public Domain | "Splendid Grand Piano (PD)" | [lic-smpldsnds-org](../web/lic-smpldsnds-org.txt) |
| Bass | Smolken double bass, pizzicato (our sfz reader `lib/audio/doubleBass.ts` on smplr; smplr 1.3 `Smolken` misreads the sfz and stacks ~12 samples per note) | https://smpldsnds.github.io/sfzinstruments-dsmolken-double-bass/ | Royalty-free for commercial and non-commercial use | "Smolken double bass by Dan Smolken" | [lic-smpldsnds-org](../web/lic-smpldsnds-org.txt) |
| Drums | Hydrogen GMRockKit (`h2ogm*` folders, `-Med` layer: kick, snare, side stick, hand clap, three hats, ride, ride bell, crash, three toms, cowbell) plus shaker, clave and conga from Hydrogen's `h2o808` set, via smplr `Sampler` (list in `band.ts`) | https://smpldsnds.github.io/hydrogen-drum-samples/ | GPL-2.0-or-later (fits our GPL-3.0-or-later) | "Hydrogen drum samples (GPL-2.0+)" | [lic-smpldsnds-org](../web/lic-smpldsnds-org.txt), [demo-smpldsnds-hydrogen](../web/demo-smpldsnds-hydrogen.txt) |

Not yet verified from each set's own repository (only from the smpldsnds org page): check before
the first public release.

Loudness of every sample and how the volumes were set: [mix.md](mix.md).
