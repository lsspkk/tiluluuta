/**
 * Arranger: song (bars × form × styles × meter) → one note list per instrument, in sequencer
 * ticks, plus the chord on every beat for the player screen. Pure, no audio.
 *
 * A style has variations (lib/styles/groove.ts): A plays the verse, B the chorus, Intro and Väli
 * the intro, Loppu the ending. Bar n of a part plays groove bar n % groove length; intro and
 * ending grooves are aligned to the end of the part instead. A chord can change on any
 * beat, so a held bass or piano note is cut where the chord changes and goes on with the new chord.
 * Pattern picks use a fixed seed: a song sounds the same every time.
 *
 * Every style is a lane style (lib/styles/fun.ts); its tracks go to `fun`, one note list per
 * instrument (Task 105: the old sample band's drums / bass / piano lists are gone): chords voiced
 * by the style (lib/theory/voicing.ts) with voice leading, pushes into the next chord, and a `pump` lane (a note on every kick, velocity = how deep the chords duck).
 * The last bar of a part before a chorus plays the style's build bar when it has one (Task 53).
 * A track with `patterns` picks one per chord span (per bar for drums) instead of playing its bars
 * in turn (Task 55, lib/styles/pick.ts).
 */
import type { SequencerNote } from 'smplr'
import type { Chord } from '../theory/chords'
import { bassRoot, chordSymbol, scaleOf } from '../theory/chords'
import type { PartId, Song } from '../song/song'
import { isFramePart, keyOf, meterOf, styleSlotOf, timeOf } from '../song/song'
import { BOOK } from '../theory/book/book'
import { droneFit } from '../styles/pick'
import { drawPhases, lineTune } from '../styles/phases'
import { secondBelow } from '../theory/sixths'
import type { AnyLead } from '../theory/voicing'
import { colourIntervals, isTopLead, voiceChord } from '../theory/voicing'
import { dampTune, guitarVoicing, planStrum, strumModel, strumTune } from '../theory/guitar'
import { voiceByTop } from '../theory/book/voice'
import { passingNote, scalePcs } from '../theory/passing'
import type { ApproachKind } from '../theory/approach'
import { approachNote } from '../theory/approach'
import type { Key } from '../theory/key'
import type { Span } from '../styles/pick'
import { BAND_PHRASE, chordSpans, drawBand, newPickState, patternBar, pickTune, type PickWhy } from '../styles/pick'
import type { Groove, GrooveNote, GrooveTrack, Humanize, Meter, TimeSig, Variant } from '../styles/groove'
import type { StyleDef, StyleId } from '../styles/styles'
import { countIn, countInBars, getStyle as libraryStyle } from '../styles/styles'
import { lookOf } from '../styles/families'
import type { Change, DrumHit, FillPlan } from './drumMoves'
import { drumsOf, fillFamilyOf, planFill } from './drumMoves'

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
  /** The count-in clicks, kit hits from tick 0 (played on the `drums` lane's kit). */
  countIn: SequencerNote[]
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
/** The kit hit the count-in plays: the acoustic kit's rim click (GeneralUser GS, as the kit pieces are). */
export const COUNT_IN_HIT = 'rim'

const sameChord = (a?: Chord, b?: Chord) => (a && b ? chordSymbol(a) === chordSymbol(b) : a === b)

