# Groove MIDI Dataset (Magenta)

Summary: 13.6 hours of 10 drummers playing a Roland TD-11 to a click, labelled by genre, tempo
and beat / fill. Drums only. We measured its five `dance/disco` takes with `scripts/gmd-grid.mjs`
(results: docs/research/fun-patterns.md § 2) to set velocities and ghost notes of our own grooves.
Source: https://storage.googleapis.com/magentadata/datasets/groove/groove-v1.0.0-midionly.zip
(3.1 MB, SHA256 651cbc52…, checked 2026-12-09), page [pat-groove-midi-dataset](../../web/pat-groove-midi-dataset.txt).
Licence: CC BY 4.0 (the zip's LICENSE). Not a git repo: unzipped by hand into
research/repos/groove-midi/ (git-ignored), so it is not in research/repos.json.

## How a style / groove is represented
One MIDI file per performance, GM drum notes on channel 10 (plus TD-11 extras: 22 / 26 hat edges,
58 tom rims). `info.csv`: drummer, session, style "primary/secondary", bpm, beat_type, time sig.

## Song form
Long beats (minutes) and separate short fills; no dance fills (fills are mostly rock, funk, jazz).

## What we could take, and under which licence
CC BY 4.0 allows copying with credit. We take only statistics (hit rates, mean velocities); a
credit line "Groove MIDI Dataset (Google, CC BY 4.0)" if Task 26 uses them.
Genre counts (beats / fills): rock 211 / 130, funk 53 / 107, hiphop 34 / 61, latin 51 / 46,
jazz 50 / 51, pop 15 / 12, dance 7 / 0.

## Open questions
The pop fills (drummer 7, 83 BPM) could be measured the same way if the acoustic styles ever need
human fills.
