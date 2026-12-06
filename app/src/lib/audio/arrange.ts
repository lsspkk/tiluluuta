/**
 * Arranger: song (bars × form × styles × meter) → one note list per instrument, in sequencer
 * ticks, plus the chord on every beat for the player screen. Pure, no audio.
 *
 * A style is one bar of notes. A chord can change on any beat, so a held bass or piano note is
 * cut where the chord changes and goes on with the new chord.
 */
import type { SequencerNote } from 'smplr'
import type { Chord } from '../theory/chords'
import { bassRoot, chordSymbol, fifthOf, pianoVoicing, thirdOf } from '../theory/chords'
import type { PartId, Song } from '../song/song'
import { isFramePart, meterOf } from '../song/song'
import type { BassDegree, Meter, StyleDef } from '../styles/styles'
import { countIn, countInBars, ending, getStyle } from '../styles/styles'

export const PPQ = 480

export interface BarInfo {
  /** Index into song.form. */
  formIndex: number
  part: PartId
  /** Bar number inside its part, from 0. */
  partBar: number
}

export interface Arrangement {
  meter: Meter
  /** Count-in bars before song bar 0. */
  countInBars: number
  /** Song bar i starts at sequencer bar i + countInBars (both from 0). */
  bars: BarInfo[]
  /** The chord sounding on each song beat (bar * meter + beat); undefined before the first chord. */
  beatChords: (Chord | undefined)[]
  drums: SequencerNote[]
  bass: SequencerNote[]
  piano: SequencerNote[]
  totalTicks: number
}

const sameChord = (a?: Chord, b?: Chord) => (a && b ? chordSymbol(a) === chordSymbol(b) : a === b)

function bassNote(deg: BassDegree, chord: Chord, next: Chord | undefined): number {
  const root = bassRoot(chord.root)
  switch (deg) {
    case 'R':
      return root
    case '5':
      return root + fifthOf(chord)
    case '8':
      return root + 12
    case '3':
      return root + thirdOf(chord)
    case 'approach': {
      if (!next || next.root === chord.root) return root + fifthOf(chord)
      const target = bassRoot(next.root)
      // Step into the next root from a semitone below or above, whichever is closer to here.
      return Math.abs(target - 1 - root) <= Math.abs(target + 1 - root) ? target - 1 : target + 1
    }
  }
}

export function arrange(song: Song): Arrangement {
  const meter = meterOf(song)
  const lead = countInBars(meter)
  const out: Arrangement = { meter, countInBars: lead, bars: [], beatChords: [], drums: [], bass: [], piano: [], totalTicks: 0 }

  // Lay the form out bar by bar and resolve the chord on every beat.
  let sounding: Chord | undefined
  song.form.forEach((part, formIndex) => {
    song.parts[part].forEach((bar, partBar) => {
      out.bars.push({ formIndex, part, partBar })
      for (let beat = 0; beat < meter; beat++) {
        sounding = bar[beat] ?? sounding
        out.beatChords.push(sounding)
      }
    })
  })

  const totalBeats = out.beatChords.length
  /** Song beat (may be fractional) → sequencer ticks, after the count-in. */
  const toTicks = (songBeat: number) => Math.round((songBeat + lead * meter) * PPQ)
  const chordAt = (songBeat: number) => out.beatChords[Math.min(totalBeats - 1, Math.floor(songBeat))]
  /** Beats where a new chord starts inside (from, to). */
  const changesIn = (from: number, to: number) => {
    const points: number[] = []
    for (let b = Math.floor(from) + 1; b < to && b < totalBeats; b++) {
      if (!sameChord(out.beatChords[b], out.beatChords[b - 1])) points.push(b)
    }
    return points
  }
  /** The next different chord after a beat, for the bass approach note. */
  const nextChordAfter = (songBeat: number) => {
    const here = chordAt(songBeat)
    for (let b = Math.floor(songBeat) + 1; b < totalBeats; b++) if (!sameChord(out.beatChords[b], here)) return out.beatChords[b]
    return undefined
  }

  /** Adds a held note, split where the chord changes. `make` gives the MIDI notes for a chord. */
  const addHeld = (
    target: SequencerNote[],
    start: number,
    len: number,
    vel: number,
    make: (chord: Chord, isFirst: boolean) => number[],
  ) => {
    const edges = [start, ...changesIn(start, start + len), start + len]
    for (let i = 0; i < edges.length - 1; i++) {
      const chord = chordAt(edges[i])
      if (!chord) continue
      const duration = Math.round((edges[i + 1] - edges[i]) * PPQ)
      for (const note of make(chord, i === 0)) target.push({ note, at: toTicks(edges[i]), duration, velocity: vel })
    }
  }

  const addBar = (pattern: Pick<StyleDef, 'drums' | 'bass' | 'piano'>, barIndex: number) => {
    const barStart = barIndex * meter
    for (const hit of pattern.drums) out.drums.push({ note: hit.drum, at: toTicks(barStart + hit.beat), velocity: hit.vel })
    for (const b of pattern.bass) {
      const start = barStart + b.beat
      addHeld(out.bass, start, b.len, b.vel, (chord, isFirst) => [
        bassNote(isFirst ? b.deg : 'R', chord, nextChordAfter(start)),
      ])
    }
    for (const p of pattern.piano) {
      addHeld(out.piano, barStart + p.beat, p.len, p.vel, (chord) => {
        const voicing = pianoVoicing(chord)
        return p.top ? voicing.slice(-p.top) : voicing
      })
    }
  }

  for (const hit of countIn(meter)) out.drums.push({ note: hit.drum, at: Math.round(hit.beat * PPQ), velocity: hit.vel })

  out.bars.forEach((info, i) => {
    const isLast = i === out.bars.length - 1
    const pattern =
      info.part === 'loppu' || isLast
        ? ending(meter)
        : getStyle(isFramePart(info.part) ? song.styles.frame : song.styles[info.part as 'A' | 'B'], meter)
    addBar(pattern, i)
  })

  out.totalTicks = toTicks(totalBeats)
  return out
}
