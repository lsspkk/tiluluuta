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
    help: 'Ohje', // new · EN: Help (screen reader label of the Info toggle)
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
    about: 'Tietoa', // new · EN: About (bottom bar button on the song list: licence, privacy, credits)
    tuner: 'Viritin', // new · EN: Tuner (button on the song list, next to a gauge icon)
  },
  soinnut: {
    fillIntro4: 'B:n 4 viimeistä', // EN: Last 4 chords of B
    fillIntro2: 'B:n 2 viimeistä', // EN: Last 2 chords of B
    fillVali: '2 viimeistä tahtia', // EN: The last 2 bars
    fillLoppu: 'Kotisointu', // EN: The home chord
    oneTap: 'Painalluksella:', // EN: With one tap:
    undo: 'Peru', // EN: Undo (screen reader label of the undo icon)
    roundRoots: 'Sävelet', // EN: Step 1: Notes (tap the chord roots, fast)
    step: 'Askel', // new · EN: Step (screen reader label of the Tahti / ½ / Isku control: how much one note fills and how far the cursor moves)
    stepBar: 'Tahti', // new · EN: Bar (a note fills the whole bar, then the next bar)
    stepBeat: 'Isku', // new · EN: Beat (a note fills one beat, then the next beat)
    roundChords: 'Soinnut', // EN: Step 2: Chords (major, minor, 7 from the key)
    rootsHint: 'Klikkaa nuotti.', // EN: Tap a note. It fills the whole bar.
    slotHint: 'Klikkaa tahtia, niin se aukeaa isona. Valitse isku ja klikkaa nuotti.', // EN: Tap a bar and it opens big. Pick a beat and tap a note.
    clear: 'Tyhjennä', // EN: Clear (the chosen beat, or the whole bar)
    removeBar: 'Poista tahti', // EN: Delete bar
    key: 'Sävellaji:', // EN: Key: (label before the key name)
    keyMajor: '{root}-duuri', // EN: {root} major (name of a key)
    keyMinor: '{root}-molli', // EN: {root} minor (name of a key)
    keyGuessed: '(arvattu)', // new · EN: (guessed) — shown after the key until the child chooses one
    changeKey: 'Vaihda sävellaji', // new · EN: Change the key (screen reader label of the chevron button)
    transpose: 'Transponoi kappale', // EN: Move the whole song (transpose; label before the −1 / +1 buttons in the key panel)
    transposeDown: 'Puoli sävelaskelta alas', // EN: Move a semitone down (screen reader label of −1)
    transposeUp: 'Puoli sävelaskelta ylös', // EN: Move a semitone up (screen reader label of +1)
    chordsHint: 'Valitse sointu ja klikkaa sen laji. Nuolilla pääset edelliseen ja seuraavaan.', // EN: Pick a chord and tap its kind. The arrows go to the previous and next chord.
    prevChord: 'Edellinen sointu', // EN: Previous chord (screen reader label of ‹)
    emptyPart: 'Osassa ei ole sointuja, valitse nuotit vaiheessa 1.', // EN: This part has no chords yet. Enter the notes in step 1.
    toRoots: 'Vaiheeseen 1', // EN: To step 1 (button that goes to round 1)
    nextChord: 'Seuraava sointu', // EN: Next chord (screen reader label of ›)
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
    title: 'Tyyli', // EN: Style (screen title: time signature and band styles)
    styleA: 'A- ja C-osan tyyli', // EN: Style of parts A and C (C plays like A)
    styleB: 'B- ja D-osan tyyli', // EN: Style of parts B and D (D plays like B)
    styleFrame: 'Intron ja välisoiton tyyli', // EN: Style of the intro, interlude and ending
    meter: 'Tahtilaji', // EN: Time signature
    meter4: 'tavallinen', // EN: (under 4/4) the usual one
    meter3: 'valssi', // EN: (under 3/4) waltz
    meter2: 'polkka, marssi', // EN: (under 2/4) polka, march
    meter68: 'Keinurock', // EN: (under 6/8) a rocking six: two swaying beats of three (the user writes the Finnish)
    styles: 'Tyylit', // new · EN: Styles (section title)
    groupDancepop: 'Dancepop', // new · EN: Dance pop (heading of the dance band's styles in the style list)
    groupOther: 'Muut tyylit', // new · EN: Other styles (heading of the rest of the style list)
    slotA: 'A- ja C-osa', // EN: Parts A and C (row label in the style list)
    slotB: 'B- ja D-osa', // EN: Parts B and D
    slotFrame: 'Intro, väli, loppu', // new · EN: Intro, interlude, ending (row label)
    splitParts: 'Osat erikseen', // new · EN: Parts separately (opens a style choice per part: A, B, intro/ending)
    chosen: 'Valittu', // new · EN: Chosen (screen reader label of the check mark)
  },
  styles: {
    pop: 'Pop', // EN: Pop
    popHint: 'Iloinen ja tasainen', // EN: Happy and steady
    disko: 'Disko', // new · EN: Disco (four on the floor, the Eurovision dance-floor sound)
    diskoHint: 'Eurovision dance-meininkiä', // EN: Eurovision dance fun
    dance: 'Dance', // new · EN: Dance (club beat with claps, like K-pop dance tracks)
    danceHint: 'K-pop Club Beat', // EN: K-pop club beat
    diskopop: 'Diskopop', // new · EN: Disco pop (2020s disco pop: syncopated bass, muted guitar, strings, horns)
    diskopopHint: 'Funkkibasso ja jouset', // new · EN: Funky bass and strings
    euroviisu: 'Euroviisu', // new · EN: Eurovision (quiet half-time verse, the chorus breaks into a pumping dance beat)
    euroviisuHint: 'Hiljainen alku, kertsissä räjähtää', // new · EN: Starts quiet, explodes in the chorus
    synthpop: 'Synthpop', // new · EN: Synth-pop (four on the floor, bright synth chords on the off-beats)
    synthpopHint: 'Kirkkaat syntikat tanssirytmissä', // new · EN: Bright synths on a dance beat
    futurebass: 'Future bass', // new · EN: Future bass (half-time, big wide synth chords that pump)
    futurebassHint: 'Suurta sykettä', // new · EN: Big pumping chords
    popballad: 'Popballadi', // new · EN: Pop ballad (M14: piano, soft drums, strings in the chorus; new beside Balladi)
    popballadHint: 'Piano ja pehmeät rummut', // new · EN: Piano and soft drums
    swingband: 'Swingtrio', // new · EN: Swing trio (M14: ride cymbal, walking double bass, piano comping; new beside Swing)
    swingbandHint: 'Kävelevä basso ja ride', // new · EN: Walking bass and ride cymbal
    folkband: 'Akustinen folk', // new · EN: Acoustic folk (M14: guitar boom-chuck, mandolin chop, double bass, flute arpeggios)
    folkbandHint: 'Kitara, mandoliini ja huilu', // new · EN: Guitar, mandolin and flute
    chillhop: 'Chillhop', // new · EN: Chillhop (calm, lazy beat, warm electric piano, round bass, acoustic guitar)
    chillhopHint: 'Rauhallinen ja lämmin', // new · EN: Calm and warm
    purkkapop: 'Purkkapop', // new · EN: Bubblegum pop
    purkkapopHint: 'Pirteä ja rytmikäs', // EN: Bright and rhythmic
    rock: 'Rock', // EN: Rock
    rockHint: 'Kova ja reipas', // EN: Loud and lively
    balladi: 'Balladi', // EN: Ballad
    balladiHint: 'Hidas ja kaunis', // EN: Slow and beautiful
    swing: 'Swing', // EN: Swing
    swingHint: 'Keinuva jazz', // EN: Swinging jazz
    folk: 'Folk', // new · EN: Folk (4/4, light strummed chords and a tambourine)
    folkHint: 'Kevyt ja leppoisa', // new · EN: Light and easy-going
    country: 'Country', // new · EN: Country (4/4 country swing)
    countryHint: 'Reipas ja keinuva', // new · EN: Brisk and swinging
    bossa: 'Bossa', // new · EN: Bossa nova (4/4, Brazilian)
    bossaHint: 'Pehmeä Brasilian rytmi', // new · EN: A soft Brazilian rhythm
    kantrivalssi: 'Kantrivalssi', // new · EN: Country waltz (3/4)
    kantrivalssiHint: 'Kitaravalssi', // new · EN: A guitar waltz
    jazzvalssi: 'Jazzvalssi', // new · EN: Jazz waltz (3/4)
    jazzvalssiHint: 'Keinuva jazz kolmeen', // new · EN: Swinging jazz in three
    dixie: 'Dixie', // new · EN: Dixieland march (2/4)
    dixieHint: 'Positiivinen torvisoittokunnan marssi', // new · EN: A happy brass-band march
    tuutu68: 'Tuutulaulu', // new · EN: Lullaby (a 6/8 style: the piano rocks gently in eighth notes, a soft bass, no drums)
    tuutu68Hint: 'Piano keinuttaa hiljaa, ei rumpuja', // new · EN: The piano rocks softly, no drums
    swing68: 'Swing', // new · EN: Swing (a 6/8 swing: brushes, bass on both beats, the piano twice a bar)
    swing68Hint: 'Keinuva swing kahdella iskulla', // new · EN: A swaying swing with two beats a bar
    blues68: 'Blues', // new · EN: Blues (a slow 6/8 blues: the drums pulse every eighth)
    blues68Hint: 'Hidas blues, rummut sykkivät tasaisesti', // new · EN: A slow blues, the drums pulse evenly
    marssi68: 'Marssi', // new · EN: March (a 6/8 march: the drums march in two, the band answers in threes)
    marssi68Hint: 'Reipas marssi kolmen askeleen keinunnalla', // new · EN: A brisk march with a lilt of three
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
    title: 'Äänet', // new · EN: Sounds (the sound status button's label and the panel's title)
    checking: 'Tarkistetaan ääniä…', // new · EN: Checking the sounds…
    downloading: 'Ladataan', // new · EN: Downloading (followed by the file's path)
    ready: 'Kaikki äänet ovat laitteella', // new · EN: All sounds are on the device
    offline: 'Ei verkkoa: soitetaan laitteelle tallennetuilla äänillä', // new · EN: No network: playing the sounds stored on the device
    unsupported: 'Tämä yhteys ei tallenna ääniä', // new · EN: This connection doesn't store sounds
    error: 'Osa äänistä ei latautunut, yritetään uudelleen ensi kerralla', // new · EN: Some sounds didn't download; trying again next time
    count: 'Äänitiedostoja', // new · EN: Sound files (n / total on the device)
    size: 'Käytetty levytila', // new · EN: Disk space used (sound files stored / total, MB)
    decode: 'Latauksen kesto', // new · EN: Load time (the band's last load and decode time)
    where: 'Äänet tallennetaan selaimen levytilaan, joka sillä on varattuna tätä verkkosivua varten.', // new · EN: The sounds are saved in the browser's disk space reserved for this website (the user's wording)
    keep: 'Pidä äänet laitteella', // new · EN: Keep the sounds on the device (asks the browser for persistent storage)
  },
  mixer: {
    title: 'Soittimet', // new · EN: Instruments (section title of the mixer)
    drums: 'Rummut', // new · EN: Drums
    bass: 'Basso', // new · EN: Bass
    piano: 'Piano', // new · EN: Piano (plays the chords)
  },
  soitto: {
    marker: 'Vaihda soittokohdan merkki', // new · EN: Change the where-are-we marker (aria-label of the look button)
    markerBall: 'Pallo', // new · EN: Ball (a ball hops from beat to beat)
    markerLights: 'Valot', // new · EN: Lights (beat lights under the playing bar)
    markerTint: 'Väri', // new · EN: Colour (only the bar tint and the coloured chord)
    firstChord: 'Lisää ensimmäinen sointu', // EN: Add the first chord (a Music icon is shown before it)
    bar: '{part} · tahti {n}', // EN: {part} · bar {n}
    ready: 'Valmiina?', // EN: Ready?
    countIn: 'Rumpali laskee kappaleen käyntiin.', // EN: The band counts 1 2 3 4 first.
    next: 'Seuraava:', // EN: Next:
    end: 'loppu', // EN: the end (no next chord)
    play: 'Soita', // EN: Play (a Play icon is shown before it)
    loadingLine: 'Ladataan soittimia', // new · EN: Loading the instruments (small line on the tempo button, under the percentage, while the band loads before the first play)
    stop: 'Lopeta', // EN: Stop (a Square icon is shown before it)
    tap: 'Tempo', // new · EN: Tempo (small line on the tempo button, under the number; it opens the tempo panel)
    tapAlong: 'Napauta', // new · EN: Tap (tap tempo: tap along with the beat, 4 taps)
    slider: 'Tempo', // new · EN: Tempo (screen reader label of the tempo slider)
    repairSound: 'Resetoi äänimoottori', // EN: Fix the sound (quiet button under the sheet when stopped: restarts the sound engine if the sound crackles)
  },
  /** Italian tempo words: the current one in handwriting over the tempo slider (musical terms, kept in Italian). */
  tempoTerms: {
    largo: 'Largo', // new · EN: Largo (broad, very slow; up to 59)
    larghetto: 'Larghetto', // new · EN: Larghetto (rather broad; 60–65)
    adagio: 'Adagio', // new · EN: Adagio (slow, at ease; 66–72)
    adagietto: 'Adagietto', // new · EN: Adagietto (a little faster than adagio; 73–79)
    andante: 'Andante', // new · EN: Andante (walking pace; 80–95)
    andantino: 'Andantino', // new · EN: Andantino (a little faster than andante; 96–107)
    moderato: 'Moderato', // new · EN: Moderato (moderate; 108–111)
    allegretto: 'Allegretto', // new · EN: Allegretto (moderately fast; 112–119)
    allegro: 'Allegro', // new · EN: Allegro (fast, cheerful; 120–155)
    vivace: 'Vivace', // new · EN: Vivace (lively and fast; 156–167)
    presto: 'Presto', // new · EN: Presto (very fast; 168–199)
    prestissimo: 'Prestissimo', // new · EN: Prestissimo (as fast as possible; 200, the app's top speed)
  },
  viritin: {
    title: 'Viritin', // EN: Tuner
    dial: 'Viritysmittari', // EN: Tuning meter (screen reader label)
    playString: 'Kuuntelen säveltä', // new · EN: Listening for a note (shown while the tuner hears nothing; the user's wording)
    notOpenString: 'Tämä ei ole avoin kieli.', // EN: This is not an open string.
    inTune: 'Hyvä! Kieli on vireessä', // EN: Good! The string is in tune
    tooLow: 'Liian matala: kiristä vähän', // EN: Too low: tighten a little
    tooHigh: 'Liian korkea: löysää vähän', // EN: Too high: loosen a little
    micError: 'Mikrofonia ei saa päälle, tarkista selaimen asetukset.', // EN: The microphone did not open. Allow it in the browser settings.
    micOn: 'Mikrofoni päälle', // new · EN: Microphone on (only shown when the mic is off: after the app was in the background, or the phone wants a tap; a Mic icon before it)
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
    title: 'Tietoa', // new · EN: About (screen title)
    licenceHead: 'Lisenssi', // new · EN: Licence
    licence: 'Tiluluuta on ilmainen avoimen lähdekoodin sovellus (GPL-3.0-or-later). Saat käyttää, muuttaa ja jakaa sitä.', // EN: Tiluluuta is a free, open-source app (GPL-3.0-or-later). You may use, change and share it.
    licenceLink: 'Lisenssin teksti', // new · EN: The licence text (link)
    sourceHead: 'Lähdekoodi', // new · EN: Source code
    privacyHead: 'Yksityisyys', // new · EN: Privacy
    privacy: 'Ei evästeitä, ei mainoksia eikä seurantaa. Kappaleet tallennetaan laitteeseen, jolla käytät selainta.', // EN: No cookies, no ads, no tracking. Songs are saved on the device whose browser you use.
    soundsHead: 'Äänet', // new · EN: Sounds
    sounds: 'Splendid Grand Piano (Public Domain) · Smolken double bass (CC0) · Hydrogen drum samples (GPL-2.0) · GeneralUser GS by S. Christian Collins (GeneralUser GS License) · Dancepop-syntikat: omat', // new · EN: sound credits (licences as each set's repository states them); the dance band: GeneralUser GS instruments, our own synths
    soundsLink: 'Äänten lähteet ja lisenssit', // new · EN: Sound sources and licences (link)
    stylesHead: 'Tyylit', // new · EN: Styles (heading of the style credits)
    styles: 'Useimmat tyylit ovat Bob van der Poelin MMA-ohjelmasta (Musical MIDI Accompaniment, GPL-2.0-or-later). Dancepop-tyylit ovat omia; diskorummutuksen voimakkuudet on mitattu Googlen Groove MIDI Datasetista (CC BY 4.0).', // new · EN: Most styles come from MMA. The Dancepop styles are our own; the disco drum velocities were measured from Google's Groove MIDI Dataset (CC BY 4.0).
    stylesLink: 'Tyylien lähteet', // new · EN: Style sources (link)
    workbench: 'Kuviopaja', // new · EN: Pattern workbench (a quiet link at the bottom of About, to the tool for the adult who works the styles)
  },
  worlds: {
    dancelab: 'DanceLaboratory', // new · EN: DanceLaboratory (the dance styles' world; a brand-like name, the user's)
    hitstudio: 'HitStudio', // new · EN: HitStudio (the pop ballad's world)
    vintage: 'VintageWorld', // new · EN: VintageWorld (swing's world)
    etno: 'EtnoJourney', // new · EN: EtnoJourney (the folk styles' world)
    indie: 'IndieTrip', // new · EN: IndieTrip (chillhop's world)
    basic: 'Perus', // new · EN: Basic (the style's own pattern)
    moves: 'Vaihdot', // new · EN: Changes (the group of ways the bass moves into the next chord)
    playStyle: 'Soittotyyli', // new · EN: Playing style (tab: each instrument's patterns)
    common: 'Yleiset vaihdot', // new · EN: Common changes (tab: the usual chord changes I → IV, V → I, vi → IV …)
    rare: 'Harvinaiset vaihdot', // new · EN: Rare changes (tab: less usual chord changes iii → vi, ♭VII → I …)
    tabLabel: 'Näytä', // new · EN: Show (screen reader label of the Soittotyyli / Yleiset vaihdot / Harvinaiset vaihdot tabs)
    share: '{n} % kerroista', // new · EN: {n} % of the times (screen reader text of the share percentage)
    endings: {
      1: 'Perussävel', // new · EN: Root (the bass's last note before the change is this chord's root)
      5: 'Kvintti', // new · EN: Fifth (… this chord's fifth)
      8: 'Oktaavi', // new · EN: Octave (… this chord's root an octave up)
      p: 'Seuraava etuajassa', // new · EN: Next one early (the next chord's root played a 16th early)
      A: 'Lähestyminen', // new · EN: Approach (a half step into the next root, the nearer one)
      '<': 'Puoliaskel alta', // new · EN: Half step from below (into the next root)
      '>': 'Puoliaskel yltä', // new · EN: Half step from above
      v: 'Askel alta', // new · EN: Scale step from below
      '^': 'Askel yltä', // new · EN: Scale step from above
      D: 'Kvintti yltä', // new · EN: Fifth from above (the next chord's fifth, falling into its root)
      n: 'Etuajassa', // new · EN: Early (the chords push into the next chord before the beat)
      x: 'Ajallaan', // new · EN: On time (the last chord hit stays on this chord)
    } as Record<string, string>,
  },
  paja: {
    title: 'Kuviopaja', // new · EN: Pattern workbench (screen title)
    styleLabel: 'Tyyli', // new · EN: Style (screen reader label of the style choice)
    partLabel: 'Osa', // new · EN: Part (screen reader label of the part choice)
    laneLabel: 'Soitin', // new · EN: Instrument (screen reader label of the instrument row)
    verse: 'Säkeistö', // new · EN: Verse (the style's calm part)
    chorus: 'Kertosäe', // new · EN: Chorus (the style's lively part)
    ownBar: 'Tahti {n}', // new · EN: Bar {n} (one of the lane's own bars)
    alt: 'Vaihtoehto {n}', // new · EN: Alternative {n} (an extra pattern the band may pick)
    beats: '{n} iskua', // new · EN: {n} beats (a pattern's length)
    weight: 'Paino', // new · EN: Weight (how often the pattern is picked, 0 = never, 9 = always where it fits)
    less: 'Vähemmän', // new · EN: Less (screen reader label of the weight minus button)
    more: 'Enemmän', // new · EN: More (screen reader label of the weight plus button)
    play: 'Kuuntele', // new · EN: Listen (screen reader label: loop this pattern)
    stop: 'Lopeta', // new · EN: Stop (screen reader label)
    next: 'Seuraava sointu', // new · EN: Next chord (mask group: the move to the next chord)
    kind: 'Sointu', // new · EN: Chord (mask group: this chord's kind)
    place: 'Kohta', // new · EN: Place (mask group: where in the part)
    first: 'eka', // new · EN: first (the part's first chord or bar)
    middle: 'keski', // new · EN: middle
    last: 'viimeinen', // new · EN: last (the part's last chord or bar)
    same: 'sama', // new · EN: same (the next chord has the same root)
    tritone: 'tritonus', // EN: tritone (the next root six semitones away)
    end: 'loppu', // new · EN: end (no chord follows)
    length: 'Pituus', // new · EN: Length (screen reader label of the pattern length choice)
    ownNoMask: 'Omilla tahdeilla ei ole ehtoja. Tee vaihtoehto, niin voit valita, missä se soi.', // new · EN: The lane's own bars have no conditions. Make an alternative to choose where it plays.
    listenAll: 'Kaikki', // new · EN: All (hear every instrument)
    listenSolo: 'Soolo', // new · EN: Solo (hear only this instrument)
    listenMute: 'Ilman', // new · EN: Without (hear everything but this instrument)
    listenLabel: 'Kuuntele', // new · EN: Listen (screen reader label of the all / solo / without choice)
    newPattern: 'Uusi kuvio', // new · EN: New pattern (a copy of the selected one, as an alternative)
    reset: 'Palauta', // new · EN: Reset (undo every edit of this instrument)
    export: 'Vie', // new · EN: Export (download the edits as a file and copy them)
    exported: 'Viety', // new · EN: Exported (shown for a moment after the export)
    drums: {
      kick: 'Bassorumpu', // new · EN: Kick drum
      clap: 'Taputus', // new · EN: Clap
      snare: 'Virveli', // new · EN: Snare
      hat: 'Hi-hat', // new · EN: Hi-hat
      hatOpen: 'Avoin hi-hat', // new · EN: Open hi-hat
      shaker: 'Shaker', // new · EN: Shaker
      crash: 'Symbaali', // new · EN: Crash cymbal
      akick: 'Bassorumpu', // new · EN: Kick drum (acoustic kit)
      asnare: 'Virveli', // new · EN: Snare (acoustic kit)
      ahat: 'Hi-hat', // new · EN: Hi-hat (acoustic kit)
      ahatOpen: 'Avoin hi-hat', // new · EN: Open hi-hat (acoustic kit)
      hatPedal: 'Polkuhi-hat', // new · EN: Pedal hi-hat
      ride: 'Ride', // new · EN: Ride cymbal
      rim: 'Kehälyönti', // new · EN: Rim click (side stick)
      brush: 'Harja', // new · EN: Brush (snare played with brushes)
      kickSoft: 'Pehmeä bassorumpu', // new · EN: Soft kick drum
      acrash: 'Symbaali', // new · EN: Crash cymbal (acoustic kit)
      lkick: 'Bassorumpu', // new · EN: Kick drum (lo-fi)
      lsnare: 'Virveli', // new · EN: Snare (lo-fi)
      lhat: 'Hi-hat', // new · EN: Hi-hat (lo-fi)
    },
    instruments: {
      bass: 'Basso', // new · EN: Bass
      synthbass: 'Syntikkabasso', // new · EN: Synth bass
      bass808: '808-basso', // new · EN: 808 bass
      epiano: 'Sähköpiano', // new · EN: Electric piano
      guitar: 'Kitara', // new · EN: Guitar
      strings: 'Jouset', // new · EN: Strings
      brass: 'Puhaltimet', // new · EN: Brass
      supersaw: 'Supersaw', // new · EN: Supersaw (a synth pad)
      pluck: 'Pluck', // new · EN: Pluck (a short synth)
      piano: 'Piano', // new · EN: Piano
      upright: 'Kontrabasso', // new · EN: Double bass
      steelgtr: 'Akustinen kitara', // new · EN: Acoustic guitar
      mandolin: 'Mandoliini', // new · EN: Mandolin
      flute: 'Huilu', // new · EN: Flute
      epwarm: 'Lämmin sähköpiano', // new · EN: Warm electric piano
    },
  },
} as const

/** Fills `{name}` placeholders: fill('tahti {n}', { n: 3 }) → 'tahti 3'. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? `{${key}}`))
}
