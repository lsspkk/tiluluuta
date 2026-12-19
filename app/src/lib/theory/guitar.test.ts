import { describe, expect, it } from 'vitest'
import type { Chord, Quality } from './chords'
import { guitarShape } from './guitar'

const c = (root: number, quality: Quality = 'maj'): Chord => ({ root, quality })
const frets = (ch: Chord) => guitarShape(ch).map((f) => (f === null ? 'x' : String(f))).join('')

describe('guitar chord shapes (Task 123)', () => {
  it('finds the open chords guitarists play', () => {
    expect(frets(c(0))).toBe('x32010') // C
    expect(frets(c(7))).toBe('320003') // G
    expect(frets(c(9, 'min'))).toBe('x02210') // Am
    expect(frets(c(2))).toBe('xx0232') // D
    expect(frets(c(4))).toBe('022100') // E
    expect(frets(c(4, 'min'))).toBe('022000') // Em
    expect(frets(c(2, 'min'))).toBe('xx0231') // Dm
    expect(frets(c(9))).toBe('x02220') // A
    expect(frets(c(4, '7'))).toBe('020100') // E7
  })

  it('moves a chord with no open shape to a barre', () => {
    expect(frets(c(10))).toBe('x13331') // B♭: the A shape at fret 1
    expect(frets(c(0, 'min'))).toBe('x35543') // Cm: the A shape at fret 3
    expect(frets(c(5))).toBe('133211') // F: the E shape at fret 1
    expect(frets(c(11, 'min'))).toBe('x24432') // Bm: the A shape at fret 2
    expect(frets(c(6))).toBe('244322') // F#: the E shape at fret 2
  })

  it('always plays the root lowest and at least four strings', () => {
    for (let root = 0; root < 12; root++) {
      for (const q of ['maj', 'min', '7', 'm7'] as Quality[]) {
        const shape = guitarShape(c(root, q))
        const low = shape.findIndex((f) => f !== null)
        expect(((40 + [0, 5, 10, 15, 19, 24][low] + shape[low]!) % 12 + 12) % 12).toBe(root)
        expect(shape.filter((f) => f !== null).length).toBeGreaterThanOrEqual(4)
      }
    }
  })
})
