/**
 * The arranger's pick (Task 55): a style track may hold several patterns, and one is chosen per
 * chord span (bass, chords) or per bar (drums). The model is the open programs' (docs/research/
 * accompaniment-generators.md, theory-variations.md § 1): patterns as long as the chord lasts
 * (Impro-Visor, Band-in-a-Box), masks for the chord kind, the move to the next chord and the place
 * in the part (Band-in-a-Box), a random pick by weight (Impro-Visor), no pattern twice in a row
 * when another fits (JJazzLab's tilers). Seeded: a song sounds the same on every play. Pure.
 */
import type { Chord, Quality } from '../theory/chords'
import type { Key } from '../theory/key'
import type { GrooveNote } from './groove'
import { BOOK } from '../theory/book/book'
import type { Phase } from './phases'
import { baseOf } from '../theory/kinds'

/** The bass's move to the next chord's root, as an interval class; `end` when none follows. */
export type Move = 'same' | 'up2' | 'down2' | 'up3' | 'down3' | 'up4' | 'up5' | 'tritone' | 'end'

/** Where a span or bar sits in its part. */
export type Phrase = 'first' | 'last' | 'middle'

/**
 * A chord change by degrees in the song's key, as Roman numerals counted from the major tonic
 * (a minor key from its relative major, so Am → F in A minor is vi-IV): `V-I`, `ii-V`, `vi-IV`.
 */
export type Step = string

const NUMERALS = ['I', '♭II', 'ii', '♭III', 'iii', 'IV', '♯IV', 'V', '♭VI', 'vi', '♭VII', 'vii']

/** A chord root's degree name in the key (lower case for the minor degrees ii, iii, vi). */
export function degreeOf(root: number, key: Key): string {
  const tonic = key.mode === 'major' ? key.tonic : key.tonic + 3
  return NUMERALS[(((root - tonic) % 12) + 12) % 12]
}

/** A degree name → semitones above the major tonic (I = 0, V = 7, vi = 9). */
export function degreeSemis(name: string): number {
  const i = NUMERALS.indexOf(name)
  if (i < 0) throw new Error(`no degree ${name}`)
  return i
}

/** A pattern fits only where every field it sets matches; an empty mask fits everywhere. */
export interface Mask {
  next?: Move[]
  /** The change by degrees (Step), for moves made for one change such as V-I. */
  steps?: Step[]
  kinds?: Quality[]
  phrase?: Phrase[]
  /** true: only where the chord goes on after the span (no change); false: only before a change (Task 113). */
  held?: boolean
}

export interface Pattern {
  id: string
  /** Length in beats: a chord span's length (bass, chords) or a bar's (drums). */
  beats: number
  /** 0 = off, 9 = always where it fits, else relative odds (Band-in-a-Box's 0–9). */
  weight: number
  mask?: Mask
  /** Notes from the pattern's start, in beats. */
  notes: GrooveNote[]
  /** The whole-band pattern it belongs to, and how often that is drawn (lib/styles/fun.ts LanePattern). */
  band?: string
  bandWeight?: number
  /** A drone pattern (the letters o or O, Task 119, or labelled drone, Task 122): it plays only in a drone section. */
  drone?: boolean
  /** A line's energy phase (Task 136, lib/styles/phases.ts): it plays only in a part of that phase. */
  phase?: Phase
  /** One of a lane's own bars (lib/styles/fun.ts), `index` of `of`: with pickTune.ordered it plays
   * only in its turn, the part's bar number modulo `of` (Task 169). */
  ownBar?: { index: number; of: number }
}

/**
 * How well a chord sits over the key's drone (1 and 5), 0..1, by its root's distance above the
 * key's 1 (docs/theory-book/harmony.yaml drone.fit): I, IV, V 1, thirds 0.8, seconds 0.25, a half
 * step, the tritone or a sixth 0 (the chord is then played plain).
 */
export function droneFit(root: number, key: Key): number {
  return BOOK.harmony.drone.fit[String((((root - key.tonic) % 12) + 12) % 12)] ?? 0
}

/** Is a drone section on, and did the track's last pick drone (Task 119)? */
export interface DroneState { on: boolean; after: boolean }

