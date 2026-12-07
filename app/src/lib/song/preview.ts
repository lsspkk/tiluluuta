/**
 * The short song a style preview plays on Tyyli. Pure, no audio.
 */
import type { Bar, Song } from './song'
import { hasChords, homeChord, introFromEnd, meterOf, wholeBar } from './song'

/** Which part a style preview plays: A (its verse), B (its chorus) or the frame (intro, then ending). */
export type PreviewSlot = 'A' | 'B' | 'frame'

/**
 * The short song a style preview plays, in the song's own styles: the part being chosen, so the
 * child hears that part's chords in that part's variation (Task 27). A: the first 4 bars of A in
 * the verse; B: the first 4 bars of B in the chorus; frame: the intro (up to 4 bars) in the intro
 * variation, then Loppu as the ending. A missing part borrows A's chords, then C F G7 C.
 */
export function previewSong(song: Song, slot: PreviewSlot): Song {
  const meter = meterOf(song)
  const C = (root: number, quality: 'maj' | '7' = 'maj') => wholeBar({ root, quality }, meter)
  const fallback = [C(0), C(5), C(7, '7'), C(0)]
  const firstOf = (...sources: Bar[][]) => (sources.find(hasChords) ?? fallback).slice(0, 4)
  const parts = { ...song.parts }
  if (slot === 'frame') {
    parts.intro = hasChords(song.parts.intro) ? song.parts.intro.slice(-4) : introFromEnd(song)
    if (!hasChords(parts.intro)) parts.intro = fallback
    parts.loppu = hasChords(song.parts.loppu) ? song.parts.loppu.slice(0, 2) : homeChord(song)
    if (!hasChords(parts.loppu)) parts.loppu = [C(0)]
    return { ...song, form: ['intro', 'loppu'], parts }
  }
  parts[slot] = slot === 'A' ? firstOf(song.parts.A) : firstOf(song.parts.B, song.parts.A)
  return { ...song, form: [slot], parts }
}

