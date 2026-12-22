/**
 * The groove format: what one style plays, as tracks of notes over 1–8 bars.
 * Most grooves are converted from MMA (scripts/mma-groove.mjs → mma-grooves.gen.ts); a few small
 * ones are written by us in the simpler one-bar form (`SimpleBar`) and converted with `fromSimple`.
 * Beats are felt beats from the bar start (0 ≤ beat < meter); `len` in beats. A felt beat is a
 * quarter note in 4/4, 3/4 and 2/4, and a dotted quarter in 6/8 (eighths at 1/3 and 2/3).
 */

import type { AnyLead, VoicingKind } from '../theory/voicing'
import type { Pattern } from './pick'

/** Felt beats per bar: one chord slot per beat, one sequencer beat per beat. */
export type Meter = 2 | 3 | 4

/** The song's time signature. 6/8 has two felt beats of three eighths each (Task 37). */
export type TimeSig = '4/4' | '3/4' | '2/4' | '6/8'

export const BEATS_PER_BAR: Record<TimeSig, Meter> = { '4/4': 4, '3/4': 3, '2/4': 2, '6/8': 2 }

export type DrumName =
  | 'kick' | 'snare' | 'stick' | 'clap'
  | 'hat' | 'hatOpen' | 'hatPedal' | 'ride' | 'rideBell' | 'crash'
  | 'tomHi' | 'tomMid' | 'tomLow'
  | 'cowbell' | 'shaker' | 'clave' | 'conga'

/**
 * drums: one drum per track. bass: notes by degree. walk: a walking bass line the arranger picks.
 * piano: chords. arp: single chord notes going up (played on the piano, an octave higher).
 */
/**
 * A style's drum echo (Task 158, the user: "could you use a tempo timed echo for the drum rolls?"):
 * the named kit pieces (asnare, ride …) also feed a delay of `beats` at the song's tempo, each
 * repeat `feedback` as loud, mixed in at `wet` (lib/audio/funBand.ts setFunEcho).
 */
export interface DrumEcho { pieces: string[]; beats: number; feedback: number; wet: number }

export type Role = 'drums' | 'bass' | 'walk' | 'piano' | 'arp'

export interface GrooveNote {
  beat: number
  len: number
  /** MIDI velocity 1..127, already balanced with the track volume (MMA's formula). */
  vel: number
  /**
   * Bass only, MMA notation: chord degree 1–7, `#`/`b` for a semitone, each `+`/`-` an octave.
   * `P` / `H` = a passing note into the next root from the note played before: the scale tone or
   * the half step between (lib/theory/passing.ts).
   * `A` = a step into the next chord's root, the nearer half step; `A<` `A>` a half step below /
   * above it, `Av` `A^` the scale step below / above it, `AD` its fifth above (lib/theory/approach.ts).
   */
  deg?: string
  /** Piano only: play just the top notes of the voicing (a lighter touch). */
  top?: number
  /** Chords: the voicing moved this many semitones, a slide into the chord from a half step above
   * (+1, letter s) or below (-1, letter b): T-Bone Walker's slow-blues comping (Task 165). */
  shift?: number
  /** Dance band chords: the next chord, pushed in early (a 16th before the bar). */
  next?: boolean
  /** Dance band chords: one note of the voicing, cycling up through it (reset every bar). */
  arp?: boolean
  /** Dance band chords: held through the bar, so the sample keeps its soft attack. */
  held?: boolean
  /**
   * Dance band bass and chords: an anticipation tied over the change: the next chord's note
   * sounds early and is held, and the next chord's own first hit on the change is not struck.
   */
  tie?: boolean
  /** Dance band chords: how the voices move into the next chord (lib/theory/voicing.ts Lead, or a book top-tone lead). */
  lead?: AnyLead
  /**
   * Chords: the key's drone (its 1 and 5, low, Task 119): `alone` the drone only (letter o),
   * `under` the drone with the chord's top two notes over it (letter O).
   */
  drone?: 'alone' | 'under'
  /** A light strum (letter g, Task 128): a guitar damps it into a short chop. */
  light?: boolean
}

export interface Humanize {
  /** ± fraction of the velocity (MMA RVolume). */
  vol: number
  /** Chance 0..1 that a note is left out (MMA RSkip). */
  skip: number
  /** ± beats of timing (MMA RTime). */
  time: number
}

/** How an arpeggio walks the chord (MMA Range and Direction). */
export interface ArpShape {
  /** Octaves of chord notes, from the root up (MMA Range; 0.9 = a little less than one). */
  range: number
  direction: 'up' | 'down' | 'both' | 'random'
}