/** A stretch of one chord inside one part, at most `MAX_SPAN` beats. Beats are song beats. */
export interface Span {
  start: number
  beats: number
  chord: Chord
  move: Move
  phrase: Phrase
  /** The change to the next chord by degrees; none without a key or a next chord. */
  step?: Step
  /** The same chord goes on right after the span (a long chord cut into spans, or into the next part). */
  held?: boolean
  /** How well the chord sits over the key's drone (droneFit); none without a key. */
  droneFit?: number
}

/** The longest pattern span: Band-in-a-Box's longest row (8 beats); a longer chord is split. */
export const MAX_SPAN = 8

const MOVES: Move[] = ['same', 'up2', 'up2', 'up3', 'up3', 'up4', 'tritone', 'up5', 'down3', 'down3', 'down2', 'down2']

/** The move from one chord's root to the next (up a fourth = C → F; up a fifth = C → G). */
export function moveTo(from: Chord, to: Chord | undefined): Move {
  return to ? MOVES[(to.root - from.root + 12) % 12] : 'end'
}

const same = (a?: Chord, b?: Chord) => a?.root === b?.root && a?.quality === b?.quality

/**
 * The chord spans of one part: `chords` holds the chord on every beat of the song, the part
 * covers beats [from, to). A span ends where the chord changes, at the part's end, or after
 * MAX_SPAN beats. `move` looks past the part to the song's next chord.
 */
export function chordSpans(chords: (Chord | undefined)[], from: number, to: number, key: Key | null = null): Span[] {
  const spans: Span[] = []
  let b = from
  while (b < to) {
    const chord = chords[b]
    let end = b + 1
    while (end < to && end - b < MAX_SPAN && same(chords[end], chord)) end++
    if (chord) {
      let next = end
      while (next < chords.length && same(chords[next], chord)) next++
      const after = chords[next]
      const step = key && after && after.root !== chord.root ? `${degreeOf(chord.root, key)}-${degreeOf(after.root, key)}` : undefined
      const held = next > end
      spans.push({
        start: b, beats: end - b, chord, move: moveTo(chord, after), phrase: 'middle',
        ...(step ? { step } : {}), ...(held ? { held } : {}), ...(key ? { droneFit: droneFit(chord.root, key) } : {}),
      })
    }
    b = end
  }
  // A one-span part is its own last span (where a fill would go).
  if (spans.length > 1) spans[0].phrase = 'first'
  if (spans.length) spans[spans.length - 1].phrase = 'last'
  return spans
}

function fits(mask: Mask | undefined, span: Pick<Span, 'chord' | 'move' | 'phrase' | 'step' | 'held'>): boolean {
  if (!mask) return true
  if (mask.held !== undefined && mask.held !== !!span.held) return false
  if (mask.next && !mask.next.includes(span.move)) return false
  if (mask.steps && !(span.step && mask.steps.includes(span.step))) return false
  // A chart's kind counts as its nearest of the seven (a 9 chord as a 7; Task 96).
  if (mask.kinds && !mask.kinds.includes(span.chord.quality) && !mask.kinds.includes(baseOf(span.chord.quality))) return false
  if (mask.phrase && !mask.phrase.includes(span.phrase)) return false
  return true
}

type PickSpan = Pick<Span, 'beats' | 'chord' | 'move' | 'phrase' | 'step' | 'held' | 'droneFit'>

/** Why a pattern was picked, for people (the listening room's "why" list). */
export interface PickWhy {
  /** `repeat`: the same as last time here; `only`: nothing else fits; `always`: weight 9; `drawn`: by weight. */
  how: 'repeat' | 'only' | 'always' | 'drawn'
  /** The patterns the draw was between, with their share of it (0..1). */
  among: { id: string; share: number }[]
  /** The patterns that could not play here, and the reason. */
  out: { id: string; why: string }[]
}

/** Why the mask keeps the pattern out of this span, or null when it fits. */
function maskSays(mask: Mask, span: PickSpan): string {
  if (mask.held !== undefined && mask.held !== !!span.held) return mask.held ? 'only where the chord goes on' : 'only before a chord change'
  if (mask.next && !mask.next.includes(span.move)) return `only before ${mask.next.join(', ')} (here ${span.move})`
  if (mask.steps && !(span.step && mask.steps.includes(span.step))) return `only for ${mask.steps.join(', ')}`
  if (mask.phrase && !mask.phrase.includes(span.phrase)) return `only in the part's ${mask.phrase.join(' or ')} bar`
  return `only on ${mask.kinds?.join(', ')} chords`
}

