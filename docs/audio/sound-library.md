# Sound library

**Status: built** (2026-12-06, Task 4). Every sample set the app plays: source, licence, credit.
Served from our own site since Task 5 (2026-12-07): `scripts/fetch-sounds.mjs` copies only the
notes we play (ranges and drum files in `app/src/lib/audio/sounds.json`), m4a only, from smplr's
sample host `smpldsnds.github.io` into `app/public/sounds/` (about 17 MB), with each set's LICENSE
file and a README.

On the device (Task 54, 2026-12-09): every sound file is kept by its path under `sounds/`
("piano/Mp C4.m4a", "fun/drums/kick.m4a") in one Cache API store, `tiluluuta-sounds`
(`lib/audio/sampleCache.ts`). `app/public/sounds/files.json` (`scripts/sound-files.mjs`, run by
fetch-sounds.mjs and render-fun-sounds.py) lists each file with its size and sha1. When the app
opens, on any screen, it compares the list with the store, downloads only new or changed files
(piano, bass and drums first, four at a time), and only then deletes files the list no longer
names. The band decodes its samples in the background at the same time; a song that uses the
dance band decodes those instruments when the song opens. The header's sound status (`AudioLines`)
shows the progress and the numbers, and asks the browser to keep the store (persistent storage)
on a tap: Firefox shows its prompt only on a gesture; Chrome and Safari decide by themselves
([store-webdev-persistent-storage](../web/store-webdev-persistent-storage.txt)). The Cache API
works only on https or localhost: on the dev server over the LAN nothing is stored (plain fetch
and the HTTP cache), and the status says so. Safari may still clear the store after about a week
without visits unless the app is on the home screen. Cache API rather than OPFS: keyed by path
it already gives "path/path/filename", and smplr's `storage` option takes it as it is.
`fetch-sounds.mjs` writes the set's `version` (a hash of the file names and sizes) and `bytes`
into `sounds.json`; a new version means a new cache, the old one is deleted, and the new set
loads the same way when a song screen opens. `scripts/measure-samples.mjs` still reads the same files from the host. The in-app credits are on the *Tietoa* screen (bottom bar of the song list).

