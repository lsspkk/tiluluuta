/**
 * The drummer's moves (Task 109; the rules: docs/theory-book/drumming.yaml): a fill on the last
 * bar of a part, leading into the next one, and a crash landing on its first beat. The fills are
 * real drummers' (lib/audio/drumFills.gen.ts, the Groove MIDI Dataset), played on the style's own
 * pieces and kit; how often, how long and how loud follow the rules per family, modestly: a style's
 * own beat plays everywhere else. DanceLaboratory's styles keep their build bars instead. Pure.
 */
import type { FamilyId } from '../styles/families'
import { kitHas, kitHit, pieceOf } from '../styles/kits'
import { GMD_FILLS, type FillLength, type FillPiece, type GmdFill } from './drumFills.gen'

/** What a fill leads into (drumming.yaml fill-choice; `mid`: the end of an 8-bar phrase inside a part). */
export type Change = 'into-chorus' | 'into-verse' | 'into-ending' | 'mid'
/** The fill families: the 4/4 families on Tyyli but Tanssi, with Bossa apart from jazz. */
export type FillFamily = 'pop' | 'jazz' | 'bossa' | 'folk' | 'chill'

export interface DrumHit { sample: string; beat: number; vel: number }
export interface FillPlan {
  /** The bar beat the fill starts on: the groove's drums from here on are left out. */
  from: number
  hits: DrumHit[]
  /** A crash on the next bar's first beat (empty: none). */
  land: DrumHit[]
}

/** The three loudness levels (drumming.yaml levels: the GMD medians). */
const LEVEL = { a: 118, n: 85, g: 34 }

interface Plan {
  /** The chance of a fill at each change (drumming.yaml fill-choice scale, fills.how-often). */
  chance: Record<Change, number>
  /** Fill length weights per change (fills.length by-change). */
  length: Record<Change, Partial<Record<FillLength, number>>>
  /** The chance of a crash after the fill (landing.crash-on-one, by family as measured). */
  crash: Record<Change, number>
}
const PLANS: Record<FillFamily, Plan> = {
  pop: {
    chance: { 'into-chorus': 1, 'into-verse': 0.85, 'into-ending': 1, mid: 0.35 },
    length: { 'into-chorus': { bar: 3, half: 4 }, 'into-verse': { half: 3, beat: 3 }, 'into-ending': { half: 3, bar: 2 }, mid: { beat: 1 } },
    crash: { 'into-chorus': 0.85, 'into-verse': 0.45, 'into-ending': 0, mid: 0.1 },
  },
  chill: {
    chance: { 'into-chorus': 0.8, 'into-verse': 0.6, 'into-ending': 0.8, mid: 0.2 },
    length: { 'into-chorus': { half: 3, beat: 4 }, 'into-verse': { beat: 1 }, 'into-ending': { half: 1, beat: 1 }, mid: { beat: 1 } },
    crash: { 'into-chorus': 0.6, 'into-verse': 0.3, 'into-ending': 0, mid: 0 },
  },
  jazz: {
    chance: { 'into-chorus': 0.8, 'into-verse': 0.6, 'into-ending': 0.8, mid: 0.25 },
    length: { 'into-chorus': { half: 3, beat: 3, bar: 1 }, 'into-verse': { beat: 3, half: 1 }, 'into-ending': { half: 1, beat: 1 }, mid: { beat: 1 } },
    crash: { 'into-chorus': 0.5, 'into-verse': 0.25, 'into-ending': 0, mid: 0 },
  },
  folk: {
    chance: { 'into-chorus': 0.6, 'into-verse': 0.45, 'into-ending': 0.6, mid: 0.1 },
    length: { 'into-chorus': { half: 2, beat: 4 }, 'into-verse': { beat: 1 }, 'into-ending': { beat: 1 }, mid: { beat: 1 } },
    crash: { 'into-chorus': 0.4, 'into-verse': 0.15, 'into-ending': 0, mid: 0 },
  },
  bossa: {
    chance: { 'into-chorus': 0.35, 'into-verse': 0.25, 'into-ending': 0.35, mid: 0 },
    length: { 'into-chorus': { beat: 1 }, 'into-verse': { beat: 1 }, 'into-ending': { beat: 1 }, mid: { beat: 1 } },
    crash: { 'into-chorus': 0.2, 'into-verse': 0, 'into-ending': 0, mid: 0 },
  },
}

/** The fill family of a style; Tanssi (DanceLaboratory) has none. */
export function fillFamilyOf(styleId: string, family: FamilyId): FillFamily | null {
  if (styleId === 'bossa') return 'bossa'
  return family === 'tanssi' ? null : family
}

const SNARES = ['asnare', 'lsnare', 'brush', 'rim']
const KICKS = ['akick', 'lkick', 'kickSoft', 'kickRound']

/** The style piece a fill's piece plays on: the style's own snare and kick, the kit's toms. */
function pieceFor(p: FillPiece, pieces: string[], kit: FamilyId): string | null {
  const own = (list: string[]) => list.find((x) => pieces.includes(x)) ?? null
  if (p === 'kick') return own(KICKS)
  if (p === 'snare') return own(SNARES)
  return kitHas(kit, p) ? p : own(SNARES)
}

