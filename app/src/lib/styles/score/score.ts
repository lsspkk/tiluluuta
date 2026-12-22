/**
 * Variation scores (Task 144): a rough 0–9 for every alternative pattern of a lane, from how
 * typical it is for its family and role among human-made patterns (profiles.gen.ts, by
 * scripts/variation-profiles.mjs) plus the theory book's points (rhythm.yaml variation-rules);
 * and found variations: one small change of an existing pattern (a moved hit, a push into the
 * change, a passing note, a dropped hit), scored, the best few added with a low weight. A scored
 * style draws by these weights and tires of a pattern for a while after it played (pick.ts). The
 * scores order variations inside a style; the ear picks the version (the listening room). Pure.
 */
import type { FunStyle, Lane, LanePattern, PartLanes } from '../fun'
import { lookOf } from '../families'
import { BOOK } from '../../theory/book/book'
import { PROFILES } from './profiles.gen'
import type { Features, ScoreRole, Shape } from './features'
import { drumRole, featuresOf, FEATURES, shapeOfSteps } from './features'

/** How far outside the profile's middle half a feature may go before it costs a whole point. */
const SCALE: Record<string, number> = { density: 0.5, off8: 0.25, off16: 0.25, push: 1, repeat: 0.4, root: 0.3, fifth: 0.3, moving: 0.3 }

export interface Score {
  score: number
  /** Typicality alone, 0–9. */
  typical: number
  /** Per feature: the value and how far outside the profile's quartiles it is (in SCALE units). */
  features: Record<string, { value: number; off: number }>
  /** The theory book's rules that applied, with their points. */
  rules: { id: string; points: number }[]
}

const points = (id: string): number => {
  const r = BOOK.rhythm['variation-rules'][id]
  return typeof r === 'object' && r && !Array.isArray(r) ? (r.points ?? 0) : 0
}

/** The profile family of a style: its look's family (chill has no data of its own: pop's). */
export const profileFamily = (styleId: string): string => {
  const f = lookOf(styleId as never)
  return PROFILES[f] ? f : 'pop'
}

/** A pattern's score for its family and role. `steps`: its letters, for the rules. */
export function scoreShape(family: string, role: ScoreRole, shape: Shape, steps = ''): Score {
  const profile = PROFILES[family]?.[role] ?? PROFILES.pop?.[role]
  const f: Features = featuresOf(role, shape)
  const features: Score['features'] = {}
  let penalty = 0
  for (const name of FEATURES[role]) {
    const value = f[name] ?? 0
    const [q1, , q3] = profile?.features[name] ?? [value, value, value]
    const out = value < q1 ? q1 - value : value > q3 ? value - q3 : 0
    const off = Math.min(2, out / (SCALE[name] ?? 0.5))
    features[name] = { value: Math.round(value * 100) / 100, off: Math.round(off * 100) / 100 }
    penalty += off
  }
  const typical = Math.max(0, 9 - 1.5 * penalty)
  const rules: Score['rules'] = []
  const rule = (id: string) => rules.push({ id, points: points(id) })
  const pop = ['pop', 'tanssi', 'chill'].includes(family)
  if (role === 'bass') {
    const first = steps[0]
    if (first && first !== '.' && /[18]/.test(first)) rule('bass-root-on-change')
    if (!first || first === '.') rule('bass-no-downbeat')
    if (family !== 'jazz' && /[A<>v^D]/.test(steps)) rule('bass-approach-rare')
  }
  if ((role === 'bass' || role === 'chords') && pop && f.push) rule('push-into-change')
  if (role === 'snare' && family !== 'jazz' && shape.beats === 4 && !shape.hits.some((h) => Math.abs(h.beat - 1) < 0.02 || Math.abs(h.beat - 3) < 0.02)) rule('snare-backbeat')
  const score = Math.max(0, Math.min(9, typical + rules.reduce((s, r) => s + r.points, 0)))
  return { score: Math.round(score * 10) / 10, typical: Math.round(typical * 10) / 10, features, rules }
}

/** A lane's role for scoring: a drum piece by its kind, else bass or chords. */
export type LaneKind = { kind: 'drum'; piece: string } | { kind: 'bass' } | { kind: 'chords' }
const roleOf = (k: LaneKind): ScoreRole | null => (k.kind === 'drum' ? drumRole(k.piece) : k.kind)

export function scoreSteps(family: string, k: LaneKind, steps: string, grid = 4): Score | null {
  const role = roleOf(k)
  return role ? scoreShape(family, role, shapeOfSteps(steps, grid, role === 'bass'), steps) : null
}

// ---------- found variations ----------

/** One small change of a pattern, with the rule that made it. */
export interface Found { rule: 'shift' | 'push' | 'pass' | 'drop'; steps: string }

const onsets = (s: string) => [...s].map((c, i) => (c === '.' ? -1 : i)).filter((i) => i >= 0)
const put = (s: string, i: number, c: string) => s.slice(0, i) + c + s.slice(i + 1)

/**
 * The small changes of one pattern (memory: theory per role, never blind combinations): a hit moved
 * a 16th later (shift); the last hit a 16th earlier into the change (push, bass and chords); a
 * passing note into the next root on the last 8th (pass, bass); a hit that is not the first left
 * out (drop, chords). Each keeps the pattern's length and its first hit.
 */
