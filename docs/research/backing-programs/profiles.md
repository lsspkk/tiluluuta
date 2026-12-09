# Program profiles: how musicians make styles

**Status: research** (2026-12-08). Sources are saved snapshots; follow their URL headers for the
originals. Descriptions of programs are sourced; implications for Tiluluuta are analysis. No
candidate was auditioned or approved for distribution.

## 1. Band-in-a-Box

**In one sentence:** a commercial arranger with both MIDI styles made from instrument patterns
and chord-following recorded audio phrases.

### Musician workflow and pattern model

The [StyleMaker manual](../../web/style-biab-substyles.txt) describes recording patterns for
drums, bass, piano, guitar and strings. Pitched patterns are recorded against a C7 reference;
the program uses them for other chords. An author sets A/B substyles, pattern lengths and
relative weights. Masks restrict when a pattern may play, including chord duration or type,
position in the bar, and relationship to the next chord.

Drum patterns are one bar, with separate A, B and fill rows; patterns can be chained. Pitched
patterns are selected partly by chord duration. The manual describes a post-fill crash example:
the important idea is that a transition is authored as a **musical event**, not simply a random
bar. A is commonly relaxed, B more energetic.

[RealTracks](../../web/pat-biab-realtracks.txt) are a different material: the vendor describes
1–8 bar instrumental **recordings** that follow the entered progression. It does not expose
enough here to replicate the actual selection and audio-processing system.

### Rights and takeaway

Use the public manual to understand principles; its built-in styles and recordings are not
cleared as assets for Tiluluuta. A strong full-band style is a coordinated family of phrases,
not merely one loop per instrument. Audio phrases could be a separate future route, with very
different sample, storage and rights requirements.

## 2. iReal Pro

**In one sentence:** a commercial practice app that turns a chord chart into a small band.

The [official player guide](../../web/ireal-about-player.txt) says the accompaniment follows the
chart and song form, using piano or guitar, bass and drums, with jazz, Latin and pop styles and
additional paid styles. Users control the mix. This is a useful reference for an uncomplicated
practice experience.

**Unknown:** the source examined does not specify whether its instrument parts are MIDI loops,
generated rules or another representation; nor does it document an authoring workflow for its
built-in patterns. A compatible iReal **chart parser** is not a copy of the backing engine or
library. Its shipped material is not a source for our app.

## 3. Chordbot

**In one sentence:** a commercial chord-progression app where an arrangement is a combination
of dynamic instrument tracks.

The [official overview](../../web/pat-chordbot-home.txt) describes over 70 presets made from
over 400 mixable instrument tracks, automatic or manual inversion choice, and MIDI export.
The [product listing](../../web/chord-chordbot-appstore.txt) says repeatable sections can use
different arrangements. A musician selects and balances complementary piano, guitar, synth,
bass and drum parts rather than choosing a drum beat alone.

**Unknown:** no public developer specification or pattern-authoring internals were found in the
sources examined. Exporting MIDI is for making music; it does not by itself grant permission to
extract and redistribute the app's tracks. The actionable idea is **coordinated, mixable roles
and smooth chord movement**, not copying the content.

## 4. MMA and the current Tiluluuta pipeline

**In one sentence:** MMA defines chord-relative musical tracks and groove snapshots; Tiluluuta
converts a selected subset into its own event format.

The existing [MMA study](../repos/mma.md) describes drum, bass, chord, walking, arpeggio and
plectrum tracks, sequences, swing, articulation and groove snapshots. The selected
[source record](../../patterns/sources.md) documents the shipped grooves and their origin.

**What we actually retain or simplify**, as read in the current
[converter](../../../scripts/mma-groove.mjs) and [arranger](../../../app/src/lib/audio/arrange.ts):

- The converter picks named verse, chorus, intro and ending grooves; retains per-track timing,
  dynamics and some humanising. The arranger generates drums, bass and piano events.
- It does **not** retain MMA voice, voicing or random sequence selection and skips certain
  tracks. It selects a primary chord/plectrum track, and may merge a second into piano only
  where the first is not already playing. Chord and plectrum event parsing reduces per-note
  velocities to one maximum; plectrum durations are inferred until the next strum.
- The arranger uses the app's piano voicing rather than MMA's original voicing; arpeggios also
  play through piano. Bass and piano notes are split at chord changes. These are deliberate
  adaptations, not proof of bugs.

**Musical implication:** timbre, strum detail, independent parts and voicing can change even if
the beat survives. These are plausible causes of a thin or repetitive result, **not an
established diagnosis**. Compare the same groove before and after conversion before deciding
which change matters. The current [groove model](../../../app/src/lib/styles/groove.ts) contains
drums, bass, walk, piano and arpeggio roles and section variants, rather than a general
multi-instrument phrase model.

## 5. Impro-Visor

**In one sentence:** a jazz-oriented arranger whose editor lets a musician author weighted
chord-relative bass, percussion and chord rules.

### How styles are written

The editor's [embedded help](../../web/pat-improvisor-style-editor.txt) is in its public source.
It explains that a musician creates patterns of different durations, assigns weights, previews
them, and controls bass/chord ranges, voicing and separate accompaniment swing. Its advice is to
have patterns matching common chord durations and short fallback patterns for unusual lengths.

