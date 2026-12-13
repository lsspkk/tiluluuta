/**
 * A part's band patterns (the style studio, Task 86, ux-patterns §4 Tyylistudio): each one card per
 * instrument with how often it plays; plus patterns made for one chord change. Turned into the
 * lanes' edits the arranger plays (lib/styles/pick.ts drawBand). Pure.
 */
import type { FunStyle, LanePattern } from '../styles/fun'
import type { LaneEdit, PartName } from '../styles/funEdits'
import { lanesOf } from '../styles/funEdits'
import type { Step } from '../styles/pick'
import type { Lane } from '../styles/fun'
import type { AnyLead } from '../theory/voicing'
import type { Candidate, Slot } from './generate'

/** Lane key → the chosen candidate's id (`bar0` the lane's own pattern). */
export type Choice = Record<string, string>

export interface BandPattern {
  id: string
  /** Shown as "Kuvio n". */
  n: number
  /** 0–9, how often it is drawn (the lab's scale). */
  weight: number
  lanes: Choice
}

export interface PartWork {
  patterns: BandPattern[]
  /** Patterns made for one chord change (bass and chords). */
  changes: Partial<Record<Step, Choice>>
}
/** `<style>/<part>` → the part's work. */
export type Work = Record<string, PartWork>

export const partKey = (styleId: string, part: PartName) => `${styleId}/${part}`
export const NO_WORK: PartWork = { patterns: [], changes: {} }
export const NEW_WEIGHT = 5
/** Ids of the lane patterns the studio writes; anything else in a lane is someone else's. */
const STUDIO_ID = /^(band|chg|gen)\./

/** Saves a selection as a new pattern, or over `editing`. */
export function savePattern(w: PartWork, lanes: Choice, editing: string | null): PartWork {
  if (editing) return { ...w, patterns: w.patterns.map((p) => (p.id === editing ? { ...p, lanes } : p)) }
  const n = Math.max(0, ...w.patterns.map((p) => p.n)) + 1
  return { ...w, patterns: [...w.patterns, { id: `k${n}`, n, weight: NEW_WEIGHT, lanes }] }
}

export const removePattern = (w: PartWork, id: string): PartWork => ({ ...w, patterns: w.patterns.filter((p) => p.id !== id) })
export const setPatternWeight = (w: PartWork, id: string, weight: number): PartWork => ({ ...w, patterns: w.patterns.map((p) => (p.id === id ? { ...p, weight } : p)) })
export const saveChange = (w: PartWork, step: Step, lanes: Choice): PartWork => ({ ...w, changes: { ...w.changes, [step]: lanes } })
export function clearChange(w: PartWork, step: Step): PartWork {
  const { [step]: _gone, ...changes } = w.changes
  return { ...w, changes }
}

/** How often a pattern plays, in percent, as the lab computes it: nines share evenly, else by weight. */
export function shareOfPattern(w: PartWork, id: string): number {
  const p = w.patterns.find((x) => x.id === id)
  if (!p || p.weight <= 0) return 0
  const all = w.patterns.map((x) => x.weight).filter((x) => x > 0)
  const nines = all.filter((x) => x >= 9).length
  if (nines) return p.weight >= 9 ? Math.round(100 / nines) : 0
  return Math.round((100 * p.weight) / all.reduce((a, b) => a + b, 0))
}

/** A card edited by hand on its strip: its steps (and a chord card's voicing) are in its id, so a choice keeps them. */
export const EDIT = 'edit:'
const LEAD = '|'

/** The id of an edited card: `edit:<steps>` or `edit:<steps>|<lead>`. */
export const editId = (steps: string, lead?: string) => EDIT + steps + (lead ? LEAD + lead : '')

/** The card with this id: one of the slot's, or an edited one. */
export function candidateOf(slot: Slot | undefined, id: string): Candidate | undefined {
  const c = slot?.candidates.find((k) => k.id === id)
  if (c || !id.startsWith(EDIT)) return c
  const [steps, lead] = id.slice(EDIT.length).split(LEAD)
  return { id, group: 'edit', rule: 'edit', steps, pattern: { id, steps, weight: 5, ...(lead ? { lead: lead as AnyLead } : {}) } }
}

/**
 * Adds or removes the hit on step `k`. A drum hit takes the letter the lane's own bar has there,
 * else the most common one in the steps, else the lane's first. A bass or chord hit only changes
 * the rhythm: it repeats the note or chord sound that sounds at that step (the hit before it,
 * else the first after it).
 */
