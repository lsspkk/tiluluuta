# Pattern sources

Status: built (2026-12-07, Task 9). One row per shipped pattern or style.

| Pattern / style | Origin (ours / adapted / generated) | Source and commit | Licence | Credit line |
| --------------- | ----------------------------------- | ----------------- | ------- | ----------- |
| 3/4 Pelimannivalssi, Hidas valssi, Polska; 4/4 Sottiisi, Jenkka (`app/src/lib/styles/nordic.ts`) | ours | written 2026-12-06 from `recommended.md` cards (dance-form research, no copied material) | GPL-3.0-or-later (the app's) | none needed |
| Ending, count-in (`app/src/lib/styles/styles.ts`) | ours | written for Tasks 4 and 6 | GPL-3.0-or-later (the app's) | none needed |
| 4/4 Diskopop, Euroviisu, Synthpop, Future bass, the build bar (`app/src/lib/styles/fun.ts`) | ours | written 2026-12-09 on the listening bench (`app/demo/families/`), influences from named hits and producer tutorials (`docs/research/fun-patterns.md` § 6, § 7); disco velocities from the Groove MIDI Dataset statistics (§ 2) | GPL-3.0-or-later (the app's); the dataset CC BY 4.0 | "Groove MIDI Dataset (Google Magenta, CC BY 4.0)" on Tietoa |
| 4/4 Pop (`app/src/lib/styles/mma-grooves.gen.ts`) | converted by `scripts/mma-groove.mjs` | MMA `lib/stdlib/8beat.mma`, groove 8Beat (infojunkie/mma @ c52943c) | GPL-2.0-or-later ("or any later version", `mma.py` header) | Tietoa: "MMA by Bob van der Poel" |
| 4/4 Rock (`app/src/lib/styles/mma-grooves.gen.ts`) | converted by `scripts/mma-groove.mjs` | MMA `lib/stdlib/basicrock.mma`, groove BasicRock (infojunkie/mma @ c52943c) | GPL-2.0-or-later ("or any later version", `mma.py` header) | Tietoa: "MMA by Bob van der Poel" |
| 4/4 Balladi (`app/src/lib/styles/mma-grooves.gen.ts`) | converted by `scripts/mma-groove.mjs` | MMA `lib/stdlib/popballad.mma`, groove PopBallad (infojunkie/mma @ c52943c) | GPL-2.0-or-later ("or any later version", `mma.py` header) | Tietoa: "MMA by Bob van der Poel" |
| 4/4 Swing (`app/src/lib/styles/mma-grooves.gen.ts`) | converted by `scripts/mma-groove.mjs` | MMA `lib/stdlib/swing.mma`, groove Swing (infojunkie/mma @ c52943c) | GPL-2.0-or-later ("or any later version", `mma.py` header) | Tietoa: "MMA by Bob van der Poel" |
| 4/4 Folk (`app/src/lib/styles/mma-grooves.gen.ts`) | converted by `scripts/mma-groove.mjs` | MMA `lib/stdlib/folk.mma`, groove Folk (infojunkie/mma @ c52943c) | GPL-2.0-or-later ("or any later version", `mma.py` header) | Tietoa: "MMA by Bob van der Poel" |
| 4/4 Country (`app/src/lib/styles/mma-grooves.gen.ts`) | converted by `scripts/mma-groove.mjs` | MMA `lib/stdlib/countryswing.mma`, groove CountrySwing (infojunkie/mma @ c52943c) | GPL-2.0-or-later ("or any later version", `mma.py` header) | Tietoa: "MMA by Bob van der Poel" |
| 4/4 Bossa (`app/src/lib/styles/mma-grooves.gen.ts`) | converted by `scripts/mma-groove.mjs` | MMA `lib/stdlib/bossanova.mma`, groove BossaNova (infojunkie/mma @ c52943c) | GPL-2.0-or-later ("or any later version", `mma.py` header) | Tietoa: "MMA by Bob van der Poel" |
| 3/4 Valssi (`app/src/lib/styles/mma-grooves.gen.ts`) | converted by `scripts/mma-groove.mjs` | MMA `lib/stdlib/waltz.mma`, groove Waltz (infojunkie/mma @ c52943c) | GPL-2.0-or-later ("or any later version", `mma.py` header) | Tietoa: "MMA by Bob van der Poel" |
| 3/4 Kehtolaulu (`app/src/lib/styles/mma-grooves.gen.ts`) | converted by `scripts/mma-groove.mjs` | MMA `lib/stdlib/arpeggiowaltz.mma`, groove ArpeggioWaltz (with its Bass option on) (infojunkie/mma @ c52943c) | GPL-2.0-or-later ("or any later version", `mma.py` header) | Tietoa: "MMA by Bob van der Poel" |
| 3/4 Kantrivalssi (`app/src/lib/styles/mma-grooves.gen.ts`) | converted by `scripts/mma-groove.mjs` | MMA `lib/stdlib/countrywaltz.mma`, groove CountryWaltz (infojunkie/mma @ c52943c) | GPL-2.0-or-later ("or any later version", `mma.py` header) | Tietoa: "MMA by Bob van der Poel" |
| 3/4 Jazzvalssi (`app/src/lib/styles/mma-grooves.gen.ts`) | converted by `scripts/mma-groove.mjs` | MMA `lib/stdlib/jazzwaltz.mma`, groove JazzWaltz (infojunkie/mma @ c52943c) | GPL-2.0-or-later ("or any later version", `mma.py` header) | Tietoa: "MMA by Bob van der Poel" |
| 2/4 Polkka (`app/src/lib/styles/mma-grooves.gen.ts`) | converted by `scripts/mma-groove.mjs` | MMA `lib/stdlib/polka.mma`, groove Polka (4/4 double time → one 2/4 bar) (infojunkie/mma @ c52943c) | GPL-2.0-or-later ("or any later version", `mma.py` header) | Tietoa: "MMA by Bob van der Poel" |
| 2/4 Marssi (`app/src/lib/styles/mma-grooves.gen.ts`) | converted by `scripts/mma-groove.mjs` | MMA `lib/stdlib/march.mma`, groove March (4/4 double time → one 2/4 bar) (infojunkie/mma @ c52943c) | GPL-2.0-or-later ("or any later version", `mma.py` header) | Tietoa: "MMA by Bob van der Poel" |
| 2/4 Dixie (`app/src/lib/styles/mma-grooves.gen.ts`) | converted by `scripts/mma-groove.mjs` | MMA `lib/stdlib/dixiemarch.mma`, groove DixieMarch (4/4 double time → one 2/4 bar) (infojunkie/mma @ c52943c) | GPL-2.0-or-later ("or any later version", `mma.py` header) | Tietoa: "MMA by Bob van der Poel" |
| 6/8 Tuutulaulu (`app/src/lib/styles/mma-grooves.gen.ts`) | converted by `scripts/mma-groove.mjs` (Task 37) | MMA `lib/stdlib/arpeggio68.mma`, grooves Arpeggio68, Arpeggio68-816, Arpeggio68Intro, with the file's `Bass` option (Time 6: an MMA beat = an eighth, scaled 1/3 to our dotted-quarter beat) (infojunkie/mma @ c52943c) | GPL-2.0-or-later ("or any later version", `mma.py` header) | Tietoa: "MMA by Bob van der Poel" |
| 6/8 Swing (`app/src/lib/styles/mma-grooves.gen.ts`) | converted by `scripts/mma-groove.mjs` (Task 37) | MMA `lib/stdlib/68swing.mma`, grooves 68Swing, 68Swing2, 68SwingIntro, 68SwingEnd (Time 6, scaled 1/3) (infojunkie/mma @ c52943c) | GPL-2.0-or-later ("or any later version", `mma.py` header) | Tietoa: "MMA by Bob van der Poel" |
| 6/8 Blues (`app/src/lib/styles/mma-grooves.gen.ts`) | converted by `scripts/mma-groove.mjs` (Task 37) | MMA `lib/stdlib/blues68.mma`, grooves Blues68, Blues68Walk, Blues68Intro, Blues68End (Time 6, scaled 1/3) (infojunkie/mma @ c52943c) | GPL-2.0-or-later ("or any later version", `mma.py` header) | Tietoa: "MMA by Bob van der Poel" |
| 6/8 Marssi (`app/src/lib/styles/mma-grooves.gen.ts`) | converted by `scripts/mma-groove.mjs` (Task 37) | MMA `lib/stdlib/68march.mma`, grooves 68March, 68MarchPlus, 68MarchIntro, 68MarchEnd (Time 2: an MMA beat = a dotted quarter) (infojunkie/mma @ c52943c) | GPL-2.0-or-later ("or any later version", `mma.py` header) | Tietoa: "MMA by Bob van der Poel" |

What the converter keeps and drops is listed in its header comment. Dropped per groove: Chord-Sus
(strings), Scale and Solo tracks, Octave / Voice / Voicing settings. Drum tones our kit lacks are
mapped to the nearest sound (tambourine, cabasa, maracas → shaker; triangle → ride bell; bongos
→ conga; wood blocks → clave). Task 24 added three MMA stdlib files by Bob van der Poel (GPL, same terms as the rows above):
`boneym.mma` (Disko), `trance.mma` (Dance), `bubblerock.mma` (Purkkapop). The `casio/` and
`zoom/` folders in MMA hold patterns copied from commercial keyboards and recorders: not used.

Each MMA row ships four grooves from the file (Task 23): the named base groove as the verse, its
livelier variation as the chorus, and the file's Intro and End grooves (names in the converter's
PICKS). The Task 4/6 styles we wrote ourselves were replaced on
2026-12-07; their ids and texts stay.
