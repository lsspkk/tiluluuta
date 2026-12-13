/**
 * Edits to the dance styles' lanes (Task 61, the pattern workbench): per style, part and lane, new
 * bars, a weight and alternatives (lib/styles/fun.ts, LanePattern). The repo's edits live in
 * fun-edits.json (the workbench's export); the device's own on top of them (stores/workbenchStore).
 * Pure.
 */
import type { FunStyle, Lane, LanePattern, PartLanes } from './fun'

export type PartName = keyof FunStyle['parts']

export interface LaneEdit {
  bars?: string[]
  weight?: number
  alts?: LanePattern[]
  /** Volume in dB (the style studio). */
  gain?: number
}

/** Lane key → edit. Keys: `drums.<drum>`, `bass`, `chords.<index>`. */
export type PartEdits = Record<string, LaneEdit>
export type StyleEdits = Partial<Record<PartName, PartEdits>>
export type FunEdits = Partial<Record<FunStyle['id'], StyleEdits>>

export interface LaneRef {
  key: string
  kind: 'drum' | 'bass' | 'chord'
  /** The drum or the instrument. */
  name: string
  lane: Lane
}

/** The lanes of a part, in display order: drums, bass, chords (none for a style without that part). */
export function lanesOf(part: PartLanes | undefined): LaneRef[] {
  if (!part) return []
  return [
    ...Object.entries(part.drums).map(([name, lane]) => ({ key: `drums.${name}`, kind: 'drum' as const, name, lane: lane! })),
    ...(part.bass ? [{ key: 'bass', kind: 'bass' as const, name: part.bass.inst, lane: part.bass.lane }] : []),
    ...part.chords.map((c, i) => ({ key: `chords.${i}`, kind: 'chord' as const, name: c.inst, lane: c.lane })),
  ]
}

/**
 * The style's alternatives with the edited ones in their place (by id), then the edit's own new
 * ones; an edited move pattern (`…@…`) the style no longer has is dropped, so the style's newer
 * patterns show up next to the device's saved weights.
 */
export function mergeAlts(base: LanePattern[], edited: LanePattern[]): LanePattern[] {
  const ids = new Set(base.map((a) => a.id))
  return [...base.map((a) => edited.find((e) => e.id === a.id) ?? a), ...edited.filter((e) => !ids.has(e.id) && !e.id.includes('@'))]
}

function editPart(part: PartLanes, edits: PartEdits): PartLanes {
  const lane = (key: string, l: Lane): Lane => {
    const e = edits[key]
    if (!e) return l
    return e.alts ? { ...l, ...e, alts: mergeAlts(l.alts ?? [], e.alts) } : { ...l, ...e }
  }
  return {
    ...part,
    drums: Object.fromEntries(Object.entries(part.drums).map(([name, l]) => [name, lane(`drums.${name}`, l!)])),
    bass: part.bass ? { ...part.bass, lane: lane('bass', part.bass.lane) } : undefined,
    chords: part.chords.map((c, i) => ({ ...c, lane: lane(`chords.${i}`, c.lane) })),
  }
}

/** The style with its edits; untouched parts and lanes are the same objects. */
export function withEdits(style: FunStyle, edits: StyleEdits | undefined): FunStyle {
  if (!edits) return style
  const parts = { ...style.parts }
  for (const [name, partEdits] of Object.entries(edits) as [PartName, PartEdits][]) {
    if (parts[name] && partEdits) parts[name] = editPart(parts[name], partEdits)
  }
  return { ...style, parts }
}

/** `over`'s lane edits replace `base`'s, lane by lane. */
export function mergeEdits(base: FunEdits, over: FunEdits): FunEdits {
  const out: FunEdits = structuredClone(base)
  for (const [id, styleEdits] of Object.entries(over) as [FunStyle['id'], StyleEdits][]) {
    const target = (out[id] ??= {})
    for (const [part, laneEdits] of Object.entries(styleEdits) as [PartName, PartEdits][]) {
      target[part] = { ...(target[part] ?? {}), ...laneEdits }
    }
  }
  return out
}

/** A pattern of a lane as the workbench lists it: the lane's own bars ("bar0" …) and its alternatives. */
export interface PatternRef {
  id: string
  steps: string
  weight: number
  mask?: LanePattern['mask']
  own: boolean
}

export function patternsOf(lane: Lane): PatternRef[] {
  return [
    ...lane.bars.map((steps, i) => ({ id: `bar${i}`, steps, weight: lane.weight ?? 5, own: true })),
    ...(lane.alts ?? []).map((a) => ({ ...a, own: false })),
  ]
}

/** The lane playing only one of its patterns, always (the workbench's loop). */
export function soloPattern(lane: Lane, id: string): Lane {
  const own = /^bar(\d+)$/.exec(id)
  if (own) return { ...lane, bars: [lane.bars[Number(own[1])] ?? lane.bars[0]], alts: undefined }
  const alt = lane.alts?.find((a) => a.id === id)
  return alt ? { ...lane, weight: 0, alts: [{ ...alt, weight: 9, mask: undefined }] } : lane
}