/** The patterns one of which plays the span, with their weights, and why the others don't. */
function eligible(patterns: Pattern[], span: PickSpan, drone: DroneState, tired: (p: Pattern) => number) {
  const book = BOOK.harmony.drone
  const base = (p: Pattern) =>
    !p.drone ? p.weight : drone.on ? p.weight * (span.droneFit ?? 0) * book.weight * (drone.after ? book.stay : 1) : 0
  const weightOf = (p: Pattern) => base(p) * tired(p)
  const out: PickWhy['out'] = []
  const keep = (list: Pattern[], ok: (p: Pattern) => boolean, why: (p: Pattern) => string) =>
    list.filter((p) => ok(p) || (out.push({ id: p.id, why: why(p) }), false))
  const fitting = keep(
    keep(patterns, (p) => fits(p.mask, span), (p) => maskSays(p.mask!, span)),
    (p) => weightOf(p) > 0,
    (p) => (p.drone ? 'no drone here' : 'switched off (weight 0)'),
  )
  if (!fitting.length) return { candidates: [], weightOf, out }
  const longer = fitting.filter((p) => p.beats > span.beats).map((p) => p.beats)
  const shorter = fitting.filter((p) => p.beats < span.beats).map((p) => p.beats)
  const length = fitting.some((p) => p.beats === span.beats)
    ? span.beats
    : longer.length ? Math.min(...longer) : Math.max(...shorter)
  let candidates = keep(fitting, (p) => p.beats === length, (p) => `${p.beats} beats long, the chord lasts ${span.beats}`)
  if (candidates.some((p) => p.weight >= 9)) candidates = keep(candidates, (p) => p.weight >= 9, () => 'another has weight 9 (always)')
  return { candidates, weightOf, out }
}

/**
 * One pattern for a span: those that fit its mask and have its length (else the shortest longer
 * one, cut; else the longest shorter one, repeated); weight 9 wins; never `prevId` when another
 * fits; then a draw by weight with `rnd` (0..1). A drone pattern plays only in a drone section,
 * its weight scaled by the chord's fit over the drone and raised after a drone pick (Task 119).
 * `told` hears why.
 */
export function pickPattern(
  patterns: Pattern[],
  span: PickSpan,
  rnd: () => number,
  prevId?: string,
  drone: DroneState = { on: false, after: false },
  tired: (p: Pattern) => number = () => 1,
  told?: (why: PickWhy) => void,
): Pattern | undefined {
  const { candidates: all, weightOf, out } = eligible(patterns, span, drone, tired)
  if (!all.length) return undefined
  const candidates = all.length > 1 && prevId ? all.filter((p) => p.id !== prevId) : all
  if (candidates.length < all.length) out.push({ id: prevId!, why: 'it just played' })
  const total = candidates.reduce((sum, p) => sum + weightOf(p), 0)
  told?.({
    how: candidates.length > 1 ? 'drawn' : candidates[0].weight >= 9 ? 'always' : 'only',
    among: candidates.map((p) => ({ id: p.id, share: weightOf(p) / total })),
    out,
  })
  let draw = rnd() * total
  for (const p of candidates) {
    draw -= weightOf(p)
    if (draw < 0) return p
  }
  return candidates[candidates.length - 1]
}

/** A pattern laid over a span: repeated to fill it, cut at its end; beats are song beats. */
export function placePattern(pattern: Pattern, span: Pick<Span, 'start' | 'beats'>): GrooveNote[] {
  const out: GrooveNote[] = []
  const end = span.start + span.beats
  for (let offset = 0; offset < span.beats; offset += pattern.beats) {
    for (const n of pattern.notes) {
      const beat = span.start + offset + n.beat
      if (beat >= end - 1e-6) continue
      // A tied anticipation sounds on over the change: only it keeps its whole length.
      out.push({ ...n, beat, len: n.tie ? n.len : Math.min(n.len, end - beat) })
    }
  }
  return out
}

