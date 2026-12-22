/**
 * The song model: parts made of bars, the form, the three styles, the key, the meter and the tempo.
 * A bar has one slot per beat; a slot holds the chord that starts on that beat, or null when the
 * chord before it keeps sounding. A whole-bar chord is `[chord, null, null, null]`.
 * Pure data helpers, no React.
 */
import type { Chord } from '../theory/chords'
import type { Key } from '../theory/key'
import { detectKey, qualityInKey, tonicChordQuality } from '../theory/key'
import { transposeChord } from '../theory/symbols'
import type { Meter, StyleId, TimeSig } from '../styles/styles'
import type { Mix } from '../audio/mix'
import { beatsOf, defaultStyles, STYLES } from '../styles/styles'
import { sillyName } from './sillyNames'
import { T } from '../texts/fi'

/**
 * A and B are the song's main parts; C and D are extra parts for a second ending or a bridge
 * (C plays like A, D like B: the same style slot and variation). Intro, Väli, Väli 2 and Loppu
 * are the frame.
 */
export type PartId = 'intro' | 'A' | 'B' | 'C' | 'D' | 'vali' | 'vali2' | 'loppu'

export const PART_IDS: PartId[] = ['A', 'B', 'C', 'D', 'intro', 'vali', 'vali2', 'loppu']

export const PART_LABELS: Record<PartId, string> = {
  intro: T.parts.intro,
  A: 'A',
  B: 'B',
  C: 'C',
  D: 'D',
  vali: T.parts.vali,
  vali2: T.parts.vali2,
  loppu: T.parts.loppu,
}

/** One colour per part, used on tabs and form blocks. */
export const PART_COLORS: Record<PartId, string> = {
  intro: 'bg-slate-500 text-white',
  A: 'bg-primary text-white',
  B: 'bg-highlight text-white',
  C: 'bg-emerald-600 text-white',
  D: 'bg-violet-600 text-white',
  vali2: 'bg-stone-400 text-white',
  vali: 'bg-slate-400 text-white',
  loppu: 'bg-slate-700 text-white',
}

export const STANDARD_FORM: PartId[] = ['intro', 'A', 'B', 'vali', 'A', 'B', 'loppu']

/** Frame parts (Intro, Väli, Loppu) share one style; A and B have their own. */
export function isFramePart(part: PartId): boolean {
  return part === 'intro' || part === 'vali' || part === 'vali2' || part === 'loppu'
}

/** Which style slot a part plays in: the frame, A (A and C) or B (B and D). */
export function styleSlotOf(part: PartId): 'frame' | 'A' | 'B' {
  if (isFramePart(part)) return 'frame'
  return part === 'A' || part === 'C' ? 'A' : 'B'
}

/** Every part, empty where the song has none (songs saved before C, D and Väli 2 existed). */
export function emptyParts(): Record<PartId, Bar[]> {
  return { intro: [], A: [], B: [], C: [], D: [], vali: [], vali2: [], loppu: [] }
}

/** One slot per beat: the chord that starts there, or null (the chord before keeps sounding). */
export type Bar = (Chord | null)[]

export interface Song {
  id: string
  name: string
  parts: Record<PartId, Bar[]>
  form: PartId[]
  styles: { frame: StyleId; A: StyleId; B: StyleId }
  /** Felt beats per bar, kept in step with `time`. Songs saved before Task 6 have none: read it with `meterOf`. */
  meter?: Meter
  /** The time signature (Task 37). Songs saved before it have none: read it with `timeOf`. */
  time?: TimeSig
  /** Set in the chords round; until then chord kinds follow the detected key. */
  key?: Key
  bpm: number
  /**
   * The child set the tempo by hand (slider, step, tap): a style change keeps it. Unset, a style
   * chosen for the whole song brings its own tempo (Task 156).
   */
  bpmByHand?: boolean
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
    parts: emptyParts(),
    form: [...STANDARD_FORM],
    styles: defaultStyles('4/4'),
    meter: 4,
    time: '4/4',
    bpm: DEFAULT_BPM,
    updatedAt: Date.now(),
  }
}

/** The time signature; older songs have only a meter of quarter beats. */
export function timeOf(song: Song): TimeSig {
  return song.time ?? (`${song.meter ?? 4}/4` as TimeSig)
}

/** Felt beats per bar (2 in 6/8): chord slots per bar. */
export function meterOf(song: Song): Meter {
  return beatsOf(timeOf(song))
}

/** A slow 6/8 beat (a dotted quarter) for a song moved into 6/8; the usual tempo when moved out. */
const TEMPO_68 = 60

/** The song in another time signature: bars resized, the time signature's default style, a fitting tempo. */
export function withTime(song: Song, time: TimeSig): Song {
  const from = timeOf(song)
  if (time === from) return song
  const meter = beatsOf(time)
  const bpm = time === '6/8' ? TEMPO_68 : from === '6/8' ? DEFAULT_BPM : song.bpm
  return { ...song, time, meter, bpm, styles: defaultStyles(time), parts: resizeBars(song, meter) }
}

/** The tempo the style was written for, within the slider's range. */
export function styleTempo(id: StyleId): number {
  const bpm = STYLES.find((s) => s.id === id)?.bpm ?? DEFAULT_BPM
  return Math.max(MIN_BPM, Math.min(MAX_BPM, bpm))
}

/** One style for the whole song; its tempo too, unless the child set the tempo by hand (Task 156). */
export function withStyle(song: Song, id: StyleId): Song {
  const styles = { frame: id, A: id, B: id }
  return song.bpmByHand ? { ...song, styles } : { ...song, styles, bpm: styleTempo(id) }
}

/** The tempo set by hand: kept over style changes until the style's tempo is asked back. */
export function withHandBpm(song: Song, bpm: number): Song {
  return { ...song, bpm: Math.max(MIN_BPM, Math.min(MAX_BPM, Math.round(bpm))), bpmByHand: true }
}

/** Back to the main style's tempo; the style decides the tempo again. */
export function withStyleTempo(song: Song): Song {
  return { ...song, bpm: styleTempo(song.styles.A), bpmByHand: false }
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
  return detectKey(chordsOf([...song.parts.A, ...song.parts.B, ...song.parts.C, ...song.parts.D]).map((c) => c.root))
}

/** Every chord gets the kind its root has in `key`. */
export function applyKey(song: Song, key: Key): Song {
  const fix = (c: Chord | null) => (c ? { ...c, quality: qualityInKey(c.root, key) } : null)
  const parts = Object.fromEntries(Object.entries(song.parts).map(([p, bars]) => [p, bars.map((b) => b.map(fix))]))
  return { ...song, key, parts: parts as Song['parts'] }
}

/**
 * Moves the whole song by `steps` semitones (transpose): every chord root and the key move
 * together, the chord kinds stay. A guessed key stays guessed (it is found again from the roots).
 */
export function transpose(song: Song, steps: number): Song {
  const move = (pc: number) => (((pc + steps) % 12) + 12) % 12
  const fix = (c: Chord | null) => (c ? transposeChord(c, steps) : null)
  const parts = Object.fromEntries(Object.entries(song.parts).map(([p, bars]) => [p, bars.map((b) => b.map(fix))]))
  return { ...song, parts: parts as Song['parts'], key: song.key ? { ...song.key, tonic: move(song.key.tonic) } : undefined }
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

/** "Name", or "Name 2", "Name 3" … when the name is already in the list. */
export function freeName(name: string, taken: string[]): string {
  if (!taken.includes(name)) return name
  let n = 2
  while (taken.includes(`${name} ${n}`)) n++
  return `${name} ${n}`
}
