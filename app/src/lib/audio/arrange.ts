/**
 * Arranger: song (bars × form × styles × meter) → one note list per instrument, in sequencer
 * ticks, plus the chord on every beat for the player screen. Pure, no audio.
 *
 * A style has variations (lib/styles/groove.ts): A plays the verse, B the chorus, Intro and Väli
 * the intro, Loppu the ending. Bar n of a part plays groove bar n % groove length; intro and
 * ending grooves are aligned to the end of the part instead. A chord can change on any
 * beat, so a held bass or piano note is cut where the chord changes and goes on with the new chord.
 * Humanising (MMA's RVolume / RSkip / RTime) uses a fixed seed: a song sounds the same every time.
 *
 * Dance band tracks (a groove track with `fun`, lib/styles/fun.ts) go to `fun`, one note list per
 * instrument: chords voiced by the style (lib/theory/voicing.ts) with voice leading, pushes into
 * the next chord, and a `pump` lane (a note on every kick, velocity = how deep the chords duck).
 * The last bar of a part before a chorus plays the style's build bar when it has one (Task 53).
 * A track with `patterns` picks one per chord span (per bar for drums) instead of playing its bars
 * in turn (Task 55, lib/styles/pick.ts).
 */
import type { SequencerNote } from 'smplr'
import type { Chord } from '../theory/chords'
import { arpeggioNotes, bassRoot, chordSymbol, pianoVoicing, scaleOf } from '../theory/chords'
import type { PartId, Song } from '../song/song'
import { keyOf, meterOf, styleSlotOf, timeOf } from '../song/song'
import type { AnyLead } from '../theory/voicing'
import { colourIntervals, isTopLead, voiceChord } from '../theory/voicing'
import { voiceByTop } from '../theory/book/voice'
import { passingNote, scalePcs } from '../theory/passing'
import type { ApproachKind } from '../theory/approach'
import { approachNote } from '../theory/approach'
import type { Key } from '../theory/key'
import type { Span } from '../styles/pick'
import { BAND_PHRASE, chordSpans, drawBand, newPickState, patternBar } from '../styles/pick'
import type { Groove, GrooveNote, GrooveTrack, Meter, TimeSig, Variant } from '../styles/groove'
import type { StyleDef, StyleId } from '../styles/styles'
import { countIn, countInBars, ending, getStyle as libraryStyle } from '../styles/styles'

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
  /**
   * The dance band, per instrument (`drums` the dance kit, `pump` the ducking lane). Held chords
   * have an id starting with "h": they keep the sample's soft attack.
   */
  fun: Record<string, SequencerNote[]>
  totalTicks: number
}

/** The pump lane's name in `Arrangement.fun`. */
export const PUMP = 'pump'
/** The dance kit's lane name in `Arrangement.fun`. */
export const FUN_DRUMS = 'drums'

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

const APPROACH: Record<string, ApproachKind> = { '<': 'below', '>': 'above', v: 'scaleBelow', '^': 'scaleAbove', D: 'dominantAbove' }

