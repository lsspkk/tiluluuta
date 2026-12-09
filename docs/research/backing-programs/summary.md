# Summary: what each program contributes

**Status: research** (2026-12-08). Details and sources: [profiles](profiles.md).

| Program | What makes the backing | Best lead for Tiluluuta | Main limitation |
| --- | --- | --- | --- |
| **Band-in-a-Box** | Weighted MIDI patterns for several instrument roles; also recorded RealTracks phrases. | A/B energy, fills, phrase selection and chord-aware rules. | Proprietary content; RealTracks are audio, not MIDI. |
| **iReal Pro** | Generates piano/guitar, bass and drums from a chart and chosen style. | A clear, small full-band experience and practice-focused styles. | Public source examined does not explain its internal pattern language. |
| **Chordbot** | Mixable instrument tracks combined into comping-style presets and song sections. | Think in complementary instrument parts and smooth inversions. | Proprietary tracks; public documentation examined does not disclose their representation. |
| **MMA** | Chord-relative bass, chord, drum and other tracks with multiple groove snapshots. | Already in Tiluluuta; source styles can be compared against our conversion. | Our conversion deliberately simplifies parts and sounds; a good source does not guarantee a good result. |
| **Impro-Visor** | Rule-based, weighted bass, chord and percussion patterns plus voicing logic. | Its style editor explains how musicians write chord-aware patterns and avoid repetition. | Example style rights and origin need checking; no listening verdict yet. |
| **JJazzLab** | Rhythm engines: Yamaha-style MIDI phrases and an independent jjSwing engine. | Detailed musician documentation on source chords, variants and phrase editing. | Yamaha-style support is not permission to redistribute Yamaha styles; extensions need a base style. |
| **Cadenza** | Chord-relative JSON sections or imported arranger MIDI. | Modern Pop has a complete electronic band and explicit note roles. | Small example set; rights need checking; its documented converter has fidelity limitations. |
| **Accompy** | Built-in drum, bass and chord patterns; Python can use MMA; TypeScript generates note events. | Inspectable, MIT-licensed browser-oriented reference with full-band patterns. | Its TypeScript renderer documents no voice leading, continuity or fills; it is not iReal's engine. |

**Most important finding:** today’s problem may not be solved by finding more MIDI. Instrument
choices, lost voices and expression, chord voicing, repetition and transitions all affect the
result. We have evidence of simplification in our converter, but have **not** established which
factor causes the user's poor listening experience.
