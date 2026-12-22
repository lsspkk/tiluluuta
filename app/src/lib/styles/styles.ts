/**
 * Song styles: a name and hint for the child plus a groove (lib/styles/groove.ts). Each style
 * belongs to one time signature. Every style is a lane style (lib/styles/fun.ts): the dance band,
 * the M14 bands, the Christmas styles, and since Task 100 the styles first converted from MMA and
 * the Nordic cards, rewritten from the theory book (poprock.ts, jazz.ts, countryfolk.ts,
 * oldtime.ts, nordic.ts; docs/patterns/style-status.md). The count-in is ours.
 * The arranger (lib/audio/arrange.ts) turns style × chords into notes.
 */
import { T } from '../texts/fi'
import type { DrumEcho, Meter, TimeSig, Variants } from './groove'
import { BEATS_PER_BAR } from './groove'
import { NORDIC_IDS } from './nordic'
import type { FunStyle } from './fun'
import type { HistoryStep } from './history'
import { FUN_STYLES, funVariants } from './fun'
import type { FunEdits } from './funEdits'
import { mergeEdits, withEdits } from './funEdits'
import REPO_EDITS from './fun-edits.json'

export type { DrumName, Meter, TimeSig } from './groove'

export const TIME_SIGS: TimeSig[] = ['4/4', '3/4', '2/4', '6/8']

export type StyleId =
  | 'pop' | 'disko' | 'dance' | 'purkkapop' | 'rock' | 'balladi' | 'swing' | 'folk' | 'country' | 'bossa'
  | 'valssi' | 'kehtolaulu' | 'kantrivalssi' | 'jazzvalssi'
  | 'polkka' | 'marssi' | 'dixie'
  | 'tuutu68' | 'swing68' | 'blues68' | 'marssi68'
  | 'pelimannivalssi' | 'hidasvalssi' | 'polska' | 'sottiisi' | 'jenkka' // lib/styles/nordic.ts
  | 'diskopop' | 'euroviisu' | 'synthpop' | 'futurebass' // lib/styles/fun.ts, the dance band
  | 'popballad' | 'swingband' | 'folkband' | 'chillhop' // lib/styles/acoustic.ts, the M14 bands
  | 'jouluyo' | 'porokyyti' | 'sylvia' | 'maakaunis' | 'varpunen' | 'taivassyli' // lib/styles/christmas.ts, IndieTrip's Christmas styles

export interface StyleDef {
  id: StyleId
  time: TimeSig
  name: string
  /** One short line for the child, in Finnish. */
  hint: string
  /** The tempo it was written for (FunStyle.bpm); a song takes it when the style is chosen (Task 156). */
  bpm: number
  /** A tempo-timed echo on some drums (FunStyle.echo, Task 158). */
  echo?: DrumEcho
  variants: Variants
  /** A group of its own in the lists (the dance band's styles: "Dancepop"). */
  group?: 'dancepop'
  /** Where it comes from and what was done to it, oldest first (lib/styles/history.ts). */
  history: HistoryStep[]
  /** Steps per beat when not 4: 3 is a triplet grid (12/8, 6/8); the drum fills go by it. */
  grid?: 3
  /** Swung 8ths (FunStyle.swing8): where the off-beat 8th lands; the drum fills swing with it. */
  swing8?: number
}

/**
 * The lists' order: the styles a child has always seen first (MMA's old order, then the Nordic
 * dances), then the bands added later. A style not named here comes last.
 */
const ORDER: StyleId[] = [
  'pop', 'disko', 'dance', 'purkkapop', 'rock', 'balladi', 'swing', 'folk', 'country', 'bossa',
  'valssi', 'kehtolaulu', 'kantrivalssi', 'jazzvalssi', 'polkka', 'marssi', 'dixie',
  'tuutu68', 'swing68', 'blues68', 'marssi68',
  'pelimannivalssi', 'hidasvalssi', 'polska', 'sottiisi', 'jenkka',
]
const rank = (id: StyleId) => (ORDER.includes(id) ? ORDER.indexOf(id) : ORDER.length)