Bass rules can select a chord root, chord or scale tone, a specified scale degree or an approach
to the next chord. Chord rules specify rhythmic strikes and rests; the help says a voice-leading
algorithm chooses voicings. Percussion patterns contain separate drum lines. The editor also
describes extracting multiple candidate rules from a MIDI performance, clustering similar ones
and allowing the musician to select representatives. This is a conversion workflow, **not**
permission to extract someone else's music for redistribution.

The saved [funk](../../web/pat-improvisor-funk.txt) and
[bossa](../../web/pat-improvisor-bossa.txt) files contain bass, drums and chords with weighted
alternatives. They demonstrate the format; they have not been heard or cleared. The program's
[notice](../../web/pat-improvisor-copying.txt) says GPL-2.0-or-later; check the origin and rights
of every chosen style separately, especially names referring to existing songs or performers.

**For Tiluluuta:** its musician-editable rules, voice leading and pattern selection are good
study material. A faithful conversion needs more than translating one pattern per role; section
intro/ending availability and compatibility with our chord vocabulary remain to be verified.

## 6. JJazzLab

**In one sentence:** an open backing-track program with interchangeable rhythm engines and
strong documentation for editing arranger-style phrases.

The [program](../../web/pat-jjazzlab-readme.txt) generates a full band. Its
[Yamaha-style guide](../../web/pat-jjazz-yamaha-guide.txt) describes separate rhythm, bass, two
chord, pad and phrase channels; Main A–D variations, intros, endings and fills. Some intros and
endings encode fixed chord sequences: not every phrase can be freely driven by every chart.
The guide also warns that certain Yamaha voices and MIDI features don't transfer faithfully to
other synths. A file sounding good on its original keyboard is not proof it will sound good here.

### The musician's editing workflow

The [extended-style guide](../../web/pat-jjazz-extended-guide.txt) describes creating an
extension from a base style, opening the result in a MIDI editor and editing phrases against the
labelled source chord. It supports complexity levels and alternate takes; alternate phrases for a
variation must be provided consistently across its tracks. The engine can choose among them.
Crucially, an extension **depends on the base Yamaha file**; it is not a free replacement for it.

The [song-structure guide](../../web/pat-jjazz-structure-guide.txt) describes per-part
variation, intensity, fill, mute and custom phrase controls. The separate
[jjSwing guide](../../web/pat-jjazz-swing-guide.txt) describes walking-bass and drum variations;
it is jazz-focused and tied to the intended synth, not evidence of a modern dance-pop library.

**Rights:** the README identifies the software as LGPL 2.1; that says nothing about the licence
or provenance of each Yamaha or community style. Identify and clear original content
independently. The user guide is valuable even if no bundled style is reusable.

## 7. Cadenza

**In one sentence:** an open arranger with editable JSON sections and chord-relative note roles,
plus a separate converter for MIDI/Yamaha styles.

The [README](../../web/pat-cadenza-readme.txt) describes a piano-roll style editor, section
controls and chord-following multi-instrument playback. Its
[Modern Pop style](../../web/pat-cadenza-modern-pop.txt) concretely has one-bar intro, main A,
main B and ending sections, with drums, synth bass, pad and pluck in the main sections. Notes
carry timing, duration, velocity and roles such as chord root, third and fifth; drums use
absolute pitches. It is a useful *example*, not proof of a large or high-quality library.

The separate [conversion guide](../../web/pat-cadenza-style-conversion.txt) describes a
heuristic converter: it assumes a C-major source, maps selected pitch classes to chord roles,
and leaves other notes absolute. Its stated limitations include ignoring Yamaha CASM
transposition information and assuming 4/4. The project also describes a more capable
playback transposer and its remaining uncertainties in its
[fidelity study](../../web/pat-cadenza-transposition.txt). Do not conflate this converter with
the live engine, or treat either document's fidelity claims as independent verification.

The program says GPLv3; the inspected documents don't establish the specific origin and rights of
each factory style. Clarify its original authorship and licence with its author, including the
implications of GPLv3-only material, before reuse. Sample names referring to artists or songs are
not proof that those files are original.

## 8. Accompy

**In one sentence:** an MIT-licensed chord-chart accompaniment project with built-in full-band
patterns and a TypeScript note-event generator; inspired by iReal, not a reconstruction of it.

The [project README](../../web/pat-accompy-readme.txt) lists drum, bass and piano patterns for
swing, bossa, rock, funk, ballad, Latin, waltz and blues. Python can use its own patterns or
MMA; iReal URLs are chart input, not iReal's accompaniment styles. Its
[TypeScript documentation](../../web/pat-accompy-ts-readme.txt) emits browser-friendly note
events without sound and lists the same built-in style families.

The TypeScript version explicitly says it is deterministic and stateless across chords, with
**no walking-line continuity, voice leading or fills**. Its
[pattern registry](../../web/pat-accompy-ts-patterns.txt) selects the first matching drum pattern
and first bass and comping patterns. This is a clear, small reference implementation—not evidence
of more realistic or varied styles than MMA. It is not a ready-made modern dance-pop library.

The [TypeScript licence](../../web/pat-accompy-ts-license.txt) is MIT with notice preservation.
Before adapting a specific pattern, verify its origin and the generated data's provenance as
well as the licence. No code, data or dependency has been imported.
