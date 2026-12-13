import { describe, expect, it } from 'vitest'
import { passingNote, scalePcs } from './passing'

const C_MAJOR = scalePcs(0, [0, 2, 4, 5, 7, 9, 11])
const E2 = 40, G2 = 43, C3 = 48, F2 = 41, B2 = 47

describe('passing notes from the note played before', () => {
  it('C, E, then F into G (I → V): the scale tone between, nearest the target', () => {
    expect(passingNote(E2, G2, 'scale', C_MAJOR)).toBe(F2)
  })
  it('from above: high C down to G passes A', () => {
    expect(passingNote(C3, G2, 'scale', C_MAJOR)).toBe(45)
  })
  it('the half step comes from the side the line comes from', () => {
    expect(passingNote(E2, G2, 'half', C_MAJOR)).toBe(42)
    expect(passingNote(B2, G2, 'half', C_MAJOR)).toBe(44)
  })
  it('with no scale tone between, the half step between, else the lower neighbour', () => {
    // G down to F (I → IV in C, the walk's fifth): F# lies between.
    expect(passingNote(G2, F2, 'scale', C_MAJOR)).toBe(42)
    // Already on the target: the lower scale neighbour.
    expect(passingNote(G2, G2, 'scale', C_MAJOR)).toBe(F2)
    // Already a half step away: the half step on the other side.
    expect(passingNote(42, G2, 'half', C_MAJOR)).toBe(44)
  })
})
