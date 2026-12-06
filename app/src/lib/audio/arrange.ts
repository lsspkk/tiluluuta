/**
 * Arranger: song (chords × form × styles) → one note list per instrument, in sequencer ticks,
 * plus a bar map the player screen uses to show the current chord. Pure, no audio.
 */
import type { SequencerNote } from 'smplr'
import type { Chord } from '../theory/chords'
import { bassRoot, pianoVoicing, thirdOf } from '../theory/chords'
import type { PartId, Song } from '../song/song'
import { isFramePart } from '../song/song'
import type { BassDegree, StyleDef } from '../styles/styles'
import { COUNT_IN, ENDING, getStyle } from '../styles/styles'

export const PPQ = 480
export const BEATS_PER_BAR = 4
const BAR_TICKS = PPQ * BEATS_PER_BAR

export interface BarInfo {
  /** Index into song.form. */
  formIndex: number
  part: PartId
  /** Bar number inside its part, from 0. */
  partBar: number
  chord: Chord
}

export interface Arrangement {
  /** Bar 0 is the count-in; song bar i is bars[i] and starts at sequencer bar i + 1. */
  bars: BarInfo[]
  drums: SequencerNote[]
  bass: SequencerNote[]
  piano: SequencerNote[]
  totalTicks: number
}

const ticks = (bar: number, beat: number) => Math.round(bar * BAR_TICKS + beat * PPQ)

function bassNote(deg: BassDegree, chord: Chord, next: Chord | undefined): number {
  const root = bassRoot(chord.root)
  switch (deg) {
    case 'R':
      return root
    case '5':
      return root + 7
    case '8':
      return root + 12
    case '3':
      return root + thirdOf(chord)
    case 'approach': {
      if (!next || next.root === chord.root) return root + 7
      const target = bassRoot(next.root)
      // Step into the next root from a semitone below or above, whichever is closer to here.
      return Math.abs(target - 1 - root) <= Math.abs(target + 1 - root) ? target - 1 : target + 1
    }
  }
}

/** Adds one bar of a pattern for a chord at sequencer bar `bar`. */
function addBar(out: Arrangement, pattern: Pick<StyleDef, 'drums' | 'bass' | 'piano'>, bar: number, chord: Chord, next?: Chord) {
  for (const hit of pattern.drums) out.drums.push({ note: hit.drum, at: ticks(bar, hit.beat), velocity: hit.vel })
  for (const b of pattern.bass) {
    out.bass.push({ note: bassNote(b.deg, chord, next), at: ticks(bar, b.beat), duration: Math.round(b.len * PPQ), velocity: b.vel })
  }
  const voicing = pianoVoicing(chord)
  for (const p of pattern.piano) {
    const notes = p.top ? voicing.slice(-p.top) : voicing
    for (const note of notes) out.piano.push({ note, at: ticks(bar, p.beat), duration: Math.round(p.len * PPQ), velocity: p.vel })
  }
}

export function arrange(song: Song): Arrangement {
  const out: Arrangement = { bars: [], drums: [], bass: [], piano: [], totalTicks: 0 }
  song.form.forEach((part, formIndex) => {
    song.parts[part].forEach((chord, partBar) => out.bars.push({ formIndex, part, partBar, chord }))
  })

  for (const hit of COUNT_IN) out.drums.push({ note: hit.drum, at: ticks(0, hit.beat), velocity: hit.vel })

  out.bars.forEach((info, i) => {
    const next = out.bars[i + 1]?.chord
    const isLast = i === out.bars.length - 1
    const pattern = info.part === 'loppu' || isLast
      ? ENDING
      : getStyle(isFramePart(info.part) ? song.styles.frame : song.styles[info.part as 'A' | 'B'])
    addBar(out, pattern, i + 1, info.chord, next)
  })

  out.totalTicks = (out.bars.length + 1) * BAR_TICKS
  return out
}
