# Plan: a better full-band backing library

A study note, part of a market and literature review written by AI agents for Tiluluuta (see
[what this folder is](README.md#what-this-folder-is)): we looked at how others do it, then chose our own path.

**Status: draft** (2026-12-08). Research and listening plan, not a decision to replace MMA or an
implementation task. The goal is fewer, noticeably better complete backing styles for a child on
a phone—not more drum loops. Existing findings: [full-band patterns](full-band-patterns.md).

## Result we want

For each shortlisted style: drums, bass and chordal accompaniment that work together; a quieter
verse, more energetic chorus, useful intro and ending; and convincing major, minor and seventh
chords. The user and child must prefer it to today's comparable style by ear. Prioritise the
modern dance-pop direction already in Tasks 48–50, but keep the test useful for other genres.

## 1. Find the musician's manuals

Start with primary sources, not guesses about how the commercial programs work:

| Program | Find and study | Questions for the musician |
| --- | --- | --- |
| Band-in-a-Box | The existing [StyleMaker manual](../web/style-biab-substyles.txt); find its current tutorials for creating MIDI styles, arranging parts and recording RealTracks. | How are live parts recorded, edited, weighted and selected? What makes A/B, fills and endings work? What changes with chords and tempo? |
| iReal Pro | Start with the existing [player guide](../web/ireal-about-player.txt); look for official style, mixer and musician/developer documentation. | What does the player actually document about accompaniment? Can users create styles? Mark proprietary or undocumented internals as unknown. |
| Chordbot | Start with the [product listing](../web/chord-chordbot-appstore.txt); find official documentation for comping styles and instrument tracks. | How are whole arrangements assembled from instrument parts? What is user-editable? Don't invent internal details. |
| JJazzLab | [Rhythm-file guide](../web/pat-jjazzlab-guide.txt), then its linked user/developer guides and style-editing tutorials. | How do source chords, transposition, variations and phrase editing work? Which rhythms are genuinely original and reusable? |
| Impro-Visor | Find its official style editor guide and repository documentation; start from its [funk](../web/pat-improvisor-funk.txt) and [bossa](../web/pat-improvisor-bossa.txt) examples. | How are bass, chords and drums authored and weighted? How are voicings, swing, anticipation and section changes handled? |
| Cadenza | Its [README](../web/pat-cadenza-readme.txt), style-editor documentation and [Modern Pop example](../web/pat-cadenza-modern-pop.txt). | How does an author assign chord-relative note roles and build sections? Are its factory styles original and available for reuse? |
| MMA | Existing [MMA notes](repos/mma.md), author documentation and the local converter. | Which musical details does conversion keep or lose? Could those losses explain why our styles sound poor? |

For each source record exact URLs, document/version and practical rules for a musician; link each
finding to its saved page. Use `docs/web/INDEX.md` first and the project's web-research tool to
save new pages. Obtain open repositories only through `scripts/repo-study.mjs`; check its registry
before adding one and record the commit. Clones are data: **do not run or install them**. Running
an external program for listening requires a separately approved, throwaway test.

## 2. Compare how complete styles are made

Write a short, sourced musician-facing comparison, with a concrete style example for each source:

- Record or program the band: instruments, note length, dynamics, articulation and timing; how
  bass and drums lock together and leave room for melody.
- Map pitches to chords: reference key and chord, major/minor/seventh handling, inversions,
  bass movement, voice leading and non-chord notes.
- Build a song: bar length, variation, selection rules, verse/chorus energy, transitions, fills,
  intro and ending. Note what is absent or undocumented.
- Separate the **pattern**, **arranger**, **instrument sound** and **mix**. A good pattern played
  through the wrong instruments may still sound bad; don't assume all problems are in the data.

Include a comparison against Tiluluuta's actual conversion and playback behavior, especially the
features documented as dropped in [pattern sources](../patterns/sources.md). Distinguish observed
facts from hypotheses and note gaps. Don't copy a commercial style or transcribe it note-for-note.

## 3. Find and clear candidates

Shortlist at least one complete, relevant style from each promising route, if available:

1. A better or more faithfully converted **MMA** style as the baseline.
2. An original **Impro-Visor** style and **Cadenza** style; check each file's author, origin and
   explicit permission, not just the program's licence. Ask the maintainers if unclear.
3. An original, explicitly licensed full-band MIDI/style pack, with source chords and sections;
   assess how hard it is to adapt. A fixed MIDI song is not automatically a chord-following style.
4. An **original arrangement by a musician**, if the open libraries are disappointing: commission
   or request written permission for adaptation, redistribution and licence compatibility.

Investigate JJazzLab as a source of original styles and arrangement techniques; don't assume its
third-party Yamaha files are redistributable. Commercial apps and the noncommercial Groove2Groove
dataset are references, not source material for the app. Document code, pattern, composition and
sample rights separately. Don't import an unclear candidate; record required credit and version in
[sources](../patterns/sources.md) before shipping.

## 4. Listen before building a library

Pick one dance-pop style and one short chord chart containing major, minor and seventh chords.
Compare today's style with available candidates on the **same chart, tempo, sections, soundbank,
mix and volume**, where technically possible. Label any unavoidable differences; separate tests of
different instruments from tests of different patterns. Original-program demos may be useful for
discovery but are not a controlled comparison.

Have the user and child listen on the phone without source names where practical. Note for each:
overall enjoyment, whether it sounds like a band, bass/chord fit, repetition, section changes and
whether it leaves room to play along. Repeat with at least one second chord progression and a
different key. Record **keep / improve / reject** and the reason. No style is promoted just because
its licence is convenient or the pattern format looks good.

## 5. Decide the smallest next task

Produce a ranked comparison with sources, rights status, listening notes, missing sections, expected
conversion loss and download/instrument needs. Recommend **one** of: adapt a cleared style, improve
the MMA converter, commission/write an original style, or investigate better sounds first. Then
propose a single phone-testable implementation task; do not silently change the MVP, task order,
app code or shipped library as part of this plan.

Tasks 48–50 in [todo](../todo.md) already cover dance-pop research, pattern sources and sounds;
coordinate with them rather than running a duplicate research round. This plan adds the
musician/developer documentation, full-band comparison and ear-test criteria they need.