const frac = (b: number) => b - Math.floor(b)
/** A fill a swing style can play: every hit on the beat, the 8th or the triplet grid (no straight 16ths). */
const swingable = (f: GmdFill) => f.hits.every(([b]) => [0, 0.5, 0.333, 0.667].some((x) => Math.abs(frac(b) - x) < 0.01))
/** The off-beat 8th and the last triplet land on the style's swung 8th (they are the same note in swing). */
function swung(beat: number, swing8: number): number {
  const f = frac(beat)
  return Math.abs(f - 0.5) < 0.01 || Math.abs(f - 0.667) < 0.01 ? Math.floor(beat) + swing8 : beat
}

function draw<T extends string>(weights: Partial<Record<T, number>>, rnd: () => number): T | null {
  const entries = Object.entries(weights) as [T, number][]
  let r = rnd() * entries.reduce((s, [, w]) => s + w, 0)
  for (const [k, w] of entries) if ((r -= w) < 0) return k
  return entries.at(-1)?.[0] ?? null
}

/**
 * A rule-made fill for meters GMD has no fills in (drumming.yaml fill-kinds snare-run): the last
 * beat's 8ths (16ths on a 4 grid), or its three 8ths in 6/8, getting louder.
 */
function snareRun(meter: number, grid: 3 | 4): GmdFill {
  const n = grid === 3 ? 3 : 4
  const lv: ('g' | 'n' | 'a')[] = n === 3 ? ['g', 'n', 'a'] : ['g', 'n', 'n', 'a']
  return { src: 'rule: snare run (drumming.yaml fill-kinds)', from: meter - 1, hits: lv.map((l, k) => [meter - 1 + k / n, 'snare', l]) }
}

/**
 * The fill for a part's last bar, or null. `pieces`: the drum pieces the bar's groove plays;
 * `scale`: its snare's loudness against an accent (a soft style plays a soft fill).
 */
export function planFill(a: {
  fam: FillFamily
  kit: FamilyId
  change: Change
  meter: number
  grid: 3 | 4
  pieces: string[]
  scale: number
  rnd: () => number
  /** The style's swung 8th (0.5 straight): a swing style plays only fills on 8ths and triplets, its 8ths swung. */
  swing8?: number
}): FillPlan | null {
  const plan = PLANS[a.fam]
  if (!SNARES.some((s) => a.pieces.includes(s))) return null
  if (a.rnd() >= plan.chance[a.change]) return null
  let fill: GmdFill | undefined
  if (a.meter === 4 && a.grid === 4) {
    const len = draw(plan.length[a.change], a.rnd)
    const all = len ? GMD_FILLS[a.fam]?.[len] : undefined
    const list = a.swing8 ? all?.filter(swingable) : all
    fill = list?.length ? list[Math.floor(a.rnd() * list.length)] : undefined
  } else if (a.meter >= 2 && a.meter <= 4) {
    // 3/4 and 2/4: a GMD fill of one beat moved to the bar's last beat; 6/8: the rule's run.
    const beats = a.grid === 4 ? GMD_FILLS[a.fam]?.beat : undefined
    const one = beats?.length ? beats[Math.floor(a.rnd() * beats.length)] : undefined
    fill = one ? { ...one, from: a.meter - 1, hits: one.hits.map(([b, p, l]) => [b - (4 - a.meter), p, l]) } : snareRun(a.meter, a.grid)
  }
  if (!fill) return null
  const vel = (l: 'a' | 'n' | 'g') => Math.max(1, Math.round(LEVEL[l] * a.scale))
  const hits: DrumHit[] = []
  for (const [at, p, l] of fill.hits) {
    const piece = pieceFor(p, a.pieces, a.kit)
    const beat = a.swing8 ? swung(at, a.swing8) : at
    if (piece && beat >= 0) hits.push({ sample: kitHit(a.kit, piece), beat, vel: vel(l) })
  }
  const crash = kitHas(a.kit, 'acrash') || a.pieces.includes('acrash') ? kitHit(a.kit, 'acrash') : null
  const land = crash && a.rnd() < plan.crash[a.change] ? [{ sample: crash, beat: 0, vel: vel('a') }] : []
  return { from: fill.from, hits, land }
}

/** The drum pieces and snare loudness of a groove's drum tracks (their samples' pieces). */
export function drumsOf(tracks: { role: string; fun?: string; bars: { vel: number }[][] }[]): { pieces: string[]; scale: number } {
  const drums = tracks.filter((t) => t.role === 'drums' && t.fun)
  const pieces = drums.map((t) => pieceOf(t.fun!))
  const snare = drums.filter((t) => SNARES.includes(pieceOf(t.fun!)))
  const loudest = Math.max(0, ...snare.flatMap((t) => t.bars.flat().map((n) => n.vel)))
  return { pieces, scale: Math.min(1.05, Math.max(0.45, loudest / 100)) }
}