/** What the arranger keeps between bars: the pattern chosen per track and span, the last pick per track. */
export interface PickState {
  chosen: WeakMap<object, Map<number, Pattern | undefined>>
  prev: WeakMap<object, string>
  /** Whether the track's last pick was a drone pattern. */
  prevDrone: WeakMap<object, boolean>
  /** Told every pick as it is made (the listening room's per-bar list). */
  log?: (pattern: Pattern, span: Span, why: PickWhy) => void
  /** Simple repeats: the pattern each situation got the first time, per pattern list. */
  settled: WeakMap<object, Map<string, Pattern>>
  /** The last picks per pattern list (variety, Task 144): keyed by the list, which stays the same from bar to bar. */
  recent: WeakMap<object, string[]>
}

export function newPickState(): PickState {
  return { chosen: new WeakMap(), prev: new WeakMap(), prevDrone: new WeakMap(), recent: new WeakMap(), settled: new WeakMap() }
}

/**
 * Variety (Task 144): a pattern picked in the last `last` picks of its lane draws at `factor` of its
 * weight for each time it was, so others get their turn; a song still plays the same every time.
 */
export const FATIGUE = { last: 4, factor: 0.5 }

export interface BarContext {
  /** The bar's first song beat. */
  start: number
  meter: number
  /** The chord spans of the bar's part (chordSpans). */
  spans: Span[]
  /** The bar's place in its part. */
  phrase: Phrase
  rnd: () => number
  /** The whole-band pattern drawn for this phrase (drawBand); a lane then plays only its patterns of
   * it and those of no band (the patterns made for one chord change). */
  band?: string | null
  /** The part is a drone section (Task 119; drawn once per part by the arranger). */
  drone?: boolean
  /** The part's line phase (Task 136); none = normal. */
  phase?: Phase
  /** The track tires of its patterns (variety, Task 144). */
  variety?: boolean
  /** The bar's number in its part, from 0 (Task 169: a lane's own bars in order). */
  partBar?: number
  /** The part's name: with simple repeats, A plays the same patterns every time it comes. */
  part?: string
}

/**
 * Simple repeats (Task 171, the user 2026-12-22: "imho we need simple repeats"). On, the app now:
 * - The first time a situation comes in a part (a span of this length with these patterns to choose
 *   from), a pattern is drawn; every later time it is the same one, also when the part comes again.
 *   So the band changes only when the music does: another part, a chord change that has its own
 *   move, the part's last bar.
 * - A lane's own bars play in their written order (Task 169).
 * - A chord held over the bar line keeps its pattern (Task 145).
 * Not for a style with variety (Task 144): it asks for change, so it draws every time.
 * Off (/listen.html#picks, to compare): a new draw every bar, the own bars drawn too, never the
 * same pattern twice in a row inside a bar.
 */
export const pickTune = { simple: true }

/** Every lane plays one band pattern for this many bars, then one is drawn again. */
export const BAND_PHRASE = 4

/**
 * The band patterns of a part's tracks with their weights; one drawn by weight (a 9 always wins,
 * as for patterns), or null when the part has none.
 */
export function drawBand(tracks: { patterns?: Pattern[] }[], rnd: () => number): string | null {
  const weights = new Map<string, number>()
  for (const t of tracks) for (const p of t.patterns ?? []) if (p.band) weights.set(p.band, Math.max(weights.get(p.band) ?? 0, p.bandWeight ?? 5))
  let bands = [...weights].filter(([, w]) => w > 0)
  if (!bands.length) return null
  const nines = bands.filter(([, w]) => w >= 9)
  if (nines.length) bands = nines
  let draw = rnd() * bands.reduce((s, [, w]) => s + w, 0)
  for (const [id, w] of bands) if ((draw -= w) < 0) return id
  return bands[bands.length - 1][0]
}

/**
 * One bar of a track that has patterns, as bar-relative notes: drums pick a bar pattern; other
 * roles pick one pattern per chord span (once per span, also when it crosses the bar line) and
 * keep the notes that fall in this bar.
 */
