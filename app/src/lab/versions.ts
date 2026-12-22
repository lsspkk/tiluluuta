/**
 * Style versions (Task 137, dev only): the listening room plays a style as the code has it, as one
 * of its candidates (app/src/lab/candidates/<style>.<label>.ts), or as its MMA original, so a
 * refinement is compared by ear before it is kept (docs/audio/listening-room.md § Candidates).
 * A candidate has the style's own id and never reaches STYLES, Tyyli or Soitto: only the room's
 * `styleOf` hands it to the arranger.
 */
import { FUN_STYLES, funVariants, prepareStyle, type FunStyle } from '../lib/styles/fun'
import { MMA_GROOVES } from '../lib/styles/mma-grooves.gen'
import { STYLES, getStyle, type StyleDef, type StyleId } from '../lib/styles/styles'
import type { DrumName, Groove, GrooveNote, GrooveTrack, Meter, TimeSig, Variants } from '../lib/styles/groove'
import { BEATS_PER_BAR } from '../lib/styles/groove'
import type { HistoryStep } from '../lib/styles/history'
import { kitHas, kitHit } from '../lib/styles/kits'
import { lookOf } from '../lib/styles/families'

/** What a candidate file exports as `candidate`. */
export interface Candidate {
  /** The style, under the code version's id. */
  style: FunStyle
  /** The history step its approach would add when it is kept. */
  step: HistoryStep
  /** One line: where it comes from ("after MMA's LoFi", "after <song>'s groove"). */
  about: string
}

export interface Version {
  /** "code", "mma", or the candidate's label (the file name's part after the style id). */
  id: string
  name: string
  about: string
  def: () => StyleDef
}

const files = import.meta.glob<{ candidate: Candidate }>('./candidates/*.ts', { eager: true })

/** The candidates in app/src/lab/candidates, by style id. */
const CANDIDATES = new Map<string, { label: string; c: Candidate }[]>()
for (const [path, mod] of Object.entries(files)) {
  const m = /\/([a-z0-9]+)\.([a-z0-9-]+)\.ts$/.exec(path)
  if (!m || !mod.candidate) continue
  CANDIDATES.set(m[1], [...(CANDIDATES.get(m[1]) ?? []), { label: m[2], c: mod.candidate }])
}

// ---------- the MMA originals ----------

/**
 * MMA's drums → the kit pieces today's band has (Task 105 left the lane band alone): the
 * family's kit where it has the piece (lib/styles/kits.ts), else the shared sample; a drum with
 * no stand-in is left out (cowbell, and toms outside the labs' kits).
 */
const PIECE: Record<DrumName, string | null> = {
  kick: 'akick', snare: 'asnare', stick: 'rim', clap: 'clap', hat: 'ahat', hatOpen: 'ahatOpen', hatPedal: 'hatPedal',
  ride: 'ride', rideBell: 'ride', crash: 'acrash', tomHi: 'tomHi', tomMid: 'tomMid', tomLow: 'tomLow',
  cowbell: null, shaker: 'shaker', clave: 'rim', conga: 'tomLow',
}
/** The dance kit's own names (the Tanssi family has no lab kit). */
const DANCE: Partial<Record<string, string>> = { akick: 'kick', asnare: 'snare', ahat: 'hat', ahatOpen: 'hatOpen', hatPedal: 'hat', acrash: 'crash' }

/** A walking bar MMA leaves to its walker: quarter notes 1 3 5 and a step into the next root. */
const WALK: Record<Meter, string[]> = { 4: ['1', '3', '5', 'A'], 3: ['1', '3', 'A'], 2: ['1', 'A'] }

