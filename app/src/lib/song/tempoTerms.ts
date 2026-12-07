/**
 * The Italian tempo words a violin student meets on sheet music, with their usual metronome
 * ranges (rounded; the borders differ a little between books). Used on the player's tempo slider.
 */

export type TempoTerm =
  | 'largo'
  | 'larghetto'
  | 'adagio'
  | 'adagietto'
  | 'andante'
  | 'andantino'
  | 'moderato'
  | 'allegretto'
  | 'allegro'
  | 'vivace'
  | 'presto'
  | 'prestissimo'

/**
 * `upTo`: the highest BPM of the word's range. Books give overlapping ranges (Allegretto and
 * Moderato, Vivace and Presto); here each tempo gets one word, from slow to fast, the modern
 * reading (Andantino a little faster than Andante). Prestissimo only at the app's top speed.
 */
export const TEMPO_TERMS: { term: TempoTerm; upTo: number }[] = [
  { term: 'largo', upTo: 59 },
  { term: 'larghetto', upTo: 65 },
  { term: 'adagio', upTo: 72 },
  { term: 'adagietto', upTo: 79 },
  { term: 'andante', upTo: 95 },
  { term: 'andantino', upTo: 107 },
  { term: 'moderato', upTo: 111 },
  { term: 'allegretto', upTo: 119 },
  { term: 'allegro', upTo: 155 },
  { term: 'vivace', upTo: 167 },
  { term: 'presto', upTo: 199 },
  { term: 'prestissimo', upTo: Infinity },
]

/** The tempo word whose range holds `bpm`. */
export function tempoTermOf(bpm: number): TempoTerm {
  return TEMPO_TERMS.find((t) => bpm <= t.upTo)!.term
}
