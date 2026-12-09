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