/** The MMA groove's tracks on today's band: drums on the family's kit, bass and chords on the code version's instruments. */
function mmaGroove(g: Groove, id: StyleId, meter: Meter, bassInst: string, chordInst: string): Groove {
  const fam = lookOf(id)
  const drum = (d: DrumName) => {
    const piece = PIECE[d]
    if (!piece) return null
    if (piece.startsWith('tom') && !kitHas(fam, piece)) return null
    return fam === 'tanssi' ? (DANCE[piece] ?? piece) : kitHit(fam, piece)
  }
  const walkBar = (): GrooveNote[] => WALK[meter].map((deg, beat) => ({ beat, len: 0.9, vel: 80, deg }))
  const tracks = g.tracks.flatMap((t): GrooveTrack[] => {
    if (t.role === 'drums') {
      const fun = t.drum ? drum(t.drum) : null
      return fun ? [{ ...t, fun }] : []
    }
    if (t.role === 'bass') return [{ ...t, fun: bassInst }]
    if (t.role === 'walk') return [{ ...t, role: 'bass', fun: bassInst, bars: t.bars.map((b) => (b.length ? b : walkBar())) }]
    if (t.role === 'arp') return [{ ...t, role: 'piano', fun: chordInst, octave: 12, bars: t.bars.map((b) => b.map((n) => ({ ...n, arp: true }))) }]
    return [{ ...t, fun: chordInst }]
  })
  return { ...g, tracks, pump: 0 }
}

function mmaDef(id: StyleId, time: TimeSig): StyleDef | undefined {
  const set = MMA_GROOVES.find((s) => s.id === id && s.time === time)
  const code = FUN_STYLES.find((s) => s.id === id)
  if (!set || !code) return undefined
  const verse = code.parts.verse
  const bassInst = verse.bass?.inst ?? 'bass'
  const chordInst = verse.chords[0]?.inst ?? 'epiano'
  const meter = BEATS_PER_BAR[time]
  const v = set.variants
  const g = (x: Groove) => mmaGroove(x, id, meter, bassInst, chordInst)
  const variants: Variants = { verse: g(v.verse), chorus: g(v.chorus), intro: g(v.intro), ...(v.ending ? { ending: g(v.ending) } : {}) }
  const base = getStyle(id, time)
  return { ...base, variants, history: [{ code: 'from-mma', date: '2026-12-07', task: 'v1.0', note: v.verse.source }] }
}

// ---------- the versions of a style ----------

/** The style's candidates, for the room's panel. */
export const candidatesOf = (id: string): Candidate[] => (CANDIDATES.get(id) ?? []).map(({ c }) => c)

/** Every version of a style: the code's, its candidates, its MMA original if it has one. */
export function versionsOf(id: StyleId): Version[] {
  // The style's own time (getStyle's default 4/4 would hand a 6/8 or 3/4 style Pop's def).
  const time = STYLES.find((s) => s.id === id)?.time ?? '4/4'
  const out: Version[] = [{ id: 'code', name: 'code', about: 'as the app plays it', def: () => getStyle(id, time) }]
  for (const { label, c } of CANDIDATES.get(id) ?? []) {
    out.push({ id: label, name: label, about: c.about, def: () => ({ ...getStyle(id, time), variants: funVariants(prepareStyle(c.style)), history: [...c.style.history, c.step], echo: c.style.echo, bpm: c.style.bpm }) })
  }
  if (MMA_GROOVES.some((s) => s.id === id)) {
    const src = MMA_GROOVES.find((s) => s.id === id)?.variants.verse.source ?? ''
    out.push({ id: 'mma', name: 'MMA original', about: src, def: () => mmaDef(id, time) ?? getStyle(id, time) })
  }
  return out
}

/** The version chosen per style (the room's picker); a style not here plays "code". */
const chosen = new Map<StyleId, string>()
const built = new Map<string, StyleDef>()

export function chooseVersion(id: StyleId, version: string): void {
  chosen.set(id, version)
}
export const versionOf = (id: StyleId): string => chosen.get(id) ?? 'code'

/** The arranger's styleOf for the room: the chosen version of each style. */
export function styleOf(id: StyleId, time: TimeSig): StyleDef {
  const v = versionOf(id)
  if (v === 'code') return getStyle(id, time)
  const key = `${id}.${v}`
  let def = built.get(key)
  if (!def) {
    def = versionsOf(id).find((x) => x.id === v)?.def() ?? getStyle(id, time)
    built.set(key, def)
  }
  return def
}
