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
    chords: 'Soinnut', // EN: Chords
    song: 'Kappale', // EN: Song (form, styles, name)
    play: 'Soita', // EN: Play
    style: 'Tyyli', // EN: Style (bottom bar button)
  },
  parts: {
    intro: 'Intro', // EN: Intro
    vali: 'Väli', // EN: Interlude (between verses)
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
    deleteConfirm: 'Poista!', // EN: Delete! (second tap confirms)
    deleteLabel: 'Poista kappale', // EN: Delete song (screen reader label)
    newSong: '+ Uusi kappale', // EN: + New song
    tuner: 'Viritysmittari', // EN: Tuner (button on the song list; violin and guitar)
    credits: 'Äänet: Splendid Grand Piano (PD), Smolken double bass, Hydrogen drum samples (GPL-2.0+).', // EN: Sounds: (credits)
    licence: 'on ilmainen sovellus, GPL-3.0.', // EN: (tiluluuta) is free software, GPL-3.0.
  },
  soinnut: {
    fillIntro4: 'B:n 4 viimeistä', // EN: Last 4 chords of B
    fillIntro2: 'B:n 2 viimeistä', // EN: Last 2 chords of B
    fillVali: '2 viimeistä tahtia', // EN: The last 2 bars
    fillLoppu: 'Kotisointu', // EN: The home chord
    oneTap: 'Painalluksella:', // EN: With one tap:
    undo: '↩ Peru', // EN: Undo
    roundRoots: '1. Sävelet', // EN: Step 1: Notes (tap the chord roots, fast)
    roundChords: '2. Soinnut', // EN: Step 2: Chords (major, minor, 7 from the key)
    rootsHint: 'Klikkaa nuotti.', // EN: Tap a note. It fills the whole bar.
    slotHint: 'Klikkaa tahtia uudestaan, niin voit valita iskun.', // EN: Tap the bar again to pick a beat inside it.
    beatHint: 'Valitse isku ja klikkaa nuotti.', // EN: Pick a beat and tap a note (the chord starts on that beat).
    clear: 'Tyhjennä', // EN: Clear (the chosen beat, or the whole bar)
    removeBar: 'Poista tahti', // EN: Delete bar
    key: 'Sävellaji:', // EN: Key: (label before the key name)
    keyMajor: '{root}-duuri', // EN: {root} major (name of a key)
    keyMinor: '{root}-molli', // EN: {root} minor (name of a key)
    changeKey: 'Vaihda', // EN: Change (the key)
    chordsHint: 'Klikkaa sointua ja sen laji vaihtuu.', // EN: Tap a chord to change its kind (major, minor, 7).
  },
  kappale: {
    title: 'Kappale', // EN: Song
    nameLabel: 'Kappaleen nimi', // EN: Song name
    newName: '🎲 Uusi', // EN: New (random name)
    form: 'Järjestys', // EN: Order (of the parts)
    formEmpty: 'Lisää osia alta.', // EN: Add parts below.
    removeLast: '⌫ Pois viimeinen', // EN: Remove the last one
    standardForm: '⭐ Perusmuoto', // EN: Basic form (Intro A B Interlude A B Ending)
    emptyParts: 'Tyhjät osat ohitetaan:', // EN: Empty parts are skipped:
    addChords: 'Lisää soinnut →', // EN: Add chords →
  },
  tyyli: {
    title: 'Tyyli', // EN: Style (screen title: time signature and band styles)
    styleA: 'A-osan tyyli', // EN: Style of part A
    styleB: 'B-osan tyyli', // EN: Style of part B
    styleFrame: 'Intron ja välisoiton tyyli', // EN: Style of the intro, interlude and ending
    meter: 'Tahtilaji', // EN: Time signature
    meter4: 'tavallinen', // EN: (under 4/4) the usual one
    meter3: 'valssi', // EN: (under 3/4) waltz
    meter2: 'polkka, marssi', // EN: (under 2/4) polka, march
  },
  styles: {
    pop: 'Pop', // EN: Pop
    popHint: 'Iloinen ja tasainen', // EN: Happy and steady
    rock: 'Rock', // EN: Rock
    rockHint: 'Kova ja reipas', // EN: Loud and lively
    balladi: 'Balladi', // EN: Ballad
    balladiHint: 'Hidas ja kaunis', // EN: Slow and beautiful
    swing: 'Swing', // EN: Swing
    swingHint: 'Keinuva jazz', // EN: Swinging jazz
    valssi: 'Valssi', // EN: Waltz (3/4)
    valssiHint: 'Keinuva tanssi', // EN: A turning dance
    kehtolaulu: 'Kehtolaulu', // EN: Lullaby (3/4)
    kehtolauluHint: 'Hiljainen ja pehmeä', // EN: Quiet and soft
    polkka: 'Polkka', // EN: Polka (2/4)
    polkkaHint: 'Hyppivä tanssi', // EN: A hopping dance
    marssi: 'Marssi', // EN: March (2/4)
    marssiHint: 'Reipas askel', // EN: Brisk steps
  },
  soitto: {
    slow: 'Hidas', // EN: Slow (tempo preset)
    medium: 'Keski', // EN: Medium (tempo preset)
    fast: 'Nopea', // EN: Fast (tempo preset)
    firstChord: 'Lisää ensimmäinen sointu →', // EN: Add the first chord →
    bar: '{part} · tahti {n}', // EN: {part} · bar {n}
    ready: 'Valmiina?', // EN: Ready?
    countIn: 'Rumpali laskee kappaleen käyntiin.', // EN: The band counts 1 2 3 4 first.
    next: 'Seuraava:', // EN: Next:
    end: 'loppu', // EN: the end (no next chord)
    play: '▶ Soita', // EN: Play
    loading: 'Ladataan… {n} %', // EN: Loading… {n} %
    stop: '■ Lopeta', // EN: Stop
    slower: 'Hitaammin', // EN: Slower (screen reader label)
    faster: 'Nopeammin', // EN: Faster (screen reader label)
    bpm: 'lyöntiä minuutissa', // EN: beats per minute
    tap: '👆 Napauta', // EN: Tap (tap tempo button)
  },
  viritin: {
    title: 'Viritin', // EN: Tuner
    dial: 'Viritysmittari', // EN: Tuning meter (screen reader label)
    playString: 'Soita yhtä kieltä pitkään.', // EN: Play one string, long.
    notOpenString: 'Tämä ei ole avoin kieli.', // EN: This is not an open string.
    inTune: 'Hyvä! Kieli on vireessä 🎉', // EN: Good! The string is in tune
    tooLow: 'Liian matala: kiristä vähän', // EN: Too low: tighten a little
    tooHigh: 'Liian korkea: löysää vähän', // EN: Too high: loosen a little
    start: 'Avaa mikrofoni ja soita.', // EN: Open the microphone and play.
    micError: 'Mikrofonia ei saa päälle, tarkista selaimen asetukset.', // EN: The microphone did not open. Allow it in the browser settings.
    hearString: 'Kuuntele', // EN: Listen (above the string buttons, a tap plays the note)
    micOn: '🎤 Avaa mikrofoni', // EN: Open the microphone
    micOff: '■ Sulje mikrofoni', // EN: Close the microphone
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
} as const

/** Fills `{name}` placeholders: fill('tahti {n}', { n: 3 }) → 'tahti 3'. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? `{${key}}`))
}
