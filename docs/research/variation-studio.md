# Variations: what producers vary per genre, and how tools let people choose (Task 85, 86)

Status: research (2026-12-11). The user: "get a bit of music production knowledge from all genres
we have planned, and then also gather few ideas of variations that would be good. then think of
how many options are practical to offer, or what kind of user interface would be good to choose
and roll and edit … start with the most common few music theory options." Input for the generator
(Task 85) and the style studio (Task 86). Earlier research this builds on:
[theory-variations.md](theory-variations.md) (Disko-pop, pop ballad, swing patterns with weights),
[fun-patterns.md](fun-patterns.md) (dance drums measured, K-pop grooves),
[fun-dance-pop.md](fun-dance-pop.md), [theory-bank.md](theory-bank.md) and the theory book
(docs/theory-book/).

In one screen:
- **Variation is small and one element at a time.** Add or take away one element every 4 to 8
  bars: drop a drum part, or change one part's pattern slightly
  ([var-soundfly-theme-variation-hiphop](../web/var-soundfly-theme-variation-hiphop.txt)). Change
  the second half of a loop ([var-ni-loops-in-music](../web/var-ni-loops-in-music.txt)). Cut
  layers on the fourth beat, and mute the bass on beat 4 at the end of the 8-bar cycle
  ([var-musicradar-end-bar-cuts](../web/var-musicradar-end-bar-cuts.txt)).
- **Tools give few controls, many results, and a way to keep or cancel.**
  - XO's Playground: a row of about 12 patterns per lane, random per lane or for all, then accept
    or cancel ([ui-musicradar-xo-review](../web/ui-musicradar-xo-review.txt)).
  - Logic's Drummer: two axes (complexity, loudness), a fills knob, and locks that keep a setting
    while others change ([ui-logic-drummer-editor](../web/ui-logic-drummer-editor.txt)).
  - Ableton's generators: thousands of results. "Be spontaneous, not exhaustive"
    ([ui-sos-ableton-generators](../web/ui-sos-ableton-generators.txt)).
- **Show about four options at a time.** Choice overload sets in early: four is the threshold
  ([ux-kolenda-four-options](../web/ux-kolenda-four-options.txt)), regret already lowers choice
  beyond two or three ([ux-ucla-three-options](../web/ux-ucla-three-options.txt)). Larger sets are
  split into small groups.
- **For a child, "best and worst of four" beats a 1–5 score.** Children use the ends of a rating
  scale and keep it badly calibrated; best–worst scaling is more reliable
  ([ux-bws-children](../web/ux-bws-children.txt)).

## 1. What varies, per genre

| Genre (our styles) | What producers vary | Source |
| ------------------ | ------------------- | ------ |
| Disko-pop, Euroviisu | Bass: octave jumps, the 7th under the octave, dead notes, scale runs; chords: offbeat stabs, inversions that keep the top line smooth; drums: a fill or a cut at the end of 8 bars | [pat-attack-daft-punk-basslines](../web/pat-attack-daft-punk-basslines.txt), [pat-attack-disco-chords](../web/pat-attack-disco-chords.txt), [var-musicradar-end-bar-cuts](../web/var-musicradar-end-bar-cuts.txt), fun-patterns.md § 2 |
| Synthpop | Sequenced 16th bass alternating octaves; arpeggio direction (up, down, up-down) and range; small random glitches in note length; add9 colour by moving the root up a tone; sidechain | [gen-musicradar-80s-synth-track](../web/gen-musicradar-80s-synth-track.txt), [gen-musicradar-arps-riffs](../web/gen-musicradar-arps-riffs.txt) |
| K-pop, future bass | Beat switches between sections, a dance break, energy flipped fast; several hooks | [gen-soundtrap-kpop](../web/gen-soundtrap-kpop.txt), [gen-landr-kpop](../web/gen-landr-kpop.txt) |
| Pop ballad | Sparse verse (whole or half notes), the texture changes at the chorus and returns; left hand root–fifth–root; right hand intervals or arpeggios; open voicings (root, 5th, 10th); patterns half a bar or a bar long; inversions, extensions and syncopation as "accessories" | [gen-ujam-piano-ballads](../web/gen-ujam-piano-ballads.txt), [gen-pwj-piano-accompaniment](../web/gen-pwj-piano-accompaniment.txt) |
| Swing | The ride pattern stays; the bass drum feathers; hi-hat on 2 and 4; variation comes from setups and fills before hits, and from changing pattern per section, not from varying the groove inside it | [swing-instrumentalist-drumset](../web/swing-instrumentalist-drumset.txt), [gen-musicradar-bigband-drums](../web/gen-musicradar-bigband-drums.txt) |
| Acoustic folk | Strumming from 8ths down-up; vary by a rest (drop the downstroke on 3), accents, muted strums on 2 and 4 as a backbeat | [gen-guitarworld-acoustic-strumming](../web/gen-guitarworld-acoustic-strumming.txt), folk-patterns.md § 2 |
| Chillhop | Kick on 1, snare on 2 and 4, no kick on 3; quiet ghost kicks before some snares, varied slightly bar to bar; 16th swing about 55–60 %; electric bass, not synth | [gen-ujam-lofi-guide](../web/gen-ujam-lofi-guide.txt) |
| Modern Nordic folk | Task 84 (not studied yet) | |