export function patternBar(track: { role: string; patterns: Pattern[] }, bar: BarContext, state: PickState): GrooveNote[] {
  const end = bar.start + bar.meter
  let chosen = state.chosen.get(track)
  if (!chosen) state.chosen.set(track, (chosen = new Map()))
  const choose = (span: Span) => {
    if (!chosen.has(span.start)) {
      const simple = pickTune.simple
      const why: PickWhy = { how: 'only', among: [], out: [] }
      // With a band pattern drawn, only its patterns and those of no band; else those of no band.
      // A pattern of a line phase plays only in a part of that phase (Task 136).
      // With simple repeats, only the own bar whose turn it is (Task 169).
      const blocked = (p: Pattern) =>
        p.band && p.band !== bar.band ? `belongs to the band pattern ${p.band}`
          : p.phase && p.phase !== (bar.phase ?? 'normal') ? `only in a ${p.phase} part`
            : simple && p.ownBar && p.ownBar.index !== (bar.partBar ?? 0) % p.ownBar.of ? `its turn is bar ${p.ownBar.index + 1} of ${p.ownBar.of}`
              : null
      const mine = track.patterns.filter((p) => !blocked(p))
      const recent = bar.variety ? (state.recent.get(track.patterns) ?? []) : []
      const tired = (q: Pattern) => FATIGUE.factor ** recent.filter((id) => id === q.id).length
      // Drums never carry the last pick into the next bar.
      const carry = track.role !== 'drums'
      const drone = { on: !!bar.drone, after: carry && !!state.prevDrone.get(track) }
      let settled = state.settled.get(track.patterns)
      if (!settled) state.settled.set(track.patterns, (settled = new Map()))
      const repeats = simple && !bar.variety
      const situation = repeats ? [bar.part, span.beats, drone.on, ...eligible(mine, span, drone, tired).candidates.map((p) => p.id)].join(' ') : ''
      const again = settled.get(situation)
      const p = pickPattern(mine, span, bar.rnd, carry && !repeats ? state.prev.get(track) : undefined, drone, tired, (w) => Object.assign(why, w))
      const picked = repeats ? (again ?? p) : p
      if (repeats && again && why.how === 'drawn') why.how = 'repeat'
      if (repeats && picked) settled.set(situation, picked)
      if (picked) state.prev.set(track, picked.id)
      if (picked && bar.variety) state.recent.set(track.patterns, [...recent, picked.id].slice(-FATIGUE.last))
      if (picked && state.log) {
        for (const q of track.patterns) if (blocked(q)) why.out.push({ id: q.id, why: blocked(q)! })
        state.log(picked, span, why)
      }
      // A chord that cannot drone (fit 0) played plain does not end the drone: it resumes after it,
      // still with the stay bonus (Task 122: "switched to normal accomp mode there and kept on").
      const forced = bar.drone && (span.droneFit ?? 0) === 0
      state.prevDrone.set(track, picked?.drone ? true : forced ? !!state.prevDrone.get(track) : false)
      chosen.set(span.start, picked)
    }
    return chosen.get(span.start)
  }
  let spans: Span[]
  if (track.role === 'drums') {
    const here = bar.spans.filter((s) => s.start < end && s.start + s.beats > bar.start)
    const chord = here[0]?.chord
    if (!chord) return []
    const last = here[here.length - 1]
    spans = [{ start: bar.start, beats: bar.meter, chord, move: last.move, phrase: bar.phrase, ...(last.step ? { step: last.step } : {}) }]
  } else spans = bar.spans.filter((s) => s.start < end && s.start + s.beats > bar.start)
  const out: GrooveNote[] = []
  for (const span of spans) {
    const p = choose(span)
    if (!p) continue
    const own = p.ownBar
    if (pickTune.simple && own && p.beats === bar.meter && (bar.start - span.start) % bar.meter === 0 && bar.start >= span.start) {
      // A chord held over many bars: the lane's own bars go on in their order, not the first one again.
      const turn = track.patterns.find((q) => q.band === p.band && q.phase === p.phase && q.ownBar?.of === own.of && q.ownBar.index === (bar.partBar ?? 0) % own.of) ?? p
      const beats = Math.min(bar.meter, span.start + span.beats - bar.start)
      for (const n of placePattern(turn, { start: bar.start, beats })) out.push({ ...n, beat: n.beat - bar.start })
      continue
    }
    for (const n of placePattern(p, span)) if (n.beat >= bar.start - 1e-6 && n.beat < end - 1e-6) out.push({ ...n, beat: n.beat - bar.start })
  }
  return out
}
