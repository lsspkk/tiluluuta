# Folk patterns where the fiddle leads

A study note, part of a market and literature review written by AI agents for Tiluluuta (see
[what this folder is](README.md#what-this-folder-is)): we looked at how others do it, then chose our own path.

What this decides: how a backing band plays under a fiddle in four traditions (Scandinavian,
Irish, bluegrass and old-time, modern stomp-clap folk), as grids the demo engine could play, and
which open sources we may take from. Status: plan (research for Task 57, epic M12). Not
authoritative until the user has heard a demo.

The child (or a grown-up) plays the fiddle; the app plays the band. So we need no fiddle sample
for the MVP of this: guitar, bass, banjo, mandolin, accordion or harmonium, piano, bodhrán, stomp
and clap.

Grid notation as in `fun-patterns.md` and `app/demo/engine.ts`: one string per bar, 16 steps in
4/4; `1` root, `5` fifth, `x` chord, `.` rest. Metres other than 4/4 are written with one character
per 8th note and named.

## 1. What was searched, and the verdict per source

| Source | What it gives | Verdict |
| --- | --- | --- |
| Premier Guitar, basic bluegrass rhythm ([folk-premier-bluegrass-rhythm](../web/folk-premier-bluegrass-rhythm.txt)) | boom-chuck in four stages, with and without a bass player | used: the guitar grid |
| ArtistWorks, Bryan Sutton ([folk-artistworks-boom-chuck](../web/folk-artistworks-boom-chuck.txt)) | bass on 1 and 3, mandolin on 2 and 4; why the guitar plays the bass notes | used |
| Wikipedia, chop chord ([folk-wiki-chop-chord](../web/folk-wiki-chop-chord.txt)) | the mandolin chop is the band's snare | used |
| Wikipedia, banjo roll; Dummies ([folk-wiki-banjo-roll](../web/folk-wiki-banjo-roll.txt), [folk-dummies-banjo-rolls](../web/folk-dummies-banjo-rolls.txt)) | eight 8th notes per bar, the forward roll grouped 3-3-2 | used |
| Wikipedia, alternate bass; old-time music ([folk-wiki-alternate-bass](../web/folk-wiki-alternate-bass.txt), [folk-wiki-old-time](../web/folk-wiki-old-time.txt)) | root-fifth bass; old-time is sparser than bluegrass | used |
| Norbeck, Swedish traditional music ([folk-norbeck-swedtrad](../web/folk-norbeck-swedtrad.txt)) | the four polska types and where the stress falls | used: the polska grids |
| Wikipedia, polska; Nordic dance music ([folk-wiki-polska](../web/folk-wiki-polska.txt), [folk-wiki-nordic-dance-music](../web/folk-wiki-nordic-dance-music.txt)) | regions, Norwegian pols and springar, "most tunes are in minor keys" | used |
| FMQ, the accordion and the dance floor ([folk-fmq-accordion-dance](../web/folk-fmq-accordion-dance.txt)) | Finnish dance repertoire: waltzes, tangos, schlagers, jenkka | background |
| abc2midi man page ([folk-abc2midi-man](../web/folk-abc2midi-man.txt)) | default accompaniment per metre (GPL program) | used: a baseline every folk player knows |
| OAIM bodhrán and DADGAD course pages ([folk-oaim-bodhran-basics](../web/folk-oaim-bodhran-basics.txt), [folk-oaim-dadgad-accomp](../web/folk-oaim-dadgad-accomp.txt)) | course outlines only (jig and reel grooves exist, no grids) | weak: Irish needs a better free source |
| CBC and Rolling Stone on stomp-clap folk ([folk-cbc-stomp-clap](../web/folk-cbc-stomp-clap.txt), [folk-rs-folk-stomp](../web/folk-rs-folk-stomp.txt)) | the form (slow sparse start, upbeat build) and the sounds (kick drums, hand-claps, fast acoustic strumming) | used for form and sound; no grid |
| MMA library: `bluegrass.mma`, `polka.mma`, `folk.mma`, `countrywaltz.mma` (`research/repos/mma`, GPL) | ready grooves | weak for bluegrass: its author writes "Completely out of my league"; polka and waltz usable |
| The Session data (github.com/adactio/TheSession-data) | thousands of Irish tunes with chord symbols | no licence (GitHub: NOASSERTION): research only, never shipped |

Not found free: a written bodhrán grid for reels and jigs (the free tutorial page is gone, the
rest are paid courses), a guitar strum grid for Irish jigs, a comping pattern for polska on guitar
or piano. Those grids below are marked as ours, to be checked by ear.

## 2. Bluegrass (4/4, fast, no drums)

Traditional bluegrass has no drummer; the time is shared out: "The upright bass generally plays
the on-beats, while the banjo keeps a steady eighth-note rhythm. The mandolin plays chop chords on
the off-beats" ([folk-wiki-chop-chord](../web/folk-wiki-chop-chord.txt)). The chop "is analogous
to a snare drum beat".

```
bass      1 . . . . . . . 5 . . . . . . .      root on 1, fifth on 3; a walk into the next chord in bar 4
guitar    1 . . . x . x . 5 . . . x . x .      boom-chuck: bass note, strum; stage 2 adds the up-strum after
mandolin  . . . . x . . . . . . . x . . .      chop: very short, muted, on 2 and 4
banjo     A . a . a . A . a . a . A . a .      forward roll, eight 8ths, grouped 3-3-2 (accents A)
```

Sources: "a bass line on the downbeats with chordal strums on the offbeats", stage 2 adds "a
second chord strike immediately following the downstroke ... an upstroke", stage 4 lets the bass
player take the 1-5 line ([folk-premier-bluegrass-rhythm](../web/folk-premier-bluegrass-rhythm.txt));
"The bass player typically plays on the first and third beats ... the mandolinist typically strums
chords on beats two and four" ([folk-artistworks-boom-chuck](../web/folk-artistworks-boom-chuck.txt));
forward rolls "begin with two three-note groupings ... and conclude with one two-note grouping"
([folk-dummies-banjo-rolls](../web/folk-dummies-banjo-rolls.txt)). The accents on the group starts
are our reading of the grouping, not a source's.

Old-time, the older sibling: the same root-fifth guitar, "sparser instrumentation", the guitar
"concentrates on providing the rhythm and an occasional bass run"
([folk-wiki-old-time](../web/folk-wiki-old-time.txt)); no mandolin chop (the chop "separated
[bluegrass] from old-time and mountain music", [folk-wiki-chop-chord](../web/folk-wiki-chop-chord.txt)).
A second variant of the same family: guitar and bass only.

## 3. Scandinavian: polska, schottis, waltz, polka

Most tunes are in minor keys ([folk-wiki-nordic-dance-music](../web/folk-wiki-nordic-dance-music.txt)),
so the child's Am-heavy chords fit.

Polska is 3/4, but not a waltz: a waltz goes "bom - bip - bip" (heavy 1), a polska stresses 1 and
3, "\ ' \"; "the player usually taps his foot on beats 1 and 3"
([folk-norbeck-swedtrad](../web/folk-norbeck-swedtrad.txt)). Four kinds:

| Kind | The beat | Engine need |
| --- | --- | --- |
| Even polska (16th polska): south and east Sweden, Finland | three equal beats, 16ths; "a bit like a polka with three beats" | 3/4 bars |
| Uneven polska (8th polska): most of Sweden and Norway | beats in triplets or long-short pairs, a triplet feel | 3/4 with triplet swing |
| Short first beat: west Sweden, parts of Norway | "short, long, medium", "a bit like 2+4+3/8" | a beat map |
| Long first beat | "a bit like 4+3+2/8", the foot taps all three | a beat map |

Backing grids (ours, from the stress rules; one character per 8th, three beats):

```
waltz (abc2midi 3/4 default fzczcz)   bass 1 . . . . .   chord . . x . x .
polska, even                          bass 1 . . . 5 .   chord . . x . x .   accent on beat 3's chord
polska, uneven (triplet feel)         the same, beats divided 2:1 instead of 1:1
polska, short first beat              the same three hits at 2/9, 4/9, 3/9 of the bar
```

Schottis (Finnish jenkka) and polka are 2/4 or 4/4 dances with a plain boom-chuck; the abc2midi
4/4 default `fzczfzcz` (bass on 1 and 3, chord on 2 and 4) is that pattern. Instruments: fiddle
lead with accordion or harmonium (Finnish pelimanni; FMQ names waltzes, tangos, schlagers and
jenkkas as the accordion's dance repertoire, [folk-fmq-accordion-dance](../web/folk-fmq-accordion-dance.txt)),
a double bass, guitar. No drums in the old style.

## 3b. Polska accompaniment: guitar, accordion, mandolin (2026-12-19)

The user: the Polska guitar does not play like Roger Tallroth (Väsen); find the accordion's and
the mandolin's ways too. No transcription of Tallroth or of Väsen's backing is free to read (the
tune books and lessons are paid), so these are the players' and teachers' own descriptions.

Guitar (Tallroth):
- A 12-string in A-D-A-D-A-D, the lowest string a fifth under a normal guitar's: "a fat,
  bass-driven accompaniment", "drone-based, chordal" ([pat-nordic-sfcv-cold-climates](../web/pat-nordic-sfcv-cold-climates.txt)).
- The low D and A strings nylon, with steel octave strings: nylon sustain, steel attack
  ([polska-session-tallroth-adadad](../web/polska-session-tallroth-adadad.txt)).
- "Most of the music we play is modal, based on a scale and a drone"; "all these ringing open
  strings"; like two fiddle drone tunings stacked (Olov Johansson,
  [polska-wmc-vasen-drone](../web/polska-wmc-vasen-drone.txt)).
- He moves between bass, rhythm guitar and counter-melody ([polska-tallroth-site](../web/polska-tallroth-site.txt)).
- His polska Forslund: 3/4 with each beat in triplets, or 9/8 ([polska-peghead-forslund](../web/polska-peghead-forslund.txt)).

Accordion:
- The accompaniment of Swedish old-time dance comes from the accordion's idiom: a bass note on
  beat 1 in 3/4, almost always an alternating bass (root, then another chord tone) varied at the
  end of a phrase; the chords where the bass does not play; nearly only triads; three to six
  chords, most in the key; B and C parts often start on the subdominant
  ([polska-gupea-gammeldans-thesis](../web/polska-gupea-gammeldans-thesis.txt), on gammeldans,
  not polska only).
- The polska's own stress: beats 1 and 3, the foot on both ([folk-norbeck-swedtrad](../web/folk-norbeck-swedtrad.txt)),
  so the chord on 3 is the stronger one, 2 the light one.

Drones and riffs, any instrument (the Nordic arranging book, [nfolk-centria-tune-to-togetherness](../web/nfolk-centria-tune-to-togetherness.txt) § 6):
- A drone is scale step 1 or 5 of the tune's scale, held or rhythmised, as one note or that
  step's chord; steps 2, 4, 6 to develop it.
- A two-note drone from the chords: the bottom two notes of each triad (version 1), the top two
  (version 2), the two in turn (3), or all the chord's notes before the change (4). The guitar may
  rhythmise both notes.
- A riff or ostinato: from a note of the first chord, the nearest note of the next chord, and so
  on; then a rhythm for it. Riffs work like drones and may clash with the melody.
- Save the unusual chords for the B part; a bass line in sixths or thirds under the tune when two
  chords alternate.

Mandolin:
- The fiddle's way: drone the next lower string under the fretted note; double stops and drones
  together (a Mandolin Cafe thread, not saved: the page gives no text to the saver).
- Double stops in thirds of the scale; the chop chord from the middle two notes of a chord shape
  ([polska-mandozine-double-stops](../web/polska-mandozine-double-stops.txt)).
- A polska lesson arranges the tune with added double stops ([polska-mandosecrets-juringius](../web/polska-mandosecrets-juringius.txt)).
- Nothing found supports our chorus mandolin's running 16ths (`agagagagagag`) as a polska backing.

What the engine lacks for these: a drone (the key's 1 and 5 held under every chord), a two-note
voicing (a chord's bottom two or top two notes), and the polska's triplet division of the beat.

## 3c. Why the folk band sounded mechanical, and the sound fixes (2026-12-19, Task 120)

The user: the guitar and accordion "sound mechanical, machine like"; the double bass sounds
acoustic. Causes found and the fix for each:
- One General MIDI preset per instrument (GeneralUser GS), the same sample at every strength. Now
  recorded instruments, both CC0: the Meta Open Sound steel-string guitar
  ([snd-meta-steel-guitar-readme](../web/snd-meta-steel-guitar-readme.txt): six strings sampled
  chromatically; pick the string a player would use) and the FreePats Hohner button accordion
  ([snd-freepats-accordion](../web/snd-freepats-accordion.txt)). One layer each: the loudness comes
  from the patterns' velocities (the user's call: no velocity-layer samples).
- Every note exactly on the grid and at the pattern's exact velocity: the dance band never applied
  humanize. Now a style may set `human`: each onset a little late (Polska: up to 0.025 beats, about
  14 ms) and 8 % louder or softer, a strum's strings together. Practitioners: humanize sparingly,
  just off the grid ([snd-samplefocus-naturally-played](../web/snd-samplefocus-naturally-played.txt);
  the machine-gun effect: [snd-musicradar-round-robin](../web/snd-musicradar-round-robin.txt)).
- Even beats where a polska's are uneven. Measured in the Melodic Beat dataset (CC0, 1,409 bars):
  beat 1 0.287, beat 2 0.368, beat 3 0.344 of the bar; Polska plays half of that shift
  (theory-book feel.yaml polska-beats).
- A block chord with every string at once and cut short. Now strummed (low string first on the
  beat, up off it) and left to ring.
- Mixing, as engineers say for acoustic folk: a high-pass under the fundamental, a little less
  boom, a touch of air, polite slow-attack compression, a small room, less reverb rather than
  more ([snd-sos-mix-eastern-folk](../web/snd-sos-mix-eastern-folk.txt),
  [snd-izotope-mix-acoustic-guitar](../web/snd-izotope-mix-acoustic-guitar.txt)).
- Väsen's sound in reviews: the guitar "spreads out under the other two like a sheet of felt"
  ([vasen-popmatters-street](../web/vasen-popmatters-street.txt)); the drone strings' buzz is the
  character, a chamber-music feel ([vasen-rootsworld-duo](../web/vasen-rootsworld-duo.txt)). Antti
  Paalanen: the acoustic accordion's raw, earthy power with heavy, repeated rhythms
  ([accordion-musicfinland-paalanen](../web/accordion-musicfinland-paalanen.txt)). No engineer's
  notes on Väsen's or Kalaniemi's recordings were found.
- No free, properly licensed mandolin multisample was found (searched sfz collections, FreePats,
  VCSL, Freesound CC0); the mandolin stays the GeneralUser GS one.

## 3d. A guitar from one take that does not sound plastic (2026-12-19, Tasks 123, 124)

The guitar still sounded plastic after the recorded samples (Task 120). What the sources say and
what we did:

- Strums built from single notes rarely sound real; libraries record whole strums or chord
  shapes ([snd-freesound-strum-note](../web/snd-freesound-strum-note.txt); Strummed Acoustic recorded
  fifths and sequenced the rest, [snd-sos-sampling-acoustic-guitar](../web/snd-sos-sampling-acoustic-guitar.txt)).
  We keep single notes but play them as a hand does: guitar shapes, a down and up strum with
  per-string timing, the next strum choking the strings (Task 123, voicing.yaml `guitar`).
- Brightness must follow strength: "a low-pass filter too", velocity-controlled
  ([snd-sos-virtual-instruments](../web/snd-sos-virtual-instruments.txt)); the Meta layers differ
  by attack brightness, not level ([snd-meta-steel-guitar-readme](../web/snd-meta-steel-guitar-readme.txt)).
  Built: a soft note is darker (lib/audio/acoustic.ts).
- One take repeats: the substitute for round robin is "a tiny amount of random pitch-shift to
  successive samples" (snd-sos-virtual-instruments). Built: ±4 cents per note.
- Low strings go sharp when hit hard (snd-sos-sampling-acoustic-guitar). Built: up to 7 cents at
  the start, settling in 80 ms.
- A recorded acoustic guitar has a stereo image from two mic spots and "wraps around" a vocal
  (snd-sos-sampling-acoustic-guitar). Built: low strings a little left, high a little right (±0.35).
- Not built: sympathetic resonance of the other strings and fret noise at chord changes
  ([snd-ni-picked-nylon](../web/snd-ni-picked-nylon.txt)) need samples we do not have.
- The dev server's /guitar-lab.html turns each part on and off over the arranger's Polska guitar.

## 3e. Real strums measured, and how guitar software does it (2026-12-19, Task 125)

- GuitarSet (Xi et al. 2018, CC BY 4.0, zenodo.org/record/3371780), downloaded to
  sample-crate/measure/guitarset (annotation/ 360 jams; mic/ the mono-mic audio, 657 MB). Its
  singer-songwriter and rock comping, 3806 strums (3+ strings within 90 ms; script:
  measure with the strings' note_midi onsets): a downstroke sweeps a median 24 ms (quartiles
  16, 35); an upstroke is as slow (24 ms; 13, 37); a downstroke strikes 3 strings 42 %, 4 38 %,
  5 14 %, 6 5 %; an upstroke 3 53 %, 4 26 %; the gaps between strings are uneven (4–12 ms).
  All five genres together: 20 ms median. Built: lib/theory/guitar.ts planStrum, the default.
- Damping and speed against the gap to the next strum (Task 130; the same takes, the strings'
  note ends): sweep quartiles stay 16–40 ms in every gap bin (under 150 ms: 17, 25, 35), so
  players do not sweep faster when strumming fast. The strings the next strum hits end at it
  (0.95–1.07 of the gap) while the gap is under 400 ms; the strings it misses ring on (1.5–2.3
  gaps). With 400–700 ms gaps the strings end at about 0.6 of the gap (missed 0.8), over 700 ms
  at 0.43 (0.4): the hand damps halfway. Built: the choke pass in lib/audio/arrange.ts; a sweep
  is at most a quarter of the gap.
- Ample Guitar ([snd-ample-guitar-manual](../web/snd-ample-guitar-manual.txt) § 4.4–4.6, 5.2):
  "after pick strokes string, it takes around 50ms to get the string really vibrating. Ample
  Guitar preserves the moment of the stroke, otherwise it will sound like piano"; controllable
  resonance (body ringing, muted by the hand); fret sound ("without fret sound virtual
  instruments would sound artificially clean"); strum time; mute depth for chops.
  Our sampler starts each sample at its measured onset (half peak − 8 ms, funBand.measureOnset),
  so it cuts the pick stroke: not yet changed (next step 1 in Task 125).
- AAS Strum GS-2 (MusicRadar review) is physical modelling: strings coupled at the bridge, a
  body model, 84 chords assigned to the likely strings. Not tried.

## 4. Irish: reel, jig, polka

What the sources give: the reel is 4/4 felt in 2, the jig 6/8 felt in 2 (search snippets of a tune
book and a course introduction, not saved: treat as general knowledge);
guitar accompaniment is often in DADGAD with bass runs and sliding chords
([folk-oaim-dadgad-accomp](../web/folk-oaim-dadgad-accomp.txt)); the bodhrán is "the essential
percussion accompaniment" ([folk-oaim-bodhran-basics](../web/folk-oaim-bodhran-basics.txt)).
abc2midi's 6/8 default is `fzcfzc`: bass on 1 and 4, chord on 3 and 6
([folk-abc2midi-man](../web/folk-abc2midi-man.txt)).

```
reel  (4/4)  bass 1 . . . 5 . . .  1 . . . 5 . . .   guitar x . x x x . x x ...   (our reading: down, down-up)
jig   (6/8)  bass 1 . . 5 . .                       guitar x . x x . x            (abc2midi plus a down-up-down strum)
```

Weak: no free source gives a strum or bodhrán grid. Before an Irish style ships, find one (a
free lesson with notation, or measure a recording's onsets as we did with GMD). Sounds: open
guitar (steel strings), bouzouki optional, bodhrán (a low frame drum: the 808 kit has nothing
like it; a GeneralUser tom or a new sample).

## 5. Modern folk and indie folk (stomp-clap)

The form matters more than a grid: songs "begin slowly with minimal instrumentation, then build
into an upbeat rhythm ... often punctuated by literal clapping and stomping"
([folk-cbc-stomp-clap](../web/folk-cbc-stomp-clap.txt)); the sounds are "kickdrums, hand-claps,
fast-paced acoustic strumming" and shouted "hey!" backing vocals
([folk-rs-folk-stomp](../web/folk-rs-folk-stomp.txt)). The genre is back (Noah Kahan, Myles Smith),
with a violinist in bands like the Strumbellas (CBC).

Our grid (not from a source; to check by ear):

```
verse    kick (stomp) x . . . . . . . x . . . . . . .   guitar 16ths strummed, quiet
chorus   kick (stomp) x . . . x . . . x . . . x . . .   clap . . . . x . . . . . . . x . . .   guitar 16ths, full
```

That is the dance-pop engine's verse-to-chorus build with acoustic sounds: it fits the demo engine
as it is, plus a strummed guitar and a stomp sample.

## 6. What the engine needs for folk

- Metre per style: the app already plays 3/4 and 4/4 Nordic styles (Pelimannivalssi, Polska,
  Sottiisi, Jenkka in `app/src/lib/styles/nordic.ts`, Task 14); the demo engine is 4/4 only. 6/8
  for jigs is Task 37. The new grids here should be heard next to those existing styles.
- A beat map: unequal beats inside a bar (the polska kinds), as fractions of the bar.
- Strum: a chord's notes spread a few milliseconds (down from low, up from high), and a muted
  chop (very short, quiet, a click of noise).
- Alternating bass with a walk into the next chord in the last beat of a phrase.
- New sounds, with the size budget (M11): steel-string guitar strums and chops, upright bass,
  banjo, mandolin, accordion or harmonium, a frame drum, stomp and clap. GeneralUser GS (already
  accepted) has steel guitar, banjo, accordion, reed organ and acoustic bass to render from, like
  `scripts/render-fun-sounds.py` does. Acoustic sounds forgive less than synths, so these get more
  velocity layers than the fun band.

## 7. Recommendation

Start with bluegrass (the best-sourced grids, 4/4, no new metre) and the stomp-clap folk family
(the dance-pop engine as it is), as a demo family each on the bench. Polska next, with the beat map.
Irish waits for a free grid source.
