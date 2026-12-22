import { describe, expect, it } from 'vitest'
import { newSong } from './song'
import type { Song } from './song'
import { addBar, nextBar, pasteBars, readPasted, readTyped, removeBar, rootOfTyped, rowCell, shownParts, stepCell, suggestions, writeCell } from './keyboardEntry'

const C = { root: 0, quality: 'maj' as const }
const G7 = { root: 7, quality: '7' as const }

function song(): Song {
  const s = newSong()
  return { ...s, parts: { ...s.parts, A: [[C, null, null, null], [G7, null, null, null]] }, time: '4/4', meter: 4 }
}

describe('readTyped', () => {
  it('reads chords with Finnish names', () => {
    expect(readTyped('am7')).toEqual({ kind: 'chord', chord: { root: 9, quality: 'm7' }, exact: true })
    expect(readTyped('H7')).toMatchObject({ chord: { root: 11, quality: '7' } })
    expect(readTyped('B')).toMatchObject({ chord: { root: 10, quality: 'maj' } })
    expect(readTyped('Bbm')).toMatchObject({ chord: { root: 10, quality: 'min' } })
    expect(readTyped('F#m')).toMatchObject({ chord: { root: 6, quality: 'min' } })
  })
  it('reads a chart kind, and a slash bass marked as played simpler (Task 96)', () => {
    expect(readTyped('Hm7b5')).toEqual({ kind: 'chord', chord: { root: 11, quality: 'm7b5' }, exact: true })
    expect(readTyped('C/B')).toEqual({ kind: 'chord', chord: { root: 0, quality: 'maj', bass: 10 }, exact: false })
  })
  it('reads a dot as a held beat and refuses nonsense', () => {
    expect(readTyped('.')).toEqual({ kind: 'hold' })
    expect(readTyped('Xm').kind).toBe('error')
    expect(readTyped('Cblah').kind).toBe('error')
  })
})

describe('suggestions', () => {
  it('gives the seven kinds of the typed root', () => {
    expect(rootOfTyped('f#')).toBe(6)
    expect(rootOfTyped('b')).toBe(10)
    expect(rootOfTyped('')).toBeNull()
    expect(suggestions(2).map((c) => c.quality)).toEqual(['maj', 'min', '7', 'maj7', 'm7', 'dim', 'sus4'])
  })
})

describe('moving', () => {
  it('steps beat by beat over bars and into the next part', () => {
    const s = song()
    expect(stepCell(s, { part: 'A', bar: 0, slot: 3 }, 1, 4)).toEqual({ part: 'A', bar: 1, slot: 0 })
    // A has 2 bars + the empty end bar (index 2); after it comes B.
    expect(stepCell(s, { part: 'A', bar: 2, slot: 3 }, 1, 4)).toEqual({ part: 'B', bar: 0, slot: 0 })
    expect(stepCell(s, { part: 'A', bar: 0, slot: 0 }, -1, 4)).toEqual({ part: 'intro', bar: 0, slot: 3 })
    expect(stepCell(s, { part: 'intro', bar: 0, slot: 0 }, -1, 4)).toEqual({ part: 'intro', bar: 0, slot: 0 })
    expect(nextBar(s, { part: 'A', bar: 0, slot: 1 }, 4)).toEqual({ part: 'A', bar: 1, slot: 0 })
  })
  it('moves a row into the next part at the ends', () => {
    const s = song()
    expect(rowCell(s, { part: 'A', bar: 1, slot: 2 }, 1, 4)).toEqual({ part: 'B', bar: 0, slot: 2 })
    expect(rowCell(s, { part: 'A', bar: 1, slot: 2 }, -1, 4)).toEqual({ part: 'intro', bar: 0, slot: 2 })
  })
})

describe('writing', () => {
  it('writes into a beat, adds the end bar, fixes the key', () => {
    const s = writeCell(song(), { part: 'A', bar: 2, slot: 0 }, { root: 9, quality: 'min' }, 4)
    expect(s.parts.A).toHaveLength(3)
    expect(s.parts.A[2]).toEqual([{ root: 9, quality: 'min' }, null, null, null])
    expect(s.key).toEqual({ tonic: 0, mode: 'major' })
    // A held beat on the empty end bar adds nothing.
    expect(writeCell(song(), { part: 'A', bar: 2, slot: 1 }, null, 4).parts.A).toHaveLength(2)
  })
  it('removes a bar', () => {
    expect(removeBar(song(), { part: 'A', bar: 0, slot: 0 }).parts.A).toEqual([[G7, null, null, null]])
  })
  it('pastes a line, spreading two chords over a 4-beat bar', () => {
    const bars = readPasted('c | g7 | am f | B', 4)
    expect(bars).toHaveLength(4)
    expect(bars[2]).toEqual([{ root: 9, quality: 'min' }, null, { root: 5, quality: 'maj' }, null])
    expect(bars[3][0]).toEqual({ root: 10, quality: 'maj' })
    const s = pasteBars(song(), { part: 'A', bar: 1, slot: 0 }, bars)
    expect(s.parts.A).toHaveLength(5)
    expect(s.parts.A[0][0]).toEqual(C)
  })
  it('pastes chart-style beats as they are, 3 chords in 4/4 from the first beat', () => {
    expect(readPasted('C . G7 .', 4)[0]).toEqual([C, null, G7, null])
    expect(readPasted('C F G', 4)[0]).toEqual([C, { root: 5, quality: 'maj' }, { root: 7, quality: 'maj' }, null])
  })
})

describe('bars and parts', () => {
  const at = { part: 'A' as const, bar: 1, slot: 2 }
  const roots = (s: Song) => s.parts.A.map((b) => b[0]?.root ?? null)
  it('adds an empty bar at the cursor or at the end', () => {
    expect(roots(addBar(song(), at, 'here', 4))).toEqual([0, null, 7])
    expect(roots(addBar(song(), at, 'end', 4))).toEqual([0, 7, null])
    expect(roots(addBar(song(), { ...at, bar: 2 }, 'here', 4))).toEqual([0, 7, null])
  })
  it('hides empty middle parts until opened, and the arrows skip them', () => {
    expect(shownParts(song(), [])).toEqual(['intro', 'A', 'loppu'])
    const parts = shownParts(song(), ['vali', 'B'])
    expect(parts).toEqual(['intro', 'A', 'B', 'vali', 'loppu'])
    const end = { part: 'B' as const, bar: 0, slot: 3 }
    expect(stepCell(song(), end, 1, 4, parts).part).toBe('vali')
    expect(rowCell(song(), end, 1, 4, ['A', 'B', 'loppu']).part).toBe('loppu')
    expect(nextBar(song(), { part: 'A', bar: 2, slot: 0 }, 4, ['A', 'loppu'])).toEqual({ part: 'loppu', bar: 0, slot: 0 })
  })
})
