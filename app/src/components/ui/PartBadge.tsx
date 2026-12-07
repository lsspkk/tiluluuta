import type { PartId } from '../../lib/song/song'
import { PART_COLORS, PART_LABELS } from '../../lib/song/song'

interface PartBadgeProps {
  part: PartId
}

/**
 * A part's rehearsal mark on the chord sheet: a small pad in the part's colour, made slightly
 * glassy with a gentle gradient on its top half, crisp edges and corners, nothing moving
 * (ux-patterns §3 Part badge).
 */
export function PartBadge({ part }: PartBadgeProps) {
  const label = PART_LABELS[part]
  return (
    <span
      className={`relative inline-flex h-7 min-w-7 items-center justify-center overflow-hidden rounded px-1 leading-none font-bold whitespace-nowrap ${
        label.length > 1 ? 'text-[11px]' : 'text-base'
      } ${PART_COLORS[part]}`}
    >
      <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-linear-to-b from-white/20 to-transparent" />
      <span className="relative">{label}</span>
    </span>
  )
}
