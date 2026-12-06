/**
 * Silly alliterative Finnish song names: adjective + noun + verb with the same first letter,
 * e.g. "Hassu Hauki Hyppää". Shown pre-filled in the name field; one tap gives another.
 */

const WORDS: Record<string, [string[], string[], string[]]> = {
  H: [['Hassu', 'Hurja', 'Hento'], ['Hauki', 'Hiiri', 'Hevonen'], ['Hyppää', 'Hymyilee', 'Hiihtää']],
  K: [['Kiltti', 'Kova', 'Kummallinen'], ['Kissa', 'Kettu', 'Kurkku'], ['Kiipeää', 'Kieppuu', 'Keinuu']],
  L: [['Laiska', 'Lempeä', 'Lystikäs'], ['Luuta', 'Lammas', 'Lohi'], ['Laulaa', 'Lentää', 'Loikkii']],
  M: [['Mahtava', 'Mukava', 'Muhkea'], ['Mursu', 'Mustikka', 'Muurahainen'], ['Marssii', 'Matkustaa', 'Miettii']],
  P: [['Pikku', 'Pörröinen', 'Pirteä'], ['Pupu', 'Pingviini', 'Pulla'], ['Pomppii', 'Pyörii', 'Piiloutuu']],
  S: [['Sininen', 'Sievä', 'Supernopea'], ['Siili', 'Sammakko', 'Saapas'], ['Soittaa', 'Sukeltaa', 'Seikkailee']],
  T: [['Tarmokas', 'Tuuhea', 'Topakka'], ['Tiikeri', 'Torttu', 'Tonttu'], ['Tanssii', 'Tuulettaa', 'Tömistää']],
  V: [['Vikkelä', 'Valoisa', 'Villi'], ['Vaahtokarkki', 'Viulu', 'Varis'], ['Viheltää', 'Vilkuttaa', 'Venyttelee']],
}

const pick = <T,>(list: T[]): T => list[Math.floor(Math.random() * list.length)]

/** A new random silly name, different from `previous` when given. */
export function sillyName(previous?: string): string {
  for (let i = 0; i < 10; i++) {
    const [adjectives, nouns, verbs] = WORDS[pick(Object.keys(WORDS))]
    const name = `${pick(adjectives)} ${pick(nouns)} ${pick(verbs)}`
    if (name !== previous) return name
  }
  return 'Luudan Lauantai'
}
