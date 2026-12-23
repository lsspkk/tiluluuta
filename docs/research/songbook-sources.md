# Songbook sources: where chord charts come from, and what we may take

Status: research (Task 91, 2026-12-13). Decides nothing by itself; the format is in
[songbook-format.md](../patterns/songbook-format.md), the licence rules in
[README.md § Licence policy](README.md#licence-policy).

## What a chart must give us

Bars. Our songs are bars of beat slots, so a source is useful only if the bar lengths can be
recovered: from bar lines in the chart, from a score, or from a recording counted by ear. Chords
over lyrics give the order of the chords but not their length.

## Formats seen

| Source | Bars | Time sig | Sections | Machine-readable | May we take it? |
| ------ | ---- | -------- | -------- | ---------------- | --------------- |
| ChordPro lyrics (`[C]Silent [G7]night`) | no | `{time:}` directive | `{start_of_verse}` … | yes | The format is free; the content is the chart writer's. |
| ChordPro grid (`{start_of_grid}`) | yes, one cell per beat, repeats, voltas | yes | yes | yes | Format free ([fmt-chordpro-grid](../web/fmt-chordpro-grid.txt), [fmt-chordpro-cheatsheet](../web/fmt-chordpro-cheatsheet.txt)). Closest to ours. |
| iReal Pro (`irealb://`) | yes, rows of 16 cells | yes | yes | scrambled on purpose; open parsers exist ([fmt-ireal-renderer](../web/fmt-ireal-renderer.txt), [fmt-pyrealparser](../web/fmt-pyrealparser.txt)) | No: forum playlists are community charts of mostly copyrighted tunes, no reuse licence found. A person may check a chord against one; nothing is copied. |
| Impro-Visor `.ls` leadsheets (GPL-2.0-or-later program, research/repos/improvisor) | yes, `|` per bar | yes | yes | yes | The program is GPL; the leadsheets carry no own licence line, and most "imaginary book" tunes are in copyright. Usable: the `changes/` folder (blues, rhythm changes, standard progressions are common knowledge) as a reference for Task 94, our own bars written, the source named. |
| MMA example songs (GPL, research/repos/mma `egs/`) | yes | yes | partly | yes | GPL, compatible; few songs we want. |
| ChoCo (JAMS, timed chords) | timed in seconds/beats | some | some | yes | Per partition licence ([data-choco](../web/data-choco.txt)); jazz/pop partitions are research data of copyrighted songs. Not for collections. |
| Chordonomicon (CSV) | no bar timing | no | sections as tags | yes | MIT stated ([data-chordonomicon](../web/data-chordonomicon.txt)) but user-made progressions of copyrighted songs; no bar lengths. Not for collections. |
| Tab sites (Ultimate Guitar, guitartabs.cc, guitartabsexplorer) | no | sometimes a note | yes | no | Their text and layout are theirs. The chord changes are facts: usable to cross-check a chord, never copied as text. |
| Free scores of public-domain songs (nuotit.info, hymnals, IMSLP) | yes | yes | yes | no (PDF images) | The tune is public domain; the edition's engraving is not ours to copy, but the bars and harmony read from it are facts. Best source. |

## How a chart is made here (the method)

1. Public-domain song: find a score. Count the bars from it; read the harmony from the
   accompaniment where there is one (Sylvian joululaulu), else write chords to the melody (Maa
   on niin kaunis: the hymnal gives the melody only). Check against one chord chart if found.
2. Song in copyright (Rudolph): only the chord changes and the title, from at least two charts
   that agree, bar lengths from the melody's phrases; no lyrics, no melody, no tab text.
3. The key for singing: C or G major, E or A minor for a minor song (Task 92), unless the score's key
   is already easy.
4. Every page relied on is saved (`scripts/webfetch.mjs`); PDFs, which the script can't read,
   are named by URL in the chart's `source.urls`.

## Christmas sources used (Task 92)

| Song | Score / charts | Notes |
| ---- | -------------- | ----- |
| Jouluyö, juhlayö (Silent Night, Gruber 1818) | Charts: [xmas-chords-silent-night-riffspot](../web/xmas-chords-silent-night-riffspot.txt) (C, F, G7), Pianote's lead sheet ([xmas-pianote-silent-night](../web/xmas-pianote-silent-night.txt), I, IV, V7 in G, 3/4) | 24 bars of 3/4, the common lullaby form ([xmas-hoffman-silent-night](../web/xmas-hoffman-silent-night.txt)). |
| Petteri Punakuono (Rudolph, Marks 1949, in copyright) | [xmas-chords-rudolph-gte](../web/xmas-chords-rudolph-gte.txt) (Gene Autry version in G), Singing Bell chord sheet in C (PDF: singing-bell.com/wp-content/uploads/2022/08/Rudolph-the-red-nosed-Reindeer_Guitar-Chords-Singing-Bell.pdf) | Chords only. The two agree on the A section (I … V7 … I) and the bridge (IV I, ii V I, V, vi/II7 V). |
| Sylvian joululaulu (Collan 1853, public domain) | Score: nuotit.info PDF (piano, 12/8, A minor; page [xmas-nuotit-sylvian](../web/xmas-nuotit-sylvian.txt)); chart: [xmas-chords-sylvian-gte](../web/xmas-chords-sylvian-gte.txt) (G minor) | The score's image is low-resolution; bars and bass line read from it, chord names checked against the chart. The collection has it in E minor, a common singing key (the user, 2026-12-13). |
| Maa on niin kaunis (Silesian tune, Breslau 1842, public domain) | Score: Norsk salmebok 2013 no. 48 "Deilig er jorden" (kirken.no PDF, melody only, D major, 4/4, 15 bars) | Chords written by us to the melody. The vahvike.fi chord sheet found in a search was gone (404). |
| Varpunen jouluaamuna (Kotilainen 1913, public domain; Task 102) | Charts: [xmas-chords-varpunen-gte](../web/xmas-chords-varpunen-gte.txt) (Cm), [xmas-chords-varpunen-ug](../web/xmas-chords-varpunen-ug.txt) (Am, Suvi Teräsniska's version). Meter: Pärssinen's trio, the publisher's preview PDF (webshop.fennicagehrman.fi/onix/media/2739781: 3/4, Moderato con calore, E minor, 8-bar intro); [xmas-fg-varpunen-trio](../web/xmas-fg-varpunen-trio.txt) | The charts agree on every line but the last (Cm: i V7 vii° i; Am chart: i V7 iv V i, used). Four verses in both. No free score found (only sold arrangements). |
| Taivas sylissäni (Himlen i min famn, Carola Häggkvist and co-writers 1999, in copyright; Task 102) | [xmas-chords-taivas-cat](../web/xmas-chords-taivas-cat.txt) and [xmas-chords-taivas-ug](../web/xmas-chords-taivas-ug.txt) (Am, identical), [xmas-chords-himlen-gte](../web/xmas-chords-himlen-gte.txt) (Norwegian, triads); writer: [xmas-wiki-carola](../web/xmas-wiki-carola.txt) | Chords only. [xmas-chords-taivas-ug2](../web/xmas-chords-taivas-ug2.txt) differs from the rest (and from itself between verses) and was not used. No score found; the meter (rocking 6/8) is the user's word. |

## Christmas candidates (Task 176, researched 2026-12-22; all built)

The songs come from the Kauneimmat Joululaulut 2026 songbook
([xmas-kjl-2026-list](../web/xmas-kjl-2026-list.txt), 26 songs). Five of them are already in the
collection. New source: the Open Hymnal Project
([xmas-openhymnal-home](../web/xmas-openhymnal-home.txt)), hymns as ABC text with bars and four
voices, each score marked public domain; one file, openhymnal.org/OpenHymnal2026.11.abc.

| Song | Music found | Status |
| ---- | ----------- | ------ |
| Arkihuolesi kaikki heitä (Madetoja 1916, died 1947, public domain) | The 1916 piano score, printed as Kuva 3 in Mäkilä 2022 (trio.journal.fi/article/download/121533/75873/262831, PDF; page [xmas-trio-madetoja](../web/xmas-trio-madetoja.txt)): A major, 4/4, 16 bars, the last four bars as the intro | Ready |
| Enkeli taivaan (Vom Himmel hoch 1539, public domain) | Open Hymnal X:61, D major, 4/4, four voices; chart [xmas-chords-enkeli-gte](../web/xmas-chords-enkeli-gte.txt) (C) | Ready |
| Kuului laulu enkelten (Angels We Have Heard on High, French trad., public domain) | Open Hymnal X:57, F major, 4/4, four voices; chart [xmas-angels-riffspot](../web/xmas-angels-riffspot.txt) (F) | Ready (the right song since 2026-12-23) |
| Enkellaulu kajahtaa (Hark! The Herald, Mendelssohn 1840, setting Cummings 1857, public domain); not on the 2026 list, first shipped by mistake as Kuului laulu enkelten | Open Hymnal X:64, F major, 4/4, four voices; chart [xmas-hark-riffspot](../web/xmas-hark-riffspot.txt) (G) | Ready |
| Ensimmäinen joulu (The First Noel, trad., public domain) | Open Hymnal X:80, D major, 3/4, four voices | Ready |
| Heinillä härkien kaukalon (French trad.) | Chart [xmas-chords-heinilla-gte](../web/xmas-chords-heinilla-gte.txt) (Am) | Needs a score for the meter and a second chart |
| En etsi valtaa, loistoa (Sibelius, died 1957: in copyright to the end of 2027) | Chart [xmas-chords-en-etsi-gte](../web/xmas-chords-en-etsi-gte.txt) (D); CPDL has a score but refuses automated downloads | Chords only; needs a second source |
| Tulkoon joulu (Simojoki 1989, in copyright) | Chart [xmas-chords-tulkoon-gte](../web/xmas-chords-tulkoon-gte.txt) (G) | Chords only; needs a second source and the meter |
| Joulupuu on rakennettu (trad.) | Chart [xmas-chords-joulupuu-gte](../web/xmas-chords-joulupuu-gte.txt) (Bm) | Needs a second source |

Second sources found while building: biblecenter.se's 46 Finnish Christmas chord sheets
([xmas-biblecenter-index](../web/xmas-biblecenter-index.txt), PDFs, chords over lyrics, no bars), used for
Arkihuolesi, Heinillä, En etsi, Tulkoon, Joulupuu, Enkeli and Oi jouluyö; Ion Mittler's MuseScore file of Joulupuu
(ionmittler.com, CC BY: exact bars and beats). Oi jouluyö (Adam 1847, public domain) is in the Open
Hymnal as its own ABC file. Tulkoon joulu: neither chart has bars; 6/8 is the user's word, the bars are read from the syllables.

Not on the 2026 list, but in the Open Hymnal in the same form: O Come, All Ye Faithful; Joy to the
World. The other songs on the list were not searched one by one, except Me käymme
joulun viettohon (Turunen, died 1979, in copyright; no chords found).

## Progression sources used (Task 94)

The study collections hold named progressions, not songs: a chord progression is common
practice, so each chart is written in our own bars from a theory page, and songs are named only
as examples (title and artist, shown on the chart as "Esimerkkejä"), each one found on the saved
page itself. Saved pages: [prog-wiki-axis](../web/prog-wiki-axis.txt),
[prog-wiki-50s](../web/prog-wiki-50s.txt), [prog-wiki-andalusian](../web/prog-wiki-andalusian.txt),
[prog-wiki-royal-road](../web/prog-wiki-royal-road.txt), [prog-wiki-pachelbel](../web/prog-wiki-pachelbel.txt),
[prog-wiki-mixolydian-rock](../web/prog-wiki-mixolydian-rock.txt) (despite its name, the I–IV–V–I page),
[prog-wiki-12-bar-blues](../web/prog-wiki-12-bar-blues.txt), [prog-wiki-ii-v-i](../web/prog-wiki-ii-v-i.txt),
[prog-wiki-rhythm-changes](../web/prog-wiki-rhythm-changes.txt), [prog-wiki-turnaround](../web/prog-wiki-turnaround.txt),
[prog-wiki-circle](../web/prog-wiki-circle.txt), [prog-wiki-dorian](../web/prog-wiki-dorian.txt),
[prog-wiki-modal-jazz](../web/prog-wiki-modal-jazz.txt), [fun-mik-progressions-2020](../web/fun-mik-progressions-2020.txt),
[harm-hooktheory-1300-songs](../web/harm-hooktheory-1300-songs.txt).

Which pop loops real songs use, measured in POP909 (909 Chinese pop songs, MIT;
`node scripts/pop909-loops.mjs`: a four-chord run played twice in a row, every rotation of a loop
counted together, a song once per loop):

| Loop family | Songs | In the collection |
| ----------- | ----- | ----------------- |
| I–vi–IV–V (50s) | 5.2 % | 50-luvun kaava (verse) |
| I–vi–ii–V (jazz turnaround) | 3.2 % | Jazzvalssi ja I–vi–ii–V-käänne (jazz) |
| I–iii–IV–V | 2.1 % | Nouseva kaava (chorus; added for this) |
| I–V–vi–IV (Axis, vi–IV–I–V) | 1.8 % | Axis-kaava (verse from vi, chorus from I); J-pop-kaava's verse vi–IV–V–I |
| IV–V–vi–iii and IV–V–iii–vi (royal road) | 2.0 % | J-pop-kaava (chorus) |
| III–vi–V–IV (Andalusian in the relative major) | 1.1 % | Andalusialainen kaava (chorus) |

The pop collection's charts are whole songs (the user, 2026-12-13: no blues or rock, a verse and a
chorus and repeats): verse, pre-chorus (nousu), chorus, twice, then a bridge (silta) and the last
choruses, Osborn's verse–prechorus–chorus rotation ([fun-osborn-top40-edm](../web/fun-osborn-top40-edm.txt));
the verse may reuse the chorus chords in another order ([fun-musicradar-max-martin](../web/fun-musicradar-max-martin.txt)).

Three-chord loops: IV–V–I 8.5 %, vi–IV–V 7.5 %, IV–V–vi 6.4 %, ii–V–I 4.4 %. POP909 is Chinese
pop, so the shares are a sample of one market, not of all pop; Hooktheory's Billboard study
agrees that IV and V are as common as I.

## Draft tasks this suggests

None added: import from a ChordPro grid is written in the format doc as not built; Task 99 (free
chord sources) already covers finding more collections.
