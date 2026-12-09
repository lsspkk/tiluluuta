# Sounds: what is copied here, who made it, and why we may copy it

Every audio file in this folder was made by someone else and copied here unchanged by
`scripts/fetch-sounds.mjs` (2026-12-07; slimmed 2026-12-08, Task 47). The exact list, each file with the URL it came from, is
[FILES.md](FILES.md). Each set's licence allows copying and redistributing it, as shown below.

All files were taken from the GitHub Pages of the **smpldsnds** organisation
(https://github.com/smpldsnds), the sample host of the smplr library. smpldsnds took each set
from its original author's release and converted the audio to m4a (AAC) without other changes.
We copied only the notes the app plays and only the m4a format: of the piano, two of its
velocity layers (Mp and MF/Mf) and about every third semitone; of the bass, the first of the
round-robin takes of each note and dynamic.

## piano/ — Splendid Grand Piano (28 files)

- Made by: Akai (sampled Steinway grand, four velocity layers); SFZ mapping by kinwie
  (sfzinstruments). Original: https://sfzinstruments.github.io/pianos/splendid_grand_piano
- Copied from: https://github.com/smpldsnds/sfzinstruments-splendid-grand-piano
- Licence: Public Domain. The README of that repository says: "Public Domain samples by AKAI.
  This samples set was released as public domain in early 2000 by Akai company."
- Why we may copy: public-domain works carry no copyright restrictions; no notice is required.
  (The same README asks that a derived sfz instrument mention where it came from: done here.)

## bass/ — 1958 Otto Rubner double bass, pizzicato (31 samples + the .sfz mapping file)

- Made by: D. Smolken, 2013 ("1958 Otto Rubner double bass played and mapped by D. Smolken").
  Original: https://github.com/sfzinstruments/dsmolken.double-bass
- Copied from: https://github.com/smpldsnds/sfzinstruments-dsmolken-double-bass
- Licence: CC0 1.0 Universal (the repository's LICENSE file, copied here as
  [bass/LICENSE](bass/LICENSE)); its README also says "Royalty-free for all commercial and
  non-commercial use. Copyright 2013 D. Smolken."
- Why we may copy: CC0 gives up all copyright, so the work may be copied, changed and
  redistributed for any purpose without asking.

## drums/ — Hydrogen drum kits (17 files)

- Made by:
  - `h2ogm*` folders: the GMRockKit ("a sampled 5pc Pearl DX Series drumkit") by Glen MacArthur
    and Sebastian Moors, from the Hydrogen drum machine (https://github.com/hydrogen-music/hydrogen).
  - `h2o808/` folder (shaker, clave, conga): the TR808EmulationKit by ArtemioLabs
    (http://artemiolabs.com), sounds synthesized from scratch, also shipped with Hydrogen.
  - Authors as named in the kits' own `h2ogm.xml` and `h2o808.xml` in the source repository.
- Copied from: https://github.com/smpldsnds/hydrogen-drum-samples (a copy of
  https://github.com/cleary/samples-hydrogen-drums)
- Licence: GNU GPL version 2 (the repository's LICENSE file, copied here as
  [drums/LICENSE](drums/LICENSE); both kits say `<license>GPL</license>`).
- Why we may copy: the GPL allows copying and redistributing the files, changed or not, if they
  stay under the GPL and the licence text goes with them. Tiluluuta is itself GPL-3.0-or-later
  free software, and the licence text is in drums/LICENSE. The samples are sent as separate files
  next to the app.

Credits are also shown in the app (Tietoa screen). The project's list of every sound set is
`docs/audio/sound-library.md`.
