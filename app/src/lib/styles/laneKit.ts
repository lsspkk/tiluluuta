/**
 * Small helpers for writing lane styles (lib/styles/fun.ts explains the letters): a lane, a lane
 * with alternatives, the voice-leading weights, and the frame parts (intro, ending) most styles
 * share. Pure.
 */
import type { BassLane, ChordLane, FunDrum, Lane, LanePattern, PartLanes } from './fun'

/** Voice-leading leads into a change and their default weights (lib/theory/voicing.ts). */
export const LEADS = { near: 3, common: 2, contrary: 3, up: 1, down: 1 }

export const lane = (vel: Record<string, number>, ...bars: string[]): Lane => ({ bars, vel })
export const withAlts = (l: Lane, alts: LanePattern[], weight?: number): Lane => ({ ...l, alts, ...(weight ? { weight } : {}) })

/** The held ending: a kick and a crash (or `extra`), the bass and the chords ring for `len` beats. */
export function endingPart(kick: FunDrum | null, crash: FunDrum | null, bass: BassLane | undefined, chords: ChordLane[], len = 3, extra: PartLanes['drums'] = {}): PartLanes {
  return {
    drums: { ...(kick ? { [kick]: lane({ x: 100 }, 'x') } : {}), ...(crash ? { [crash]: lane({ c: 90 }, 'c') } : {}), ...extra },
    // The held root alone: no articulation or accents of the part it came from.
    bass: bass ? { inst: bass.inst, lane: lane({ 1: 100 }, '1'), len } : undefined,
    chords: chords.map((c) => ({ ...c, lane: lane({ x: 80 }, 'x'), len })),
    pump: 0,
  }
}

/** A soft intro from a part: its drums without `drop`, the chords quieter, no bass unless kept. */
/**
 * A style's mix set by ear (the listening room's faders, Task 157): dB per instrument on a part's
 * bass, lines and chord lanes, as velocity (the band's loudness goes as velocity^1.5, so a dB change
 * is a velocity factor of 10^(dB/30)). The faders' report gives the dB.
 */
export function withMix(part: PartLanes, db: Record<string, number>): PartLanes {
  const scale = <T extends { inst: string; lane: Lane }>(x: T): T => {
    const d = db[x.inst]
    if (!d) return x
    const f = 10 ** (d / 30)
    return { ...x, lane: { ...x.lane, vel: Object.fromEntries(Object.entries(x.lane.vel).map(([k, v]) => [k, Math.max(1, Math.round(v * f))])) } }
  }
  return {
    ...part,
    bass: part.bass && scale(part.bass),
    ...(part.lines ? { lines: part.lines.map(scale) } : {}),
    chords: part.chords.map(scale),
  }
}

export function introOf(part: PartLanes, drop: FunDrum[] = [], keepBass = true, scale = 0.8): PartLanes {
  const drums = Object.fromEntries(Object.entries(part.drums).filter(([d]) => !drop.includes(d as FunDrum))) as PartLanes['drums']
  const soft = (l: Lane): Lane => ({ ...l, vel: Object.fromEntries(Object.entries(l.vel).map(([k, v]) => [k, Math.round(v * scale)])) })
  return {
    drums: Object.fromEntries(Object.entries(drums).map(([d, l]) => [d, soft(l as Lane)])) as PartLanes['drums'],
    bass: keepBass && part.bass ? { ...part.bass, lane: soft(part.bass.lane) } : undefined,
    chords: part.chords.map((c) => ({ ...c, lane: soft(c.lane) })),
    pump: part.pump,
  }
}
