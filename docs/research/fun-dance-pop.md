# What makes a 2020s dance-pop hit sound like one (Task 48)

A study note, part of a market and literature review written by AI agents for Tiluluuta (see
[what this folder is](README.md#what-this-folder-is)): we looked at how others do it, then chose our own path.

Status: research, 2026-12-08. Not authoritative; decisions move to docs/patterns/ and docs/audio/.
Decides nothing on its own: it proposes the first fun style (§ 6) for the user to agree.

In one screen: the child's "euro disco, modern 2020 dance hits" are two families that share one
band. Disco-pop / nu-disco (Dua Lipa, 103–124 BPM) and the Eurovision / Euro dance banger (Tattoo,
Cha Cha Cha, 126–155 BPM). Both use a four-on-the-floor kick, clap on 2 and 4, off-beat hats, a
bass that moves in octaves or on the off-beats, short syncopated chords and a few synth layers.
Energy comes from adding and removing parts, not from new chords: the verse and chorus often
use the same four chords. So the build order is the band (electronic kit, synth bass, stab/pad,
"pumping"), then per-part energy, then the second style on the same band.

What the sources are: producers' own accounts (Sound On Sound, MusicRadar interviews), step-by-step
pattern breakdowns (Attack Magazine Beat Dissected, Native Instruments, MusicRadar / Computer
Music), music theory (Osborn 2023), and Wikipedia / karaoke-version for each song's key and tempo.
Note-level transcriptions of the hits (bass tabs, Hooktheory) are paid sheet music or images and
could not be read as text; we may not copy a hit's riff anyway (Task 48 out of scope). So
the patterns in § 3 are the genre rules the producers describe, written as our own step grids.

## 1. Reference songs

Named only to listen to and compare with; nothing of them is copied.

| Song (year) | Tempo, key | Style, what to listen for | Sources |
| ----------- | ---------- | ------------------------- | ------- |
| Don't Start Now, Dua Lipa (2019) | 124, B minor | Nu-disco. Em–Bm–G–D–A verse and chorus. Funky Euro-house bass, handclaps, cowbell, string stabs. Starts on the chorus' first line | [wiki](../web/fun-wiki-dont-start-now.txt), [sos](../web/fun-sos-dont-start-now.txt), [mr](../web/pat-musicradar-dsn-bass-midi.txt) |
| Levitating, Dua Lipa (2020) | 103, B minor | Electro-disco. Bm7–F♯m7–Em7, minor sevenths throughout, synth hook | [wiki](../web/fun-wiki-levitating.txt), [kv](../web/fun-kv-levitating.txt) |
| Dance the Night, Dua Lipa (2023) | 110, B minor | Disco / synth-pop. Bass, synth, Rhodes, guitar, live strings | [wiki](../web/fun-wiki-dance-the-night.txt), [kv](../web/fun-kv-dance-the-night.txt) |
| Blinding Lights, The Weeknd (2019) | 171, F minor | 80s synth-pop. Fm–Cm–E♭–B♭ the whole song. LinnDrum / 808-like kick and snare, 8th hats, sub bass on roots, arpeggiated synth | [notetracks](../web/fun-notetracks-blinding-lights.txt), [mr](../web/fun-musicradar-blinding-lights.txt) |
| Espresso, Sabrina Carpenter (2024) | 104, A minor | Pop / funk / dance, disco-pop | [wiki](../web/fun-wiki-espresso.txt), [kv](../web/fun-kv-espresso.txt) |
| APT., Rosé & Bruno Mars (2024) | 149, E♭ | Pop-punk dance, K-pop's biggest 2024 hit, chant chorus | [wiki](../web/fun-wiki-apt.txt), [kv](../web/fun-kv-apt.txt) |
| Tattoo, Loreen (2023) | 150, F♯ | Eurovision winner; the fastest of that year's Melodifestivalen | [wiki](../web/fun-wiki-tattoo.txt), [kv](../web/fun-kv-tattoo.txt), [escinsight](../web/fun-escinsight-tattoo.txt) |
| Cha Cha Cha, Käärijä (2023) | 155, D | "Metal-dance-pop"; first Finnish-language song to top a Spotify global list | [wiki](../web/fun-wiki-cha-cha-cha.txt), [songbpm](../web/fun-songbpm-cha-cha-cha.txt), [euronews](../web/fun-euronews-cha-cha-cha.txt) |
| Bara bada bastu, KAJ (2025) | 106, A minor | Comic "epadunk" with accordion; Sweden's most-streamed song of 2025 | [wiki](../web/fun-wiki-bara-bada-bastu.txt), [kv](../web/fun-kv-bara-bada-bastu.txt), [vogue](../web/fun-vogue-wrapped-2025.txt) |

Findings from the list:
- Most are in a minor key (dance pop "is typically written in a minor key",
  [mr-dance-pop](../web/fun-musicradar-dance-pop-hit.txt)), and they loop three to five chords.
- Eurovision winners' most common tempo is 127 BPM ([spotify](../web/fun-spotify-eurovision-data.txt)).
- Finland's own streaming top 10 is all Finnish rap / urban, not dance
  ([vogue](../web/fun-vogue-wrapped-2025.txt)). The child's "euro disco" is the Eurovision and
  international dance-pop world, not the Finnish chart.

## 2. Two families, one band

| | Disco-pop / nu-disco | Euro dance / Eurovision banger |
| --- | --- | --- |
| Tempo | 110–125 (disco 110–130, [splice](../web/fun-splice-disco-jafunk.txt); house 115–130, [soundtrap](../web/fun-soundtrap-house.txt)); funk-pop 103–110 | 124–130 classic ([attack-eurodisco](../web/fun-attack-eurodisco.txt) 126), modern Eurovision 150–155 |
| Kick | every beat, punchy, slightly loose | every beat, short 909 kick ("Tune 127, release 173 ms") |
| Snare / clap | 2 and 4, clap flammed with a snare ([attack-nu-disco](../web/pat-attack-nu-disco-beat.txt)) | clap 2 and 4, wide reverb |
| Hats | closed 8ths or 16ths, open hat on the off-beat; ghost snare before beat 4 ("double-snare turnaround", [attack-loose](../web/pat-attack-loose-disco.txt)) | open hat on every off-beat (steps 3, 7, 11, 15: the "oonce"), 16th tambourine roll |
| Bass | octave bass: root on the beat, octave up between ([ni-disco](../web/fun-ni-disco.txt), [ujam](../web/fun-ujam-nu-disco.txt)); short notes | off-beat bass, or one long note ducked by the kick ([mr-kick-bass](../web/fun-musicradar-kick-bass.txt)) |
| Chords | minor 7 / major 7, short and syncopated; e-piano, muted guitar, string stabs ([mr-sevenths](../web/fun-musicradar-disco-sevenths.txt)) | piano-house chords pushed an 8th early, held strings or pad in the breakdown ([mr-dance-pop](../web/fun-musicradar-dance-pop-hit.txt)) |
| Signature extras | cowbell, bongos, string hit, shaker ducked by the kick | riser and snare build before the chorus |

A third, later variant on the same band: 80s synth-pop (Blinding Lights): kick and snare only,
8th hats added in the chorus, sub bass on roots, arpeggiated synth, 160–175 BPM
([notetracks](../web/fun-notetracks-blinding-lights.txt), [mr-80s](../web/fun-musicradar-80s-synthpop.txt)).

## 3. The patterns, as step grids

One bar of 16 steps (16th notes); `x` hit, `o` open hat, `g` ghost (soft) hit. Ours, written
from the descriptions cited in each line; to enter in `lib/styles/groove.ts` (Task 49 decides).

Disco-pop verse, 118 BPM ([ni-disco](../web/fun-ni-disco.txt), [ujam](../web/fun-ujam-nu-disco.txt), [attack-loose](../web/pat-attack-loose-disco.txt)):

```
step      1 . . . 2 . . . 3 . . . 4 . . .
kick      x . . . x . . . x . . . x . . .
clap      . . . . x . . . . . . . x . . .
snare     . . . . x . . . . . . g x . . .      ghost before 4: double-snare turnaround
hat       x . x . x . x . x . x . x . x .      closed 8ths
open hat  . . o . . . o . . . o . . . o .      chorus only
bass      R . R'. R . R'. R . R'. R . R'.      R root low, R' octave up; short notes
chord     . . . . . . x . . . x . . . . .      m7 stab, cut short ("releases to almost nothing")
```

Bass rule details: the root sits on the kick; between kicks it jumps an octave up; on the last
8th before a chord change it may walk to the next root (a fifth or a step): our own choice, to be
judged by ear. The octave line is NI's "low notes on the beat, and notes an octave up between the
beats" ([ni-disco](../web/fun-ni-disco.txt)) and UJAM's "alternate octaves every eighth note when you're not
switching chords" ([ujam](../web/fun-ujam-nu-disco.txt)).

Euro dance chorus, 128 BPM ([attack-eurodisco](../web/fun-attack-eurodisco.txt), [mr-kick-bass](../web/fun-musicradar-kick-bass.txt), [mr-dance-pop](../web/fun-musicradar-dance-pop-hit.txt)):

```
step      1 . . . 2 . . . 3 . . . 4 . . .
kick      x . . . x . . . x . . . x . . .
clap      . . . . x . . . . . . . x . . .
open hat  . . o . . . o . . . o . . . o .
tamb      x x x x x x x x x x x x x x x x      16ths, soft, panned
bass      . . R . . . R . . . R . . . R .      off-beat root, short
chord     x . . . . . x . . . . . . . . .      2-bar loop; 2nd chord an 8th before beat 3
pad       held chord, ducked by every kick (the "pump", § 4)
```

Fill into the chorus, last bar of the part before it (Osborn's "build", [osborn](../web/fun-osborn-top40-edm.txt)):
snare quarters, then 8ths, then 16ths, ending in a roll; kick and bass drop out ("everything
except the drums cuts out" before the chorus, [notetracks](../web/fun-notetracks-blinding-lights.txt)).

```
snare     x . . . x . . . x . x . x x x x      (two bars: quarters, then 8ths and 16ths)
crash on the next part's first beat
```

Chord vocabulary: minor 7 and major 7 colour (disco, [mr-sevenths](../web/fun-musicradar-disco-sevenths.txt), [splice](../web/fun-splice-disco-jafunk.txt)), plain triads in the
Euro style. Voicing tip from NI: "chords without the fifth, with an extra note in the bass"
([ni-disco](../web/fun-ni-disco.txt)). Typical loops: i–VI–III–VII and I–V–vi–IV
([mik](../web/fun-mik-progressions-2020.txt)); DSN iv–i–VI–III–VII; Levitating i7–v7–iv7. The child
enters the chords; the style only sets rhythm and voicing. Our chord kinds already cover m7 and maj7.

## 4. The sound, ranked by how much it matters

1. Kick and clap of an electronic kit (909 / 808 / Linn). The four-on-the-floor kick and the 2-and-4
   clap are the genre ([ujam](../web/fun-ujam-nu-disco.txt), [attack-eurodisco](../web/fun-attack-eurodisco.txt), [mr-80s](../web/fun-musicradar-80s-synthpop.txt)). Dry, punchy.
2. Synth bass, with a sub an octave below. The producer of Don't Start Now calls the bass his
   favourite part; a sub-bass "low octave copy of the main bass" sits under it
   ([sos](../web/fun-sos-dont-start-now.txt)). Short notes.
3. The pump: everything but the kick ducks on each kick (sidechain), which makes "the entire track
   feel more alive" ([ujam](../web/fun-ujam-nu-disco.txt), [mr-sidechain](../web/fun-musicradar-sidechain.txt)); DSN ducks bass and vocal with
   an LFO, 10 % in the chorus, 40 % in the verse ([sos](../web/fun-sos-dont-start-now.txt)). For us: a gain envelope on pad and bass per kick, no sample.
4. Chord sound: short stab (e-piano, piano-house, string hit) for rhythm, plus a held pad or
   strings for the chorus and breakdown ([mr-dance-pop](../web/fun-musicradar-dance-pop-hit.txt), [ujam](../web/fun-ujam-nu-disco.txt)).
5. Arpeggiated synth for the verse, filter opening as it goes ([notetracks](../web/fun-notetracks-blinding-lights.txt)).
6. Percussion colour: shaker, tambourine, cowbell, bongos ([attack-nu-disco](../web/pat-attack-nu-disco-beat.txt), [wiki](../web/fun-wiki-dont-start-now.txt)).

Not needed: a lead synth. The child plays the melody (violin, voice); in these songs the lead hook
is the singer's or doubles it ([mr-max-martin](../web/fun-musicradar-max-martin.txt)). An occasional fill or riser is enough.

## 5. Energy: how a part becomes a chorus, mapped onto our parts

What producers say:
- Verse and chorus can share chords and even melody; the chorus is "denser instrumentation, harder
  hitting beats" (Max Martin, [mr-max-martin](../web/fun-musicradar-max-martin.txt)). Blinding Lights' chorus keeps the chords and
  beat, adds louder 8th hats and a fuller low and high end ([notetracks](../web/fun-notetracks-blinding-lights.txt)).
- One new element at a time; something new about every 8 bars; pull elements out just before a big
  section ([mr-max-martin](../web/fun-musicradar-max-martin.txt), [notetracks](../web/fun-notetracks-blinding-lights.txt)).
- Top-40 EDM form: verse, riser (rising filter + snare build), drop with the full beat
  ([osborn](../web/fun-osborn-top40-edm.txt), [ku](../web/fun-ku-edm-chorus.txt), [drop](../web/fun-wiki-drop.txt)).
- Start smaller, end bigger, "then, at the end, euphoria", often a key change
  ([mr-max-martin](../web/fun-musicradar-max-martin.txt)); disco ends on an extended danceable outro ([ni-disco](../web/fun-ni-disco.txt)).

Map onto Tiluluuta's parts (style variants intro / verse / chorus / ending):

| Part | Band |
| ---- | ---- |
| Intro | kick + closed hats + filtered pad; bass in the last 2 bars |
| A (verse) | kick, clap, closed hats, octave bass, short stabs or arp; pump light |
| B (chorus) | add open off-beat hats, pad / strings, crash on 1; pump deeper |
| Last bar before B | build: kick and bass out, snare quarters → 8ths → 16ths |
| Väli (breakdown) | drums out except hats; held pad on the chords; build in its last bar |
| C, D | as B (C = a bigger last chorus: the existing key change of Task 22 gives the "euphoria") |
| Loppu | full bar, then one hit and the pad's tail |

New for the arranger: a "build bar" before a chorus-type part (no such thing exists today), and
the pump as a per-instrument gain envelope.

## 6. What to build first (for the user to agree)

1. One fun band shared by both families: electronic kit, synth bass with sub, chord stab, pad,
   pump. Sounds: Task 50.
2. Style "Disko-pop" (nu-disco, default 118 BPM): § 3 grid one; verse / chorus / intro / ending by
   § 5. The widest fit: Dua Lipa's three songs, Espresso and the Eurovision 127 BPM sweet spot.
3. Style "Euroviisu" (Euro dance, default 128, fine up to 155): § 3 grid two plus the build bar.
   Same band, other patterns: cheap once 1 and 2 exist.
4. Later: "80s" (Blinding Lights family) on the same band with a Linn-like kit and arp.

Recommendation: 1 + 2 as Task 26's first build, 3 right after. K-pop's beat switches and dance
breaks ([soundtrap-kpop](../web/fun-soundtrap-kpop.txt)) don't fit a loop-per-part band; leave them.
