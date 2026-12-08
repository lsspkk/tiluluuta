/**
 * Arranger: song (bars × form × styles × meter) → one note list per instrument, in sequencer
 * ticks, plus the chord on every beat for the player screen. Pure, no audio.
 *
 * A style has variations (lib/styles/groove.ts): A plays the verse, B the chorus, Intro and Väli
 * the intro, Loppu the ending. Bar n of a part plays groove bar n % groove length; intro and
 * ending grooves are aligned to the end of the part instead. A chord can change on any
 * beat, so a held bass or piano note is cut where the chord changes and goes on with the new chord.
 * Humanising (MMA's RVolume / RSkip / RTime) uses a fixed seed: a song sounds the same every time.
 */
import type { SequencerNote } from 'smplr'
import type { Chord } from '../theory/chords'
import { arpeggioNotes, bassRoot, chordSymbol, pianoVoicing, scaleOf } from '../theory/chords'
import type { PartId, Song } from '../song/song'
import { meterOf, styleSlotOf, timeOf } from '../song/song'
import type { Groove, GrooveNote, GrooveTrack, Meter, TimeSig, Variant } from '../styles/groove'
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
  /** Felt beats per bar (2 in 6/8). */
  meter: Meter
  time: TimeSig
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

/** Small seeded random numbers (mulberry32), so humanising is the same on every play. */
function random(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** MMA bass degree ("1", "5", "3", "1+", "7b", "A") → MIDI note for this chord. */
function bassNote(deg: string, chord: Chord, next: Chord | undefined): number {
  const root = bassRoot(chord.root)
  if (deg === 'A') {
    if (!next || next.root === chord.root) return root + scaleOf(chord)[4]
    const target = bassRoot(next.root)
    // Step into the next root from a semitone below or above, whichever is closer to here.
    return Math.abs(target - 1 - root) <= Math.abs(target + 1 - root) ? target - 1 : target + 1
  }
  const m = /^([1-7])([#b]?)([+-]*)$/.exec(deg)
  if (!m) return root
  const step = scaleOf(chord)[Number(m[1]) - 1]
  const accidental = m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0
  const octaves = [...m[3]].reduce((sum, c) => sum + (c === '+' ? 12 : -12), 0)
  return root + step + accidental + octaves
}

/** The style chosen for a part: A (and C), B (and D), or the frame parts' shared one. */
function styleIdFor(song: Song, part: PartId) {
  return song.styles[styleSlotOf(part)]
}

/** Step `step` of an arpeggio over `tones` (low to high): up, down, up-and-down, or a seeded random note. */
function arpNote(tones: number[], step: number, direction: 'up' | 'down' | 'both' | 'random', rnd: () => number): number {
  const n = tones.length
  if (direction === 'random') return tones[Math.floor(rnd() * n)]
  if (direction === 'down') return tones[n - 1 - (step % n)]
  if (direction === 'both' && n > 1) {
    const cycle = 2 * n - 2
    const i = step % cycle
    return tones[i < n ? i : cycle - i]
  }
  return tones[step % n]
}

/** A walking line: up through the chord, and a step into the next chord before it changes. */
const WALK = ['1', '3', '5', '6', '1+', '6', '5', '3']

/** `countIn: false` starts on the first bar at once (the style preview). */
export function arrange(song: Song, { countIn: withCountIn = true } = {}): Arrangement {
  const meter = meterOf(song)
  const time = timeOf(song)
  const lead = withCountIn ? countInBars(meter) : 0
  const out: Arrangement = { meter, time, countInBars: lead, bars: [], beatChords: [], drums: [], bass: [], piano: [], totalTicks: 0 }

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
  const toTicks = (songBeat: number) => Math.max(0, Math.round((songBeat + lead * meter) * PPQ))
  const chordAt = (songBeat: number) => out.beatChords[Math.max(0, Math.min(totalBeats - 1, Math.floor(songBeat)))]
  /** Beats where a new chord starts inside (from, to). */
  const changesIn = (from: number, to: number) => {
    const points: number[] = []
    for (let b = Math.floor(from) + 1; b < to && b < totalBeats; b++) {
      if (!sameChord(out.beatChords[b], out.beatChords[b - 1])) points.push(b)
    }
    return points
  }
  /** The next different chord after a beat, for approach notes. */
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
      const duration = Math.max(1, Math.round((edges[i + 1] - edges[i]) * PPQ))
      for (const note of make(chord, i === 0)) target.push({ note, at: toTicks(edges[i]), duration, velocity: vel })
    }
  }

  // Walking bass and arpeggio state carries over bar lines while the chord stays the same.
  let walkStep = 0
  let walkChord: Chord | undefined
  let arpStep = 0
  let arpChord: Chord | undefined

  const addTrack = (track: GrooveTrack, notes: GrooveNote[], barIndex: number, rnd: () => number) => {
    const barStart = barIndex * meter
    const { human } = track
    notes.forEach((n, i) => {
      if (human.skip && rnd() < human.skip) return
      const vel = Math.max(1, Math.min(127, Math.round(n.vel * (1 + (human.vol ? (rnd() * 2 - 1) * human.vol : 0)))))
      const start = barStart + n.beat + (human.time ? (rnd() * 2 - 1) * human.time : 0)
      switch (track.role) {
        case 'drums':
          out.drums.push({ note: track.drum ?? 'snare', at: toTicks(start), velocity: vel })
          return
        case 'bass':
          addHeld(out.bass, start, n.len, vel, (chord, isFirst) => [bassNote(isFirst ? (n.deg ?? '1') : '1', chord, nextChordAfter(start))])
          return
        case 'walk': {
          const chord = chordAt(start)
          if (!sameChord(chord, walkChord)) {
            walkChord = chord
            walkStep = 0
          }
          // Approach the next chord when it starts before this track's next note.
          const nextStart = barStart + (notes[i + 1]?.beat ?? meter)
          const changing = changesIn(start, nextStart + 0.01).length > 0
          const deg = changing && walkStep > 0 ? 'A' : WALK[walkStep % WALK.length]
          walkStep++
          addHeld(out.bass, start, n.len, vel, (c, isFirst) => [bassNote(isFirst ? deg : '1', c, nextChordAfter(start))])
          return
        }
        case 'arp': {
          const chord = chordAt(start)
          if (!chord) return
          if (!sameChord(chord, arpChord)) {
            arpChord = chord
            arpStep = 0
          }
          // MMA's arpeggio: the chord from the root up through its range, in its direction; it
          // starts again from the root (or the top, going down) when the chord changes.
          const tones = arpeggioNotes(chord, track.arp?.range ?? 1).map((m) => m + (track.octave ?? 0))
          const note = arpNote(tones, arpStep, track.arp?.direction ?? 'up', rnd)
          arpStep++
          out.piano.push({ note, at: toTicks(start), duration: Math.max(1, Math.round(n.len * PPQ)), velocity: vel })
          return
        }
        case 'piano':
          addHeld(out.piano, start, n.len, vel, (chord) => {
            const voicing = pianoVoicing(chord).map((m) => m + (track.octave ?? 0))
            return n.top ? voicing.slice(-n.top) : voicing
          })
      }
    })
  }

  if (withCountIn) for (const hit of countIn(meter)) out.drums.push({ note: hit.drum, at: Math.round(hit.beat * PPQ), velocity: hit.vel })

  /** Which groove bar a part's bar plays: from the start for verse / chorus; intro and ending are
   * aligned to the end of the part, so a 2-bar Väli plays the intro's last two (lead-in) bars. */
  const grooveBar = (groove: Groove, partBar: number, partLen: number, fromEnd: boolean) =>
    fromEnd ? (((groove.bars - partLen + partBar) % groove.bars) + groove.bars) % groove.bars : partBar % groove.bars

  out.bars.forEach((info, i) => {
    const isLast = i === out.bars.length - 1
    const partLen = song.parts[info.part].length
    const play = (groove: Groove, bar: number) => groove.tracks.forEach((track, t) => addTrack(track, track.bars[bar] ?? [], i, random(i * 97 + t)))
    const held = () => ending(meter).forEach((track, t) => addTrack(track, track.bars[0], i, random(i * 97 + t)))

    if (info.part === 'loppu' || isLast) {
      // The frame style's ending groove, its last bar on the song's last bar; without one, our held chord.
      const style = getStyle(info.part === 'loppu' ? song.styles.frame : styleIdFor(song, info.part), time)
      const end = style.variants.ending
      if (!end) return held()
      const len = info.part === 'loppu' ? partLen : 1
      const at = info.part === 'loppu' ? info.partBar : 0
      return play(end, grooveBar(end, at, len, true))
    }
    const style = getStyle(styleIdFor(song, info.part), time)
    const slot = styleSlotOf(info.part)
    const variant: Variant = slot === 'A' ? 'verse' : slot === 'B' ? 'chorus' : 'intro'
    const groove = style.variants[variant] ?? style.variants.verse
    play(groove, grooveBar(groove, info.partBar, partLen, variant === 'intro'))
  })

  out.totalTicks = toTicks(totalBeats)
  return out
}