export interface GrooveTrack {
  role: Role
  drum?: DrumName
  /** The MMA track it came from. */
  mma?: string
  human: Humanize
  /** Piano and arp: semitones up or down from the usual register (MMA Octave). */
  octave?: number
  /** Arp only: how it walks the chord; none = up one octave. */
  arp?: ArpShape
  /** One list of notes per bar of the groove. */
  bars: GrooveNote[][]
  /**
   * Plays on the dance band (lib/audio/funBand.ts), not the acoustic one: for drums the kit
   * sample (kick, kickLong, clap …), for bass and piano the instrument (bass, synthbass, bass808,
   * epiano, guitar, strings, brass, supersaw, pluck).
   */
  fun?: string
  /** Dance band chords: how the style colours and stacks the chord (lib/theory/voicing.ts). */
  voicing?: VoicingKind
  /** Chords: semitones added to the drone notes only (Task 120). */
  droneOctave?: number
  /**
   * Dance band chords: a strum, beats between one string and the next; down from the low note on
   * the beat, up from the top note off the beat.
   */
  strum?: number
  /**
   * A guitar (Task 123): chords in guitar shapes (lib/theory/guitar.ts), strummed as a hand does it
   * (a downstroke sweeps every string, an upstroke the top four, softer; a soft strum sweeps slower)
   * and choked: the next strum stops the strings it hits. `strum` is then not used.
   */
  guitar?: boolean
  /**
   * A guitar that lets its chords ring (Task 157, soft folk): no hand damps a strum before the next;
   * each string rings until a pick strikes it again.
   */
  ringOut?: boolean
  /** A guitar's strum sweep against the measured one (Task 157): 0.7 a quicker, steadier hand. */
  sweep?: number
  /**
   * Alternatives to `bars` (Task 55, lib/styles/pick.ts): the arranger picks one per chord span
   * (per bar for drums) by length, mask and weight. Without them the track plays `bars`.
   */
  patterns?: Pattern[]
  /** Bass: notes on these beats of the bar (the part's loud kicks) play `by` louder (Task 113). */
  accent?: { beats: number[]; by: number }
  /** Bass: the register (Task 113): roots from `low` up an octave, and a note above `top` an octave
   * down, so the line supports the soloist and never climbs into a solo register. */
  register?: BassRegister
  /** A melodic line (Task 136): a second voice a sixth below every note (lib/theory/sixths.ts). */
  second?: 'sixth'
  /** A melodic line (Task 136): every note in the octave nearest the line's previous note, inside the
   * register, so chord changes move by the smallest step (voice leading), never by a leap. */
  smooth?: boolean
  /** Variety (Task 144): a pattern tires for a while after it played (lib/styles/pick.ts FATIGUE). */
  variety?: boolean
}

/** Bass register in MIDI notes: the lowest root and the highest note. Default: roots C2..B2, no top. */
export interface BassRegister { low: number; top: number }

export interface Groove {
  /** Where it came from (file and groove name), for docs/patterns/sources.md. */
  source?: string
  /** Bars before the groove repeats. */
  bars: number
  tracks: GrooveTrack[]
  /** MMA drum tones that our kit lacks (left out). */
  dropped?: string[]
  /** Dance band: how deep the chords duck on each kick (the pump), 0..1. */
  pump?: number
  /** The style plays drone sections (Task 119, docs/theory-book/harmony.yaml drone); `always`: the whole part drones (Polska's intro). */
  drone?: boolean | 'always'
  /**
   * Uneven beats (Task 120): where each beat of the bar starts, as a share of the bar, e.g. a
   * polska's [0, 0.31, 0.66] (docs/theory-book/feel.yaml polska-beats). The arranger warps the
   * tick times by it; the music (which chord plays) stays on the even grid.
   */
  beatMap?: number[]
}

/**
 * A style's variations, one per kind of part (ux-patterns §4 Tyyli): verse = calm (part A),
 * chorus = livelier (part B), like Band-in-a-Box's "a" and "b" substyles; intro (Intro, Väli)
 * and ending (Loppu). No ending = our held chord.
 */
export interface Variants {
  verse: Groove
  chorus: Groove
  intro: Groove
  ending?: Groove
  /**
   * One bar that builds up into a chorus (snare roll, kick and bass out): the last bar of a part
   * when the next part plays the chorus (Task 53). Only the dance styles have one.
   */
  build?: Groove
  /** Song parts C and D's own variations (the lane styles); without them C plays the verse, D the chorus. */
  partC?: Groove
  partD?: Groove
}

export type Variant = Exclude<keyof Variants, 'build' | 'partC' | 'partD'>

/** One converted MMA style (mma-grooves.gen.ts). */
export interface GrooveSet {
  id: string
  time: TimeSig
  variants: Variants
}

/** The intro a style without one gets: the verse with the drums at half volume (−6 dB, the user's call). */
export function softIntro(verse: Groove): Groove {
  return {
    ...verse,
    tracks: verse.tracks.map((t) =>
      t.role === 'drums' ? { ...t, bars: t.bars.map((b) => b.map((n) => ({ ...n, vel: Math.max(1, Math.round(n.vel * 0.7)) }))) } : t,
    ),
  }
}

/** The older one-bar form our own small patterns are written in. */
export interface SimpleBar {
  drums: { beat: number; drum: DrumName; vel: number }[]
  bass: { beat: number; len: number; deg: 'R' | '5' | '8' | '3' | 'approach'; vel: number }[]
  piano: { beat: number; len: number; vel: number; top?: number }[]
}

const STILL: Humanize = { vol: 0, skip: 0, time: 0 }
const DEGREE = { R: '1', '5': '5', '8': '1+', '3': '3', approach: 'A' } as const

/** One bar written by hand → groove tracks (one track per drum, plus bass and piano). */
export function fromSimple(bar: SimpleBar, human: Humanize = STILL): GrooveTrack[] {
  const drums = [...new Set(bar.drums.map((d) => d.drum))].map((drum) => ({
    role: 'drums' as const,
    drum,
    human,
    bars: [bar.drums.filter((d) => d.drum === drum).map((d) => ({ beat: d.beat, len: 0, vel: d.vel }))],
  }))
  const bass = { role: 'bass' as const, human, bars: [bar.bass.map((b) => ({ beat: b.beat, len: b.len, vel: b.vel, deg: DEGREE[b.deg] }))] }
  const piano = { role: 'piano' as const, human, bars: [bar.piano.map((p) => ({ ...p }))] }
  return [...drums, bass, piano].filter((t) => t.bars[0].length)
}
