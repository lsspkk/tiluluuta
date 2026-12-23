/**
 * Every Finnish text the app shows, in one place, so the human can check and fix them quickly.
 *
 * One text per line: `key: 'Finnish', // new · EN: what it should say`.
 * `new` means the human has not checked it yet. `node scripts/texts.mjs` lists the unchecked
 * texts with numbers; `set` / `ok` fix and approve them (see docs/dev/texts.md).
 * A template fills `{name}` placeholders with `fill()`.
 */

export const T = {
  common: {
    back: 'Kappaleet', // EN: (back button to the song list) Songs
  },
  nav: {
    help: 'Ohje', // EN: Help (screen reader label of the Info toggle)
    chords: 'Soinnut', // EN: Chords
    song: 'Kappale', // EN: Song (form, styles, name)
    play: 'Soita', // EN: Play
    style: 'Tyyli', // EN: Style (bottom bar button)
  },
  parts: {
    intro: 'Intro', // EN: Intro
    vali: 'Väli', // EN: Interlude (between verses)
    vali2: 'Väli 2', // EN: Interlude 2 (a second, different interlude)
    loppu: 'Loppu', // EN: Ending
  },
  qualities: {
    maj: 'duuri', // EN: major
    min: 'molli', // EN: minor
  },
  laulut: {
    tagline: 'Tee omat taustanauhat!', // EN: Make your own backing band!
    empty: 'Kappaleita ei ole vielä tallennettu.', // EN: No songs yet. Make the first one!
    noChords: 'ei sointuja', // EN: no chords
    deleteAsk: 'Poistetaanko kappale?', // EN: Delete the song? (dialog title; the song name is shown under it)
    deleteYes: 'Poista', // EN: Delete (red dialog button)
    deleteCancel: 'Peruuta', // EN: Cancel (dialog button: keep the song)
    deleteLabel: 'Poista kappale', // EN: Delete song (screen reader label)
    newSong: 'Uusi kappale', // EN: New song (a Plus icon is shown before it)
    about: 'Tietoa', // EN: About (bottom bar button on the song list: licence, privacy, credits)
    tuner: 'Viritin', // EN: Tuner (button on the song list, next to a gauge icon)
    songbook: 'Sointulappuja netistä', // new · EN: Chord charts from the internet (the user's words; a row at the end of the song list that opens the song collections)
  },
  kokoelmat: {
    title: 'Sointulappuja netistä', // new · EN: Chord charts from the internet (header of the songbook screen; the user's words)
    intro: 'Nämä soinnut on koottu netin julkisista lähteistä.', // new · EN: These chords were collected from public sources on the internet. (small line under the header)
    songCount: '{n} laulua', // new · EN: {n} songs (under a collection's title)
    back: 'Takaisin', // new · EN: Back (screen reader label of the back arrow: up one level in the songbook)
    listen: 'Kuuntele', // new · EN: Listen (button that plays the chart with its style)
    stop: 'Lopeta', // new · EN: Stop (the same button while it plays)
    loading: 'Ladataan…', // new · EN: Loading… (the same button while the sounds load)
    copy: 'Kopioi omaksi', // new · EN: Copy to my songs (main button: adds the song to the song list and opens it)
    breakBars: 'Tahteja säkeistöjen välissä', // new · EN: Bars between the verses (label of the choice 0 · 1 · 2 · 4 on a Christmas song's chart)
    music: 'Sävel: {who}', // new · EN: Music: {who} (small line: composer and year)
    licencePublic: 'Vapaa käyttää: tekijänoikeus on päättynyt.', // new · EN: Free to use: the copyright has expired.
    licenceChords: 'Laulu on tekijänoikeuden alainen, tässä on vain sen soinnut.', // new · EN: The song is under copyright; only its chords are here.
    fromScore: 'Soinnut nuoteista: {hosts}', // new · EN: Chords read from sheet music: {hosts} (web site names)
    fromCharts: 'Lähteet: {hosts}', // new · EN: Sources: {hosts} (web site names of the chord charts; the user's wording, 2026-12-13)
    fromEar: 'Soinnut korvakuulolta.', // new · EN: Chords written down by ear.
    licenceCommon: 'Paljon käytetty sointukierto.', // new · EN: A much-used chord progression (the user's wording, 2026-12-13). (a progression chart, not a song)
    fromTheory: 'Musiikin teorian lähteet: {hosts}', // new · EN: Music theory sources: {hosts} (web site names; the user's wording, 2026-12-13)
    examples: 'Esimerkkejä: {songs}', // new · EN: Examples: {songs} (songs that use this progression, title and artist)
    simpler: 'Soinnut, joita yksinkertaistettu: {chords}', // new · EN: Chords that were simplified: {chords} (the user's wording, 2026-12-13)
    fitted: 'Joidenkin tahtien pituutta on muutettu.', // new · EN: Some bars were changed to the song's bar length.
  },
  soinnut: {
    fillIntro4: 'B:n 4 viimeistä', // EN: Last 4 chords of B
    fillIntro2: 'B:n 2 viimeistä', // EN: Last 2 chords of B
    fillVali: '2 viimeistä tahtia', // EN: The last 2 bars
    fillLoppu: 'Kotisointu', // EN: The home chord
    oneTap: 'Painalluksella:', // EN: With one tap:
    undo: 'Peru', // EN: Undo (screen reader label of the undo icon)
    roundRoots: 'Sävelet', // EN: Step 1: Notes (tap the chord roots, fast)
    step: 'Askel', // EN: Step (screen reader label of the Tahti / ½ / Isku control: how much one note fills and how far the cursor moves)
    stepBar: 'Tahti', // EN: Bar (a note fills the whole bar, then the next bar)
    stepBeat: 'Isku', // EN: Beat (a note fills one beat, then the next beat)
    roundChords: 'Soinnut', // EN: Step 2: Chords (major, minor, 7 from the key)
    roundMore: 'Lisää', // new · EN: More (a third tab after Notes and Chords: extra chord kinds like 9, 6/9, m7♭5 and the bass note; optional, never a required step)
    moreHint: 'Valitse sointu ja anna sille lisäväri tai oma bassosävel.', // new · EN: Pick a chord and give it an extra colour or its own bass note. (help text of the More tab)
    bass: 'Basso', // new · EN: Bass (small label above the row of bass-note keys: /E, /G…)
    rootsHint: 'Klikkaa nuotti.', // EN: Tap a note. It fills the whole bar.
    slotHint: 'Klikkaa tahtia, niin se aukeaa isona. Valitse isku ja klikkaa nuotti.', // EN: Tap a bar and it opens big. Pick a beat and tap a note.
    clear: 'Tyhjennä', // EN: Clear (the chosen beat, or the whole bar)
    removeBar: 'Poista tahti', // EN: Delete bar
    key: 'Sävellaji:', // EN: Key: (label before the key name)
    keyMajor: '{root}-duuri', // EN: {root} major (name of a key)
    keyMinor: '{root}-molli', // EN: {root} minor (name of a key)
    keyGuessed: '(arvattu)', // EN: (guessed) — shown after the key until the child chooses one
    changeKey: 'Vaihda sävellaji', // EN: Change the key (screen reader label of the chevron button)
    transpose: 'Transponointi', // EN: Transposition (moves the whole song; label before the −1 / +1 buttons in the key panel)
    transposeDown: 'Puoli sävelaskelta alas', // EN: Move a semitone down (screen reader label of −1)
    transposeUp: 'Puoli sävelaskelta ylös', // EN: Move a semitone up (screen reader label of +1)
    chordsHint: 'Valitse sointu ja klikkaa sen laji. Nuolilla pääset edelliseen ja seuraavaan.', // EN: Pick a chord and tap its kind. The arrows go to the previous and next chord.
    repeat: 'Sama uudestaan', // new · EN: The same again (screen reader label of the Repeat key: writes the bar before again)
    kinds: 'Sointulajit', // new · EN: Chord kinds (screen reader label of the 'm 7' chip that shows the kinds over the note keys)
    prevChord: 'Edellinen sointu', // EN: Previous chord (screen reader label of ‹)
    emptyPart: 'Osassa ei ole sointuja, valitse nuotit vaiheessa 1.', // EN: This part has no chords yet. Enter the notes in step 1.
    toRoots: 'Vaiheeseen 1', // EN: To step 1 (button that goes to round 1)
    nextChord: 'Seuraava sointu', // EN: Next chord (screen reader label of ›)
  },
  alue: {
    open: 'Valitse tahteja', // new · EN: Choose bars (screen reader label of the button that starts choosing an area of bars to copy)
    close: 'Lopeta valitseminen', // new · EN: Stop choosing (screen reader label of the X)
    pickOne: 'Klikkaa tahtia.', // new · EN: Tap a bar. (nothing chosen yet; either end of the area)
    pickOther: 'Valitse alue tai kopioi tämä tahti.', // EN: Choose an area, or copy this bar. (one bar chosen; a tap on another bar, before or after it, marks the area)
    chosen: '{n} tahtia valittu', // new · EN: {n} bars chosen
    copied: 'Kopioitu. Klikkaa tahtia, johon haluat liittää.', // new · EN: Copied. Tap the bar where you want to paste.
    pasted: 'Liitetty.', // new · EN: Pasted.
    removed: 'Poistettu.', // new · EN: Deleted.
    copy: 'Kopioi', // new · EN: Copy (button: the chosen bars)
    paste: 'Liitä', // new · EN: Paste (button: the copied bars over the chosen bar and on)
    remove: 'Poista', // new · EN: Delete (button: the chosen bars)
  },
  tiedosto: {
    share: 'Jaa kappale', // new · EN: Share the song (screen reader label of the icon button in the song's header: sends or saves the song as a file)
    importFile: 'Tuo tiedosto', // new · EN: Import a file (button at the end of the song list)
    exportAll: 'Vie kaikki', // new · EN: Export all (button at the end of the song list: every song into one file)
    allName: 'Tiluluutan kappaleet', // new · EN: Tiluluuta's songs (the name of the file with every song)
    added: 'Lisätty: {names}', // new · EN: Added: {names} (after an import; song names)
    unknown: 'Näitä sointuja en tunne, ne jäivät pois: {chords}', // new · EN: I don't know these chords, they were left out: {chords}
    newer: 'Tiedosto on tehty uudemmalla Tiluluutalla. Päivitä sovellus lataamalla sivu uudelleen.', // new · EN: The file was made with a newer Tiluluuta. Update the app by reloading the page.
    noGrid: 'Tiedostosta ei löytynyt sointuja tahdeittain.', // new · EN: No chords in bars were found in the file.
    failed: 'Tiedostoa ei voitu tallentaa.', // new · EN: The file could not be saved.
  },
  ohje: {
    write: 'Kirjoita', // new · EN: Write (heading of a group in the keyboard grid's help panel)
    chord: 'Sointu', // new · EN: A chord (the key shown: Am7)
    nextBeat: 'Seuraava isku', // new · EN: Next beat (Space)
    nextBar: 'Seuraava tahti', // new · EN: Next bar (the bar line key)
    hold: 'Sointu jatkuu', // new · EN: The chord goes on (a dot)
    repeat: 'Tahti uudestaan', // new · EN: The bar again (%)
    inKey: 'Sävellajin soinnut', // new · EN: The key's own chords (1–7)
    choices: 'Sointuvaihtoehdot', // new · EN: Chord choices (Tab)
    names: 'H on H ja B on B♭.', // new · EN: H is B and B is B-flat. (small note under the group)
    move: 'Liiku', // new · EN: Move (heading)
    around: 'Iskusta toiseen', // new · EN: From beat to beat (the arrows)
    rowEnds: 'Rivin päihin', // new · EN: To the row's ends (Home, End)
    bars: 'Tahdit', // new · EN: Bars (heading)
    barHere: 'Lisää tähän', // new · EN: Add here (Ctrl+Enter)
    barEnd: 'Lisää loppuun', // new · EN: Add at the end (Ctrl+Shift+Enter)
    barRemove: 'Poista', // new · EN: Delete (Ctrl+Backspace)
    copying: 'Valitse ja kopioi', // new · EN: Choose and copy (heading)
    mark: 'Valitse tahteja', // new · EN: Choose bars (Shift + arrows)
    markAll: 'Valitse koko osa', // new · EN: Choose the whole part (Ctrl+A)
    copy: 'Kopioi', // new · EN: Copy (Ctrl+C)
    cut: 'Leikkaa', // new · EN: Cut (Ctrl+X)
    paste: 'Liitä', // new · EN: Paste (Ctrl+V)
    fix: 'Korjaa', // new · EN: Fix (heading)
    clear: 'Tyhjennä isku', // new · EN: Clear the beat (Backspace)
    undo: 'Peru', // new · EN: Undo (Ctrl+Z)
    help: 'Tämä ohje', // new · EN: This help (the ? key shows and hides the panel)
    keySpace: 'Välilyönti', // new · EN: Space (the name on a drawn key)
    keyTab: 'Sarkain', // new · EN: Tab (key name)
    keyShift: 'Vaihto', // new · EN: Shift (key name)
    keyBackspace: 'Askelpalautin', // new · EN: Backspace (key name)
    keyArrows: 'Nuolet', // new · EN: Arrows (key name)
    pasteText: 'Voit liittää myös tekstiä: C | G7 | Am F | C', // new · EN: You can paste text too: C | G7 | Am F | C (small note under the group)
  },
  nappaimisto: {
    open: 'Kirjoita näppäimistöllä', // new · EN: Type with the keyboard (Soinnut's button, wide screens only: opens the keyboard grid)
    back: 'Takaisin sointuihin', // new · EN: Back to the chords (screen reader label of the grid's back button)
    help: 'Näppäimet', // new · EN: Keys (screen reader label and hover text of the keyboard icon button at the end of the parts row: shows and hides the list of keys)
    barHere: 'Tahti tähän', // new · EN: Bar here (small button with a plus icon: an empty bar at the cursor)
    barEnd: 'Tahti loppuun', // new · EN: Bar at the end (small button with a plus icon: an empty bar at the part's end)
    barAdded: 'Tahti lisätty', // new · EN: Bar added (the status line)
    addPart: 'Lisää osa {part}', // new · EN: Add the part {part} (screen reader label of the +B, +C … chips)
    copied: '{n} tahtia kopioitu', // new · EN: {n} bars copied (the status line after Ctrl+C)
    removed: '{n} tahtia poistettu', // new · EN: {n} bars deleted (the status line after Delete or Ctrl+X on chosen bars)
    grid: 'Kappaleen soinnut tahdeittain', // new · EN: The song's chords bar by bar (screen reader name of the grid)
    cell: '{part}, tahti {bar}, isku {beat}: {chord}', // new · EN: {part}, bar {bar}, beat {beat}: {chord} (screen reader label of one cell)
    empty: 'tyhjä', // new · EN: empty (a cell with no chord yet)
    held: 'edellinen sointu jatkuu', // new · EN: the chord before continues (a held beat)
    unknown: 'En tunne sointua "{text}".', // new · EN: I don't know the chord "{text}". (the status line under the grid)
    simpler: 'Bändi soittaa sen näin: {chord}', // new · EN: The band plays it like this: {chord} (after a chord the app plays simpler, e.g. Hm7b5 → Hdim)
    suggest: 'Sointuvaihtoehdot', // new · EN: Chord choices (screen reader name of the Tab list)
    pasted: '{n} tahtia liitetty', // new · EN: {n} bars pasted (the status line after a paste)
  },
  kappale: {
    title: 'Kappale', // EN: Song
    nameLabel: 'Kappaleen nimi', // EN: Song name (screen reader label of the name field)
    newName: 'Arvo uusi nimi', // EN: Pick a new random name (screen reader label of the icon-only dice button)
    form: 'Järjestys', // EN: Order (of the parts)
    length: '{bars} tahtia · noin {time}', // EN: {bars} bars · about {time} (the song's length under the blocks, time like 1:35)
    copy: 'Tuplaa', // EN: Copy (puts a duplicate of the selected block right after it; a Copy icon before it)
    remove: 'Poista', // EN: Remove (removes the selected block)
    skippedOne: 'Osa {parts} ohitetaan, koska siihen ei ole merkitty sointuja.', // EN: The part {parts} is skipped, because no chords are marked in it (quiet hint under the grid; one part)
    skippedMany: 'Osat {parts} ohitetaan, koska niihin ei ole merkitty sointuja.', // EN: The parts {parts} are skipped, because no chords are marked in them (several parts, e.g. "Intro, Väli ja Loppu")
    and: 'ja', // EN: and (joins the last two part names in the hint above)
    playFrom: 'Soita', // EN: Play (plays the song from the selected block on, and opens the player)
  },
  tyyli: {
    prevGroup: 'Edelliset tyylit', // new · EN: Previous styles (screen reader label of the banner's left arrow: the previous group of styles)
    nextGroup: 'Seuraavat tyylit', // new · EN: Next styles (screen reader label of the banner's right arrow: the next group of styles)
    groupOf: '{n} / {total}', // new · EN: 2 / 5 (the banner's counter: which group of styles of how many)
    title: 'Tyyli', // EN: Style (screen title: time signature and band styles)
    styleA: 'A- ja C-osan tyyli', // EN: Style of parts A and C (C plays like A)
    styleB: 'B- ja D-osan tyyli', // EN: Style of parts B and D (D plays like B)
    styleFrame: 'Intron ja välisoiton tyyli', // EN: Style of the intro, interlude and ending
    meter: 'Tahtilaji', // EN: Time signature
    meter4: 'tavallinen', // EN: (under 4/4) the usual one
    meter3: 'valssi', // EN: (under 3/4) waltz
    meter2: 'polkka, marssi', // EN: (under 2/4) polka, march
    meter68: 'Keinurock', // EN: (under 6/8) a rocking six: two swaying beats of three (the user writes the Finnish)
    styles: 'Tyylit', // EN: Styles (section title)
    groupDancepop: 'Dancepop', // EN: Dance pop (heading of the dance band's styles in the style list)
    groupOther: 'Muut tyylit', // EN: Other styles (heading of the rest of the style list)
    slotA: 'A- ja C-osa', // EN: Parts A and C (row label in the style list)
    slotB: 'B- ja D-osa', // EN: Parts B and D
    slotFrame: 'Intro, väli, loppu', // EN: Intro, interlude, ending (row label)
    splitParts: 'Osat erikseen', // EN: Parts separately (opens a style choice per part: A, B, intro/ending)
    chosen: 'Valittu', // EN: Chosen (screen reader label of the check mark)
  },
  styles: {
    pop: 'Pop', // EN: Pop
    popHint: 'Iloinen ja tasainen', // EN: Happy and steady
    disko: 'Disko', // EN: Disco (four on the floor, the Eurovision dance-floor sound)
    diskoHint: 'Eurovision dance-meininkiä', // EN: Eurovision dance fun
    dance: 'Dance', // EN: Dance (2000s trance and EDM: Sandstorm's 16ths, Avicii's plucked chords; Task 146)
    danceHint: 'Trance ja EDM', // new · EN: Trance and EDM (the style's short hint under its name; genre words kept as they are)
    diskopop: 'Diskopop', // EN: Disco pop (2020s disco pop: syncopated bass, muted guitar, strings, horns)
    diskopopHint: 'Funkkibasso ja jouset', // EN: Funky bass and strings
    euroviisu: 'Euroviisu', // EN: Eurovision (quiet half-time verse, the chorus breaks into a pumping dance beat)
    euroviisuHint: 'Hiljainen alku, kertsissä räjähtää', // EN: Starts quiet, explodes in the chorus
    synthpop: 'Synthpop', // EN: Synth-pop (four on the floor, bright synth chords on the off-beats)
    synthpopHint: 'Kirkkaat syntikat tanssirytmissä', // EN: Bright synths on a dance beat
    futurebass: 'Future bass', // EN: Future bass (half-time, big wide synth chords that pump)
    futurebassHint: 'Suurta sykettä', // EN: Big pumping chords
    popballad: 'Popballadi', // EN: Pop ballad (M14: piano, soft drums, strings in the chorus; new beside Balladi)
    popballadHint: 'Piano ja pehmeät rummut', // EN: Piano and soft drums
    swingband: 'Swingtrio', // EN: Swing trio (M14: ride cymbal, walking double bass, piano comping; new beside Swing)
    swingbandHint: 'Kävelevä basso ja ride', // EN: Walking bass and ride cymbal
    folkband: 'Akustinen folk', // EN: Acoustic folk (M14: guitar boom-chuck, mandolin chop, double bass, flute arpeggios)
    folkbandHint: 'Kitara, mandoliini ja huilu', // EN: Guitar, mandolin and flute
    chillhop: 'Chillhop', // EN: Chillhop (calm, lazy beat, warm electric piano, round bass, acoustic guitar)
    chillhopHint: 'Rauhallinen ja lämmin', // EN: Calm and warm
    jouluyo: 'Jouluyö', // new · EN: Christmas night (3/4 lullaby after Silent Night: guitar arpeggios, warm pad, celesta)
    jouluyoHint: 'Hiljainen ja kimalteleva', // new · EN: Quiet and sparkling
    porokyyti: 'Porokyyti', // new · EN: Reindeer ride (after Rudolph: Be My Baby beat, sleigh bells, glockenspiel)
    porokyytiHint: 'Kulkuset ja pehmeä komppi', // new · EN: Sleigh bells and a soft beat
    sylvia: 'Joulusylvia', // new · EN: Sylvia's Christmas song (12/8 after Collan's piano part: the rhythmic chord figure, strings, flute)
    sylviaHint: 'Keinuva ja kaihoisa', // new · EN: Swaying and wistful
    maakaunis: 'Kaunismaa', // new · EN: The earth is so beautiful (the hymn: quarter chords, held pad, celesta)
    maakaunisHint: 'Juhlava ja lempeä', // new · EN: Solemn and gentle
    varpunen: 'Varpunen', // new · EN: The sparrow (3/4 in minor after Varpunen jouluaamuna: harp-like piano, strings, a glockenspiel chirp)
    varpunenHint: 'Haikea ja lämmin', // new · EN: Wistful and warm
    taivassyli: 'Taivassyli', // new · EN: Heaven in my arms (a rocking 6/8 lullaby after Taivas sylissäni: broken piano chords, warm pad, bells)
    taivassyliHint: 'Keinuva tuutulaulu', // new · EN: A rocking lullaby
    purkkapop: 'Purkkapop', // EN: Bubblegum pop
    purkkapopHint: 'Pirteä ja rytmikäs', // EN: Bright and rhythmic
    rock: 'Rock', // EN: Rock
    rockHint: 'Kova ja reipas', // EN: Loud and lively
    balladi: 'Balladi', // EN: Ballad
    balladiHint: 'Hidas ja kaunis', // EN: Slow and beautiful
    swing: 'Swing', // EN: Swing
    swingHint: 'Keinuva jazz', // EN: Swinging jazz
    folk: 'Folk', // EN: Folk (4/4, light strummed chords and a tambourine)
    folkHint: 'Kevyt ja leppoisa', // EN: Light and easy-going
    country: 'Country', // EN: Country (4/4 country swing)
    countryHint: 'Reipas ja keinuva', // EN: Brisk and swinging
    bossa: 'Bossa', // EN: Bossa nova (4/4, Brazilian)
    bossaHint: 'Pehmeä Brasilian rytmi', // EN: A soft Brazilian rhythm
    kantrivalssi: 'Kantrivalssi', // EN: Country waltz (3/4)
    kantrivalssiHint: 'Kitaravalssi', // EN: A guitar waltz
    jazzvalssi: 'Jazzvalssi', // EN: Jazz waltz (3/4)
    jazzvalssiHint: 'Keinuva jazz kolmeen', // EN: Swinging jazz in three
    dixie: 'Dixie', // EN: Dixieland march (2/4)
    dixieHint: 'Positiivinen torvisoittokunnan marssi', // EN: A happy brass-band march
    tuutu68: 'Tuutulaulu', // EN: Lullaby (a 6/8 style: the piano rocks gently in eighth notes, a soft bass, no drums)
    tuutu68Hint: 'Piano keinuttaa hiljaa, ei rumpuja', // EN: The piano rocks softly, no drums
    swing68: 'Swing', // EN: Swing (a 6/8 swing: brushes, bass on both beats, the piano twice a bar)
    swing68Hint: 'Keinuva swing kahdella iskulla', // EN: A swaying swing with two beats a bar
    blues68: 'Blues', // EN: Blues (a slow 6/8 blues: the drums pulse every eighth)
    blues68Hint: 'Hidas blues, rummut sykkivät tasaisesti', // EN: A slow blues, the drums pulse evenly
    marssi68: 'Marssi', // EN: March (a 6/8 march: the drums march in two, the band answers in threes)
    marssi68Hint: 'Reipas marssi kolmen askeleen keinunnalla', // EN: A brisk march with a lilt of three
    valssi: 'Valssi', // EN: Waltz (3/4)
    valssiHint: 'Keinuva tanssi', // EN: A turning dance
    kehtolaulu: 'Kehtolaulu', // EN: Lullaby (3/4)
    kehtolauluHint: 'Hiljainen ja pehmeä', // EN: Quiet and soft
    polkka: 'Polkka', // EN: Polka (2/4)
    polkkaHint: 'Hyppivä tanssi', // EN: A hopping dance
    marssi: 'Marssi', // EN: March (2/4)
    marssiHint: 'Reipas askel', // EN: Brisk steps
    pelimannivalssi: 'Pelimannivalssi', // EN: Folk waltz (fiddlers' waltz, 3/4)
    pelimannivalssiHint: 'Vanha valssi', // EN: An old dance waltz
    hidasvalssi: 'Hidas valssi', // EN: Slow waltz, long chords (3/4)
    hidasvalssiHint: 'Pitkät soinnut, rauhallinen', // EN: Long chords, calm
    polska: 'Polska', // EN: Polska (3/4 Nordic dance, not a waltz)
    polskaHint: 'Vanha pohjoinen tanssi', // EN: An old Nordic dance
    sottiisi: 'Sottiisi', // EN: Schottische (4/4)
    sottiisiHint: 'Pomppiva vanha tanssi', // EN: A bouncy old dance
    jenkka: 'Jenkka', // EN: Jenkka, Finnish schottische, faster (4/4)
    jenkkaHint: 'Nopea ja hyppivä', // EN: Fast and hopping
  },
  sounds: {
    title: 'Äänitiedostot', // new · EN: Sound files (the sound status button's label and the panel's title)
    checking: 'Tarkistetaan ääniä…', // EN: Checking the sounds…
    downloading: 'Ladataan', // EN: Downloading (followed by the file's path)
    ready: 'Kaikki äänet ovat laitteella', // EN: All sounds are on the device
    offline: 'Ei verkkoa: soitetaan laitteelle tallennetuilla äänillä', // EN: No network: playing the sounds stored on the device
    unsupported: 'Tämä yhteys ei tallenna ääniä', // EN: This connection doesn't store sounds
    error: 'Osa äänistä ei latautunut, yritetään uudelleen ensi kerralla', // EN: Some sounds didn't download; trying again next time
    count: 'Äänitiedostoja', // EN: Sound files (n / total on the device)
    size: 'Käytetty levytila', // EN: Disk space used (sound files stored / total, MB)
    decode: 'Latauksen kesto', // EN: Load time (the band's last load and decode time)
    where: 'Äänet tallennetaan selaimen levytilaan, joka sillä on varattuna tätä verkkosivua varten.', // EN: The sounds are saved in the browser's disk space reserved for this website (the user's wording)
    keep: 'Pidä äänet laitteella', // EN: Keep the sounds on the device (asks the browser for persistent storage)
    reload: 'Lataa äänet uudelleen', // new · EN: Download the sounds again (empties the stored sounds and downloads every file anew)
    repair: 'Resetoi äänimoottori', // EN: Reset the sound engine (moved here from the player, soitto.repairSound; the user's wording 2026-12-08)
    engine: 'Jokainen sävel on äänitetty näyte. Selain soittaa ne Web Audio -rajapinnalla, ja kappaleen sävelet ajastetaan hetkeä etukäteen, jotta rytmi pysyy tasaisena.', // new · EN: Every note is a recorded sample. The browser plays them with the Web Audio interface, and the song's notes are timed a moment ahead so the rhythm stays even. (how the sound engine works)
  },
  mixer: {
    title: 'Soittimet', // EN: Instruments (section title of the mixer)
    drums: 'Rummut', // EN: Drums
    bass: 'Basso', // EN: Bass
    piano: 'Piano', // EN: Piano (plays the chords)
    /** The fader's short name: the main word of a long instrument name (Task 118, the user's examples Kontrabasso → Basso, Akustinen kitara → Kitara). */
    short: {
      upright: 'Basso', // new · EN: Bass (the double bass, short)
      synthbass: 'Basso', // new · EN: Bass (the synth bass, short)
      discobass: 'Basso', // new · EN: Bass (Disko's bass with a little synth, short)
      bass808: 'Basso', // new · EN: Bass (the 808 bass, short)
      epiano: 'Piano', // new · EN: Piano (the electric piano, short)
      epwarm: 'Piano', // new · EN: Piano (the warm electric piano, short)
      steelgtr: 'Kitara', // new · EN: Guitar (the acoustic guitar, short)
      nylon: 'Kitara', // new · EN: Guitar (the nylon-string guitar, short)
      drivegtr: 'Kitara', // new · EN: Guitar (the overdriven guitar, short)
      rockgtr: 'Kitara', // new · EN: Guitar (Rock's distorted power chords, short)
      rockmute: 'Vaimennus', // new · EN: Muted (Rock's palm-muted guitar, short)
      rockcrunch: 'Kitara', // new · EN: Guitar (Rock's low-gain crunch, short)
      rockbass: 'Basso', // new · EN: Bass (Rock's bass, short)
      elgtr: 'Kitara', // new · EN: Guitar (the clean electric guitar, short)
      glockhall: 'Kellopeli', // new · EN: Glockenspiel (with echo, short)
      warmpad: 'Syntikka', // new · EN: Synth (the warm pad, short)
      junopad: 'Syntikka', // new · EN: Synth (the Juno-style pad, short)
      voxpad: 'Kuoro', // new · EN: Choir (the vocal ooh pad, short)
    },
  },
  soitto: {
    marker: 'Vaihda soittokohdan merkki', // EN: Change the where-are-we marker (aria-label of the look button)
    markerBall: 'Pallo', // EN: Ball (a ball hops from beat to beat)
    markerLights: 'Valot', // EN: Lights (beat lights under the playing bar)
    markerTint: 'Väri', // EN: Colour (only the bar tint and the coloured chord)
    firstChord: 'Lisää ensimmäinen sointu', // EN: Add the first chord (a Music icon is shown before it)
    bar: '{part} · tahti {n}', // EN: {part} · bar {n}
    ready: 'Valmiina?', // EN: Ready?
    countIn: 'Rumpali laskee kappaleen käyntiin.', // EN: The band counts 1 2 3 4 first.
    next: 'Seuraava:', // EN: Next:
    end: 'loppu', // EN: the end (no next chord)
    play: 'Soita', // EN: Play (a Play icon is shown before it)
    loadingLine: 'Ladataan soittimia', // EN: Loading the instruments (small line on the tempo button, under the percentage, while the band loads before the first play)
    stop: 'Lopeta', // EN: Stop (a Square icon is shown before it)
    tap: 'Tempo', // EN: Tempo (small line on the tempo button, under the number; it opens the tempo panel)
    tapAlong: 'Napauta', // EN: Tap (tap tempo: tap along with the beat, 4 taps)
    styleTempo: 'Tyylin tempo {n}', // new · EN: The style's tempo {n} (a button in the tempo panel: puts back the tempo the chosen style was written for)
    slider: 'Tempo', // EN: Tempo (screen reader label of the tempo slider)
  },
  /** Italian tempo words: the current one in handwriting over the tempo slider (musical terms, kept in Italian). */
  tempoTerms: {
    largo: 'Largo', // EN: Largo (broad, very slow; up to 59)
    larghetto: 'Larghetto', // EN: Larghetto (rather broad; 60–65)
    adagio: 'Adagio', // EN: Adagio (slow, at ease; 66–72)
    adagietto: 'Adagietto', // EN: Adagietto (a little faster than adagio; 73–79)
    andante: 'Andante', // EN: Andante (walking pace; 80–95)
    andantino: 'Andantino', // EN: Andantino (a little faster than andante; 96–107)
    moderato: 'Moderato', // EN: Moderato (moderate; 108–111)
    allegretto: 'Allegretto', // EN: Allegretto (moderately fast; 112–119)
    allegro: 'Allegro', // EN: Allegro (fast, cheerful; 120–155)
    vivace: 'Vivace', // EN: Vivace (lively and fast; 156–167)
    presto: 'Presto', // EN: Presto (very fast; 168–199)
    prestissimo: 'Prestissimo', // EN: Prestissimo (as fast as possible; 200, the app's top speed)
  },
  viritin: {
    title: 'Viritin', // EN: Tuner
    dial: 'Viritysmittari', // EN: Tuning meter (screen reader label)
    playString: 'Kuuntelen säveltä', // EN: Listening for a note (shown while the tuner hears nothing; the user's wording)
    notOpenString: 'Tämä ei ole avoin kieli.', // EN: This is not an open string.
    inTune: 'Hyvä! Kieli on vireessä', // EN: Good! The string is in tune
    tooLow: 'Liian matala: kiristä vähän', // EN: Too low: tighten a little
    tooHigh: 'Liian korkea: löysää vähän', // EN: Too high: loosen a little
    micError: 'Mikrofonia ei saa päälle, tarkista selaimen asetukset.', // EN: The microphone did not open. Allow it in the browser settings.
    micOn: 'Mikrofoni päälle', // EN: Microphone on (only shown when the mic is off: after the app was in the background, or the phone wants a tap; a Mic icon before it)
    violin: 'Viulu', // EN: Violin (label above the violin strings)
    guitar: 'Kitara', // EN: Guitar (label above the guitar strings)
    reference: 'Ohjelman viritystaso: A = 440Hz', // EN: The band plays at A = 440 Hz. Tune to the same.
  },
  names: {
    adjectives: 'Hassu, Hupsu, Iloinen, Pieni, Iso, Pörröinen, Kiltti, Hurja, Villi, Uninen, Nälkäinen, Utelias, Rohkea, Reipas, Vikkelä, Laiska, Pirteä, Pullea, Pehmeä, Rapea, Makea, Suloinen, Lempeä, Ujo, Ovela, Viisas, Mahtava, Kummallinen, Onnellinen, Sininen, Punainen, Keltainen, Kultainen, Hopeinen, Hyppivä, Lentävä, Tanssiva', // EN: adjectives for silly song names (adjective + noun), comma separated
    cakes: 'Kakku, Täytekakku, Juustokakku, Mutakakku, Kuppikakku, Pannukakku, Piparkakku, Pulla, Korvapuusti, Munkki, Donitsi, Torttu, Mansikkatorttu, Tuulihattu, Mokkapala, Leivos, Muffinssi, Laskiaispulla, Karjalanpiirakka, Piirakka', // EN: cakes and pastries (source: fi.wikipedia Leivonnainen, Kakku)
    sweets: 'Karkki, Suklaa, Lakritsi, Salmiakki, Toffee, Karamelli, Tikkukaramelli, Marmeladi, Marsipaani, Pastilli, Viinikumi, Konvehti, Suklaapatukka', // EN: sweets (source: fi.wikipedia Makeinen)
    breads: 'Leipä, Ruisleipä, Ohraleipä, Rieska, Kyrsä, Sämpylä, Rinkeli, Tippaleipä', // EN: breads (source: fi.wikipedia Leipä, Leivonnainen)
    animals: 'Kettu, Orava, Siili, Karhu, Ilves, Hirvi, Poro, Saukko, Mäyrä, Kärppä, Näätä, Lumikko, Susi, Ahma, Peura, Naali, Rusakko, Harakka, Varis, Peippo, Talitiainen, Sinitiainen, Punatulkku, Punarinta, Satakieli, Västäräkki, Huuhkaja, Kurki, Käki, Metso, Teeri, Tilhi, Närhi, Varpunen, Korppi, Kiuru', // EN: animals and birds of Finland (source: fi.wikipedia lists of mammals, birds)
    toys: 'Nukke, Nalle, Pehmolelu, Leikkiauto, Pikkuauto, Palikka, Palapeli, Hyrrä, Jojo, Kaleidoskooppi, Käpylehmä, Kaarnalaiva, Puuhevonen, Hyppynaru, Frisbee, Jalkapallo, Muovailuvaha, Vesipyssy, Nukkekoti, Leikkijuna', // EN: toys (source: fi.wikipedia Lelu)
  },
  tietoa: {
    title: 'Tietoa', // EN: About (screen title)
    licenceHead: 'Lisenssi', // EN: Licence
    licence: 'Tiluluuta on ilmainen avoimen lähdekoodin sovellus (GPL-3.0-or-later). Saat käyttää, muuttaa ja jakaa sitä.', // EN: Tiluluuta is a free, open-source app (GPL-3.0-or-later). You may use, change and share it.
    licenceLink: 'Lisenssin teksti', // EN: The licence text (link)
    sourceHead: 'Lähdekoodi', // EN: Source code
    privacyHead: 'Yksityisyys', // EN: Privacy
    privacy: 'Ei evästeitä, ei mainoksia eikä seurantaa. Kappaleet tallennetaan laitteeseen, jolla käytät selainta.', // EN: No cookies, no ads, no tracking. Songs are saved on the device whose browser you use.
    soundsHead: 'Äänet', // EN: Sounds
    sounds: 'Salamander Grand Piano by Alexander Holm (CC BY 3.0) · Virtuosity Drums, Karoryfer Big Rusty Drums, VSCO 2 Community Edition ja D. Smolkenin kontrabasso (CC0) · GeneralUser GS by S. Christian Collins (GeneralUser GS License) · Hydrogen TR-808 drum samples (GPL-2.0) · Meta Open Sound -teräskielinen kitara (CC0) · FreePats Hohner -haitari, näytteet Jeff Stauffer (CC0) · Dancepop-syntikat: omat', // new · EN: sound credits, Tasks 151-152 put first: the piano, the drum kits, the strings and flute, the double bass (licences as each set's repository states them); Task 105: GeneralUser GS, Hydrogen's 808 kit, our own synths; Task 120: the Meta steel-string guitar and the FreePats Hohner accordion, samples by Jeff Stauffer (CC0, credited as thanks)
    soundsLink: 'Äänten lähteet ja lisenssit', // EN: Sound sources and licences (link)
    stylesHead: 'Tyylit', // EN: Styles (heading of the style credits)
    styles: 'Tyylit on kirjoitettu musiikin teorian ja internetistä haettujen kuvausten perusteella. Monen tyylin ensimmäinen versio oli Bob van der Poelin MMA-ohjelmasta (Musical MIDI Accompaniment, GPL-2.0-or-later). Rumpukuviot ja -fillit ovat oikeiden rumpaleiden soittamia Googlen Groove MIDI Datasetista (CC BY 4.0). Pop-tyylien piano- ja bassokuviot perustuvat oikeiden pianistien soittoon POP909-aineistossa (Music X Lab, MIT). Kitaran rämpytys on mitattu oikeiden kitaristien soitosta GuitarSet-aineistossa (Xi ym., CC BY 4.0).', // new · EN: The styles were written from music theory and descriptions found on the internet. Many styles' first version was from Bob van der Poel's MMA (GPL-2.0-or-later). The drum patterns and fills are played by real drummers, from Google's Groove MIDI Dataset (CC BY 4.0). The pop styles' piano and bass patterns are based on real pianists' playing in the POP909 dataset (Music X Lab, MIT). The guitar's strumming is measured from real guitarists' playing in the GuitarSet dataset (Xi et al., CC BY 4.0; Task 125).
    stylesLink: 'Tyylien lähteet', // EN: Style sources (link)
    studio: 'Tyylistudio', // EN: Style studio (a quiet link at the bottom of About, next to Kuviopaja)
    workbench: 'Kuviopaja', // EN: Pattern workbench (a quiet link at the bottom of About, to the tool for the adult who works the styles)
    version: 'Versio', // new · EN: Version (the fixed line at the bottom of About, before the commit hash)
    devVersion: 'kehitys', // new · EN: development (after the hash when the app runs on the dev server)
  },
  kehitys: {
    title: 'Kehitys', // new · EN: Development (dev server only: the icon button's label on the song list, and the title of the screen listing the listening tests and tools)
    listenHead: 'Kuunteluhuone', // new · EN: Listening room (section heading: links to the listening tests, one per topic)
    toolsHead: 'Työkalut', // new · EN: Tools (section heading: Kuviopaja, Tyylistudio)
  },
  worlds: {
    dancelab: 'DanceLaboratory', // EN: DanceLaboratory (the dance styles' world; a brand-like name, the user's)
    hitstudio: 'HitStudio', // EN: HitStudio (the pop ballad's world)
    vintage: 'VintageWorld', // EN: VintageWorld (swing's world)
    etno: 'EtnoJourney', // EN: EtnoJourney (the folk styles' world)
    indie: 'IndieTrip', // EN: IndieTrip (chillhop's world)
    basic: 'Perus', // EN: Basic (the style's own pattern)
    moves: 'Vaihdot', // EN: Changes (the group of ways the bass moves into the next chord)
    copyChoices: 'Kopioi valinnat', // EN: Copy the choices (copies every weight chosen on this device as JSON to the clipboard)
    copied: 'Kopioitu', // EN: Copied (shown on the button for 2 seconds after copying)
    playStyle: 'Soittotyyli', // EN: Playing style (tab: each instrument's patterns)
    common: 'Yleiset vaihdot', // EN: Common changes (tab: the usual chord changes I → IV, V → I, vi → IV …)
    rare: 'Harvinaiset vaihdot', // EN: Rare changes (tab: less usual chord changes iii → vi, ♭VII → I …)
    tabLabel: 'Näytä', // EN: Show (screen reader label of the Soittotyyli / Yleiset vaihdot / Harvinaiset vaihdot tabs)
    share: '{n} % kerroista', // EN: {n} % of the times (screen reader text of the share percentage)
    endings: {
      1: 'Perussävel', // EN: Root (the bass's last note before the change is this chord's root)
      5: 'Kvintti', // EN: Fifth (… this chord's fifth)
      8: 'Oktaavi', // EN: Octave (… this chord's root an octave up)
      p: 'Seuraava etuajassa', // EN: Next one early (the next chord's root played a 16th early)
      A: 'Lähestyminen', // EN: Approach (a half step into the next root, the nearer one)
      '<': 'Puoliaskel alta', // new · EN: Half step from below (into the next root)
      '>': 'Puoliaskel yltä', // new · EN: Half step from above
      v: 'Askel alta', // EN: Scale step from below
      '^': 'Askel yltä', // new · EN: Scale step from above
      D: 'Kvintti yltä', // EN: Fifth from above (the next chord's fifth, falling into its root)
      T: 'Sidottu etuajassa', // EN: Tied early (the next root comes an 8th early and is held over the change, not played again)
      P: 'asteikko', // EN: scale (shown as "3 → asteikko": after the third, the scale tone between it and the next root)
      H: 'puoliaskel', // EN: half step (shown as "3 → puoliaskel": after the third, the half step between it and the next root)
      n: 'Etuajassa', // EN: Early (the chords push into the next chord before the beat)
      x: 'Ajallaan', // EN: On time (the last chord hit stays on this chord)
    } as Record<string, string>,
    tied: 'etuajassa', // EN: early (after a lead's name: the next chord comes an 8th early, tied over the change)
    syncopated: 'Synkooppi', // EN: Syncopated (the beats 2, 3 and 4 come an 8th early)
    syncopated3: 'Synkooppi 3', // EN: Syncopated 3 (beat 3 comes an 8th early)
    leads: {
      near: 'Lähin', // EN: Nearest (the chord's voices move as little as possible into the next chord)
      common: 'Yhteiset sävelet', // EN: Common tones (keep the shared notes, move the rest)
      contrary: 'Vastaliike', // EN: Contrary motion (the voices move against the bass)
      up: 'Ylös', // EN: Up (all voices rise into the next chord)
      down: 'Alas', // EN: Down (all voices fall into the next chord)
    } as Record<string, string>,
  },
  studio: {
    title: 'Tyylistudio', // EN: Style studio (screen title: score generated variations and build the style library)
    how1: 'Valitse osa: intro, A, B, C tai D.', // new · EN: Pick the part: intro, A, B, C or D. (how the page works, step 1)
    how2: 'Rakenna kuvio: valitse jokaiselle soittimelle yksi tapa soittaa ja tallenna. Arpakuutio antaa soittimelle kahdeksan uutta tapaa.', // new · EN: Build a pattern: choose one way to play for every instrument and save. The dice gives an instrument eight new ways. (step 2)
    how3: 'Tee osalle muutama kuvio ja säädä, kuinka usein kukin soi. Valinnat tallentuvat heti tyyliin.', // new · EN: Make a few patterns for the part and set how often each plays. The choices are saved into the style at once. (step 3)
    partLabel: 'Osa', // new · EN: Part (screen reader label of the part chips)
    patterns: 'Kuviot', // new · EN: Patterns (heading of the part's band patterns)
    noPatterns: 'Osalla ei ole vielä kuvioita: soittimet soittavat tyylin omaa kuviota.', // new · EN: The part has no patterns yet: the instruments play the style's own pattern.
    patternName: 'Kuvio {n}', // new · EN: Pattern {n}
    newPattern: 'Uusi kuvio', // new · EN: New pattern (title of the middle while building one)
    playPattern: 'Soita kuvio', // new · EN: Play the pattern (screen reader label)
    edit: 'Muokkaa', // new · EN: Edit (screen reader label: load the pattern into the middle)
    delete: 'Poista', // new · EN: Delete (screen reader label)
    choose: 'Valitse', // new · EN: Choose (this way to play for the instrument)
    roll: 'Arvo uudet', // new · EN: Roll new ones (eight other ways for this instrument)
    save: 'Tallenna kuvio', // new · EN: Save the pattern
    saveChange: 'Tallenna vaihto', // new · EN: Save the change (a chord-change pattern)
    cancel: 'Peruuta', // new · EN: Cancel
    keys: 'Välilyönti pysäyttää.', // new · EN: Space stops.
    changes: 'Soinnunvaihdot', // new · EN: Chord changes (heading of the right column)
    changesInfo: 'Osan kuviot soivat kaikilla soinnuilla. Vaihdolle voi tehdä oman tavan siirtyä seuraavaan sointuun (basso ja soinnut); se soi aina siinä vaihdossa.', // new · EN: The part's patterns play on every chord. A change can have its own way to move into the next chord (bass and chords); it then always plays at that change.
    changeSet: 'oma', // new · EN: own (this change has its own pattern)
    volume: '{name}: äänenvoimakkuus tässä osassa', // new · EN: {name}: volume in this part (screen reader label of the instrument's volume slider)
    noCards: 'Tälle soittimelle ei ole vielä vaihtoehtoja.', // new · EN: This instrument has no options yet. (a pad that holds the chord)
    step: 'Askel {n}: lisää tai poista isku', // new · EN: Step {n}: add or remove the hit (screen reader label of a drum strip step)
    define: 'Määritä', // new · EN: Define (load the change into the middle)
    clear: 'Tyhjennä', // new · EN: Clear (screen reader label: remove the change's own pattern)
    styleLabel: 'Tyyli', // EN: Style (screen reader label of the style choice)
    band: 'Soita bändin kanssa', // new · EN: Play with the band (screen reader label of a card's play button)
    solo: 'Soita yksin', // new · EN: Play alone (screen reader label of the S button: only this instrument)
    exportFile: 'Vie tiedostoon', // new · EN: Export to a file (downloads every style's picks and edits as JSON; for development)
    importFile: 'Tuo tiedostosta', // new · EN: Import from a file (reads such a JSON over this device's picks)
    imported: 'Tuotu', // new · EN: Imported (shown after a file was read)
    importBad: 'Tiedosto ei ole Tiluluudan tyylitiedosto', // new · EN: The file is not a Tiluluuta styles file
    empty: 'Tällä osalla ei ole vielä vaihtoehtoja.', // EN: This part has no variations yet.
    rules: {
      handEdit: 'Oma muokkaus', // new · EN: Own edit (a drum card changed by hand on its strip)
      own: 'Tyylin oma kuvio', // EN: The style's own pattern
      rootWhole: 'Pohjasävel koko tahdin', // EN: Root, the whole bar
      rootHalves: 'Pohjasävel kahdesti', // EN: Root twice (half notes)
      rootFifth8: 'Pohja ja kvintti alussa', // EN: Root then fifth at the start (two 8ths)
      rootFifth2: 'Pohja ja kvintti kahdesti', // EN: Root and fifth, twice
      rootFifthHalf: 'Pohja ja kvintti puolinuotteina', // EN: Root and fifth as half notes
      rootQuarters: 'Pohjasävel neljäsosina', // EN: Root on every beat
      octaveDisco: 'Disko-oktaavit', // EN: Disco octaves (root and its octave on 8ths)
      dotted: 'Pisteellinen ja sama sävel', // EN: Dotted quarter, then the same note
      walk32: 'Lopussa terssi ja sekunti', // EN: The 3rd and the 2nd at the end of the bar
      twoFeel: 'Kaksijakoinen swing', // EN: Two-feel (root and fifth on beats 1 and 3, swing)
      tresillo: 'Tresillo (3+3+2)', // EN: Tresillo rhythm (3+3+2)
      ownRoot: 'Loppuu pohjasäveleen', // EN: Ends on the root
      ownFifth: 'Loppuu kvinttiin', // EN: Ends on the fifth
      nextEarly: 'Seuraava sointu etuajassa', // EN: The next chord a little early
      passScale: 'Asteikon välisävel', // EN: A passing note from the scale
      passHalf: 'Puolisävelellä lähestyminen', // EN: A half step into the next root
      approachBelow: 'Puolisävel alhaalta', // EN: A half step from below into the next root (beat 4)
      approachAbove: 'Puolisävel ylhäältä', // EN: A half step from above into the next root (beat 4)
      approachScaleBelow: 'Asteikkoaskel alhaalta', // EN: A scale step from below into the next root (beat 4)
      approachScaleAbove: 'Asteikkoaskel ylhäältä', // EN: A scale step from above into the next root (beat 4)
      approachDominant: 'Seuraavan kvintti ensin', // new · EN: The next chord's fifth first, then its root (beat 4)
      blockQuarters: 'Sointu joka iskulla', // EN: The chord on every beat
      blockHalves: 'Sointu kahdesti', // EN: The chord twice (half notes)
      offbeat8: 'Sointu iskujen välissä', // EN: The chord between the beats (offbeats)
      charleston: 'Charleston', // EN: Charleston (the swing comping figure)
      pushAnd: 'Seuraava sointu etuajassa', // EN: The next chord early (on the last 8th)
      popSyncopated: 'Synkooppi', // EN: Syncopated pop rhythm
      topKeep: 'Ylin sävel pysyy', // EN: The top note stays
      top3: 'Ylimpänä terssi', // EN: The 3rd on top
      top5: 'Ylimpänä kvintti', // EN: The 5th on top
      drummer: 'Oikea rumpali, {share} % tahdeista', // new · EN: A real drummer's pattern, played in {share} % of the bars (measured)
      pianist: 'Oikea pianisti, {share} % tahdeista', // new · EN: A real pianist's rhythm (POP909 songs), played in {share} % of the bars
      anticipate: 'Seuraava sointu etuajassa', // new · EN: The next chord early (the last hit moves to the last 8th, tied)
      topR: 'Ylimpänä pohjasävel', // new · EN: The root on top
      topStep: 'Ylin sävel askeleen', // new · EN: The top note moves one step
      topContra: 'Ylin sävel vastaliikkeessä', // new · EN: The top note moves against the bass
      thin: 'Harvempi', // EN: Thinner (the weakest hits left out)
      ghost: 'Haamunuotit', // EN: Ghost notes (quiet hits before the backbeat)
      endcut: 'Neljäs isku tyhjä', // EN: Beat 4 left empty (end of phrase)
    } as Record<string, string>,
  },
  paja: {
    title: 'Kuviopaja', // EN: Pattern workbench (screen title)
    styleLabel: 'Tyyli', // EN: Style (screen reader label of the style choice)
    partLabel: 'Osa', // EN: Part (screen reader label of the part choice)
    laneLabel: 'Soitin', // EN: Instrument (screen reader label of the instrument row)
    verse: 'Säkeistö', // EN: Verse (the style's calm part)
    chorus: 'Kertosäe', // EN: Chorus (the style's lively part)
    ownBar: 'Tahti {n}', // EN: Bar {n} (one of the lane's own bars)
    alt: 'Vaihtoehto {n}', // EN: Alternative {n} (an extra pattern the band may pick)
    beats: '{n} iskua', // EN: {n} beats (a pattern's length)
    weight: 'Paino', // EN: Weight (how often the pattern is picked, 0 = never, 9 = always where it fits)
    less: 'Vähemmän', // EN: Less (screen reader label of the weight minus button)
    more: 'Enemmän', // EN: More (screen reader label of the weight plus button)
    play: 'Kuuntele', // EN: Listen (screen reader label: loop this pattern)
    stop: 'Lopeta', // EN: Stop (screen reader label)
    next: 'Seuraava sointu', // EN: Next chord (mask group: the move to the next chord)
    kind: 'Sointu', // EN: Chord (mask group: this chord's kind)
    place: 'Kohta', // EN: Place (mask group: where in the part)
    first: 'eka', // EN: first (the part's first chord or bar)
    middle: 'keski', // EN: middle
    last: 'viimeinen', // EN: last (the part's last chord or bar)
    same: 'sama', // EN: same (the next chord has the same root)
    tritone: 'tritonus', // EN: tritone (the next root six semitones away)
    end: 'loppu', // EN: end (no chord follows)
    length: 'Pituus', // EN: Length (screen reader label of the pattern length choice)
    ownNoMask: 'Omilla tahdeilla ei ole ehtoja. Tee vaihtoehto, niin voit valita, missä se soi.', // EN: The lane's own bars have no conditions. Make an alternative to choose where it plays.
    listenAll: 'Kaikki', // EN: All (hear every instrument)
    listenSolo: 'Soolo', // EN: Solo (hear only this instrument)
    listenMute: 'Ilman', // EN: Without (hear everything but this instrument)
    listenLabel: 'Kuuntele', // EN: Listen (screen reader label of the all / solo / without choice)
    newPattern: 'Uusi kuvio', // EN: New pattern (a copy of the selected one, as an alternative)
    reset: 'Palauta', // EN: Reset (undo every edit of this instrument)
    export: 'Vie', // EN: Export (download the edits as a file and copy them)
    exported: 'Viety', // EN: Exported (shown for a moment after the export)
    drums: {
      kick: 'Bassorumpu', // EN: Kick drum
      clap: 'Taputus', // EN: Clap
      snare: 'Virveli', // EN: Snare
      hat: 'Hi-hat', // EN: Hi-hat
      hatOpen: 'Avoin hi-hat', // EN: Open hi-hat
      shaker: 'Shaker', // EN: Shaker
      crash: 'Symbaali', // EN: Crash cymbal
      akick: 'Bassorumpu', // EN: Kick drum (acoustic kit)
      asnare: 'Virveli', // EN: Snare (acoustic kit)
      ahat: 'Hi-hat', // EN: Hi-hat (acoustic kit)
      ahatOpen: 'Avoin hi-hat', // EN: Open hi-hat (acoustic kit)
      hatPedal: 'Polkuhi-hat', // EN: Pedal hi-hat
      ride: 'Ride', // EN: Ride cymbal
      rim: 'Kehälyönti', // EN: Rim click (side stick)
      brush: 'Harja', // EN: Brush (snare played with brushes)
      kickSoft: 'Pehmeä bassorumpu', // EN: Soft kick drum
      kickRound: 'Pyöreä bassorumpu', // new · EN: Round kick drum (Pop's soft-pop kick: warm, little click)
      acrash: 'Symbaali', // EN: Crash cymbal (acoustic kit)
      lkick: 'Bassorumpu', // EN: Kick drum (lo-fi)
      lsnare: 'Virveli', // EN: Snare (lo-fi)
      lhat: 'Hi-hat', // EN: Hi-hat (lo-fi)
      jingle: 'Kulkuset', // new · EN: Sleigh bells
      tamb: 'Tamburiini', // new · EN: Tambourine
    },
    instruments: {
      bass: 'Basso', // EN: Bass
      synthbass: 'Syntikkabasso', // EN: Synth bass
      discobass: 'Diskobasso', // new · EN: Disco bass (an electric bass with a little synth bass under it)
      bass808: '808-basso', // EN: 808 bass
      epiano: 'Sähköpiano', // EN: Electric piano
      guitar: 'Kitara', // EN: Guitar
      strings: 'Jouset', // EN: Strings
      brass: 'Puhaltimet', // EN: Brass
      supersaw: 'Supersaw', // EN: Supersaw (a synth pad)
      pluck: 'Pluck', // EN: Pluck (a short synth)
      piano: 'Piano', // EN: Piano
      upright: 'Kontrabasso', // EN: Double bass
      steelgtr: 'Akustinen kitara', // EN: Acoustic guitar
      mandolin: 'Mandoliini', // EN: Mandolin
      flute: 'Huilu', // EN: Flute
      epwarm: 'Lämmin sähköpiano', // EN: Warm electric piano
      celesta: 'Celesta', // new · EN: Celesta (a keyboard of small bells)
      glock: 'Kellopeli', // new · EN: Glockenspiel
      glockhall: 'Kaikuva kellopeli', // new · EN: Glockenspiel with a long echo (reverb)
      warmpad: 'Lämmin syntikka', // new · EN: Warm synth (a soft held pad)
      junopad: 'Kasarisyntikka', // new · EN: 80s synth (a Juno-style pad with chorus)
      voxpad: 'Uu-kuoro', // new · EN: Ooh choir (a soft vocal pad)
      tuba: 'Tuuba', // EN: Tuba
      accordion: 'Haitari', // EN: Accordion
      clarinet: 'Klarinetti', // EN: Clarinet
      nylon: 'Nailonkielinen kitara', // EN: Nylon-string guitar (bossa nova)
      drivegtr: 'Särökitara', // EN: Overdriven (distorted) electric guitar
      rockgtr: 'Rock-kitara', // new · EN: Rock guitar (power chords through an amp, two takes left and right)
      rockmute: 'Vaimennettu kitara', // new · EN: Palm-muted guitar
      rockcrunch: 'Rouhea kitara', // new · EN: Crunchy guitar (a little distortion)
      rockbass: 'Rock-basso', // new · EN: Rock bass (a Jazz bass through a little drive)
      elgtr: 'Sähkökitara', // new · EN: Electric guitar (clean, warm: Chillhop's hook)
    },
  },
} as const

/** Fills `{name}` placeholders: fill('tahti {n}', { n: 3 }) → 'tahti 3'. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? `{${key}}`))
}
