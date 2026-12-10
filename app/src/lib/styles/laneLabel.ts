import type { LaneRef } from './funEdits'
import { T } from '../texts/fi'

/** A lane's name for the screen: the drum or the instrument, numbered when two lanes share it. */
export function laneLabel(ref: LaneRef, all: LaneRef[]): string {
  const names: Record<string, string> = ref.kind === 'drum' ? T.paja.drums : T.paja.instruments
  const base = names[ref.name] ?? ref.name
  const twins = all.filter((r) => r.kind === ref.kind && r.name === ref.name)
  return twins.length > 1 ? `${base} ${twins.findIndex((r) => r.key === ref.key) + 1}` : base
}
