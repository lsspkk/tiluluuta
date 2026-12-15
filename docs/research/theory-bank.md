# The theory bank: what the theory says and how programs write it down (Task 82)

Status: research (2026-12-11). The user: "go research the music theory, and also research how it
should be represented in computer form … voicings, passing tones, pop hooks, smooth harmonic
changes, different swings and grooves … json or yaml … we need a solid theory layer". Decides the
contents and the shape of the theory bank; the format itself is in
[../patterns/theory-bank-format.md](../patterns/theory-bank-format.md). Memory: theory-per-role.

In one screen: programs that make good accompaniment write theory as data in three separate layers.
1. **Roles:** what kind of note, such as bass note, chord tone, scale tone or approach.
2. **Contour:** which way the line moves and by how far.
3. **Rhythm and feel:** where the notes fall, swing amounts and accents.

Impro-Visor does exactly this ([repos/improvisor.md](repos/improvisor.md)). A bass rule is
`B4 S4 C4 A4` with a weight, and a melody brick is `(slope 2 5 C8 C8 L8)`: rise 2–5 semitones over
chord and colour tones. Our lane strings mix all three layers into one string, which is why
variations collapse into each other. The bank keeps the layers apart and gives every rule a
weight, measured from data where we can.

## 1. What the theory says, by topic

### Bass

| Rule | Source | Strength |
| ---- | ------ | -------- |
| The root on the downbeat of each chord, locked with the kick | [pat-musicradar-program-bassline](../web/pat-musicradar-program-bassline.txt), [pat-ni-write-bassline](../web/pat-ni-write-bassline.txt) | POP909 piano LH: root on beat 1 in 82–84% of bars ([accompaniment-data.md](accompaniment-data.md)) |
| Fill between roots with notes of the key's parent scale (a passing tone fills a gap by step, same direction) | musicradar step 10; [theory-omt-embellishing-tones](../web/theory-omt-embellishing-tones.txt) | the rule behind `P` (built, `lib/theory/passing.ts`) |
| Chord tones: root, 3rd, 5th, octave; "no roots" lines on 5th and 3rd | [bass-musicradar-root-notes](../web/bass-musicradar-root-notes.txt) | |
| Octave jumps and the 7th under the octave (disco) | ni-write-bassline step 5, musicradar step 12 | |
| Chromatic approach a half step into the next root | [bass-yamaha-walking](../web/bass-yamaha-walking.txt), [bass-guitarworld-walking-approach](../web/bass-guitarworld-walking-approach.txt) | swing: about 31% of changes (JJazzLab lines); pop piano: under 3% |
| Dead notes, short notes for bounce (disco, funk) | musicradar step 8, [pat-splice-basslines](../web/pat-splice-basslines.txt) | |
| Syncopation: dotted 8ths that "take the stress off the beat"; 3-3-2 (cumbia, reggaeton) | ni-write-bassline step 3, splice | |
| Two-feel (half notes on 1 and 3) against walking quarters | [swing-pwj-two-feel](../web/swing-pwj-two-feel.txt) | |