export function toggleStep(steps: string, k: number, lane: Lane, kind: 'drum' | 'bass' | 'chord' = 'drum'): string {
  const s = steps.padEnd(16, '.').split('')
  if (s[k] !== '.') s[k] = '.'
  else if (kind !== 'drum') {
    const before = s.slice(0, k).reverse().find((ch) => ch !== '.')
    const after = s.slice(k + 1).find((ch) => ch !== '.')
    s[k] = before ?? after ?? lane.bars[0]?.split('').find((ch) => ch !== '.') ?? Object.keys(lane.vel)[0] ?? 'x'
  } else {
    const own = lane.bars[0]?.[k]
    const count = new Map<string, number>()
    for (const ch of s) if (ch !== '.') count.set(ch, (count.get(ch) ?? 0) + 1)
    const common = [...count].sort((a, b) => b[1] - a[1])[0]?.[0]
    s[k] = own && own !== '.' ? own : (common ?? Object.keys(lane.vel)[0] ?? 'x')
  }
  return s.join('')
}

const patternOf = (slot: Slot | undefined, id: string, laneBar: string): Pick<LanePattern, 'steps' | 'lead'> => {
  const c = candidateOf(slot, id)
  return c?.pattern ? { steps: c.pattern.steps, ...(c.pattern.lead ? { lead: c.pattern.lead } : {}) } : { steps: c?.steps ?? laneBar }
}

/**
 * The lane edits of one part: for every lane that has studio slots, the lane as `device` plays it
 * without the studio's earlier patterns, then one pattern per band pattern (tagged, drawn per
 * phrase) and one per chord change (weight 9 on its change). A lane in band patterns has its own
 * bars off; without band patterns it is back at the style's own weight (`base`).
 */
export function partEdits(base: FunStyle, device: FunStyle, part: PartName, slots: Slot[], w: PartWork): Record<string, LaneEdit> {
  const out: Record<string, LaneEdit> = {}
  const own = lanesOf(base.parts[part])
  for (const ref of lanesOf(device.parts[part])) {
    const mine = slots.filter((s) => s.lane.key === ref.key)
    if (!mine.length) continue
    const groove = mine.find((s) => s.kind === 'groove')
    const bar = ref.lane.bars[0] ?? ''
    const alts: LanePattern[] = (ref.lane.alts ?? []).filter((a) => !STUDIO_ID.test(a.id))
    if (groove) for (const p of w.patterns) alts.push({ id: `band.${p.id}`, weight: 5, band: p.id, bandWeight: p.weight, ...patternOf(groove, p.lanes[ref.key] ?? 'bar0', bar) })
    for (const [step, choice] of Object.entries(w.changes) as [Step, Choice][]) {
      const id = choice[ref.key]
      if (!id) continue
      const slot = mine.find((s) => s.kind === 'change' && s.step === step)
      alts.push({ id: `chg.${step}`, weight: 9, mask: { steps: [step] }, ...patternOf(slot, id, bar) })
    }
    const ownWeight = own.find((l) => l.key === ref.key)?.lane.weight
    out[ref.key] = { bars: ref.lane.bars, weight: groove && w.patterns.length ? 0 : ownWeight, alts, ...(ref.lane.gain ? { gain: ref.lane.gain } : {}) }
  }
  return out
}

/** Cards per roll (the user's call 2026-12-11: eight to choose from after each click). */
export const ROLL = 8

/**
 * The next ones to show (`ROLL` of them): those shown fewest times first, ties in a seeded random
 * order; the ones on the table now go last, so a roll brings others while there are others. `keep`
 * (the chosen card) stays in its place.
 */
export function roll(ids: string[], shownCount: Record<string, number>, onTable: string[], seed: number, keep: string[] = []): string[] {
  let x = seed || 1
  const rnd = () => (x = (x * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff
  const fresh = ids
    .filter((id) => !keep.includes(id))
    .map((id) => ({ id, now: onTable.includes(id) ? 1 : 0, n: shownCount[id] ?? 0, r: rnd() }))
    .sort((a, b) => a.now - b.now || a.n - b.n || a.r - b.r)
    .map((o) => o.id)
  // The kept cards stay where they are; the others are replaced in order.
  const size = Math.min(ROLL, ids.length)
  const table = onTable.length ? onTable.slice(0, size) : []
  const out = table.map((id) => (keep.includes(id) ? id : (fresh.shift() ?? id)))
  while (out.length < size && fresh.length) out.push(fresh.shift()!)
  return out
}