The same handful of moves repeats across genres: change one instrument's pattern, thin or cut
near the end of a phrase, an anticipation, a different top note, a different bass ending into
the change. These are already rules in the theory book, so the generator combines book rules and
invents nothing.

## 2. The first set of options the generator offers (most common first)

| Instrument | Options (book ids) | Why these first |
| ---------- | ------------------ | --------------- |
| Bass, a held bar (groove) | lines with a POP909 share first: `root.whole`, `root.halves`, `root.fifth8`, `root.fifth.2`, `root.fifth.half`, `root.quarters`; then `octave.disco`, `dotted`, `walk.3-2`, `tresillo`; style-only lines (`two-feel`) only in their style | measured or sourced; the user's two rules |
| Bass, into a change | endings `own.root`, `own.fifth`, `next.early`, `pass.scale`, `pass.half` | together 93 % of POP909's last notes; the half step is the swing approach |
| Chords, a held bar (groove) | comping rhythms `block.quarters`, `block.halves`, `offbeat8`, `push-and`, `pop-syncopated`, `charleston` (swing only) | rhythm.yaml comping |
| Chords, into a change | top-tone leads `top.keep`, `top.3`, `top.5` | the three that always differ (Task 82 showcase) |
| Drums, per drum | `thin`, `ghost`, `endcut` (the last bar of a phrase loses its fourth beat) | theme and variation, end-bar cuts |

Later (each a task): inversions and passing chords, suspensions, line clichés, pedal points, the
bass step that turns into the root, drum fills, arpeggio shapes, swing curves, Nordic metres.

## 3. How many options

A slot is one choice: one style, part, instrument and chord change (or the held bar). Rules:
- **The generator makes at most 8 candidates per slot**, which is two rounds of four. That's less
  than XO's 12, because each one has to be heard in context.
- **Listening goes in rounds of four** (A, B, C, D). The listener marks the best and the worst.
  Every round gives each candidate a score: best +1, worst −1. A candidate's score is its sum
  divided by the number of rounds it was in.
- **The library keeps one default and up to three variations per slot**, so the world page shows
  four at most.

A style with four parts has about 300–450 candidates, roughly 100 rounds. That's too many for one
sitting, so the studio lists the slots with their progress. Each listener starts where they like.
The held-bar grooves and the most common changes (V-I, IV-V, ii-V, V-vi, vi-IV) go first.

## 4. The studio's interaction, from these tools

| Idea | From | In the studio |
| ---- | ---- | ------------- |
| A row of candidates per lane, random or one by one, accept or cancel | XO Playground | a round of four; "Arvo uudet" (roll) brings new ones for the unmarked; "Käytä" (accept) puts the slot's winners into the styles on this device |
| Two axes and locks | Logic Drummer | not in round 1; the lanes not under test play as they are (a lock by default) |
| Few controls, quick generation, don't exhaust | Ableton generators | no settings to tune; the generator decides, the ear chooses |
| Edit after choosing, per chord | Scaler 2 (and its critics: too many menus) | one view, no menus; editing a winner's steps stays in Kuviopaja |
| Best–worst of four | best–worst scaling | the two marks per round; big buttons for the child, keys for the adult |
