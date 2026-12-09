# Open patterns for the fun styles (Task 49)

A study note, part of a market and literature review written by AI agents for Tiluluuta (see
[what this folder is](README.md#what-this-folder-is)): we looked at how others do it, then chose our own path.

Status: research, 2026-12-09; second round the same day (§ 6) after the user's listening test. Not authoritative: Task 26 copies the chosen patterns into
`app/src/lib/styles/` and adds the rows to `docs/patterns/sources.md`, which then win.

In one screen: no open library has ready disco-pop or Euro dance grooves that are both good and
safely licensed. MMA's stdlib has no disco or house file beyond the two we already ship
(`boneym` = Disko, `trance` = Dance), and its other folders are third-party or of unclear origin.
Datasets of finished pieces are non-commercial or drums only. So the recommendation is: write the
two fun styles ourselves, as the step grids below. They follow the producers' descriptions saved in
Task 48. The velocities and ghost notes come from real drummers' disco takes in Google's Groove MIDI
Dataset (CC BY 4.0), measured with our own script. We take statistics from it, never its files.
Every pattern here fits `lib/styles/groove.ts` as it is, except the pad role and the build bar
(§ 4).

## 1. What was searched, and the verdict per source

| Source | What it has | Licence (read from the source) | Verdict |
| ------ | ----------- | ------------------------------ | ------- |
| MMA stdlib (124 files) | No disco, house or EDM file besides `boneym` (Boney M. disco: four-on-the-floor, 8th hats, conga, a picked bass, guitar chops) and `trance` (kick, clap, off-beat open hat, pad, synth bass). Both ship already as Disko and Dance (Task 24) | GPL-2.0-or-later | Nothing new to take. Their weak point for the child is the sound (GM guitar, steel drums), not the grid |
| MMA `lib/alexis/teamtechno.mma` | Techno at 97 BPM: kick on beats plus the "and" of 4, closed hats on three 16ths of each beat, open hat on the last 16th, three synth basses | Donated to MMA (MMA's GPL), but its doc says "From a tutorial in Team Pratik": provenance unclear | Ideas only. The 16th bass line `1 1+ 5 1+` per beat is a good "rhythmic bass" idea (§ 3, Euroviisu) |
| MMA `casio/`, `zoom/`, `yamaha/` | Folders with dance names (`dancepop1`, `8beatdance`) | Copied from commercial keyboards; `yamaha/README`: "marked as free, so, hopefully, no copyrights are being broken" | Excluded (the policy in docs/research/README.md) |
| Groove MIDI Dataset, Magenta ([pat-groove-midi-dataset](../web/pat-groove-midi-dataset.txt)) | 13.6 h of drummers on a Roland TD-11; genre `dance`: 5 disco takes (drummer 1 at 120 BPM, drummer 8 at 137 BPM, 435 bars), 2 breakbeat takes; no dance fills. Drums only | CC BY 4.0 (the zip's `LICENSE`) | Used as measurement (§ 2): where a real drummer places ghost notes and accents, and how loud each hit is. Credit line if Task 26 uses these numbers |
| free-midi-chords, L. Drolez ([pat-free-midi-chords-readme](../web/pat-free-midi-chords-readme.txt)) | 195 progressions per key as MIDI; chord rhythms `pop`, `pop2`, `soul`, `hiphop2` in `src/chords2midi/c2mpatterns.py` | MIT | Not needed. The child enters the chords; its rhythms are per-chord durations ("1.5 beats, then 2.5"), not bar patterns. Notes: [repos/free-midi-chords](repos/free-midi-chords.md) |
| GrooveSteps drum patterns ([pat-groovesteps-hf](../web/pat-groovesteps-hf.txt)) | Beginner drum-lesson grids, 16 steps, kick / snare / hats / crash / ride | The dataset card says CC0; the repo README says "free use with attribution" ([pat-groovesteps-readme](../web/pat-groovesteps-readme.txt)) | Contradictory licence, and lesson beats add nothing to § 3. Skip |
| Cadenza "Modern Pop" ([pat-cadenza-modern-pop](../web/pat-cadenza-modern-pop.txt)) | 1-bar four-on-the-floor, synth bass, pad, pluck | GPLv3 only, and no statement of where its factory styles come from (see [full-band-patterns](full-band-patterns.md)) | Skip. Its grid is the common four-on-the-floor anyway |
| Groove2Groove (Band-in-a-Box renders) | Full bands, A/B variants | CC BY-NC 4.0 | Excluded |
| Drum Machine Patterns books (dmp_midi, [pat-dmp-midi](../web/pat-dmp-midi.txt)) | 460 drum-machine grids incl. disco, house | The books by René-Pierre Bardet are copyrighted; the MIDI conversion states no licence | Excluded |
| Sonic Pi community examples | House beats as code | Mostly no licence on gists | Skip |

Why writing our own is fine: "a four-on-the-floor groove is common knowledge, not a copyrighted
work" (licence policy). What would be copying is a specific song's riff. The bass and stab rhythms
below are genre rules from several sources, not any song's line.

## 2. What real disco drummers do (GMD, measured)

Our script (`scripts/gmd-grid.mjs`, run on the five `dance/disco` files) put every hit on the nearest 16th
and counted, per step, how often it is hit, its mean velocity and its mean timing offset.
Steps 1–16, beats on 1, 5, 9, 13.

Drummer 1, 120 BPM, 246 bars (loose disco, the nu-disco feel):

```
step          1   2   3   4   5   6   7   8   9  10  11  12  13  14  15  16
kick   %     97   4   3   0  96   2   5   2  97   0   2   4  93   3   5   4
       vel   93                92              89              92
snare  %      3  30   8  10  80  20   3  41   7  36  16  12  78  29  18  49
       vel       27          106      43      52          102          37
hat    %     68  42  39  21  34  44  48  25  72  42  28  15  28  37  34  17
       vel   46      82      53      69      43      96      57      72
open   %              35  22          27  21          40  20          30  25
       vel           111  42          96  63         106  41         105  65
pedal  %     22          14  47          16  14          17  52          16
```

Drummer 8, 137 BPM, 189 bars (the driving Euro feel):

```
step          1   2   3   4   5   6   7   8   9  10  11  12  13  14  15  16
kick   %    100   0   5  94   4   0  11  16  99   1   6  90   8  73  12  11
       vel  109     103  70 102     100  48  96     107  69 100  68 103  49
snare  %      3   8   7   5  98   9   7  11   5  12  11   8  97  16  15  16
       vel                  127                             127
hat    %     94  85  85  67   1  85  84  66  88  85  84  66   1  79  76  60
       vel  123  63  89  84      66  76  97 121  66  89  83      77  78  88
open   %              23                  22                  25          20 (step 4, 8, 12, 16)
```

What we take from it:
- Drummer 1 accents the off-beat 8th of the closed hat (vel 70–96) over the beat (43–57). That is
  the disco "lift", and it decides our hat velocities (§ 3).
- Ghost snares, soft (vel 27–52), sit on steps 2, 8, 10 and 16: the 16th before beats 2 and 4
  (8, 16) is the most frequent. Task 48's "double-snare turnaround" is step 12 (12 %, vel 68):
  we keep both, step 16 every bar and step 12 in the 2nd bar only.
- Open hats on the off-beat 8ths (3, 7, 11, 15) in 27–40 % of bars, loud (96–111): a chorus thing,
  as Task 48 says.
- Drummer 8 shows the other disco kick: 1, the 16th before beat 2 (step 4), 3, step 12, step 14.
  Too busy for a child's backing; one off-beat kick at step 12 of the 2nd bar is a good turnaround
  (Attack's "single off-beat kick provides a turnaround", [pat-attack-linndrum-house](../web/pat-attack-linndrum-house.txt)).
- Timing: both play ahead by 10–20 ms, steadily; there is no swing to copy. Our `human.time`
  stays small (±0.01 beat) and `human.vol` about 0.1.

## 3. The patterns (round 1, superseded by § 6: "sounds like a toy")

Notation: one bar = 16 steps, `x` hit, `g` ghost, `o` open hat, `.` rest. In `groove.ts` a step
is `beat = (step − 1) / 4`. Velocities are MIDI 1–127 as in the groove format. Bass degrees are
MMA notation (`1` root, `1+` octave up, `5`, `A` step into the next chord). All patterns 2 bars
unless said.

### Disko-pop, 118 BPM (Task 48 § 6 pick 2)

Verse (part A): light. Kick, clap, closed 8ths, octave bass, two short stabs.

```
step       1 . . . 2 . . . 3 . . . 4 . . .     velocities
kick       x . . . x . . . x . . . x . . .     105
clap       . . . . x . . . . . . . x . . .     100
snare      . . . . . . . g . . . . . . . g     40   (bar 2 also step 12: 55)
hat        x . x . x . x . x . x . x . x .     on-beat 50, off-beat 85
bass       1 . 1+. 1 . 1+. 1 . 1+. 1 . 1+.     len 0.2; on-beat 100, octave 85
           bar 2, step 15: A (walk into the next chord), 90
piano      . . . . . . x . . . x . . . . .     stab len 0.15, vel 85, top 3
```

Chorus (part B): full. Adds open hats, 16th shaker, a held pad, the bass gets an extra push.

```
kick       x . . . x . . . x . . . x . . .     110
clap       . . . . x . . . . . . . x . . .     110
snare      . . . . x . . g . . . . x . . g     88 with the clap; g 40
hat        x . . . x . . . x . . . x . . .     55  (off-beats become open hats)
hatOpen    . . o . . . o . . . o . . . o .     100
shaker     x x x x x x x x x x x x x x x x     on 8ths 55, between 35
bass       1 . 1+. 1 . 1+. 1 . 1+. 1 . 1+.     as verse, vel +10
piano      . . x . . x . . . . x . . x . .     stabs (3, 6, 11, 14), len 0.15, vel 90
pad        held chord, whole bar, vel 60, ducked by the kick (§ 4)
crash      bar 1 step 1 only, 100
```

Intro: kick and closed hats only for the first bars, the pad filtered (or quiet); the bass enters
in the last bar (intro grooves are aligned to the end of the part, `arrange.ts`).

```
bar 1      kick x... on beats 95, hat 8ths 45/70, pad held
bar 2      + bass 1 . 1+. pattern, + clap on 4 only (a pick-up)
```

Ending (Loppu): one bar, kick + clap + crash on 1, bass and pad hold the chord to the end of the
bar (our held-chord ending with the fun band, `ending()` in styles.ts).

### Euroviisu, 128 BPM, fine up to 155 (Task 48 § 6 pick 3)

Verse: the "rhythmic bass" engine: kick on beats, a 16th bass line ducked between kicks.

```
step       1 . . . 2 . . . 3 . . . 4 . . .
kick       x . . . x . . . x . . . x . . .     115
clap       . . . . x . . . . . . . x . . .     100
hat        . . x . . . x . . . x . . . x .     closed, 70
bass       . x x x . x x x . x x x . x x x     16ths between kicks: 1, 1+, 1 (len 0.2, vel 80 / 95 / 80)
piano      x . . . . . . . . . . . . . . .     one chord on 1, len 1.5, vel 75
           bar 2: the chord pushed an 8th early, step 15 of bar 1 → ties into bar 2 (Task 48 § 3)
```

The 16th bass between the kicks is the trance/Euro "rolling bass": no note on the kick, so the
kick and the bass never fight ([fun-musicradar-kick-bass](../web/fun-musicradar-kick-bass.txt)); the
same idea as teamtechno's `R` line. On a phone speaker the octave (`1+`) is what carries.

Chorus:

```
kick       x . . . x . . . x . . . x . . .     120
clap       . . . . x . . . . . . . x . . .     115
hatOpen    . . o . . . o . . . o . . . o .     105
shaker     x x x x x x x x x x x x x x x x     45 / 60 (the tambourine 16ths)
bass       . . 1 . . . 1 . . . 1 . . . 1 .     off-beat root, len 0.25, 105 (the classic "oonce-bass")
piano      x . . . . . x . . . . . . . . .     piano-house stabs, len 0.25, vel 95
pad        held, ducked by the kick (deeper than in the verse)
crash      bar 1 step 1
```

Intro: kick only, then + open hat; the pad held. Ending: as Disko-pop.

### Build bar (both styles): the last bar before a chorus-type part

From Task 48 § 3 and § 5 (Osborn's riser, Max Martin's "pull elements out before a big section"):

```
step       1 . . . 2 . . . 3 . . . 4 . . .
snare      x . . . x . . . x . x . x x x x     60 rising to 110 (vel + 3 per hit)
clap       . . . . . . . . . . . . x x x x     with the last 4
kick, bass out; pad and chord hold; hats out
crash      on the next part's first beat (the chorus' crash, above)
```

## 4. What groove.ts lacks for these (input for Task 26)

1. A pad role: a held chord over the bar (today `piano` notes with `len` 4 come close, but the pad
   needs its own instrument and the kick ducking). Ducking ("pump") is not a pattern: a gain
   envelope on pad and bass, retriggered on each kick, depth per variant. The sources disagree on
   which part pumps more: Task 48's energy map says chorus deeper, while Don't Start Now ducks the
   bass 40 % in the verse and only 10 % in the chorus ([fun-sos-dont-start-now](../web/fun-sos-dont-start-now.txt)).
   Make the depth a number per variant and set it by ear.
2. A build bar: today the arranger knows verse / chorus / intro / ending per part. The build is
   the last bar of the part before a B (or C, D) part, so it is the arranger's call, not a
   variant: `Variants.build?: Groove` (1 bar) played on that bar when the next part is a chorus
   slot.
3. Drums: `clap`, `shaker`, `hatOpen`, `crash` exist in `DrumName`; the TR-808/909 kit maps onto
   them (Task 50). No new drum names are needed.
4. Bass `len` is honoured, so short notes and the off-beat bass work as they are.

## 5. Recommendation (round 1; the plan now: Tasks 51–53 build § 6)

1. Write Disko-pop and Euroviisu ourselves, in a new `lib/styles/fun.ts` in the full groove form
   (2-bar tracks), from § 3. Origin "ours, written from Task 48's sources; velocities from GMD
   disco statistics". Credit line in Tietoa: "Groove MIDI Dataset (Google, CC BY 4.0)", as the
   numbers are measured from it. It is a fact-like use, but crediting costs nothing.
2. Keep MMA's Disko (boneym) and Dance (trance) as they are; once the fun band exists, they can
   switch to the electronic kit too, the user's call by ear.
3. Build the pad and the build bar together with the band (Task 26), since both need the new
   instruments to be heard.
4. Judge by ear on the phone; first suspects if it sounds stiff: the hat accent (85 vs 50) and
   the ghost snares.

## 6. Second round: grooves from how the hits move (2026-12-09)

The user on the first demo: "Disko-pop, especially the verse, sounds like a toy. Euroviisu sounds
like retro dance, kinda ok, with the long kick. Pump on is better ... such a simple octave bass
line would require a more refined bass sound; it's easier if you add some syncopation or take
rhythm from famous songs (not a perfect copy, influences) ... this is pretty far from 2020
Eurovision or 2020 K-pop grooves." So § 3's genre-rule grids are replaced by the lines below.
Each takes the rhythmic idea a named record is known for, as producers describe it; none copies a
riff note for note (we never had the transcriptions, and the chords are the child's). The demo
plays them: `app/demo/fun.ts`, the letters explained there.

### Disko-pop, 116 BPM: Chic bass, Dynamite guitar and horns, everything pushed a 16th

```
step         1 . . . 2 . . . 3 . . . 4 . . .
kick         x . . . x . . . x . . . x . . .
clap+snare   . . . . x . . g . . . . x . . g      ghost snares as § 2
hat 16ths    x g a g x g a g x g a g x g a g      off-beat accent (GMD drummer 1)
bass bar 1   1 . d 8 . 1 8 . 1 . d 8 7 . 8 p
bass bar 2   . d 1 8 . 1 8 . 1 . 5 8 d 7 8 p      1 root, 8 octave, 7 minor 7th, 5 fifth,
                                                  d dead note, p next chord's root a 16th early
guitar       x . x a . x a . x . x a . x a .      muted guitar, 2 top notes, 16th chops
e-piano      . . . . . . x . . . . . . . . n      n = next chord, a 16th before the bar
chorus adds: open hats on the off-beats, 16th shaker, a string hit on 1 plus held strings,
horn stabs ". . . . . . x . . . . . . . . n" / ". . x . . . x ."
```

Where each idea comes from:
- The bass: "a classic Edwards-inspired line uses lots of scale runs, dead notes and jumps from
  the seventh to the octave of the root", and disco "always sounds best played using a sample of
  a real bass" ([pat-musicradar-program-bassline](../web/pat-musicradar-program-bassline.txt));
  dead notes "programmed at a much lower velocity", the Chic 'Good Times' influence on Daft
  Punk ([pat-attack-daft-punk-basslines](../web/pat-attack-daft-punk-basslines.txt)); short notes
  for "that infectious bounce" ([pat-splice-basslines](../web/pat-splice-basslines.txt)). Don't
  Start Now's line is "a little Bee Gees and a little Daft Punk", played on a sampled MM bass
  ([pat-musicradar-dsn-bass-midi](../web/pat-musicradar-dsn-bass-midi.txt)).
- The push: "all of the chords come in on the 16th note before the downbeat. This creates a
  rhythmic push" (Around the World, [pat-attack-daft-punk-basslines](../web/pat-attack-daft-punk-basslines.txt)).
  Our bass `p` and the e-piano's `n` both land there.
- Guitar and horns: Dynamite's "uptown-funky horns and guitars" over "a Moog bass and a frisky,
  disco-clapping chorus" ([fun-rollingstone-best-bts](../web/fun-rollingstone-best-bts.txt)); bass
  guitar, synth bass, electric guitars, programmed horns and strings, 114 BPM
  ([fun-wiki-dynamite](../web/fun-wiki-dynamite.txt)). The 16th chops of the muted guitar are the
  disco rhythm-guitar idea, ours.
- Strings "that play at the beginning of each bar" ([pat-attack-disco-chords](../web/pat-attack-disco-chords.txt)).

### Euroviisu, 150 BPM: Tattoo's half-time verse into a four-on-the-floor chorus

```
verse     kick x . . . . . . . . . x . . . . .    half-time: kick on 1 and the "and" of 3
          clap . . . . . . . . x . . . . . . .    on beat 3
          hats 8ths, soft; synth bass long on 1 and 3, pushed into the next bar
          pluck arpeggio in 8ths over a quiet supersaw
chorus    kick x . . . x . . . x . . . x . . .    the long 808 kick (the user's pick)
          clap on 2 and 4, open hats on the off-beats, 16th shaker
          bass . . 1 . . . 1 . . . 1 . . . 8 .    off-beat
          supersaw held, pumped hard (depth 0.6): the pump makes the rhythm
```

Sources: Tattoo is over 150 BPM, its chorus "builds frantically", built on "dynamics"
([fun-escinsight-tattoo](../web/fun-escinsight-tattoo.txt)); the energy rule "pull elements out
before a big section" ([fun-notetracks-blinding-lights](../web/fun-notetracks-blinding-lights.txt));
the supersaw ([syn-perfectcircuit-supersaw](../web/syn-perfectcircuit-supersaw.txt)); off-beat bass
as § 3. The half-time verse is our reading of that dynamics rule: the drop into four-on-the-floor
is the lift.

### K-pop club, 140 BPM: the Jersey-club kick of Super Shy

```
kick      x . . . x . . . x . . x . . x .        5 kicks, spaced 4-4-3-3-2 (NI, Orphiq)
snare     . . . . . . . . x . . x . . . .        bar 2: . . . . . . . . x . g x . . . .
hats 8ths; 808 bass on the kick figure (1 1 1 1 8), chord chops on the gaps (. . x . . . x . . . x . . x . .)
chorus adds a clap on 2 and 4, 16th hats, open hats, the pumping supersaw
```

Sources: "Five kicks per bar, spaced 4-4-3-3-2 in sixteenth notes ... This is the genre"
([pat-orphiq-jersey-club](../web/pat-orphiq-jersey-club.txt)); kicks on the 1st, 5th, 9th, 12th
and 15th 16th, snares on the 9th and 12th, the 11th added in bars 2 and 4, a pitched 808 bass
([pat-ni-jersey-club](../web/pat-ni-jersey-club.txt)); Super Shy is "a liquid drum and bass and
bubblegum Jersey club song that features a staccato kick drum pattern"
([fun-wiki-super-shy](../web/fun-wiki-super-shy.txt)); 130–140 BPM ([pat-wiki-jersey-club](../web/pat-wiki-jersey-club.txt)).
Not taken: the bed-squeak sample (a sample from a 2004 record) and vocal chops (we have no voice).

Also studied, for a later style: UK garage 2-step, the other half of NewJeans' sound: kicks on 1
and the "and" of 3, claps on 2 and 4, 16th swing 50–60 %, around 130 BPM
([pat-musicradar-ukg](../web/pat-musicradar-ukg.txt), [pat-ni-ukg](../web/pat-ni-ukg.txt),
[pat-attack-2step-pirate](../web/pat-attack-2step-pirate.txt)). It needs swing in the arranger.
Eurovision 2025 trends: key changes are back, tempo shifts in songs, every 2024 finalist was in 4/4
([fun-musicradar-esc-2025](../web/fun-musicradar-esc-2025.txt)).

### What changes for Task 51–53

- Bass degrees: `7` (minor 7th under the octave) and dead notes (a short, quiet octave) are new;
  `p` is the existing `A` idea moved to the last 16th with the next chord's root itself.
- "Push": a note at step 16 that plays the next chord. The arranger already knows the next chord
  (`nextChordAfter`); a groove note needs a flag `next: true`.
- Arpeggio in the pluck: the existing `arp` role.
- Three fun styles instead of two; K-pop club needs no new engine features.

## 7. K-pop club: ten grooves to choose two from (2026-12-09)

The user on round 2: in K-pop club the verse e-piano chops "stop super rough" (the sound swells in,
then was cut after 86 ms); the chorus pluck on the off-beats is good, "but the harmonization is too
basic"; make ten variations and let the user choose two for the app.

The fixes, all in the demo engine (`app/demo/engine.ts`):

- Chops last at least 0.22 s (e-piano) and end with a straight fade (0.08–0.35 s per instrument), so
  a short note never clicks or chokes.
- Voicing is part of a style. `triad` plays the child's chord; `seventh` adds the key's own 7th
  (Am7, Fmaj7, G7); `ninth` plays rootless 9ths, the bass has the root (Am9 = C E G B, Fmaj9 =
  A C E G, G9 = B D F A; no 9th where it would be a ♭9, so Em gets G B D); `wide` is the future-bass
  spread (root and 5th low, 3rd, 7th and 9th an octave up, 5th on top), from "extended chords (7th,
  9th, 11th, sus and add9) voiced wide across octaves" ([pat-mpwiki-future-bass-chords](../web/pat-mpwiki-future-bass-chords.txt));
  `sus2` swaps the 3rd for the 2nd.
- Voice leading: each chord takes the inversion with the least movement from the last one, the top
  note held steady when it can. The child's chords stay; only how they are stacked changes.
- A second progression to try: the royal road IV–V–iii–vi (F G Em Am), common in Japanese and East
  Asian pop, with 7ths as "IV△7–V7–iii7–vi7" ([pat-wiki-royal-road](../web/pat-wiki-royal-road.txt)).

The ten, as grooves (16ths, `x` hit, `.` rest; full strings in `app/demo/families/kpop.ts`):

| Variant | BPM | Kick / snare | Source |
| --- | --- | --- | --- |
| Jersey club | 140 | `x...x...x..x..x.` / `........x..x....` | § 6 (Orphiq, NI, Super Shy) |
| Jersey, triplet chops | 140 | the same, a triplet kick run closing every 4th bar; chords in 8th triplets | § 6 |
| 2-step garage | 132, swing 56 % | `x.........x.....` / clap `....x.......x...` | § 6 (MusicRadar, NI, Attack) |
| Dembow | 100, swing 54 % | four on the floor / `...x..x....x..x.` (+ 16th 10 in the chorus), shaker in soft-soft-loud-loud pairs | [pat-musicradar-reggaeton](../web/pat-musicradar-reggaeton.txt), [pat-ujam-dembow](../web/pat-ujam-dembow.txt), [pat-ni-reggaeton](../web/pat-ni-reggaeton.txt) |
| Future bass stabs | 150 half-time | `x.........x.....` / clap on 3 | [pat-mpwiki-future-bass-chords](../web/pat-mpwiki-future-bass-chords.txt) |
| Future bass swell | 150 half-time | same; the held chord pumped on every 8th | same |
| Trap half-time | 140 | `x......x..x.....` / clap on 3; hats 8ths, 32nd rolls, 16th triplets | [pat-emastered-trap-drums](../web/pat-emastered-trap-drums.txt), [pat-musicradar-trap-hats](../web/pat-musicradar-trap-hats.txt) |
| Afrobeats | 108 | `x.....x.y.......` (y lighter, the "and" of 4 in every 2nd bar) / rim on 2 and 4; 3-2 clave `x.x...x.....x.x.` | [pat-audeobox-afrobeats](../web/pat-audeobox-afrobeats.txt), [pat-soundtrap-afrobeats](../web/pat-soundtrap-afrobeats.txt) |
| Liquid DnB | 174 | `x.........x.....` / `....x.......x...` (verse half-time: snare on 3) | [pat-edmprod-liquid-dnb](../web/pat-edmprod-liquid-dnb.txt), [pat-musicradar-dnb-grooves](../web/pat-musicradar-dnb-grooves.txt) |
| Synth-pop four | 124 | four on the floor / clap 2 and 4; off-beat bass | § 6 (the Euroviisu chorus) |

Stand-ins: we have no rim or clave sample, so the Afrobeats rim is a quiet snare and the clave a
loud closed hat. Swing in the engine delays every off 16th by (swing − 0.5) × 2 sixteenths.

What the arranger needs for these (input for Task 53 and the style-bench epic): per-style voicing
kind and voice leading; swing; bar strings of 12, 24 or 32 steps (triplets, rolls); a `duck` lane
(pump without a kick); bass octave per style.