Measured from POP909 (909 pop songs; the piano's left hand, MIDI ≤ 52) with
`node scripts/pop909-lines.mjs`, pitch and rhythm together:

| Question | Result |
| -------- | ------ |
| A dotted quarter, then an 8th: the same note? | 24.1% (octave 6.7%, step 7.8%, other 61.4%); a quarter then a quarter: 30.9% |
| Quarter to quarter, in semitones | repeat 33.5%, −7 11.4%, +7 8.5%, +5 8.2%, −2 6.1%, −5 5.9%, +2 4.3% |
| A bar holding one chord from the root: beats 3 and 4 | nothing 50.0%, root then nothing 33.0%, root root 5.3%, root 5th 3.1%; "3 2" practically never |
| Commonest one-bar lines | `0:R` 22.2%, `0:R 8:R` 9.7%, `0:R 2:5` 7.9%, `0:R 2:5 8:R 10:5` 2.4% |
| The last note before a change of root | own root (leap) 28.9%, own fifth (leap) 28.4%, step in turning direction 17.7%, the next root early 16.5%, passing (step, same direction) 3.6% |

The user's two rules are not in POP909: "a dotted quarter and the 8th after it are the same
tone" and "on a held chord after C, the last two quarters are E and D". POP909's left hand is a
pianist's (root, fifth, octave), not a bass player's. Both rules sound like electric-bass practice.
They should be tested on real bass tracks: Slakh2100 / Lakh MIDI
([data-slakh2100](../web/data-slakh2100.txt): 2100 songs with bass, piano, guitar and drums, CC BY
4.0; the Lakh MIDI files themselves were scraped from the web, so measure only). That is Task 83.
Until then, the bank holds them as the user's rules, with the source "the user".

### Chords: voicings and voice leading

| Rule | Source |
| ---- | ------ |
| The ear hears the top notes as a melody; invert chords so the top line moves little | [pat-attack-disco-chords](../web/pat-attack-disco-chords.txt) |
| Common tones held, the other voices by the shortest way | [vl-berklee-voice-leading](../web/vl-berklee-voice-leading.txt), [vl-wiki-voice-leading](../web/vl-wiki-voice-leading.txt) |
| Motion types between two voices: parallel, similar, contrary, oblique; no parallel fifths or octaves (classical, optional in pop) | [lib-music21-voiceleading](../web/lib-music21-voiceleading.txt) |
| Spacing: at most an octave between neighbouring upper voices; no doubled leading tone or 7th | [theory-omt-chords-satb](../web/theory-omt-chords-satb.txt) (CC BY-NC-SA: rules only, no text copied) |
| Jazz comping: shell voicings (root or 3rd and 7th), rootless voicings, Charleston and anticipation rhythms | [comp-pianowithjonny-guide](../web/comp-pianowithjonny-guide.txt) |
| Voicing templates as data: tonal's voicing dictionary and `Voicing.sequence` (exact smoothest path) | [theory-libraries.md](theory-libraries.md) |

What we learned from the showcase (2026-12-11): five motion rules over three close triad inversions
mostly give the same chord. That's 4 of 5 for C → G. A rule must make the options differ. The
choice that always differs is **which chord tone is on top**: root, 3rd or 5th. That is one
voicing per choice, and "keep the top note" picks the common tone when there is one. Contrary,
similar and oblique then describe the top voice against the bass.

### Harmony: chord changes

| Fact | Source |
| ---- | ------ |
| I–V–vi–IV is the commonest four-chord progression; IV and V are used as often as I; vi next, then a large drop | [harm-hooktheory-1300-songs](../web/harm-hooktheory-1300-songs.txt) |
| The biggest progressions of 2020 | [fun-mik-progressions-2020](../web/fun-mik-progressions-2020.txt) |
| A change is named by degrees in the key (V-I, vi-IV); a minor key counts from its relative major | built: `lib/styles/pick.ts` Step |

The bank lists the changes with a "common" weight from these sources. Each role gets its rules
per change (bass into V-I, the chords' top voice into V-I).

### Hooks and repetition

| Fact | Source |
| ---- | ------ |
| Verse and chorus may have the same melody, set apart by energy: denser instruments, harder beats | [fun-musicradar-max-martin](../web/fun-musicradar-max-martin.txt) |
| One new element at a time; a busy rhythm in one part pairs with a plain one in another ("sweet and salt") | max-martin, [fun-americansongwriter-melodic-math](../web/fun-americansongwriter-melodic-math.txt) |
| Phrase shapes over 4 bars: ABBA, AABA, AABC, ABCA | [bass-notreble-connecting-chords](../web/bass-notreble-connecting-chords.txt) |

For an accompaniment, a hook is a short motif (a riff, an arpeggio figure, a bass fill) repeated
in a phrase shape. It varies one element at a time: the last bar of four, the register, or one
note. In the bank this is a **phrase** rule: which motif plays in bars 1–4 (A A A B), and what
the B variant changes.

### Swing, grooves and feel

| Fact | Source |
| ---- | ------ |
| Jazz drummers' swing ratio falls with tempo: about 3.5:1 slow, 1:1 fast; 2:1 (triplet) only around one tempo; listeners prefer the same | [swing-friberg-ratio-tempo](../web/swing-friberg-ratio-tempo.txt) |
| Drum-machine 16th swing: 50% straight; 54% loosens without sounding swung; 58, 62, 66% (about a triplet), 71%; only the even 16ths move | [swing-attack-daw-swing](../web/swing-attack-daw-swing.txt) |
| Swing drums: ride "ding ding-a", hi-hat on 2 and 4, a feathered kick | [swing-instrumentalist-drumset](../web/swing-instrumentalist-drumset.txt) |
| Velocities and ghost notes per 16th, measured from the Groove MIDI Dataset | [fun-patterns.md](fun-patterns.md) § 2, `scripts/gmd-grid.mjs` |

So swing is a curve, not one number: the ratio as a function of tempo per style, and a separate
16th swing percentage for chillhop and house. Accents and ghost notes come from a velocity
template per 16th of the bar (the GMD statistics).

## 2. How programs represent it

| Program | Representation | What we take |
| ------- | -------------- | ------------ |
| Impro-Visor ([repos/improvisor.md](repos/improvisor.md)) | Style rules per role: `(bass-pattern (rules B4 S4 C4 V90 A4)(weight 10))`: role letters with durations, velocity marks, a weight. Melody grammar: `(slope min max ROLE DUR …)` bricks, probabilistic rules with weights. | **Roles × durations × weights, and contour as interval ranges.** The core of the bank. |
| JJazzLab ([repos/jjazzlab.md](repos/jjazzlab.md)) | Recorded phrases tagged by chord type and position, picked by a tiler | Masks by chord change and position (built in pick.ts) |
| MMA ([repos/mma.md](repos/mma.md)) | Text grooves: sequences per track, `Voicing` modes (OPTIMAL, DROP2, …), RTime / RVolume / RSkip humanising | Voicing modes as names; humanising as numbers |
| tonal ([repos/tonal.md](repos/tonal.md)) | Data dictionaries: chord types as intervals, scales, voicing templates; functions over them | Scales, chord kinds and voicing templates as plain lists |
| Strudel ([repos/strudel.md](repos/strudel.md)) | Mini-notation strings for rhythm ("x ~ x [x x]") | Our lane strings stay for rhythm only |
| Drum machines and DAWs | Swing as one percentage of the 16th pair; groove templates = timing and velocity offsets per grid step | `swing: {unit: 16, percent: 58}`; velocity templates |
| Hooktheory | Songs as Roman numerals and melody as scale degrees, key-free | Changes and motifs in degrees, never in absolute notes |

Chosen shape: YAML files under `app/src/lib/theory/bank/` (one per topic: scales, chords,
voicings, bass, chords-rules, rhythm, feel, phrases), loaded and checked by a small interpreter
in `lib/theory/`. A style names rules by id with weights per part and chord change. The world
page's sliders set those weights, and the export is just ids and weights. Details:
[../patterns/theory-bank-format.md](../patterns/theory-bank-format.md).

## 3. Harmonizing, measured (2026-12-11)

`node scripts/pop909-harmony.mjs` over POP909's chord annotations (909 songs, 108 888 chords):

| Topic | Result | Book entry |
| ----- | ------ | ---------- |
| Chord colours | maj 49.7%, min 31.2%, sus2 5.1%, m7 4.5%, maj7 2.8%, sus4 2.5%, 7 1.4% | pitch.yaml chords |
| Inversions | 9.9% of chords; 29% step into the next chord's bass, 20% walk down by step through (I V/3 vi alone 5.7%) | harmony.yaml inversions ([harm-hooktheory-inversions](../web/harm-hooktheory-inversions.txt)) |
| Suspensions | 8.6% of chords; 39% resolve on the same root (Isus2 I, VIsus2 vi, Vsus4 V), 57% move on | voicing.yaml suspensions ([harm-hooktheory-suspended](../web/harm-hooktheory-suspended.txt)) |
| Changes | V-I 8.6, IV-V 6.9, ii-V 4.6, V-vi 4.5, vi-IV 4.2, iii-vi 4.0 % … | harmony.yaml changes |
| Secondary dominants | 4.8% of changes; III → vi by far the first, then II → V, VI → ii | harmony.yaml passing-chords ([harm-wiki-secondary-chord](../web/harm-wiki-secondary-chord.txt)) |
| Borrowed chords | 3.1% of chords; ♭VII, ♭VI, iv | harmony.yaml borrowed |

Not measurable from chord labels, taken from the saved pages:
- Line clichés: [harm-jazzpianosite-line-cliches](../web/harm-jazzpianosite-line-cliches.txt).
- Tendency tones: [harm-omt-tendency-tones](../web/harm-omt-tendency-tones.txt), [harm-milne-dominant-seventh](../web/harm-milne-dominant-seventh.txt).
- Pedal points: [harm-landr-pedal-point](../web/harm-landr-pedal-point.txt), [harm-hooktheory-pedal](../web/harm-hooktheory-pedal.txt).
- Lo-fi colours: [harm-splice-lofi-chords](../web/harm-splice-lofi-chords.txt), [harm-ni-lofi-chords](../web/harm-ni-lofi-chords.txt).
