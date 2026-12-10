/**
 * The short song the pattern workbench loops (Task 61): the chord for the pattern's length, then
 * the chord its mask asks for next, so the pattern is heard where it would be picked. Pure.
 */
import type { Chord } from '../theory/chords'
import { qualityInKey } from '../theory/key'
import type { Mask, Move } from '../styles/pick'
import { degreeSemis } from '../styles/pick'
import type { StyleId } from '../styles/styles'
import type { Bar, PartId, Song } from './song'
import { emptyParts, newSong } from './song'

/** Semitones up from C for each move (+3 a major third, −3 a minor third down: C → E, C → A). */
const UP: Record<Move, number | null> = { same: 0, up2: 2, down2: 10, up3: 4, down3: 9, up4: 5, up5: 7, tritone: 6, end: null }

const C_MAJOR = { tonic: 0, mode: 'major' as const }

/**
 * C (in the mask's first chord kind) for `beats` beats, then the mask's first move's chord (a fourth
 * up by default), in its kind in C major, for as long; repeated to whole 4/4 bars. A move to "end"
 * is C alone.
 */
/** The two chords a pattern is heard over: C in the mask's first kind, then its first move's chord. */
export function moveChords(mask: Mask | undefined): [Chord, Chord] {
  // A change by degrees (V-I): those two chords in C major.
  const step = mask?.steps?.[0]
  if (step) {
    const [a, b] = step.split('-').map(degreeSemis)
    return [{ root: a, quality: qualityInKey(a, C_MAJOR) }, { root: b, quality: qualityInKey(b, C_MAJOR) }]
  }
  const first: Chord = { root: 0, quality: mask?.kinds?.[0] ?? 'maj' }
  const up = UP[mask?.next?.[0] ?? 'up4']
  return [first, up == null ? first : { root: up, quality: up === 0 ? first.quality : qualityInKey(up, C_MAJOR) }]
}

export function testSong(styleId: StyleId, part: PartId, beats: number, mask: Mask | undefined, bpm: number): Song {
  const [first, second] = moveChords(mask)
  const cycle = 2 * Math.max(1, beats)
  const total = Math.ceil(cycle / 4) * 4
  const slots: (Chord | null)[] = Array.from({ length: total }, (_, b) => {
    const within = b % cycle
    if (within === 0) return first
    return within === beats && second !== first ? second : null
  })
  const bars: Bar[] = Array.from({ length: total / 4 }, (_, i) => slots.slice(i * 4, i * 4 + 4))
  bars[0][0] = first
  return {
    ...newSong(),
    name: 'paja',
    form: [part],
    parts: { ...emptyParts(), [part]: bars },
    styles: { frame: styleId, A: styleId, B: styleId },
    key: C_MAJOR,
    bpm,
  }
}