/** MMA bass degree ("1", "5", "3", "1+", "7b", "A", "A<" …) → MIDI note for this chord. */
function bassNote(deg: string, chord: Chord, next: Chord | undefined, root = bassRoot(chord.root), key: Key | null = null): number {
  // Dance band: the minor 7th under the octave.
  if (deg === 'm7') return root + 10
  const kind = deg[0] === 'A' ? APPROACH[deg.slice(1)] : undefined
  if (kind) {
    if (!next || next.root === chord.root) return root + scaleOf(chord)[4]
    // The next root in this octave or the one below, whichever is nearer.
    const up = (next.root - chord.root + 12) % 12
    return approachNote(kind, root + (up > 6 ? up - 12 : up), next, key)
  }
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

export interface ArrangeOptions {
  /** false: start on the first bar at once (the style preview). */
  countIn?: boolean
  /** false: the last bar plays its part's groove, not the ending (the workbench's loop). */
  ending?: boolean
  /** Another source of styles (the workbench plays a style with one pattern switched on). */
  styleOf?: (id: StyleId, time: TimeSig) => StyleDef
}

export function arrange(song: Song, { countIn: withCountIn = true, ending: withEnding = true, styleOf = libraryStyle }: ArrangeOptions = {}): Arrangement {
  const getStyle = styleOf
  const meter = meterOf(song)
  const time = timeOf(song)
  const lead = withCountIn ? countInBars(meter) : 0
  const out: Arrangement = { meter, time, countInBars: lead, bars: [], beatChords: [], drums: [], bass: [], piano: [], fun: {}, totalTicks: 0 }
  const key = keyOf(song)
  const funLane = (name: string) => (out.fun[name] ??= [])

  // Lay the form out bar by bar and resolve the chord on every beat.
  let sounding: Chord | undefined
  const partStarts: number[] = []
  song.form.forEach((part, formIndex) => {
    partStarts[formIndex] = out.beatChords.length
    song.parts[part].forEach((bar, partBar) => {
      out.bars.push({ formIndex, part, partBar })
      for (let beat = 0; beat < meter; beat++) {
        sounding = bar[beat] ?? sounding
        out.beatChords.push(sounding)
      }
    })
  })

  const totalBeats = out.beatChords.length
  // The chord spans of each part in the form, for tracks with patterns (Task 55).
  const spans: Span[][] = partStarts.map((from, f) => chordSpans(out.beatChords, from, partStarts[f + 1] ?? totalBeats, key))
  const picks = newPickState()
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

  // Dance band: the last voicing per track (voice leading), the arpeggio step per track, held ids.
  const lastVoicing = new Map<GrooveTrack, number[]>()
  // The chord each track voiced last and the lead its last note asked for (into the next chord);
  // the bass note each bass track played last (passing notes start from it).
  const lastVoiced = new Map<GrooveTrack, Chord>()
  const leadOf = new Map<GrooveTrack, AnyLead | undefined>()
  const lastBass = new Map<GrooveTrack, number>()
  // A tied anticipation: the song beat of the change it was tied over, per track (that hit is not struck).
  const tiedAt = new Map<GrooveTrack, number>()
  /** The beat where the chord after `songBeat` starts (the end of the song if none). */
  const changeAfter = (songBeat: number) => {
    const here = chordAt(songBeat)
    for (let b = Math.floor(songBeat) + 1; b < totalBeats; b++) if (!sameChord(out.beatChords[b], here)) return b
    return totalBeats
  }
  const MAJOR = [0, 2, 4, 5, 7, 9, 11]
  const MINOR = [0, 2, 3, 5, 7, 8, 10]
  const lineScale = (c: Chord) => (key ? scalePcs(key.tonic, key.mode === 'major' ? MAJOR : MINOR) : scalePcs(c.root, scaleOf(c)))
  let heldId = 0

  /** A dance band track: kit hits plus the pump, bass in C2..B2, chords voiced by the style. */
  const addFunTrack = (track: GrooveTrack, notes: GrooveNote[], barIndex: number, pump: number) => {
    const barStart = barIndex * meter
    const name = track.fun!
    let arp = 0
    for (const n of notes) {
      const start = barStart + n.beat
      // The first hit of a chord that a tied anticipation already sounds is left out.
      const tied = tiedAt.get(track)
      if (tied !== undefined && start >= tied - 1e-6) {
        tiedAt.delete(track)
        if (Math.abs(start - tied) < 1e-6) continue
      }
      if (track.role === 'drums') {
        funLane(FUN_DRUMS).push({ note: name, at: toTicks(start), velocity: n.vel })
        if (track.drum === 'kick' && pump > 0) funLane(PUMP).push({ note: 0, at: toTicks(start), velocity: Math.round(pump * 127) })
        continue
      }
      if (track.role === 'bass') {
        const chord = chordAt(start)
        if (!chord) continue
        const next = nextChordAfter(start)
        const low = (c: Chord) => 36 + ((c.root - 36 + 120) % 12)
        if (n.deg === 'P' || n.deg === 'H') {
          // A passing note from the note this line played before into the next root.
          const target = low(next ?? chord)
          const note = passingNote(lastBass.get(track) ?? low(chord), target, n.deg === 'P' ? 'scale' : 'half', lineScale(chord))
          funLane(name).push({ note, at: toTicks(start), duration: Math.max(1, Math.round(Math.min(n.len, 1) * PPQ)), velocity: n.vel })
          lastBass.set(track, note)
        } else if (n.deg === 'p' || n.len < 1) {
          // p: the next chord's root, pushed in early (it belongs to the next chord); tied: held
          // over the change for the note's length.
          const note = n.deg === 'p' ? low(next ?? chord) : bassNote(n.deg ?? '1', chord, next, low(chord), key)
          if (n.tie) tiedAt.set(track, changeAfter(start))
          funLane(name).push({ note, at: toTicks(start), duration: Math.max(1, Math.round(n.len * PPQ)), velocity: n.vel })
          lastBass.set(track, note)
        } else {
          addHeld(funLane(name), start, n.len, n.vel, (c, isFirst) => [bassNote(isFirst ? (n.deg ?? '1') : '1', c, nextChordAfter(start), low(c), key)])
          lastBass.set(track, bassNote(n.deg ?? '1', chord, next, low(chord), key))
        }
        continue
      }
      // Chords.
      const chord = n.next ? (nextChordAfter(start) ?? chordAt(start)) : chordAt(start)
      if (!chord) continue
      // A new chord is voiced by the lead of the note before it (the pattern leading into the
      // change), or of this note when it pushes the next chord in early.
      const lead = n.next ? n.lead : leadOf.get(track)
      leadOf.set(track, n.lead)
      const voiced = (c: Chord) => {
        const before = lastVoiced.get(track)
        const changed = !!before && !sameChord(before, c)
        const low = (r: number) => 36 + ((r - 36 + 120) % 12)
        const prevV = lastVoicing.get(track) ?? null
        const bassMove = before ? { from: low(before.root), to: low(c.root) } : undefined
        const kind = track.voicing ?? 'triad'
        // A top-tone lead of the theory book (Task 85) picks the voicing by its top note.
        const v = changed && isTopLead(lead) && prevV && kind !== 'wide'
          ? voiceByTop({ root: c.root, kind: c.quality }, lead, prevV, { bass: bassMove, prevChord: { root: before!.root, kind: before!.quality }, key: key ?? undefined, tones: colourIntervals(c, kind, key) })
          : voiceChord(c, kind, key, prevV, changed && !isTopLead(lead) ? (lead ?? 'near') : 'near', bassMove)
        lastVoicing.set(track, v)
        lastVoiced.set(track, c)
        return v.map((m) => m + (track.octave ?? 0))
      }
      const duration = Math.max(1, Math.round(n.len * PPQ))
      if (n.arp) {
        const v = voiced(chord)
        funLane(name).push({ note: v[arp++ % v.length], at: toTicks(start), duration, velocity: n.vel })
      } else if (n.held) {
        const target: SequencerNote[] = []
        addHeld(target, start, n.len, n.vel, (c) => voiced(c))
        target.forEach((t) => funLane(name).push({ ...t, id: `h${heldId++}` }))
      } else {
        const v = voiced(chord)
        const notes = n.top ? v.slice(-n.top) : v
        if (n.tie) {
          // Held over the change for the note's length; the chord's own hit there is not struck.
          tiedAt.set(track, changeAfter(start))
          for (const note of notes) funLane(name).push({ note, at: toTicks(start), duration, velocity: n.vel })
          continue
        }
        // A strum: down from the low string on the beat, up from the top off the beat.
        const up = !!track.strum && start % 1 >= 0.25
        const order = up ? [...notes].reverse() : notes
        order.forEach((note, k) => {
          const at = start + k * (track.strum ?? 0)
          funLane(name).push({ note, at: toTicks(at), duration: Math.max(1, duration - Math.round(k * (track.strum ?? 0) * PPQ)), velocity: up ? Math.round(n.vel * 0.85) : n.vel })
        })
      }
    }
  }

  const addTrack = (track: GrooveTrack, notes: GrooveNote[], barIndex: number, rnd: () => number, pump = 0) => {
    if (track.fun) return addFunTrack(track, notes, barIndex, pump)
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
          addHeld(out.bass, start, n.len, vel, (chord, isFirst) => [bassNote(isFirst ? (n.deg ?? '1') : '1', chord, nextChordAfter(start), undefined, key)])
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
    const isLast = withEnding && i === out.bars.length - 1
    const partLen = song.parts[info.part].length
    const phrase = info.partBar === partLen - 1 ? 'last' : info.partBar === 0 ? 'first' : 'middle'
    const notesOf = (track: GrooveTrack, bar: number, t: number, band: string | null) =>
      track.patterns
        ? patternBar({ role: track.role, patterns: track.patterns }, { start: i * meter, meter, spans: spans[info.formIndex], phrase, rnd: random(i * 131 + t * 7 + 1), band }, picks)
        : (track.bars[bar] ?? [])
    const play = (groove: Groove, bar: number) => {
      // One whole-band pattern per phrase of the part, the same draw for every lane (Task 86).
      const band = drawBand(groove.tracks, random(info.formIndex * 1009 + Math.floor(info.partBar / BAND_PHRASE) * 31 + 5))
      groove.tracks.forEach((track, t) => addTrack(track, notesOf(track, bar, t, band), i, random(i * 97 + t), groove.pump ?? 0))
    }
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
    // The last bar before a chorus builds up into it (Task 53), from any part but a chorus.
    const nextBar = out.bars[i + 1]
    const build = style.variants.build
    if (build && slot !== 'B' && info.partBar === partLen - 1 && nextBar && nextBar.part !== 'loppu' && styleSlotOf(nextBar.part) === 'B') {
      return play(build, 0)
    }
    const variant: Variant = slot === 'A' ? 'verse' : slot === 'B' ? 'chorus' : 'intro'
    const own = info.part === 'C' ? style.variants.partC : info.part === 'D' ? style.variants.partD : undefined
    const groove = own ?? style.variants[variant] ?? style.variants.verse
    play(groove, grooveBar(groove, info.partBar, partLen, variant === 'intro'))
  })

  out.totalTicks = toTicks(totalBeats)
  return out
}