| Role | Set | Source | Licence | Credit line | Evidence |
| ---- | --- | ------ | ------- | ----------- | -------- |
| Chords | Splendid Grand Piano (smplr `SplendidGrandPiano`) | https://smpldsnds.github.io/sfzinstruments-splendid-grand-piano/ | Public Domain | "Splendid Grand Piano (PD)" | [lic-splendid-piano-readme](../web/lic-splendid-piano-readme.txt) ("Public Domain samples by AKAI") |
| Bass | Smolken double bass, pizzicato (our sfz reader `lib/audio/doubleBass.ts` on smplr; smplr 1.3 `Smolken` misreads the sfz and stacks ~12 samples per note) | https://smpldsnds.github.io/sfzinstruments-dsmolken-double-bass/ | CC0 1.0 (the repo's LICENSE; the README also says royalty-free for all use) | "Smolken double bass by Dan Smolken" | [lic-smolken-bass-license](../web/lic-smolken-bass-license.txt), [lic-smolken-bass-readme](../web/lic-smolken-bass-readme.txt) |
| Drums | Hydrogen GMRockKit (`h2ogm*` folders, `-Med` layer: kick, snare, side stick, hand clap, three hats, ride, ride bell, crash, three toms, cowbell) plus shaker, clave and conga from Hydrogen's `h2o808` set, via smplr `Sampler` (list in `app/src/lib/audio/sounds.json`) | https://smpldsnds.github.io/hydrogen-drum-samples/ | GPL-2.0 (the repo's LICENSE; upstream Hydrogen is GPL-2.0-or-later; fits our GPL-3.0-or-later) | "Hydrogen drum samples (GPL-2.0+)" | [lic-hydrogen-drums-license](../web/lic-hydrogen-drums-license.txt), [lic-hydrogen-drums-readme](../web/lic-hydrogen-drums-readme.txt) |
| Dance band (Tasks 50–51) | `app/public/sounds/fun/`: bass, e-piano, muted guitar, strings and brass rendered from GeneralUser GS presets; supersaw, pluck, synth bass and 808 bass our own offline synths; the TR-808 kit from Hydrogen `h2o808`, processed, except the closed and open hat, which come from GeneralUser GS's TR-808 kit (program 25; Hydrogen's had almost all their sound above 10 kHz, 2026-12-12). All rendered with effects by `scripts/render-fun-sounds.py`; played by `lib/audio/funBand.ts` | https://schristiancollins.com/generaluser.php (GeneralUser GS); ours; Hydrogen as above | GeneralUser GS License v2.0 (use in software allowed, credit asked); ours GPL-3.0-or-later; Hydrogen GPL-2.0+ | "GeneralUser GS by S. Christian Collins" | [lic-generaluser-gs](../web/lic-generaluser-gs.txt); provenance in `docs/audio/fun-sounds.md` and `app/public/sounds/fun/README.md` |
| Acoustic bands of M14 (Tasks 60, 67–69) | `app/public/sounds/fun/`: piano, acoustic bass (`upright`), steel guitar, mandolin (bank 16), flute, a warm (taped, darker) tine e-piano, and kit hits from the Standard, Room, Jazz and Brush kits (`akick` … `lhat`), rendered from GeneralUser GS presets with effects by `scripts/render-fun-sounds.py --acoustic`; played by `lib/audio/funBand.ts` | https://schristiancollins.com/generaluser.php | GeneralUser GS License v2.0 | "GeneralUser GS by S. Christian Collins" (already on Tietoa) | [lic-generaluser-gs](../web/lic-generaluser-gs.txt) |
| Christmas sounds (2026-12-13) | `app/public/sounds/fun/`: celesta, glockenspiel (`glock`, a hall), the glockenspiel in a big wet hall with a long tail (`glockhall`, a general instrument; Maa on niin kaunis's intro and ending), warm pad, sleigh bells and tambourine, rendered from GeneralUser GS presets by `scripts/render-fun-sounds.py --xmas [names]`; played by `lib/audio/funBand.ts` | https://schristiancollins.com/generaluser.php | GeneralUser GS License v2.0 | "GeneralUser GS by S. Christian Collins" (already on Tietoa) | [lic-generaluser-gs](../web/lic-generaluser-gs.txt) |
| Lab drum kits (Task 109, 2026-12-15) | `app/public/sounds/fun/drums/{pop,jazz,folk,chill}/`: one kit per world (HitStudio, VintageWorld, EtnoJourney, IndieTrip), toms included, from the Power, Standard, Room, Jazz and Brush kits, each with its world's mixing chain; rendered by `scripts/render-fun-sounds.py --kits [labs]`, chosen by `lib/styles/kits.ts`, played by `lib/audio/funBand.ts`. Why each chain: `docs/theory-book/drum-sound.yaml` | https://schristiancollins.com/generaluser.php | GeneralUser GS License v2.0 | "GeneralUser GS by S. Christian Collins" (already on Tietoa) | [lic-generaluser-gs](../web/lic-generaluser-gs.txt) |
| Task 100's instruments (2026-12-13) | `app/public/sounds/fun/`: tuba (dry), accordion, clarinet, nylon-string guitar, overdriven guitar (room); and since Task 100 the acoustic kick, soft kick, hats and pedal hat in the band's short room (docs/research/mixing.md), GeneralUser GS programs 58, 21, 71, 24, 29 rendered by `scripts/render-fun-sounds.py --classic` (59 files, 0.9 MB); played by `lib/audio/funBand.ts` | https://schristiancollins.com/generaluser.php | GeneralUser GS License v2.0 | "GeneralUser GS by S. Christian Collins" (already on Tietoa) | [lic-generaluser-gs](../web/lic-generaluser-gs.txt) |

Verified from each set's own smpldsnds repository (2026-12-07, Task 5). The piano README wrongly
says it is a version of the jRhodes3d repo (a copy-paste slip); its licence text is the piano's.

Loudness of every sample and how the volumes were set: [mix.md](mix.md).
