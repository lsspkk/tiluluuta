/**
 * Reads song files: the app's own (write.ts) and other programs' ChordPro files that have chord
 * grids (docs/patterns/song-file-format.md). Pure, no React.
 */
import type { Chord } from '../theory/chords'
import { readSymbol } from '../theory/symbols'
import { KINDS } from '../theory/kinds'
import type { Bar, PartId, Song } from '../song/song'
import { emptyBar, emptyParts, MAX_BPM, MIN_BPM, newSong, PART_IDS, styleTempo } from '../song/song'
import { appTime } from '../songbook/songbook'
import type { Meter, StyleId, TimeSig } from '../styles/styles'
import { beatsOf, defaultStyles, STYLES } from '../styles/styles'
import { DEFAULT_MIX, MIX_MAX, MIX_ROLES } from '../audio/mix'
import { OWN, SONG_FILE_VERSION } from './write'

/** `newer`: a later app wrote it. `noGrid`: no bars in it (lyrics with chords, or not a song file at all). */
export type FileProblem = 'newer' | 'noGrid'

export type ReadFile = { ok: true; songs: Song[]; unknownChords: string[] } | { ok: false; problem: FileProblem }

interface Section { part?: PartId; label: string; rows: string[] }
/** One song's lines, sorted: the directives by name and its grids. */
interface Sheet { info: Map<string, string>; own: Map<string, string>; sections: Section[] }

const DIRECTIVE = /^\{\s*([\w-]+)\s*[:\s]?\s*(.*?)\s*\}$/
const SHORT: Record<string, string> = { t: 'title', sog: 'start_of_grid', eog: 'end_of_grid', ns: 'new_song' }

function readSheets(text: string): Sheet[] {
  const blank = (): Sheet => ({ info: new Map(), own: new Map(), sections: [] })
  const sheets = [blank()]
  let grid: Section | null = null
  let nextPart: PartId | undefined
  for (const raw of text.replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const sheet = sheets[sheets.length - 1]
    const m = DIRECTIVE.exec(line)
    if (!m) {
      grid?.rows.push(line)
      continue
    }
    const name = SHORT[m[1].toLowerCase()] ?? m[1].toLowerCase()
    const value = m[2]
    if (name === 'new_song') sheets.push(blank())
    else if (name === 'start_of_grid') {
      const label = /label\s*=\s*"([^"]*)"/.exec(value)?.[1] ?? value.replace(/\w+\s*=\s*"[^"]*"/g, '').replace(/[\d+x]+/, '').trim()
      grid = { part: nextPart, label, rows: [] }
      nextPart = undefined
      sheet.sections.push(grid)
    } else if (name === 'end_of_grid') grid = null
    else if (name === `${OWN}part`) nextPart = PART_IDS.find((p) => p === value)
    else if (name.startsWith(OWN)) sheet.own.set(name.slice(OWN.length), value)
    else sheet.info.set(name, value)
  }
  return sheets.filter((s) => s.sections.length)
}

/**
 * Upgrades of older files, step by step: UPGRADES[1] makes a version 1 sheet a version 2 one, and so
 * on. A format change adds a step here and a saved example of the old version to the test.
 */
const UPGRADES: Record<number, (sheet: Sheet) => Sheet> = {}

const upgrade = (sheet: Sheet, from: number): Sheet => {
  let s = sheet
  for (let v = from; v < SONG_FILE_VERSION; v++) s = UPGRADES[v]?.(s) ?? s
  return s
}

/** Bar lines and what they mean: a repeat's start or end, a numbered ending. */
const BAR_SIGN = /^(\|:|:\|:|:\|\d?>?|\|\d>?|\|\||\|\.|\|)$/

/** The grid's bars as cells of tokens, its repeats and first and second endings played out. */
function gridBars(rows: string[]): string[][] {
  const out: string[][] = []
  /** Where the repeat began, and where its first ending did. */
  let start = 0
  let firstEnding = -1
  for (const row of rows) {
    // "|C . |" and "| C . |" are the same; a strum line (|S, |s) has no chords.
    if (/^\S*\s*\|[sS]\b/.test(row)) continue
    const tokens = row.replace(/(:?\|[:.\d>|]*)/g, ' $1 ').split(/\s+/).filter(Boolean)
    const from = tokens.findIndex((t) => BAR_SIGN.test(t))
    if (from < 0) continue
    let cells: string[] | null = null
    const close = () => {
      if (cells?.length) out.push(cells)
      cells = []
    }
    for (const t of tokens.slice(from)) {
      if (!BAR_SIGN.test(t)) {
        cells!.push(t)
        continue
      }
      close()
      if (t.startsWith(':|')) {
        const repeated = out.slice(start, firstEnding >= start ? firstEnding : undefined)
        out.push(...repeated.map((c) => [...c]))
        start = out.length
        firstEnding = -1
      }
      if (t.endsWith(':')) start = out.length
      if (/^\|1/.test(t)) firstEnding = out.length
    }
    // What follows the last bar line is a margin note ("repeat 4 times"), not music.
  }
  return out
}

