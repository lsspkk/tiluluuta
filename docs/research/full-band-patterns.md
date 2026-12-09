# Full-band pattern alternatives

A study note, part of a market and literature review written by AI agents for Tiluluuta (see
[what this folder is](README.md#what-this-folder-is)): we looked at how others do it, then chose our own path.

**Status: research, preliminary** (2026-12-08). Compare sources of complete, chord-following
accompaniments for Tiluluuta. No pattern has been imported, auditioned or cleared for shipping.
This is a shortlist, not an exhaustive survey or a decision to replace MMA. The normal web-search
tool was unavailable; discovery used GitHub repository search and the sources below.

## What we need

A useful style is more than a MIDI file: it combines drums, bass and chordal parts, follows the
child's major, minor and seventh chords, and ideally supplies intro, verse, chorus and ending.
MIDI is note data, not a sound: the same pattern can sound very different with different
instruments and mixes. A fixed MIDI song has pitches for its original chords; converting it
requires knowing the source chords and deciding how notes change with each new chord. A semitone
transpose alone does not turn major into minor or preserve sensible voice leading.

Tiluluuta already converts complete MMA styles, including four section grooves, to its own
format. See [MMA notes](repos/mma.md) and [shipped sources](../patterns/sources.md).

## Candidates

| Candidate | What is actually available | Rights / fit | Next step |
| --- | --- | --- | --- |
| **MMA** | Full chord-relative styles, drums, bass, chords and section variants. Already converted and working here. | The selected `stdlib` patterns are documented as GPL-2.0-or-later; not every MMA folder has safe provenance. | Compare more `stdlib` grooves by ear; keep the existing baseline. |
| **Impro-Visor** | Full style files with weighted chord, bass and drum patterns. The examined [funk](../web/pat-improvisor-funk.txt) and [bossa](../web/pat-improvisor-bossa.txt) files contain all three. Rules, swing, voicing and weights need interpretation; section variants are not established by these examples. | The [program notice](../web/pat-improvisor-copying.txt) says GPL-2.0-or-later; it does not explicitly establish the rights and provenance of each style. Some style filenames refer to existing songs or performers. **Promising, not cleared**. | Check authorship and licence of selected styles with maintainers, then prototype conversion and audition against MMA. |
| **Cadenza** | Native JSON-based, chord-relative styles. [Modern Pop](../web/pat-cadenza-modern-pop.txt) includes drums, synth bass, pad and pluck with intro and main A/B; [8 Beat Pop](../web/pat-cadenza-eightbeat.txt) includes drums, bass and piano. The [program](../web/pat-cadenza-readme.txt) describes fills and endings. These are small factory examples, not evidence of a large library. | Program says GPLv3; repository data has no explicit per-style rights statement in the inspected files. Some factory filenames refer to songs or artists: don't assume originality. GPLv3-only material also cannot simply be relicensed as GPL-3.0-or-later. **Verify source and terms per style**. | Ask author about factory-style authorship and licensing; then audition a cleared original style and evaluate its chord rules and sections. |
| **JJazzLab** | A complete backing-track application with drums, bass, piano, guitar and other tracks; it supports Yamaha-style files through its rhythm engine ([overview](../web/pat-jjazzlab-readme.txt), [rhythm guide](../web/pat-jjazzlab-guide.txt)). | The program README says LGPL 2.1, **not** that every Yamaha-style file is freely redistributable. Third-party style packs need their own rights checked. | Identify truly original, explicitly licensed full styles before treating this as a source. Study its arrangement ideas meanwhile. |
| **Groove2Groove MIDI dataset** | Full-band MIDI rendered from Band-in-a-Box, with chord charts; almost 3,000 style/substyle entries, including A/B variants ([dataset record](../web/pat-groove2groove-zenodo.txt), [details](../web/pat-groove2groove-details.txt)). These are rendered examples, not the original editable style engine. | The dataset says **CC-BY-NC 4.0**, excluded by this project's licence policy. Dataset release does not itself settle underlying third-party style rights. | Research reference only; do not copy, transcribe or ship its files. |
| **Other complete MIDI files** | Many multitrack MIDI files exist; not all are arranger styles, and a source may encode a particular song rather than a reusable accompaniment. | MIDI is not automatically public domain. A file's licence and rights to the underlying composition and arrangement are separate questions. | Seek explicitly licensed, original multi-instrument loops with source chords, labelled sections and author provenance; verify each before adapting. |

Magenta's [Groove MIDI Dataset](../web/pat-groove-midi-dataset.txt) is CC-BY 4.0 but contains
**drums only**; it does not meet the requested full-band scope.

## How established products work

These are examples, not a ranking of the “best”, and public descriptions do not expose all their
internals. Commercial program content is not a pattern source under our policy.

- **Band-in-a-Box MIDI styles:** a style contains patterns per instrument and A/B substyle; its
  StyleMaker chooses among weighted patterns based on chord duration and other conditions.
  Bass and chord patterns are recorded against a reference chord and adapted to the song
  ([manual](../web/style-biab-substyles.txt)). Its **RealTracks** are a different approach:
  recorded instrumental phrases of 1–8 bars that follow the chord progression
  ([vendor description](../web/pat-biab-realtracks.txt)). More natural performances may cost
  much more storage and require careful editing and stretching; these assets are proprietary.
- **iReal Pro:** reads the chord chart and form and generates a piano/guitar, bass and drum
  accompaniment in a selected style ([player documentation](../web/ireal-about-player.txt)).
  The page does not specify enough to conclude how its internal patterns are encoded.
- **Chordbot:** combines dynamic piano, guitar, synth, bass and drum tracks into comping styles;
  sections can use different arrangements, and MIDI export is offered
  ([product listing](../web/chord-chordbot-appstore.txt)). Its internal format and reusable
  licensing are not established by that listing.
- **JJazzLab and Cadenza:** open-source arrangers also combine parts and respond to chords, but
  the licence of an application or parser does not automatically clear every style it can play.

## What to do next

1. **Keep MMA as the baseline**, not an assumption that it is the best sounding. Compare complete
   styles using the same chords, tempo, soundbank and mix.
2. **Investigate Impro-Visor and Cadenza first**, because both expose concrete full-band,
   chord-relative data. Clear the specific style's origin and permissions before importing; then
   test major, minor and seventh chords and all available section transitions on a phone.
3. **Search for independently licensed full-band MIDI loops** with explicit source chords and
   A/B sections. Estimate the conversion and authorship work before calling them usable. A MIDI
   pack labelled “royalty-free” may allow finished songs but forbid redistributing the raw loops.
4. **Treat realistic audio phrases as a separate path**, not a drop-in MIDI replacement: it needs
   licensed recordings for chord types, tempo and keys, transition logic, downloads and a phone
   listening test.

Nothing here proves sound quality or that a style is cleared to ship. For any chosen source,
record exact file, version, authorship, rights, attribution and conversion in
[`patterns/sources.md`](../patterns/sources.md), and follow the
[licence policy](README.md#licence-policy). These are practical checks, not legal advice.
