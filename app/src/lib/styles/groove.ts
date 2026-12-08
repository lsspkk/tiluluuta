/**
 * The groove format: what one style plays, as tracks of notes over 1–8 bars.
 * Most grooves are converted from MMA (scripts/mma-groove.mjs → mma-grooves.gen.ts); a few small
 * ones are written by us in the simpler one-bar form (`SimpleBar`) and converted with `fromSimple`.
 * Beats are felt beats from the bar start (0 ≤ beat < meter); `len` in beats. A felt beat is a
 * quarter note in 4/4, 3/4 and 2/4, and a dotted quarter in 6/8 (eighths at 1/3 and 2/3).
 */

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
export type Role = 'drums' | 'bass' | 'walk' | 'piano' | 'arp'

export interface GrooveNote {
  beat: number
  len: number
  /** MIDI velocity 1..127, already balanced with the track volume (MMA's formula). */
  vel: number
  /**
   * Bass only, MMA notation: chord degree 1–7, `#`/`b` for a semitone, each `+`/`-` an octave.
   * `A` = a step into the next chord's root.
   */
  deg?: string
  /** Piano only: play just the top notes of the voicing (a lighter touch). */
  top?: number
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
}

export interface Groove {
  /** Where it came from (file and groove name), for docs/patterns/sources.md. */
  source?: string
  /** Bars before the groove repeats. */
  bars: number
  tracks: GrooveTrack[]
  /** MMA drum tones that our kit lacks (left out). */
  dropped?: string[]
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
}

export type Variant = keyof Variants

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
