/**
 * The song model: parts made of bars, the form, the three styles, the key, the meter and the tempo.
 * A bar has one slot per beat; a slot holds the chord that starts on that beat, or null when the
 * chord before it keeps sounding. A whole-bar chord is `[chord, null, null, null]`.
 * Pure data helpers, no React.
 */
import type { Chord } from '../theory/chords'
import type { Key } from '../theory/key'
import { detectKey, qualityInKey, tonicChordQuality } from '../theory/key'
import type { Meter, StyleId } from '../styles/styles'
import type { Mix } from '../audio/mix'
import { defaultStyles } from '../styles/styles'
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

/** One slot per beat: the chord that starts there, or null (the chord before keeps sounding). */
export type Bar = (Chord | null)[]

export interface Song {
  id: string
  name: string
  parts: Record<PartId, Bar[]>
  form: PartId[]
  styles: { frame: StyleId; A: StyleId; B: StyleId }
  /** Beats per bar. Songs saved before Task 6 have none: read it with `meterOf`. */
  meter?: Meter
  /** Set in the chords round; until then chord kinds follow the detected key. */
  key?: Key
  bpm: number
  /** The child's level per instrument; none = all normal. */
  mix?: Mix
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
    styles: defaultStyles(4),
    meter: 4,
    bpm: DEFAULT_BPM,
    updatedAt: Date.now(),
  }
}

export function meterOf(song: Song): Meter {
  return song.meter ?? 4
}

export function emptyBar(meter: Meter): Bar {
  return Array.from({ length: meter }, () => null)
}

export function wholeBar(chord: Chord, meter: Meter): Bar {
  return [chord, ...emptyBar(meter).slice(1)]
}

/** The chords written in some bars, in order (nulls skipped). */
export function chordsOf(bars: Bar[]): Chord[] {
  return bars.flat().filter((c): c is Chord => c != null)
}

export function hasChords(bars: Bar[]): boolean {
  return bars.some((bar) => bar.some((c) => c != null))
}

/** Changes every bar to `meter` slots: extra slots are cut, missing ones added empty. */
export function resizeBars(song: Song, meter: Meter): Song['parts'] {
  const fit = (bar: Bar) => [...bar.slice(0, meter), ...emptyBar(meter)].slice(0, meter)
  return Object.fromEntries(Object.entries(song.parts).map(([p, bars]) => [p, bars.map(fit)])) as Song['parts']
}

/** The song's key: the one set in the chords round, else the one found from the A and B roots. */
export function keyOf(song: Song): Key | null {
  if (song.key) return song.key
  return detectKey(chordsOf([...song.parts.A, ...song.parts.B]).map((c) => c.root))
}

/** Every chord gets the kind its root has in `key`. */
export function applyKey(song: Song, key: Key): Song {
  const fix = (c: Chord | null) => (c ? { ...c, quality: qualityInKey(c.root, key) } : null)
  const parts = Object.fromEntries(Object.entries(song.parts).map(([p, bars]) => [p, bars.map((b) => b.map(fix))]))
  return { ...song, key, parts: parts as Song['parts'] }
}

/** Intro = the last `count` bars of B (or A if B is empty). */
export function introFromEnd(song: Song, count = 4): Bar[] {
  const source = hasChords(song.parts.B) ? song.parts.B : song.parts.A
  return source.slice(-count).map((bar) => [...bar])
}

/** Väli = the last 2 bars of B (or A). */
export function valiFromEnd(song: Song): Bar[] {
  return introFromEnd(song, 2)
}

/** Loppu = the home chord of the key, held for one bar. */
export function homeChord(song: Song): Bar[] {
  const key = keyOf(song)
  return key ? [wholeBar({ root: key.tonic, quality: tonicChordQuality(key) }, meterOf(song))] : []
}

/** The parts in the form that have no chords; playing skips them. */
export function emptyPartsInForm(song: Song): PartId[] {
  return [...new Set(song.form)].filter((p) => !hasChords(song.parts[p]))
}