export const STYLES: StyleDef[] = FUN_STYLES.map((style) => funStyleDef(withEdits(style, (REPO_EDITS as FunEdits)[style.id])))
  .map((def, i) => ({ def, i }))
  .sort((a, b) => rank(a.def.id) - rank(b.def.id) || a.i - b.i)
  .map(({ def }) => def)

/** A dance style (lib/styles/fun.ts) as a style of the lists and the arranger. */
export function funStyleDef(style: FunStyle): StyleDef {
  return {
    id: style.id,
    name: T.styles[style.id],
    hint: T.styles[`${style.id}Hint`],
    time: style.time ?? '4/4',
    bpm: style.bpm,
    ...(style.echo ? { echo: style.echo } : {}),
    variants: funVariants(style),
    history: style.history,
    ...(style.grid === 3 ? { grid: 3 as const } : {}),
    ...(style.swing8 ? { swing8: style.swing8 } : {}),
    ...(style.dancepop ? { group: 'dancepop' as const } : {}),
  }
}

/** A dance style with the repo's edits (fun-edits.json) and then `device`'s (the workbench, Task 61). */
export function editedFunStyle(style: FunStyle, device: FunEdits = {}): FunStyle {
  return withEdits(withEdits(style, (REPO_EDITS as FunEdits)[style.id]), device[style.id])
}

/** The repo's edits with `device`'s on top, as the text of fun-edits.json (the workbench's export). */
export function exportFunEdits(device: FunEdits): string {
  return `${JSON.stringify(mergeEdits(REPO_EDITS as FunEdits, device), null, 2)}\n`
}

/** Puts this device's workbench edits into the dance styles every song plays. */
export function setFunEdits(device: FunEdits): void {
  for (const style of FUN_STYLES) {
    const i = STYLES.findIndex((s) => s.id === style.id)
    if (i >= 0) STYLES[i] = funStyleDef(editedFunStyle(style, device))
  }
}

/** The styles of one time signature, in display order: the Dancepop group first (ux-patterns §4 Tyyli). */
export function stylesFor(time: TimeSig): StyleDef[] {
  const all = STYLES.filter((s) => s.time === time)
  return [...all.filter((s) => s.group), ...all.filter((s) => !s.group)]
}

/** Which band family a style belongs to, for the colour of its pad (ux-patterns §4 Soitto). */
export type StyleFamily = 'dancepop' | 'nordic' | 'band'

export function familyOf(style: StyleDef): StyleFamily {
  if (style.group === 'dancepop') return 'dancepop'
  return NORDIC_IDS.has(style.id) ? 'nordic' : 'band'
}

/** The style with this id if it fits the time signature, else its first style. */
export function getStyle(id: StyleId, time: TimeSig = '4/4'): StyleDef {
  return STYLES.find((s) => s.id === id && s.time === time) ?? stylesFor(time)[0]
}

const DEFAULT_STYLE: Record<TimeSig, StyleId> = { '4/4': 'pop', '3/4': 'valssi', '2/4': 'polkka', '6/8': 'tuutu68' }

/** Starting styles for a song in this time signature: one style for the whole song. */
export function defaultStyles(time: TimeSig): { frame: StyleId; A: StyleId; B: StyleId } {
  const id = DEFAULT_STYLE[time]
  return { frame: id, A: id, B: id }
}

/** Felt beats per bar of a time signature. */
export function beatsOf(time: TimeSig): Meter {
  return BEATS_PER_BAR[time]
}

/** Count-in length in bars: two in 2/4, so there are always at least three clicks. */
export function countInBars(meter: Meter): number {
  return meter === 2 ? 2 : 1
}

/** The drummer's count-in clicks (the arranger plays them on the kit's rim); `beat` counts from the start of the first count-in bar. */
export function countIn(meter: Meter): { beat: number; vel: number }[] {
  const beats = meter * countInBars(meter)
  return Array.from({ length: beats }, (_, beat) => ({ beat, vel: beat % meter === 0 ? 110 : 85 }))
}
