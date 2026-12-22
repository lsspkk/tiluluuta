import { describe, expect, it } from 'vitest'
import { newSong, styleTempo, withHandBpm, withStyle, withStyleTempo } from './song'

describe('the style brings its tempo (Task 156)', () => {
  it('a new song takes the chosen style tempo', () => {
    const s = withStyle(newSong(), 'chillhop')
    expect(s.bpm).toBe(styleTempo('chillhop'))
    expect(s.styles).toEqual({ frame: 'chillhop', A: 'chillhop', B: 'chillhop' })
  })
  it('a tempo set by hand stays over a style change', () => {
    const s = withStyle(withHandBpm(withStyle(newSong(), 'chillhop'), 95), 'disko')
    expect(s.bpm).toBe(95)
    expect(s.styles.A).toBe('disko')
  })
  it('asking the style tempo back hands the tempo to the style again', () => {
    const s = withStyleTempo(withHandBpm(withStyle(newSong(), 'disko'), 95))
    expect(s.bpm).toBe(styleTempo('disko'))
    expect(withStyle(s, 'chillhop').bpm).toBe(styleTempo('chillhop'))
  })
})