export function smallChanges(steps: string, kind: LaneKind['kind']): Found[] {
  const out: Found[] = []
  const on = onsets(steps)
  if (on.length < 1 || kind === 'drum') return out
  for (const i of on.slice(1)) if (i + 1 < steps.length && steps[i + 1] === '.') out.push({ rule: 'shift', steps: put(put(steps, i, '.'), i + 1, steps[i]) })
  const last = on[on.length - 1]
  if (last > 0 && steps[last - 1] === '.') out.push({ rule: 'push', steps: put(put(steps, last, '.'), last - 1, steps[last]) })
  if (kind === 'bass' && !/[PHQA<>v^]/.test(steps) && steps[steps.length - 2] === '.') out.push({ rule: 'pass', steps: put(steps, steps.length - 2, 'P') })
  if (kind === 'chords') for (const i of on.slice(1)) out.push({ rule: 'drop', steps: put(steps, i, '.') })
  return out
}

/** How many found variations a lane gets, at most, and their weight. */
export const FOUND = { perLane: 2, weight: 1, minScore: 5 }

/**
 * A found variation's weight: FOUND.weight on the 0–8 scale. A lane whose alternatives all weigh 9
 * or more (data odds where 9 means "always", Pop's endings) gets a fifth of their median, at least
 * 9, so it can be drawn among them at all.
 */
function foundWeight(lane: Lane): number {
  const ws = (lane.alts ?? []).filter((a) => a.weight > 0 && !a.mask).map((a) => a.weight).sort((a, b) => a - b)
  if (!ws.length || ws[0] < 9) return FOUND.weight
  return Math.max(9, Math.round(ws[Math.floor(ws.length / 2)] / 5))
}

/** The best small changes of a lane's patterns, not already among them, scored. */
export function foundFor(family: string, k: LaneKind, lane: Lane, grid = 4): (LanePattern & { score: number })[] {
  if (lane.real || k.kind === 'drum') return []
  const sources: { id: string; steps: string }[] = [
    ...lane.bars.map((steps, b) => ({ id: `bar${b}`, steps })).filter(() => (lane.weight ?? 5) > 0),
    ...(lane.alts ?? []).filter((a) => a.weight > 0 && !a.mask && !a.phase && !a.band && !a.drone),
  ]
  const have = new Set([...lane.bars, ...(lane.alts ?? []).map((a) => a.steps)])
  const found = new Map<string, LanePattern & { score: number }>()
  for (const src of sources) {
    for (const f of smallChanges(src.steps, k.kind)) {
      if (have.has(f.steps) || found.has(f.steps)) continue
      const s = scoreSteps(family, k, f.steps, grid)
      if (!s || s.score < FOUND.minScore) continue
      let id = `found-${f.rule}-${src.id}`
      for (let n = 2; [...found.values()].some((x) => x.id === id); n++) id = `found-${f.rule}${n}-${src.id}`
      found.set(f.steps, { id, steps: f.steps, weight: foundWeight(lane), score: s.score })
    }
  }
  return [...found.values()].sort((a, b) => b.score - a.score).slice(0, FOUND.perLane)
}

// ---------- a scored style ----------

/** A lane's alternatives with score weights (unmasked ones; a masked move keeps its data odds) and its found variations. */
function scoredLane(family: string, k: LaneKind, lane: Lane, grid: number): Lane {
  if (lane.real || !lane.alts?.length) return lane
  const alts = lane.alts.map((a) => {
    if (a.weight <= 0 || a.weight >= 9 || a.mask) return a
    const s = scoreSteps(family, k, a.steps, grid)
    // 9 means "always" to the pick: a score weight stops at 8.
    return s ? { ...a, weight: Math.max(1, Math.min(8, Math.round(s.score))) } : a
  })
  return { ...lane, alts: [...alts, ...foundFor(family, k, lane, grid).map(({ score: _s, ...p }) => p)] }
}

function scoredPart(family: string, p: PartLanes, grid: number): PartLanes {
  return {
    ...p,
    drums: Object.fromEntries(Object.entries(p.drums).map(([piece, l]) => [piece, scoredLane(family, { kind: 'drum', piece }, l as Lane, grid)])),
    bass: p.bass ? { ...p.bass, lane: scoredLane(family, { kind: 'bass' }, p.bass.lane, grid) } : undefined,
    chords: p.chords.map((c) => ({ ...c, lane: scoredLane(family, { kind: 'chords' }, c.lane, grid) })),
  }
}

/**
 * A style with score weights and found variations on its verse and chorus (and C, D), drawing
 * with variety (a pattern tires for a while after it played).
 */
export function scoredStyle(style: FunStyle): FunStyle {
  const family = profileFamily(style.id)
  const grid = style.grid ?? 4
  const { verse, chorus, c, d } = style.parts
  return {
    ...style,
    variety: true,
    parts: {
      ...style.parts,
      verse: scoredPart(family, verse, grid),
      chorus: scoredPart(family, chorus, grid),
      ...(c ? { c: scoredPart(family, c, grid) } : {}),
      ...(d ? { d: scoredPart(family, d, grid) } : {}),
    },
  }
}
