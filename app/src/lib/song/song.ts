/**
 * The song model: parts of chords (one chord per bar), the form, the three styles and the tempo.
 * Pure data helpers, no React.
 */
import type { Chord } from '../theory/chords'
import type { StyleId } from '../styles/styles'
import { sillyName } from './sillyNames'
import { T } from '../texts/fi'

export type PartId = 'intro' | 'A' | 'B' | 'vali' | 'loppu'

export const PART_IDS: PartId[] = ['A', 'B', 'intro', 'vali', 'loppu']

export const PART_LABELS: Record<PartId, string> = {
  intro: T.parts.intro,
  A: 'A',
  B: 'B',
  vali: T.parts.vali,
  loppu: T.parts.loppu,
}

/** One colour per part, used on tabs and form blocks. */
export const PART_COLORS: Record<PartId, string> = {
  intro: 'bg-slate-500 text-white',
  A: 'bg-primary text-white',
  B: 'bg-highlight text-white',
  vali: 'bg-slate-400 text-white',
  loppu: 'bg-slate-700 text-white',
}

export const STANDARD_FORM: PartId[] = ['intro', 'A', 'B', 'vali', 'A', 'B', 'loppu']

/** Frame parts (Intro, Väli, Loppu) share one style; A and B have their own. */
export function isFramePart(part: PartId): boolean {
  return part === 'intro' || part === 'vali' || part === 'loppu'
}

export interface Song {
  id: string
  name: string
  parts: Record<PartId, Chord[]>
  form: PartId[]
  styles: { frame: StyleId; A: StyleId; B: StyleId }
  bpm: number
  updatedAt: number
}

export const DEFAULT_BPM = 100
export const MIN_BPM = 40
export const MAX_BPM = 200

export function newSong(): Song {
  return {
    id: crypto.randomUUID(),
    name: sillyName(),
    parts: { intro: [], A: [], B: [], vali: [], loppu: [] },
    form: [...STANDARD_FORM],
    styles: { frame: 'balladi', A: 'pop', B: 'pop' },
    bpm: DEFAULT_BPM,
    updatedAt: Date.now(),
  }
}

/** Intro = the last `bars` chords of B (or A if B is empty). */
export function introFromEnd(song: Song, bars = 4): Chord[] {
  const source = song.parts.B.length ? song.parts.B : song.parts.A
  return source.slice(-bars)
}

/** Väli = the last 2 bars of B (or A). */
export function valiFromEnd(song: Song): Chord[] {
  return introFromEnd(song, 2)
}

/** Loppu = the home chord: the first chord of A, held. */
export function homeChord(song: Song): Chord[] {
  const first = song.parts.A[0] ?? song.parts.B[0]
  return first ? [first] : []
}

/** The parts in the form that have no chords; playing skips them. */
export function emptyPartsInForm(song: Song): PartId[] {
  return [...new Set(song.form)].filter((p) => song.parts[p].length === 0)
}
