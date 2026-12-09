# free-midi-chords (SHLD Free MIDI Chord Packs)

Summary: a generator (Python, chords2midi) that writes every chord and 195 progressions per key as
MIDI, with mood tags and four chord rhythms. We learned that its rhythms are per-chord durations,
not bar patterns, and the child enters the chords anyway. Nothing to take for now.
Repo: https://github.com/ldrolez/free-midi-chords @ 95533fa · Licence: MIT (LICENSE, code and MIDI files)

## How a style / groove is represented
`src/chords2midi/c2mpatterns.py`: a list of tokens per pattern, `<beats><letter>`: N next
chord, S same chord again, X rest. `pop` = `1.5N 2.5N` (chords change on the "and" of 2),
`soul` = `N S 1.5N 2N 2.5N`, `basic4` = 8th-note chord repeats.

## How chords drive the patterns
Block chords only, no voicing rules, no bass (an optional `--bassline` doubles the root).

## Song form: parts, repeats, fills, intros, endings
None: one progression per file.

## Sound output
MIDI files only.

## What we could take, and under which licence
MIT, so anything, with the notice. Possibly later: `chords.py`'s mood-tagged progression list
as "ideas" for a song-starter feature (ideas.md material, not MVP).

## Open questions
None for Task 49.
