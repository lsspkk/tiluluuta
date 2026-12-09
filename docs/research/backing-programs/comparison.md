# Comparison and practical recommendations

**Status: research** (2026-12-08). This comparison follows the individual
[profiles](profiles.md). It compares documented mechanisms—not independently verified sound
quality. None of the candidate styles was played, tested on a phone or cleared for shipping.

## What makes a convincing full band?

| Musical concern | Evidence from the programs | Tiluluuta today / question to test |
| --- | --- | --- |
| **Complementary instruments** | Chordbot combines individual tracks; Yamaha styles can contain separate rhythm, bass, two chord, pad and phrase parts. [Chordbot](../../web/pat-chordbot-home.txt), [JJazzLab](../../web/pat-jjazz-yamaha-guide.txt) | Current arranger emits drums, bass and piano. A second MMA comping part may be merged into the same piano sound. Does the missing instrumental contrast make a style thin? |
| **Chords and voicings** | Impro-Visor describes voice-led chord voicings; JJazzLab's guide labels the source chord and describes different major/minor phrases. [Impro-Visor editor](../../web/pat-improvisor-style-editor.txt), [JJazzLab](../../web/pat-jjazz-extended-guide.txt) | The converter drops MMA voicing and the arranger supplies its own. Does an inversion or changing voice create an audible awkward jump? |
| **Phrasing and expression** | Band-in-a-Box describes durations and selection rules; Cadenza stores note durations and velocities per part. [StyleMaker](../../web/style-biab-substyles.txt), [Cadenza example](../../web/pat-cadenza-modern-pop.txt) | The MMA converter reduces chord/plectrum per-note velocities to a single value and estimates plectrum durations. Does that flatten a guitar-like part? |
| **Variation and structure** | Band-in-a-Box uses weights and masks; JJazzLab supports alternate phrase takes, fills and part-level intensity. [StyleMaker](../../web/style-biab-substyles.txt), [JJazzLab](../../web/pat-jjazz-extended-guide.txt) | We have named verse, chorus, intro and ending grooves, but MMA random sequence selection is dropped. How often do repetitions or transitions sound mechanical? |
| **Sound and mix** | JJazzLab explicitly warns that Yamaha-specialised voices may not sound right on another synth. [Guide](../../web/pat-jjazz-yamaha-guide.txt) | The pattern and the instrument are different variables. A synth-pop arrangement played with acoustic piano and bass is not a fair test of the source's intended sound. |

These are **testable hypotheses**, not established causes of the user's poor experience.

## Idea: agent-created, chord-aware variants

**Status: idea** (2026-12-09, user proposal). An agent researches basic music theory and style
guidelines, writes them in a computer-readable form, and uses them to create complete band
patterns and variations. A musician does **not** have to author the patterns. The human and
child judge the results by ear. This is not yet a format or implementation decision.

### The idea

1. **Theory data:** capture basic, sourced principles in JSON or another agent- and
   computer-readable format: chord tones and qualities, scale and chromatic passing or approach
   notes, possible chord voicings, instrument ranges and useful voice movement. Store context and
   exceptions rather than treating a passing note as always good or bad.
2. **Style guides:** research each genre from web sources. Record the characteristic drum,
   bass and chord rhythms; instruments, pads and background roles; swing, syncopation, energy
   and how the parts fit together. Distinguish rules of thumb from strict requirements.
3. **Agent creates patterns:** use the theory and genre guide, and where appropriate study MMA
   or other legally usable examples, to create complete, coordinated band phrases and several
   variations for common chord movements. The user's example is roughly five verse variations,
   a similar set for chorus and two each for intro and outro; these counts are starting ideas,
   not a requirement or evidence of quality.
4. **Score and select:** evaluate each candidate against theory and the particular style, then
   use its score to help select a pattern appropriate to the current and next chord, section,
   timing and recent choices. Slight weighted randomness makes repeated sections less predictable.
   The proposal allows precomputed scores and/or a small runtime calculation; where the work
   happens is still open.

For example, the agent might create several verse phrases, including a bass approach suited to
**C → F**, and tag or score it for an upward fourth. When the same relationship occurs in
another key, chord-relative notes allow a suitable transposition. A general fallback covers
other transitions and the final chord. The band parts must be compatible with each other, not
scored in isolation. Chord quality, duration, available instruments and section boundaries
matter too; a song's key is not always unambiguous.

Scores are useful filters and preferences, **not objective measures of musical quality**.
Deliberate dissonance, repetition or an unconventional rhythm may be right for a genre.
Listen on a phone with the user and child, compare against the existing library, and revise the
rules and patterns based on what actually sounds good. Research and test one style first, not an
entire theory system at once. No new UI is implied.

### Related approaches and saved sources

- [Band-in-a-Box StyleMaker](../../web/style-biab-substyles.txt): eligibility masks for chord
  type and interval to the next chord, weighted alternatives, and bass approaches. This is
  prior art for selection, not a source of licensed patterns.