/** Small seeded random numbers (mulberry32), so the picks are the same on every play. */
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
  // A slash chord's bass note (C/E: E) is where approaches aim and what degree 1 plays (Task 97).
  const nextBass = next ? (next.bass ?? next.root) : -1
  const same = !next || nextBass === (chord.bass ?? chord.root)
  if (kind) {
    if (same) return root + scaleOf(chord)[4]
    // The next bass note in this octave or the one below, whichever is nearer.
    const up = (nextBass - chord.root + 12) % 12
    return approachNote(kind, root + (up > 6 ? up - 12 : up), next!, key)
  }
  if (deg === 'A') {
    if (same) return root + scaleOf(chord)[4]
    const target = bassRoot(nextBass)
    // Step into the next root from a semitone below or above, whichever is closer to here.
    return Math.abs(target - 1 - root) <= Math.abs(target + 1 - root) ? target - 1 : target + 1
  }
  const m = /^([1-7])([#b]?)([+-]*)$/.exec(deg)
  if (!m) return root
  // Degree 1 of a slash chord is its bass note, the nearer way from the root (C/H: down a step).
  const slash = chord.bass == null ? null : (chord.bass - chord.root + 12) % 12
  const step = m[1] === '1' && !m[2] && slash != null ? (slash > 6 ? slash - 12 : slash) : scaleOf(chord)[Number(m[1]) - 1]
  const accidental = m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0
  const octaves = [...m[3]].reduce((sum, c) => sum + (c === '+' ? 12 : -12), 0)
  return root + step + accidental + octaves
}

/** The style chosen for a part: A (and C), B (and D), or the frame parts' shared one. */
function styleIdFor(song: Song, part: PartId) {
  return song.styles[styleSlotOf(part)]
}

export interface ArrangeOptions {
  /** false: start on the first bar at once (the style preview). */
  countIn?: boolean
  /** false: the last bar plays its part's groove, not the ending (the workbench's loop). */
  ending?: boolean
  /** Another source of styles (the workbench plays a style with one pattern switched on). */
  styleOf?: (id: StyleId, time: TimeSig) => StyleDef
  /** Another draw of the seeded picks (the listening room's New seed); 0, the default, is the app's. */
  seed?: number
  /** Told every pattern picked (the listening room's per-bar list): the bar, its part, the lane, the pattern. */
  onPick?: (pick: PickInfo) => void
}

/** One pick of a lane's pattern (ArrangeOptions.onPick). */
export interface PickInfo {
  bar: number
  part: PartId
  /** The track's instrument or kit sample (GrooveTrack.fun). */
  lane: string
  role: string
  id: string
  weight: number
  /** The chord it plays over, and how many beats. */
  over: string
  why: PickWhy
}

export function arrange(song: Song, { countIn: withCountIn = true, ending: withEnding = true, styleOf = libraryStyle, seed = 0, onPick }: ArrangeOptions = {}): Arrangement {
  const getStyle = styleOf
  /** The seeded random numbers, moved by `seed` (0: the app's draw). */
  const rand = (n: number) => random(n + seed * 1000003)
  const meter = meterOf(song)
  const time = timeOf(song)
  const lead = withCountIn ? countInBars(meter) : 0
  const out: Arrangement = { meter, time, countInBars: lead, bars: [], beatChords: [], countIn: [], fun: {}, totalTicks: 0 }
  const key = keyOf(song)
  const funLane = (name: string) => (out.fun[name] ??= [])
  /** The lanes a style humanizes, and how (FunStyle.human, Task 120). */
  const humanOf = new Map<string, Humanize>()
  /** A guitar's strums (Task 123): each note's strum, for the humanize pass (a strum moves as one) and the choke. */
  const strumOf = new Map<SequencerNote, Strum>()
  /** The guitar's strum kinds, drawn per strum (seeded: a song plays the same each time). */
  const strumRnd = rand(7919)
  /** Seconds to beats at the song's tempo. */
  const beatsOf = (sec: number) => (sec * song.bpm) / 60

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
  /** Each part's line phase (Task 136, lib/styles/phases.ts): rest, normal or build. */
  const phases = drawPhases(song.form.map(styleSlotOf), rand(4421))
  /** Song beat (may be fractional) → sequencer ticks, after the count-in. */
  /** Each bar's uneven beats (Groove.beatMap, Task 120), set as the bar is played. */
  const barMap: (number[] | undefined)[] = []
  /** Bars of a drone section, where the bass holds the drone's root (Task 120). */
  const droneBars = new Set<number>()
  /** Song beat → its time in beats, by the bar's uneven beats; the even grid without a map. */
  const warp = (songBeat: number) => {
    const bar = Math.floor(songBeat / meter + 1e-9)
    const map = barMap[bar]
    if (!map) return songBeat
    const x = songBeat - bar * meter
    const k = Math.max(0, Math.min(meter - 1, Math.floor(x)))
    return bar * meter + meter * (map[k] + (x - k) * ((map[k + 1] ?? 1) - map[k]))
  }
  const toTicks = (songBeat: number) => Math.max(0, Math.round((warp(songBeat) + lead * meter) * PPQ))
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

  // Dance band: the last voicing per track (voice leading), the arpeggio step per track, held ids.
  const lastVoicing = new Map<GrooveTrack, number[]>()
  // The chord each track voiced last and the lead its last note asked for (into the next chord);
  // the bass note each bass track played last (passing notes start from it).
  const lastVoiced = new Map<GrooveTrack, Chord>()
  const leadOf = new Map<GrooveTrack, AnyLead | undefined>()
  const lastBass = new Map<GrooveTrack, number>()
  /** A line's second voice's note before (Task 136). */
  const lastSecond = new Map<GrooveTrack, number>()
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
        const pushedBefore = funLane(name).length
        // In a drone section the bass holds the drone's root under every chord that fits it, and
        // the chords change on top (Task 120); a clashing chord gets its own root.
        const pedal = (c: Chord | undefined): Chord | undefined =>
          c && key && droneBars.has(barIndex) && droneFit(c.root, key) > 0 ? { root: key.tonic, quality: key.mode === 'minor' ? 'min' : 'maj' } : c
        const chord = pedal(chordAt(start))
        if (!chord) continue
        const next = pedal(nextChordAfter(start))
        // The style's register (Task 113): roots from `low`, a note above `top` an octave down.
        const reg = track.register
        const base = reg?.low ?? 36
        const low = (c: Chord) => base + ((c.root - base + 120) % 12)
        // Where a line aims: the next chord's bass note (a slash chord's, else its root; Task 97).
        const aim = (c: Chord) => base + (((c.bass ?? c.root) - base + 120) % 12)
        const folded = (m: number) => (reg && m > reg.top ? m - 12 : m)
        // A smooth line (Task 136): the octave nearest the note before, inside the register (from a
        // fourth under the lowest root to the top), so it moves by step over the chord changes.
        const fold = (m: number) => {
          const prev = lastBass.get(track)
          if (!track.smooth || !reg || prev === undefined) return folded(m)
          let best = folded(m)
          for (let c = m - 24; c <= m + 24; c += 12) {
            if (c < reg.low - 5 || c > reg.top) continue
            if (Math.abs(c - prev) < Math.abs(best - prev)) best = c
          }
          return best
        }
        if (n.deg === 'P' || n.deg === 'H') {
          // A passing note from the note this line played before into the next root.
          const target = aim(next ?? chord)
          const note = fold(passingNote(lastBass.get(track) ?? low(chord), target, n.deg === 'P' ? 'scale' : 'half', lineScale(chord)))
          funLane(name).push({ note, at: toTicks(start), duration: Math.max(1, Math.round(Math.min(n.len, 1) * PPQ)), velocity: n.vel })
          lastBass.set(track, note)
        } else if (n.deg === 'Q') {
          // Q: the scale tone two steps from the next root, on the side the line comes from; with P
          // after it, a walk into the root the bass will really play (Task 113: C → G is C B A G).
          const target = aim(next ?? chord)
          const prev = lastBass.get(track) ?? low(chord)
          const dir = Math.sign(target - prev) || 1
          const scale = lineScale(chord)
          let note = target - 2 * dir
          for (let m = target - dir, k = 0; Math.abs(m - target) <= 6; m -= dir) {
            if (scale.has(((m % 12) + 12) % 12) && ++k === 2) {
              note = m
              break
            }
          }
          note = fold(note)
          funLane(name).push({ note, at: toTicks(start), duration: Math.max(1, Math.round(Math.min(n.len, 1) * PPQ)), velocity: n.vel })
          lastBass.set(track, note)
        } else if (n.deg === 'F') {
          // f: this chord's fifth, in the octave nearer the next root (above or below this root),
          // so it steps or holds into it (Task 113: C → F plays G F, Am → F plays E F).
          const here = low(chord)
          const target = aim(next ?? chord)
          const note = fold(Math.abs(here + 7 - target) <= Math.abs(here - 5 - target) ? here + 7 : here - 5)
          funLane(name).push({ note, at: toTicks(start), duration: Math.max(1, Math.round(Math.min(n.len, 1) * PPQ)), velocity: n.vel })
          lastBass.set(track, note)
        } else if (n.deg === 'p' || n.len < 1) {
          // p: the next chord's root, pushed in early (it belongs to the next chord); tied: held
          // over the change for the note's length.
          const note = fold(n.deg === 'p' ? aim(next ?? chord) : bassNote(n.deg ?? '1', chord, next, low(chord), key))
          if (n.tie) tiedAt.set(track, changeAfter(start))
          funLane(name).push({ note, at: toTicks(start), duration: Math.max(1, Math.round(n.len * PPQ)), velocity: n.vel })
          lastBass.set(track, note)
        } else {
          addHeld(funLane(name), start, n.len, n.vel, (c0, isFirst) => {
            const c = pedal(c0)!
            const nextC = pedal(nextChordAfter(start))
            if (isFirst || !track.smooth) return [fold(bassNote(isFirst ? (n.deg ?? '1') : '1', c, nextC, low(c), key))]
            // A smooth line held over a change: the new chord's 3rd or 5th, whichever is nearer (Task 136).
            const prev = lastBass.get(track) ?? low(c)
            const [a, b] = ['3', '5'].map((d) => fold(bassNote(d, c, nextC, low(c), key)))
            return [Math.abs(a - prev) <= Math.abs(b - prev) ? a : b]
          })
          lastBass.set(track, fold(bassNote(n.deg ?? '1', chord, next, low(chord), key)))
        }
        if (track.second === 'sixth' && lineTune.second) {
          // A second voice under every note (Task 136, lib/theory/sixths.ts): sixths and thirds on
          // the chord's tones, held while the line passes; a held note split at the chord changes
          // gets its own per chord. The chord's own scale, so a chord from outside the key fits.
          const lane = funLane(name)
          const pieces = [start, ...changesIn(start, start + n.len)]
          lane.slice(pushedBefore).forEach((m, k) => {
            const c = chordAt(pieces[Math.min(k, pieces.length - 1)]) ?? chord
            const below = secondBelow(Number(m.note), c, scalePcs(c.root, scaleOf(c)), lastSecond.get(track))
            lastSecond.set(track, below)
            lane.push({ ...m, note: below, velocity: Math.round((m.velocity ?? 80) * 0.8) })
          })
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
        if (track.guitar) {
          // A guitar's chord is the hand's shape on the neck, not a piano's voice leading (Task 123).
          const g = guitarVoicing(c)
          lastVoicing.set(track, g)
          lastVoiced.set(track, c)
          return g.map((m) => m + (track.octave ?? 0))
        }
        // A top-tone lead of the theory book (Task 85) picks the voicing by its top note.
        const v = changed && isTopLead(lead) && prevV && kind !== 'wide'
          ? voiceByTop({ root: c.root, kind: c.quality }, lead, prevV, { bass: bassMove, prevChord: { root: before!.root, kind: before!.quality }, key: key ?? undefined, tones: colourIntervals(c, kind, key) })
          : voiceChord(c, kind, key, prevV, changed && !isTopLead(lead) ? (lead ?? 'near') : 'near', bassMove)
        lastVoicing.set(track, v)
        lastVoiced.set(track, c)
        return v.map((m) => m + (track.octave ?? 0))
      }
      /** The key's drone, its 1 and 5 low as open strings (Task 119), alone or under the chord's top two notes. */
      const droneNotes = (how: 'alone' | 'under', c: Chord) => {
        const d = 38 + ((((key?.tonic ?? c.root) - 38) % 12) + 12) % 12
        const low = how === 'alone' ? [d, d + 7, d + 12] : [d, d + 7]
        return [...low.map((m) => m + (track.octave ?? 0) + (track.droneOctave ?? 0)), ...(how === 'under' ? voiced(c).slice(-2) : [])]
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
        const notes = (n.drone ? droneNotes(n.drone, chord) : ((v) => (n.top ? v.slice(-n.top) : v))(voiced(chord))).map((m) => m + (n.shift ?? 0))
        if (n.tie) {
          // Held over the change for the note's length; the chord's own hit there is not struck.
          tiedAt.set(track, changeAfter(start))
          for (const note of notes) funLane(name).push({ note, at: toTicks(start), duration, velocity: n.vel })
          continue
        }
        if (track.guitar) {
          strumGuitar(funLane(name), notes, start, n.vel, duration, start % 1 >= 0.25, n.beat < 0.01, !!n.light, !!track.ringOut, track.sweep ?? 1, n.beat)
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

  if (withCountIn) for (const hit of countIn(meter)) out.countIn.push({ note: COUNT_IN_HIT, at: Math.round(hit.beat * PPQ), velocity: hit.vel })

  /** Which groove bar a part's bar plays: from the start for verse / chorus; intro and ending are
   * aligned to the end of the part, so a 2-bar Väli plays the intro's last two (lead-in) bars. */
  /** The crash each bar lands with after the bar before it filled (Task 109). */
  const landing = new Map<number, DrumHit[]>()
  const grooveBar = (groove: Groove, partBar: number, partLen: number, fromEnd: boolean) =>
    fromEnd ? (((groove.bars - partLen + partBar) % groove.bars) + groove.bars) % groove.bars : partBar % groove.bars

  out.bars.forEach((info, i) => {
    const isLast = withEnding && i === out.bars.length - 1
    const partLen = song.parts[info.part].length
    const phrase = info.partBar === partLen - 1 ? 'last' : info.partBar === 0 ? 'first' : 'middle'
    // A drone section (Task 119): drawn once per A or B part of a style that drones, about one in five (harmony.yaml drone.odds).
    const droneOn = (groove: Groove) =>
      groove.drone === 'always' || (!!groove.drone && !isFramePart(info.part) && rand(info.formIndex * 2003 + 11)() < BOOK.harmony.drone.odds)
    const notesOf = (track: GrooveTrack, bar: number, t: number, band: string | null, drone: boolean) => {
      if (!track.patterns) return track.bars[bar] ?? []
      picks.log = onPick && ((p, span, why) => onPick({ bar: i, part: info.part, lane: track.fun ?? track.role, role: track.role, id: p.id, weight: p.weight, over: `${chordSymbol(span.chord, key)}, ${span.beats} beats`, why }))
      // The pick state's key: the track itself (stays from bar to bar) or a new one each bar (pickTune).
      const state = pickTune.simple ? (track as { role: string; patterns: NonNullable<GrooveTrack['patterns']> }) : { role: track.role, patterns: track.patterns }
      return patternBar(state, { start: i * meter, meter, spans: spans[info.formIndex], phrase, rnd: rand(i * 131 + t * 7 + 1), band, drone, phase: phases[info.formIndex], variety: track.variety, partBar: info.partBar, part: info.part }, picks)
    }
    const play = (groove: Groove, bar: number, fill: FillPlan | null = null) => {
      // One whole-band pattern per phrase of the part, the same draw for every lane (Task 86).
      // With simple repeats a part that comes again draws as it did the first time.
      const occurrence = pickTune.simple ? song.form.indexOf(info.part) : info.formIndex
      const band = drawBand(groove.tracks, rand(occurrence * 1009 + Math.floor(info.partBar / BAND_PHRASE) * 31 + 5))
      let crashOnOne = false
      const drone = droneOn(groove)
      barMap[i] = groove.beatMap
      if (drone) droneBars.add(i)
      for (const t of groove.tracks) if (t.fun && t.human && (t.human.time || t.human.vol)) humanOf.set(t.fun, t.human)
      groove.tracks.forEach((track, t) => {
        if (!track.fun) return
        let notes = notesOf(track, bar, t, band, drone)
        // Kick lock as accents (Task 113): a bass note with one of the bar's loud kicks is louder.
        const accent = track.accent
        if (accent) notes = notes.map((n) => (accent.beats.some((b) => Math.abs(b - n.beat) < 0.02) ? { ...n, vel: Math.min(127, n.vel + accent.by) } : n))
        if (track.role === 'drums') {
          if (track.drum === 'crash' && notes.some((n) => n.beat < 1e-6)) crashOnOne = true
          // A fill bar: the groove's drums stop where the fill starts (Task 109, lib/audio/drumMoves.ts).
          if (fill) notes = notes.filter((n) => n.beat < fill.from - 1e-6)
        }
        addFunTrack(track, notes, i, groove.pump ?? 0)
      })
      const hit = (h: DrumHit) => funLane(FUN_DRUMS).push({ note: h.sample, at: toTicks(i * meter + h.beat), velocity: h.vel })
      // The last fill's crash lands on this bar's 1, unless the groove crashes there itself.
      if (!crashOnOne) landing.get(i)?.forEach(hit)
      fill?.hits.forEach(hit)
      if (fill) landing.set(i + 1, fill.land)
    }
    /** The change this bar leads into, when it ends a part or an 8-bar phrase, the song's next-to-last bar. */
    const leadsInto = (): Change | null => {
      const next = out.bars[i + 1]
      if (!next) return null
      if (withEnding && i + 1 === out.bars.length - 1) return 'into-ending'
      if (next.part === 'loppu') return 'into-ending'
      if (info.partBar === partLen - 1) return styleSlotOf(next.part) === 'B' && styleSlotOf(info.part) !== 'B' ? 'into-chorus' : 'into-verse'
      return info.partBar % 8 === 7 ? 'mid' : null
    }
    /** The fill this bar plays in its style, or null (lib/audio/drumMoves.ts). */
    const fillIn = (style: StyleDef, groove: Groove): FillPlan | null => {
      const change = leadsInto()
      const kit = lookOf(style.id)
      const fam = change ? fillFamilyOf(style.id, kit) : null
      if (!change || !fam) return null
      const { pieces, scale } = drumsOf(groove.tracks)
      return planFill({ fam, kit, change, meter, grid: style.grid ?? 4, pieces, scale, rnd: rand(i * 7919 + 17), swing8: style.swing8 })
    }

    if (info.part === 'loppu' || isLast) {
      // The frame style's ending groove, its last bar on the song's last bar (every lane style has one).
      const style = getStyle(info.part === 'loppu' ? song.styles.frame : styleIdFor(song, info.part), time)
      const end = style.variants.ending ?? style.variants.verse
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
    play(groove, grooveBar(groove, info.partBar, partLen, variant === 'intro'), fillIn(style, groove))
  })

  // A player's unevenness (Task 120): each onset of a humanized lane a little late and a little
  // louder or softer, the notes of one strum together; seeded, so a song plays the same each time.
  for (const [name, h] of humanOf) {
    const rnd = rand(name.length * 977 + 3)
    const shift = new Map<number, { late: number; gain: number }>()
    for (const note of out.fun[name] ?? []) {
      const at = Number(note.at)
      // One shift per 32nd: a strum's strings, a few ticks apart, move together (a guitar's strum by its start).
      const slot = Math.floor((strumOf.get(note)?.at ?? at) / (PPQ / 8))
      let s = shift.get(slot)
      if (!s) shift.set(slot, (s = { late: Math.round(rnd() * h.time * PPQ), gain: 1 + (rnd() * 2 - 1) * h.vol }))
      note.at = at + s.late
      if (note.velocity !== undefined) note.velocity = Math.max(1, Math.min(127, Math.round(note.velocity * s.gain)))
    }
  }

  // A guitarist's choke (Task 123) and damping (Task 130, measured in GuitarSet's singer-songwriter
  // and rock comping, folk-patterns.md § 3e): with the next strum under 400 ms away, the strings it
  // hits stop as the pick lands (1.0 of the gap) and the others ring on (about 2 gaps); with a
  // longer gap the hand damps before it: 400–700 ms at 0.6 (missed strings 0.8), longer at 0.43 (0.4).
  // A strum's sweep is at most a quarter of the gap (the measured sweeps, about 25 ms, stay well
  // under it: the user, "with many strums up and down the strumming delay must be faster").
  const strums = [...new Set(strumOf.values())]
  const notesOf = new Map<Strum, SequencerNote[]>()
  for (const [note, s] of strumOf) notesOf.set(s, [...(notesOf.get(s) ?? []), note])
  const startOf = (s: Strum) => Math.min(...(notesOf.get(s) ?? []).map((m) => Number(m.at)))
  const msOf = (ticks: number) => (ticks / PPQ) * (60 / song.bpm) * 1000
  const nextOf = new Map<Strum, Strum | undefined>()
  for (const s of strums) {
    nextOf.set(s, strums.filter((t) => t.lane === s.lane && t.at > s.at).reduce<Strum | undefined>((a, t) => (!a || t.at < a.at ? t : a), undefined))
  }
  // The sweep follows the chord's length (Task 157, the user: "slower strum on long note, and
  // faster on short tones"): before a long gap the hand rolls slower, before a quick strum it snaps;
  // the last strum of a lane (an ending) rolls slowest. Never over a quarter of the gap.
  for (const s of strums) {
    const next = nextOf.get(s)
    const first = startOf(s)
    const gap = next ? startOf(next) - first : 4 * PPQ
    const notes = notesOf.get(s) ?? []
    const sweep = Math.max(...notes.map((m) => Number(m.at))) - first
    if (sweep <= 0) continue
    const byLength = Math.min(2.6, Math.max(0.55, 0.35 + 1.1 * (gap / PPQ)))
    const want = Math.min(sweep * byLength, gap / 4)
    for (const m of notes) {
      const late = Math.round(((Number(m.at) - first) * want) / sweep)
      m.duration = Math.max(1, Number(m.duration) - (late - (Number(m.at) - first)))
      m.at = first + late
    }
  }
  for (const [note, own] of strumOf) {
    const at = Number(note.at)
    const next = nextOf.get(own)
    if (!next) continue
    const nextAt = startOf(next)
    const gapMs = msOf(nextAt - startOf(own))
    const hit = next.down || Number(note.note) >= next.low
    let end: number
    const D = dampTune
    if (gapMs < D.pickMs || !strumModel.damp || own.ringOut) {
      // The pick stops the strings it hits; the strings it misses ring on to the strum that hits them.
      // A missed string rings to the strum that hits it, or to the next chord shape (Task 157: the
      // fingers leave the old shape, so its notes do not ring into the new chord).
      const stopper = hit ? next : strums.filter((t) => t.lane === own.lane && t.at > own.at && (t.down || Number(note.note) >= t.low || t.shape !== own.shape)).reduce<Strum | undefined>((a, t) => (!a || t.at < a.at ? t : a), undefined)
      if (!stopper) continue
      end = startOf(own) + Math.round(D.ring * (startOf(stopper) - startOf(own))) + 6
      if (strumModel.damp && !hit) end = Math.min(end, startOf(own) + D.missedGaps * (nextAt - startOf(own)))
    } else {
      const share = gapMs < D.farMs ? (hit ? D.near : D.nearMissed) : hit ? D.far : D.farMissed
      end = startOf(own) + Math.round(share * (nextAt - startOf(own)))
    }
    note.duration = Math.max(1, Math.min(Number(note.duration), end - at))
  }

  out.totalTicks = toTicks(totalBeats)
  return out

  /**
   * A hand's strum (Task 123): a downstroke sweeps every string low to high, the first strings
   * hit hardest; an upstroke catches the top four high to low, softer and quicker. The sweep is
   * 20–35 ms, slower when soft (a softer, slower stroke has a longer attack: Câmara et al. 2024).
   * A downstroke varies (the user 2026-12-19: "variation between slower strum and one with more
   * attack and fast strum"): half are that normal sweep, a quarter fast and hard (10–14 ms, a little
   * louder), a quarter a slow soft roll (40–55 ms, a little softer).
   */
  function strumGuitar(lane: SequencerNote[], notes: number[], start: number, vel: number, duration: number, up: boolean, downbeat: boolean, light = false, ringOut = false, sweepBy = 1, inBar = 0) {
    // The same strum sounds almost the same every time (Task 157, the user: "use predeterministic
    // random, that similar patterns will sound almost the same always"): its draws are seeded by
    // where it sits in the bar, its direction and the chord shape; the song's running draw only
    // nudges it a little (a tenth), so a repeated pattern breathes but keeps its character.
    const seed = Math.round(inBar * 96) * 7919 + (up ? 104729 : 0) + notes.reduce((a, m, k) => a + m * (k + 31), 0) * 131
    const own = rand(seed)
    const nudge = () => strumRnd() * 0.1 - 0.05
    const strumRnd2 = () => Math.min(0.999, Math.max(0, own() + nudge()))
    if (strumModel.measured && notes.length > 2) {
      // The measured strum (Task 125, lib/theory/guitar.ts): 3–4 strings most often, the
      // downbeat from the bass, uneven gaps, the sweep drawn from real players' strums.
      const plan = planStrum(notes, up, downbeat, strumRnd2, sweepBy)
      const strum: Strum = { lane, at: toTicks(start), down: !up, low: Math.min(...plan.notes), ringOut, shape: notes.join(' ') }
      plan.notes.forEach((note, k) => {
        const late = beatsOf(plan.delays[k])
        // No taper on the top strings (Task 129): a downstroke's high strings ring out with the rest.
        const v = Math.round(Math.min(127, vel * plan.gain) * (up ? 0.85 : 1) * (note >= 55 ? 1 : 1 - 0.03 * k))
        const sn: SequencerNote = { note, at: toTicks(start + late), duration: Math.max(1, duration - Math.round(late * PPQ)), velocity: Math.max(1, v) }
        lane.push(sn)
        strumOf.set(sn, strum)
      })
      // The strings the pick missed ring along, quietly (Task 128), not on a damped chop. Not on a
      // lane that lets its chords ring (Task 157): there they sounded like a stray second player.
      if (strumModel.sympathetic && !light && !ringOut) {
        for (const note of notes.filter((m) => !plan.notes.includes(m))) {
          const sn: SequencerNote = { note, at: toTicks(start + beatsOf(0.012)), duration, velocity: Math.max(1, Math.round(vel * strumTune.sympathy)) }
          lane.push(sn)
          strumOf.set(sn, strum)
        }
      }
      return
    }
    const strings = up ? notes.slice(-4).reverse() : notes
    const r = up ? 0.5 : strumRnd2()
    const kind = r < 0.25 ? { sec: 0.01 + 0.004 * strumRnd2(), gain: 1.12 } : r < 0.75 ? { sec: 0.02 + 0.015 * (1 - vel / 127), gain: 1 } : { sec: 0.04 + 0.015 * strumRnd2(), gain: 0.9 }
    vel = Math.min(127, vel * kind.gain)
    const sweep = beatsOf((up ? 0.6 : 1) * kind.sec)
    const step = strings.length > 1 ? sweep / (strings.length - 1) : 0
    const strum: Strum = { lane, at: toTicks(start), down: !up, low: Math.min(...strings), ringOut, shape: notes.join(' ') }
    strings.forEach((note, k) => {
      const at = start + k * step
      const v = Math.round(vel * (up ? 0.78 : 1) * (1 - 0.04 * k))
      const sn: SequencerNote = { note, at: toTicks(at), duration: Math.max(1, duration - Math.round(k * step * PPQ)), velocity: Math.max(1, v) }
      lane.push(sn)
      strumOf.set(sn, strum)
    })
  }
}

/** One strum of a guitar lane: where it starts, which way, its lowest string. */
interface Strum {
  lane: SequencerNote[]
  at: number
  down: boolean
  low: number
  /** The lane lets its chords ring (GrooveTrack.ringOut): only a pick stops a string. */
  ringOut: boolean
  /** The chord shape held (its notes): a new shape lifts the fingers, stopping a string the pick missed. */
  shape: string
}

/** The sounds an arrangement needs loaded (funBand.ts loadFun): its instruments, the shared drums
 * (`drums`), and of the labs' kits only the ones it plays (`drums:pop`). */
export function funNeeds(a: Arrangement): string[] {
  const hits = a.fun[FUN_DRUMS] ?? []
  const labs = hits.map((n) => String(n.note)).filter((n) => n.includes('.')).map((n) => `${FUN_DRUMS}:${n.split('.')[0]}`)
  return [...new Set([...Object.keys(a.fun), ...labs, ...(hits.length || a.countIn.length ? [FUN_DRUMS] : [])])]
}