/** Tokens to the app's bars: `%` and `%%`, cells spread over the bar's beats. */
function toBars(cells: string[][], meter: Meter, unknown: Set<string>): Bar[] {
  const bars: Bar[] = []
  const chord = (t: string): Chord | null => {
    const name = t.replace(/^\[|\]$/g, '')
    if (name === '.' || name === '/' || /^n\.?c\.?$/i.test(name)) return null
    try {
      return readSymbol(name, 'english')
    } catch {
      unknown.add(name)
      return null
    }
  }
  let skip = false
  for (const cell of cells) {
    if (skip) {
      skip = false
      continue
    }
    if (cell[0] === '%%' && bars.length >= 2) {
      bars.push(...bars.slice(-2).map((b) => [...b]))
      skip = true
      continue
    }
    if (cell[0] === '%' && bars.length) {
      bars.push([...bars[bars.length - 1]])
      continue
    }
    const bar = emptyBar(meter)
    cell.forEach((token, i) => {
      // Cells to beats: 4 cells in 4 beats one each, 1 cell the whole bar, 8 cells two a beat.
      const names = token.split('~').filter(Boolean)
      names.forEach((name, k) => {
        const slot = Math.min(meter - 1, Math.floor(((i + k / names.length) * meter) / Math.max(cell.length, 1)))
        const c = chord(name)
        if (c && !bar[slot]) bar[slot] = c
      })
    })
    bars.push(bar)
  }
  return bars
}

/** Another program's section names, as the app's parts. */
const PART_WORDS: [RegExp, PartId][] = [
  [/intro|alku/i, 'intro'],
  [/outro|ending|coda|loppu/i, 'loppu'],
  [/bridge|silta|^c$/i, 'C'],
  [/chorus|refrain|kerto|^b$/i, 'B'],
  [/verse|säke|^a$/i, 'A'],
  [/solo|inter|väli/i, 'vali'],
  [/^d$/i, 'D'],
]

/** The sections as parts and the order they play in; the same bars twice are one part twice. */
function layOut(sections: { label: string; part?: PartId; bars: Bar[] }[]): Pick<Song, 'parts' | 'form'> {
  const parts = emptyParts()
  const form: PartId[] = []
  const free = () => (['A', 'B', 'C', 'D', 'vali', 'vali2'] as PartId[]).find((p) => !parts[p].length)
  for (const { label, part, bars } of sections) {
    if (!bars.length) continue
    const text = JSON.stringify(bars)
    const same = PART_IDS.find((p) => parts[p].length && JSON.stringify(parts[p]) === text)
    const wanted = part ?? PART_WORDS.find(([word]) => word.test(label.trim()))?.[1]
    // More sections than the app has parts: the rest goes on at the end of the last one.
    const to = same ?? (wanted && !parts[wanted].length ? wanted : free()) ?? 'D'
    if (!same) parts[to] = [...parts[to], ...bars]
    if (same || form[form.length - 1] !== to) form.push(to)
  }
  return { parts, form }
}

const pairs = (text = '') => Object.fromEntries(text.split(/\s+/).map((p) => p.split('=')).filter((p) => p.length === 2)) as Record<string, string>

function toSong(sheet: Sheet, unknown: Set<string>): Song {
  const { info, own } = sheet
  const written = info.get('time') ?? '4/4'
  const time: TimeSig = appTime(written)
  const meter = beatsOf(time)
  const laid = layOut(sheet.sections.map((s) => ({ label: s.label, part: s.part, bars: toBars(gridBars(s.rows), meter, unknown) })))
  const ownForm = own.get('form')?.split(/\s+/).filter((p): p is PartId => PART_IDS.includes(p as PartId))
  const asked = pairs(own.get('styles'))
  const styles = defaultStyles(time)
  // A style this app does not have (removed, or from a later app) falls back to the default one.
  for (const slot of ['frame', 'A', 'B'] as const) if (STYLES.some((s) => s.id === asked[slot] && s.time === time)) styles[slot] = asked[slot] as StyleId
  const tempo = Number(info.get('tempo'))
  const song: Song = {
    ...newSong(),
    ...laid,
    form: ownForm?.length ? ownForm : laid.form,
    styles,
    time,
    meter,
    bpm: tempo ? Math.max(MIN_BPM, Math.min(MAX_BPM, Math.round(tempo))) : styleTempo(styles.A),
  }
  const name = info.get('title')
  if (name) song.name = name
  // Another program's tempo is the song's own: a style change keeps it.
  if (own.get('tempo') === 'by-hand' || (!own.has('version') && tempo)) song.bpmByHand = true
  const key = info.get('key')
  if (key && own.get('key') !== 'guessed') {
    try {
      const home = readSymbol(key, 'english')
      song.key = { tonic: home.root, mode: KINDS[home.quality].minor ? 'minor' : 'major' }
    } catch {
      // A key the app can't read ("D dorian"): found from the chords instead.
    }
  }
  if (own.has('mix')) {
    const levels = pairs(own.get('mix'))
    const mix = { ...DEFAULT_MIX }
    for (const role of MIX_ROLES) if (/^\d+$/.test(levels[role] ?? '')) mix[role] = Math.min(MIX_MAX, Number(levels[role]))
    song.mix = mix
  }
  return song
}

/** The songs of a file, each new to this device, or why it can't be read. Never half a song from a later version. */
export function readSongFile(text: string): ReadFile {
  const sheets = readSheets(text)
  if (!sheets.length) return { ok: false, problem: 'noGrid' }
  const versionOf = (s: Sheet) => Number(s.own.get('version') ?? SONG_FILE_VERSION)
  if (sheets.some((s) => versionOf(s) > SONG_FILE_VERSION)) return { ok: false, problem: 'newer' }
  const unknown = new Set<string>()
  const songs = sheets.map((s) => toSong(upgrade(s, versionOf(s)), unknown)).filter((s) => s.form.length && Object.values(s.parts).some((b) => b.length))
  return songs.length ? { ok: true, songs, unknownChords: [...unknown] } : { ok: false, problem: 'noGrid' }
}
