# Recommended patterns — catalogue and how a pattern earns its place

**Status: plan** (2026-12-06, first research round). The pipeline for adding *good* patterns to
every style, and the first catalogue entries. The code lives in `app/src/lib/styles/styles.ts`;
this file decides what goes there and why. Sources: saved pages in `docs/web/` (`pat-*`, `feel-*`),
found with the `web-research` skill.

## Finding: there is no "best reviewed" ranking

Nobody publishes scores for accompaniment patterns. What exists is **consensus lists** ("10 beats
every drummer should know"), **lesson canon** (boom-chick, Travis picking, oom-pah) and **forum
craft advice** (how to make it sound played, not programmed). So "people think it's great" is
measured as: *how many independent sources call it essential* + *our own ear test on the phone*.

## The pipeline

`candidate` → `written` → `ear-tested` → `shipped`

1. **candidate** — a card below, with ≥ 2 independent sources (saved in `docs/web/`).
2. **written** — coded in `styles.ts` as drums / bass / chord-instrument hits (our own writing;
   the rhythm canon is common knowledge, no licence issue). Row in `sources.md`.
3. **ear-tested** — the human (and the child) hears it on the phone over a real song:
   *keeper / fix / drop*, one line in the card.
4. **shipped** — offered on the Tyyli screen.

## Card template

```
### <Name> (<meter>, <tempo> BPM)  — status
Feel: one line.  Instruments: what suits it.  Sources: [a](..), [b](..)  (n = sources)
        1 + 2 + 3 + 4 +        (eighth-note grid; X loud, x soft, . rest)
hat     ...
snare   ...
kick    ...
bass    R . . . 5 . . .        (chord degrees)
chord   . . X . . . X .
Ear test: —
```

**Note length** (held vs staccato matters — the user, 2026-12-06): one character per grid cell.
A symbol starts a note, `-` holds it into the next cell, `.` is silence. A note with no `-` after
it is **staccato** (sounds half a cell). Capital = accented, lower case = soft.

```
        1 + 2 + 3 +            3/4 tämmäys-style example (made up, not from the book)
chord   . . X . X .            staccato chords on 2 and 3
chord   X - - - - .            or one long chord through the bar
bass    R - . . 5 .            held root, short fifth
```

The human dictates patterns from *Tämmäysopas* in this form (copying the book itself is not
allowed; patterns as rhythm grids are fine to write as our own). The code already has a
per-note `len` in `styles.ts`, so a grid maps straight to it.

## Feel rules (apply to every pattern)

From [feel-drums-musicradar-real](../web/feel-drums-musicradar-real.txt),
[feel-drums-kvr-humanise](../web/feel-drums-kvr-humanise.txt),
[feel-drums-audio-issues](../web/feel-drums-audio-issues.txt):
- Velocity in a **narrow range**; on-beat hats louder than off-beat; loudest ≈ 115, not 127.
- Timing: tiny offsets only (a few ms); real drummers push/drag *consistently*, not randomly.
- **Playable**: max two hand hits at once (+ kick, hat pedal). Crash always with kick or snare.
- Kick sits on the main bass notes. Don't repeat the bar verbatim: vary every 4th / 8th bar,
  small fill (snare "rat-a-tat") into the next part.
- Bass and chord notes **short** in dance styles (accordion advice: "basses short, chords
  shorter") — [pat-accordion-7-bass](../web/pat-accordion-7-bass.txt).

## Catalogue (first round)

| Pattern | Meter / BPM | Instruments | n | Shipped as | Status |
| ------- | ----------- | ----------- | - | ---------- | ------ |
| Basic rock/pop beat (kick 1+3, snare 2+4, 8th hats) | 4/4, 65–150 | kit, bass, piano/guitar | 4 | Pop, Rock | shipped (ear test due) |
| Two-beat / boom-chick | 4/4 or 2/4, ~135 | kit or none, bass R–5, strum on 2+4 | 3 | — | candidate |
| Folk boom-chick strum (bass note, then chord) | 4/4, 3/4 | acoustic guitar, double bass | 3 | — | candidate |
| Travis picking (alternating R–5 bass + treble) | 4/4 | acoustic guitar alone | 2 | — | candidate (needs guitar samples) |
| 12/8 / 6/8 ballad | 6/8, 65–100 | kit (ride), piano arpeggio, bass | 2 | (Balladi is 4/4) | candidate, needs 6/8 (v2) |
| Shuffle | 4/4 swung, 80–120 | kit, bass, piano | 3 | Swing (close) | shipped |
| Waltz oom-pah-pah (bass, chord, chord) | 3/4, 84–96 | bass/accordion, chords soft on 2–3 | 3 | Valssi | shipped |
| Polka / humppa oom-pah (low on 1, chord on 2) | 2/4, 110–130 | double bass/tuba, accordion, guitar, kick 1 snare off-beat | 4 | Polkka | shipped |
| March (as polka, steadier, slower) | 2/4 | bass, snare, brass | 2 | Marssi | shipped |
| Jenkka (Finnish schottische, staccato, fast) | 4/4 (2/4 felt) | accordion, fiddle, bass | 2 | — | candidate |
| Polska (3/4, beats 1 *and 3* lifted, not a waltz) | 3/4 | fiddle, guitar, double bass | 3 | — | candidate |
| Masurkka (3/4, accent on 2 or 3) | 3/4 | accordion, fiddle | 2 | — | candidate |
| Ska / off-beat | 4/4, 80+ | kit, guitar off-beat chops | 2 | — | candidate |

Sources per row: drums [pat-drums-producerhive-10-beats](../web/pat-drums-producerhive-10-beats.txt),
[pat-drums-ninja-15-beats](../web/pat-drums-ninja-15-beats.txt),
[pat-drums-landr-10-beats](../web/pat-drums-landr-10-beats.txt); guitar
[pat-guitar-5-strums](../web/pat-guitar-5-strums.txt),
[pat-guitar-travis-justin](../web/pat-guitar-travis-justin.txt); piano
[pat-piano-lefthand-dummies](../web/pat-piano-lefthand-dummies.txt); dance forms
[pat-polka-soundbrenner](../web/pat-polka-soundbrenner.txt),
[pat-humppa-wikipedia](../web/pat-humppa-wikipedia.txt),
[pat-schottische-wikipedia](../web/pat-schottische-wikipedia.txt),
[pat-polska-wikipedia](../web/pat-polska-wikipedia.txt),
[pat-mazurka-wikipedia](../web/pat-mazurka-wikipedia.txt),
[pat-nordic-dance-wikipedia](../web/pat-nordic-dance-wikipedia.txt),
[pat-nordic-sfcv-cold-climates](../web/pat-nordic-sfcv-cold-climates.txt).

## Instruments that suit folk / Nordic styles

Fiddle, accordion (the Finnish dance-band core), acoustic guitar, double bass; harmonium and
mandolin as colour; kantele for Finnish feel. Folk-pop adds ukulele, glockenspiel, shaker, claps.
Today we have only piano, pizzicato bass and a drum kit → accordion and acoustic guitar
soundbanks are the biggest gap (v2 sound work).

## Cards — Nordic dance patterns (written by us, 2026-12-06, status: candidate)

Our own writing from the research above, not from *Tämmäysopas*. Notation: see § Card template.
All need the ear test on the phone.

### Valssi (3/4, 84–100 BPM) — candidate
Feel: smooth, beat 1 grounded, 2–3 light. Instruments: harmonium or accordion, double bass; no
drums or very light. Sources: [pat-accordion-7-bass](../web/pat-accordion-7-bass.txt),
[pat-drums-producerhive-10-beats](../web/pat-drums-producerhive-10-beats.txt) (n = 3)
```
        1 + 2 + 3 +
bass    R - . . . .        bar 1;  bar 2: 5 - . . . .  (alternate R / 5 per bar)
chord   . . x . x .        short soft chords on 2 and 3
chord   X - - - - -        calm-part variant: one long harmonium chord, swelling
```
Ear test: —

### Polska (3/4, 100–120 BPM) — candidate
Feel: not a waltz — beats 1 **and 3** lifted, 2 light. Instruments: fiddle colour, harmonium,
guitar, double bass. Sources: [pat-nordic-dance-wikipedia](../web/pat-nordic-dance-wikipedia.txt),
[pat-nordic-sfcv-cold-climates](../web/pat-nordic-sfcv-cold-climates.txt),
[pat-polska-wikipedia](../web/pat-polska-wikipedia.txt) (n = 3)
```
        1 + 2 + 3 +
bass    R - . . 5 .        held root, short fifth on 3
chord   X . x . X -        accent 1 and 3, soft 2, 3 held over
kick    x . . . x .        only if drums: soft, 1 and 3
```
Ear test: — (listen: should beat 3 come slightly early, as in real polskas?)

### Schottis / jenkka (4/4 felt in 2, schottis 140–155, jenkka 155–170 BPM) — candidate
Feel: bouncy, staccato, step-hop; jenkka faster. Instruments: accordion, fiddle, double bass,
brushes. Sources: [pat-schottische-wikipedia](../web/pat-schottische-wikipedia.txt),
[pat-polka-soundbrenner](../web/pat-polka-soundbrenner.txt) (n = 2)
```
        1 + 2 + 3 + 4 +
bass    R . . . 5 . . .
chord   . . X . . . X .        staccato chords on 2 and 4
chord   . . X . . x X .        variant: soft pickup before 4
kick    X . . . x . . .
snare   . . x . . . x .        brushes / side-stick, soft
```
Ear test: —

## Harmonium (Finnish folk)

From [fi-fmq-pounding-the-keys](../web/fi-fmq-pounding-the-keys.txt): the harmonium has always
been the **harmony provider** in Finnish chordal folk music. Traditional style = **Kaustinen-style
three-chord comping**; rhythmic playing is "as aggressive as drums" (short, punchy chords);
dynamics come from the pedals, like an accordion's bellows: a single chord can **swell or fade**
(in code: volume envelope per chord, not just velocity).

**Pattern sources to get (books, not online):** *Tämmäysopas* (Timo Alakotila & Timo Valo, 2010),
the folk keyboard comping ("tämmäys") guide; *Kansanmusiikkia pianisteille* (+ *alkeet*, Milla
Viljamaa 2008/2012); *Kamupiano* (Pilvi Järvelä, 2008). Copyrighted: we learn the patterns from
them and write our own. Sibelius Academy teaches folk harmonium (teacher Eero Grundström) but
publishes no pattern material online.

## Gaps (next round)

No source gave notated drum/guitar parts for humppa, jenkka or polska accompaniment — needs
Finnish sources (tanssi.net, Kansanmusiikki-instituutti, Finnish YouTube tutorials) or the human's
own knowledge. Two pages failed (acousticguitar.com boom-chuck, folkdancing.com Skandia terms).
