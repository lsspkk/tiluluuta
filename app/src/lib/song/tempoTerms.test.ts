import { describe, expect, it } from 'vitest'
import { tempoTermOf } from './tempoTerms'

describe('tempo terms', () => {
  it('finds the word for a tempo, borders included', () => {
    expect(tempoTermOf(40)).toBe('largo')
    expect(tempoTermOf(60)).toBe('larghetto')
    expect(tempoTermOf(70)).toBe('adagio')
    expect(tempoTermOf(76)).toBe('adagietto')
    expect(tempoTermOf(90)).toBe('andante')
    expect(tempoTermOf(100)).toBe('andantino')
    expect(tempoTermOf(110)).toBe('moderato')
    expect(tempoTermOf(115)).toBe('allegretto')
    expect(tempoTermOf(130)).toBe('allegro')
    expect(tempoTermOf(160)).toBe('vivace')
    expect(tempoTermOf(180)).toBe('presto')
    expect(tempoTermOf(200)).toBe('prestissimo')
  })

})
