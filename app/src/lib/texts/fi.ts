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
    back: 'Laulut', // EN: (back button to the song list) Songs
  },
  nav: {
    chords: 'Soinnut', // EN: Chords
    song: 'Kappale', // EN: Song (form, styles, name)
    play: 'Soita', // EN: Play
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
    empty: 'Ei vielä lauluja. Tee ensimmäinen!', // EN: No songs yet. Make the first one!
    noChords: 'ei sointuja', // EN: no chords
    deleteConfirm: 'Poista!', // EN: Delete! (second tap confirms)
    deleteLabel: 'Poista laulu', // EN: Delete song (screen reader label)
    newSong: '+ Uusi laulu', // EN: + New song
    tuner: '🎻 Viritä viulu', // EN: Tune the violin
    credits: 'Äänet: Splendid Grand Piano (PD), Smolken double bass, Hydrogen drum samples (GPL-2.0+).', // EN: Sounds: (credits)
    licence: 'on ilmainen sovellus, GPL-3.0.', // EN: (tiluluuta) is free software, GPL-3.0.
  },
  soinnut: {
    fillIntro4: 'B:n 4 viimeistä', // EN: Last 4 chords of B
    fillIntro2: 'B:n 2 viimeistä', // EN: Last 2 chords of B
    fillVali: '2 viimeistä tahtia', // EN: The last 2 bars
    fillLoppu: 'Kotisointu', // EN: The home chord
    oneTap: 'Painalluksella:', // EN: With one tap:
    newBar: 'Uusi tahti', // EN: New bar (screen reader label of the + tile)
    pickRoot: '1. Valitse sävel', // EN: 1. Pick the note (chord root)
    pickKind: '2. Valitse laji', // EN: 2. Pick the kind (major, minor, 7)
    undo: '↩ Peru', // EN: Undo
    remove: '✖ Poista sointu', // EN: Delete chord
  },
  kappale: {
    title: 'Kappale', // EN: Song
    nameLabel: 'Laulun nimi', // EN: Song name
    newName: '🎲 Uusi', // EN: New (random name)
    form: 'Järjestys', // EN: Order (of the parts)
    formEmpty: 'Lisää osia alta.', // EN: Add parts below.
    removeLast: '⌫ Pois viimeinen', // EN: Remove the last one
    standardForm: '⭐ Perusmuoto', // EN: Basic form (Intro A B Interlude A B Ending)
    emptyParts: 'Tyhjät osat ohitetaan:', // EN: Empty parts are skipped:
    addChords: 'Lisää soinnut →', // EN: Add chords →
    styleA: 'A-osan tyyli', // EN: Style of part A
    styleB: 'B-osan tyyli', // EN: Style of part B
    styleFrame: 'Intron ja välisoiton tyyli', // EN: Style of the intro, interlude and ending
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
    start: 'Avaa mikrofoni ja soita kieli.', // EN: Open the microphone and play a string.
    micError: 'Mikrofonia ei saa päälle, tarkista selaimen asetukset.', // EN: The microphone did not open. Allow it in the browser settings.
    hearString: 'Kuuntele haluamasi nuotti', // EN: Tap a string to hear the right note.
    micOn: '🎤 Avaa mikrofoni', // EN: Open the microphone
    micOff: '■ Sulje mikrofoni', // EN: Close the microphone
  },
} as const

/** Fills `{name}` placeholders: fill('tahti {n}', { n: 3 }) → 'tahti 3'. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? `{${key}}`))
}