- [Impro-Visor editor help](../../web/pat-improvisor-style-editor.txt): weighted patterns, bass
  approaches and algorithmic chord voice leading. Its examples are useful to study; check each
  pattern's provenance before reuse.
- [JJazzLab extended styles](../../web/pat-jjazz-extended-guide.txt): multiple source phrases
  and weighted selection; that page does not document next-chord-based selection.
- [MMA notes](../repos/mma.md) and [shipped source record](../../patterns/sources.md): existing
  chord-relative grooves, variants and selected GPL-compatible sources.
- [Kick and bass guidance](../../web/fun-musicradar-kick-bass.txt) and
  [disco arrangement guidance](../../web/fun-ni-disco.txt): examples of genre and
  instrument-interaction research, not files to copy.
- Existing project research: [dance-pop](../fun-dance-pop.md),
  [dance-pop patterns](../fun-patterns.md) and [folk patterns](../folk-patterns.md).

Keep sources and licence/provenance alongside derived rules and each created pattern. Public
access to an article, MIDI file or commercial style does not permit copying its expression or
data. Follow the [project licence policy](../README.md#licence-policy) and record shipped
patterns in [sources](../../patterns/sources.md).

[Roland's FP-50 page](../../web/arr-roland-fp50.txt) describes real-time chord recognition,
90 rhythms and two variations per style. The [FP-E50 page](../../web/arr-roland-fp-e50.txt)
describes professional-composer-created styles and chord-driven accompaniment. Neither page
discloses the precise pattern, bass-generation or voicing algorithms, and the number of exposed
variations does not establish how many internal phrases a style contains.

## Candidate routes, compared

| Route | Full-band material | Practical upside | Risk / work before use |
| --- | --- | --- | --- |
| **Improve existing MMA path** | Already-shipped GPL-compatible selected grooves, several sections. | Strongest baseline; avoids starting over and can isolate conversion losses. | Some original sounds/roles are absent, source features dropped, and the remaining groove may still not suit the genre. |
| **Impro-Visor** | Bass, chords and drums in concrete style files; weighted rules. | Good open reference for musician-authored chord-aware patterns and voicing. | Check rights of each example; translate rules faithfully; find or author suitable sections; test modern-pop relevance. |
| **JJazzLab** | Full-band rhythm engines, Yamaha-format styles and jjSwing. | Strong authoring and arrangement documentation; multiple coordinated parts. | Usable library rights not established; Yamaha dependencies and synth-specific details complicate reuse. |
| **Cadenza** | Explicit multi-part sections; Modern Pop example includes synth roles. | Directly relevant to the desired electronic band; editable data is easy to inspect. | One-bar examples aren't proof of quality; source/rights clearance, adaptation, sound support and playback fidelity still needed. |
| **Accompy TypeScript** | Built-in drums, bass and piano; MIT code and licence notice. | Browser-oriented, small inspectable full-band reference; styles include several common genres. | Documented lack of fills, continuity and voice leading; no evidence it improves quality; verify pattern provenance. |
| **Original licensed musician-created styles** | Whatever a musician writes and records for the brief. | Can target the child's preferred sound and include coordinated sections from the start. | Requires a musician, rights agreement and actual listening; our app must support the instruments and expression. |
| **Commercial apps and RealTracks** | High-end commercial reference workflows; RealTracks use audio phrases. | Useful for understanding the sound and arrangement goal. | Proprietary material isn't cleared to redistribute. Audio phrases require a different engine and recording rights. |

The [Groove2Groove data](../../web/pat-groove2groove-details.txt) contains full-band examples
but is CC-BY-NC and excluded by project policy. Free access to it is not permission to ship it.

## Software, documentation and source availability

The links below distinguish **documentation**, **software source** and **example style data**.
Saved `.txt` pages are local, git-ignored snapshots; their headers and the
[web index](../../web/INDEX.md) identify the original URLs. A source repository being open does
not establish that every pattern or sample it can play is licensed for redistribution.

| Program | Documentation already saved | Source code / style data |
| --- | --- | --- |
| **Band-in-a-Box** | [StyleMaker manual](../../web/style-biab-substyles.txt): recording patterns, masks, weights and bass macros; [RealTracks overview](../../web/pat-biab-realtracks.txt). | Proprietary program; no source for its arranger was found in this research. Its style and recording data are not cleared for our use. |
| **iReal Pro** | [Player guide](../../web/ireal-about-player.txt): how its band follows charts. | Proprietary program; no source for its backing engine was found. Third-party chart parsers, including the iReal input in [Accompy](../../web/pat-accompy-readme.txt), are not its accompaniment engine. |
| **Chordbot** | [Product overview](../../web/pat-chordbot-home.txt) and [app listing](../../web/chord-chordbot-appstore.txt): instrument tracks, sections and voicings. | Proprietary program; no source or technical pattern-format documentation was found in the material examined. |
| **Roland FP-50 / FP-E50** | [FP-50](../../web/arr-roland-fp50.txt) and [FP-E50](../../web/arr-roland-fp-e50.txt) product descriptions. | Proprietary firmware; internal arranger source and detailed pattern-generation algorithms were not found in the material examined. |
| **MMA** | [Local study](../repos/mma.md): groove syntax, track settings and source commit. | [MMA repository](https://github.com/infojunkie/mma); [local clone](../../../research/repos/mma/) and [our converter](../../../scripts/mma-groove.mjs). Shipped examples and licences are recorded in [pattern sources](../../patterns/sources.md). |
| **Impro-Visor** | [Editor source with embedded pattern help](../../web/pat-improvisor-style-editor.txt): bass rules, percussion, voicings and weights. | [Impro-Visor repository](https://github.com/Impro-Visor/Impro-Visor); saved [funk](../../web/pat-improvisor-funk.txt) and [bossa](../../web/pat-improvisor-bossa.txt) style examples; [program licence notice](../../web/pat-improvisor-copying.txt). Individual style provenance remains to check. |
| **JJazzLab** | [Project overview](../../web/pat-jjazzlab-readme.txt), [Yamaha-style guide](../../web/pat-jjazz-yamaha-guide.txt), [extended-format guide](../../web/pat-jjazz-extended-guide.txt), [jjSwing guide](../../web/pat-jjazz-swing-guide.txt). | [JJazzLab repository](https://github.com/jjazzboss/JJazzLab) includes the YamJJazz and jjSwing engines; the project overview links its developer guide and toolkit. Third-party Yamaha styles need independent rights checks. |
| **Cadenza** | [Project overview](../../web/pat-cadenza-readme.txt), [conversion guide](../../web/pat-cadenza-style-conversion.txt) and [transposition study](../../web/pat-cadenza-transposition.txt), which reports limitations and project findings. | [Cadenza repository](https://github.com/lovewave02/Cadenza); saved [Modern Pop style](../../web/pat-cadenza-modern-pop.txt). Confirm each example's authorship and licence before reuse. |
| **Accompy** | [Project overview](../../web/pat-accompy-readme.txt) and [TypeScript API guide](../../web/pat-accompy-ts-readme.txt). | [Accompy repository](https://github.com/thorwhalen/accompy); saved [TypeScript pattern registry](../../web/pat-accompy-ts-patterns.txt) and [MIT licence](../../web/pat-accompy-ts-license.txt). Check the provenance of any pattern before adaptation. |

“Not found” refers to the sources investigated, not proof that no documentation or implementation
exists. Consult the [individual profiles](profiles.md) for what each source actually establishes.

## The best next experiment

Start with **one** style the child actually wants, rather than importing a library:

1. Pick a representative dance-pop groove already in the app. Keep its exact source groove,
   version and four section names; include a progression with major, minor and seventh chords.
2. Compare the **original MMA output** and the **converted output** on the same chart, tempo,
   meter and sections. Use the same instruments, mix and playback path where technically
   possible; record any unavoidable differences. Running MMA from a research clone is not
   allowed: a separate throwaway rendering test needs the user's approval.
3. If feasible, run a second comparison of the **same notes with different appropriate
   instruments**. This separates sound choice from note/arrangement changes. Don't claim a
   controlled comparison when instruments, voicings or mixes differ.
4. Have the user and child listen on a phone, preferably without source names. Record whether
   each version sounds like a band, supports playing along, has smooth chord changes and
   interesting verse/chorus transitions. Repeat on another chord sequence and key.
5. In parallel only as research, seek permission and authorship confirmation for one relevant
   Cadenza and one Impro-Visor style. Do not copy their notes into the app before clearance.

**Decision after listening:**

- If original MMA is good but converted MMA is weak: address the most audible conversion loss.
- If both are weak with the same sound: compare a legally cleared, complete alternative or an
  original musician-written arrangement.
- If the same notes sound much better with different instruments: prioritise the instrument and
  mix work already planned, not a wholesale pattern-engine replacement.

Then propose one small, phone-testable task. Don't replace a library or change licences based
only on this document. Coordinate with [Tasks 48–50](../../todo.md), which already cover the
desired dance-pop style, sources and sounds.

## What is still unknown

- Which of these alternatives the user actually likes, and whether a child prefers it.
- Whether any specific Impro-Visor or Cadenza example is original and licensed for this use.
- Whether a freely redistributable, musician-made **complete** modern-pop library exists at the
  needed quality. GitHub search and selected primary documentation cannot establish absence.
- Proprietary iReal Pro and Chordbot pattern internals; public descriptions don't disclose them.
- Phone CPU, audio download size and performance of any future multi-instrument arrangement.
