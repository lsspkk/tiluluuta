/**
 * The theory book (docs/theory-book/*.yaml, Task 82) as typed data. The YAML is the source of
 * truth; scripts/theory-book.py writes it into book.json, and book.test.ts fails while that JSON is
 * stale. Only the parts the rule functions read are typed here; the rest stays plain data for the
 * generator (Task 85). Pure, no audio, no React.
 */
import raw from './book.json'
import type { Key } from '../key'

/** A chord tone or scale step name (R, b3, 5, 9 …); the YAML may give plain numbers. */
export type ToneName = string | number

export interface ChordKind { tones: number[]; names: ToneName[]; scale?: string }
export interface BassLine {
  /** Lines without a rhythm (pedal, colour) name only roles; they are not bars of their own. */
  rhythm?: string
  roles: ToneName[]
  /** The style family the line belongs to (swing, disco …); none = every style. */
  style?: string | string[]
  /** Share of POP909 bars, where measured. */
  measured?: number
}
/** A measured drum pattern (drums.yaml): 16 steps, '.' a rest, 1–9 the mean velocity; share: % of bars. */
export interface DrumPattern { steps: string; share: number }
export interface DrumFamily { say: string; drums: Record<string, DrumPattern[]> }
/** Measured right-hand piano rhythms per tempo band (comping.yaml, POP909). */
export interface CompingBand { bpm: [number, number]; block: DrumPattern[]; broken: DrumPattern[] }
export interface Comping { onsets: number[]; style?: string | string[]; 'tie-to-next'?: boolean; roles?: ToneName[] }
export interface BassEnding { at: 'last' | 'last-eighth' | 'last-16th' | 'second-half'; role: string; tie?: boolean }
export interface BassConstraint {
  when: { durations?: number[]; chord?: 'held-bar'; first?: string }
  then: { second?: 'same'; roles?: ToneName[] }
  strength: number
}
export interface LeadRule { top: ToneName; else?: string; motion?: 'contrary-to-bass' }
export interface ChordSpec { chord: string; kind?: string; bass?: ToneName; at: string }
export interface HarmonyRule {
  /** `next` is a list of degrees, or `any`. */
  when?: { change?: string; next?: string[] | 'any' }
  insert?: ChordSpec | ChordSpec[]
  replace?: ChordSpec
}
export interface TendencyRule { tone: string; goes: string; step: number; when?: { change?: string[] | string }; strength: number }

interface Book {
  _hash: string
  pitch: { scales: Record<string, { steps: number[] }>; chords: Record<string, ChordKind> }
  bass: { lines: Record<string, BassLine>; endings: Record<string, BassEnding>; constraints: Record<string, BassConstraint> }
  voicing: {
    leads: Record<string, LeadRule | string | string[]>
    tendency: Record<string, TendencyRule | string | string[]>
    spacing: { range: { chords: [number, number]; bass: [number, number] } }
  }
  drums: Record<string, DrumFamily | string>
  comping: Record<string, CompingBand | string>
  rhythm: {
    comping: Record<string, Comping | string | string[]>
    'metric-weight': number[]
    /** Points a variation gets on top of its typicality (Task 144). */
    'variation-rules': Record<string, { points?: number } | string | string[]>
  }
  harmony: {
    inversions: { rules: Record<string, HarmonyRule> }
    'passing-chords': { rules: Record<string, HarmonyRule> }
    borrowed: { rules: Record<string, HarmonyRule> }
    /** Drone sections (Task 119): the odds per A or B part, the weight in one, the stay, and the fit per root distance from the key's 1. */
    drone: { odds: number; weight: number; stay: number; fit: Record<string, number> }
  }
  /** A melodic line's energy phases per part (Task 136). */
  form: { 'line-phases': { odds: { rest: number; build: number }; 'build-before-chorus': number; hold: number } }
}

export const BOOK = raw as unknown as Book

/** A chord as the book names it: a root pitch class and a kind from pitch.yaml (maj, min, 7, dim7 …). */
export interface BookChord { root: number; kind: string }

export const pc = (n: number) => ((n % 12) + 12) % 12

/** The book entries that are rules (objects), not the shared `say` / `source` fields. */
export function rulesOf<T>(section: Record<string, unknown>): Record<string, T> {
  return Object.fromEntries(Object.entries(section).filter(([, v]) => v !== null && typeof v === 'object' && !Array.isArray(v))) as Record<string, T>
}

export const LEAD_IDS = Object.keys(rulesOf<LeadRule>(BOOK.voicing.leads))
export const ENDING_IDS = Object.keys(BOOK.bass.endings)

export function kindOf(kind: string): ChordKind {
  const k = BOOK.pitch.chords[kind]
  if (!k) throw new Error(`theory book: no chord kind '${kind}'`)
  return k
}

/** The key's scale as pitch classes (major, or natural minor). */
export function keyScale(key: Key): Set<number> {
  const steps = BOOK.pitch.scales[key.mode === 'minor' ? 'natural-minor' : 'major'].steps
  return new Set(steps.map((s) => pc(key.tonic + s)))
}

const EXACT: Record<string, number> = {
  R: 0, b2: 1, '2': 2, b3: 3, '3': 4, '4': 5, '#4': 6, b5: 6, '5': 7, '#5': 8, b6: 8, '6': 9, b7: 10, '7': 11, '9': 14, '11': 17, '13': 21,
}

/**
 * Semitones over the root for a tone name on a chord. A plain number is a degree: the chord's own
 * tone of that degree when it has one (3 is b3 on a minor chord), else that step of the chord's
 * scale (2 over C is D, over Am is B). A name with an accidental (b7, #5) is exact.
 */
export function toneInterval(kind: string, name: ToneName): number {
  const n = String(name)
  if (n === 'R' || n === '1') return 0
  const k = kindOf(kind)
  if (/^[b#]/.test(n)) {
    if (EXACT[n] == null) throw new Error(`theory book: unknown tone '${n}'`)
    return EXACT[n]
  }
  const own = k.names.findIndex((x) => String(x).replace(/^[b#]/, '') === n)
  if (own >= 0) return k.tones[own]
  const d = Number(n)
  if (!Number.isInteger(d) || d < 1) throw new Error(`theory book: unknown tone '${n}'`)
  const steps = BOOK.pitch.scales[k.scale ?? 'major'].steps
  return steps[(d - 1) % 7] + 12 * Math.floor((d - 1) / 7)
}

/** The note of pitch class `p` nearest `ref` inside [lo, hi]. */
export function nearest(p: number, ref: number, [lo, hi]: [number, number]): number {
  let best = lo + pc(p - lo)
  for (let n = best; n <= hi; n += 12) if (Math.abs(n - ref) < Math.abs(best - ref)) best = n
  return best
}
