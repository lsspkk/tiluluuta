/**
 * Songbook collections (Task 91 format, docs/patterns/songbook-format.md): their types, the check
 * that a file is one, and the copy of a chart into an ordinary song. Pure, no React.
 */
import type { Bar, PartId, Song } from '../song/song'
import { PART_IDS, emptyBar, emptyParts, newSong } from '../song/song'
import type { Meter, StyleId, TimeSig } from '../styles/styles'
import { STYLES, beatsOf, defaultStyles } from '../styles/styles'
import { readBars, readKey } from './chart'

export const SONGBOOK_FORMAT = 'tiluluuta-songbook'
export const SONGBOOK_VERSION = 1

export interface ChartPart {
  /** The chart's own word for the part ("säkeistö"), shown in the preview only. */
  label?: string
  bars: string
}

export interface ChartSource {
  licence: string
  reason: string
  urls: string[]
  /** `theory`: a named progression written from music theory pages (the study collections, Task 94). */
  method: 'score' | 'charts' | 'ear' | 'theory'
  adaptedBy: string
}

export interface Chart {
  id: string
  title: string
  otherTitles?: string[]
  /** Songs that use the progression, "Title (Artist)", from the theory page (a progression chart only). */
  examples?: string[]
  music?: string
  lyrics?: string
  time: string
  key: string
  bpm: number
  style: string
  fallbackStyle?: string
  parts: Partial<Record<PartId, ChartPart>>
  form: PartId[]
  source: ChartSource
  notes?: string
}

export interface Collection {
  format: string
  version: number
  id: string
  title: string
  language: string
  songs: Chart[]
}

/** The app's time signature for a written one: 12/8 plays as 4/4 (a triplet grid in each beat), 9/8 as 3/4. */
export function appTime(written: string): TimeSig {
  if (written === '4/4' || written === '3/4' || written === '2/4' || written === '6/8') return written
  if (written === '12/8') return '4/4'
  if (written === '9/8') return '3/4'
  return '4/4'
}

/** The style the chart asks for if it plays in this time signature, else its fallback, else the default. */
export function chartStyle(chart: Chart): StyleId {
  const time = appTime(chart.time)
  const fits = (id?: string) => id != null && STYLES.some((s) => s.id === id && s.time === time)
  if (fits(chart.style)) return chart.style as StyleId
  if (fits(chart.fallbackStyle)) return chart.fallbackStyle as StyleId
  return defaultStyles(time).A
}

/** Every problem with a collection file, empty when it is fine (the unit test and the loader use it). */
export function checkCollection(c: Collection): string[] {
  const problems: string[] = []
  if (c.format !== SONGBOOK_FORMAT) problems.push(`format is "${c.format}"`)
  if (c.version > SONGBOOK_VERSION) problems.push(`version ${c.version} is newer than ${SONGBOOK_VERSION}`)
  const ids = new Set<string>()
  for (const chart of c.songs) {
    const at = `${c.id}/${chart.id}`
    if (ids.has(chart.id)) problems.push(`${at}: id twice`)
    ids.add(chart.id)
    try {
      readKey(chart.key)
    } catch (e) {
      problems.push(`${at}: key ${(e as Error).message}`)
    }
    if (chartStyle(chart) !== chart.style) problems.push(`${at}: style "${chart.style}" does not play in ${chart.time}`)
    for (const [part, body] of Object.entries(chart.parts)) {
      if (!PART_IDS.includes(part as PartId)) problems.push(`${at}: unknown part "${part}"`)
      try {
        readBars(body.bars)
      } catch (e) {
        problems.push(`${at} ${part}: ${(e as Error).message}`)
      }
    }
    for (const part of chart.form) if (!chart.parts[part]) problems.push(`${at}: form names "${part}", which has no bars`)
    if (!chart.source?.urls?.length) problems.push(`${at}: no source url`)
  }
  return problems
}

/** A chart's parts as the app's bars: every bar fitted to `beats` slots (an odd bar loses its length). */
export function chartBars(chart: Chart, beats: Meter): { parts: Record<PartId, Bar[]>; fitted: boolean; approximations: string[] } {
  const parts = emptyParts()
  const approximations: string[] = []
  let fitted = false
  for (const [part, body] of Object.entries(chart.parts) as [PartId, ChartPart][]) {
    const read = readBars(body.bars)
    for (const a of read.approximations) if (!approximations.includes(a)) approximations.push(a)
    parts[part] = read.bars.map(({ slots }) => {
      if (slots.length !== beats) fitted = true
      return [...slots.slice(0, beats), ...emptyBar(beats)].slice(0, beats)
    })
  }
  return { parts, fitted, approximations }
}

/** The chart as a new, ordinary song (the copy keeps nothing linked to the collection). */
export function toSong(chart: Chart): Song {
  const time = appTime(chart.time)
  const meter = beatsOf(time)
  const style = chartStyle(chart)
  return {
    ...newSong(),
    name: chart.title,
    parts: chartBars(chart, meter).parts,
    form: [...chart.form],
    styles: { frame: style, A: style, B: style },
    time,
    meter,
    key: readKey(chart.key),
    bpm: chart.bpm,
  }
}
