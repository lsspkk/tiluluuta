import type { PartId } from '../../lib/song/song'
import { PART_COLORS, PART_LABELS } from '../../lib/song/song'

interface PartBadgeProps {
  part: PartId
}

/**
 * A part's rehearsal mark on the chord sheet: a narrow pad in the part's colour, as tall as the
 * row, so the bars get the width; a long name (Intro) reads upwards (ux-patterns §3 Part badge).
 */
export function PartBadge({ part }: PartBadgeProps) {
  const label = PART_LABELS[part]
  return (
    <span className={`relative flex h-8 w-[18px] items-center justify-center overflow-hidden rounded leading-none font-bold whitespace-nowrap ${PART_COLORS[part]}`}>
      <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-linear-to-b from-white/20 to-transparent" />
      <span className={`relative ${label.length > 1 ? 'font-chord rotate-180 text-xs [font-stretch:75%] [writing-mode:vertical-rl]' : 'text-sm'}`}>{label}</span>
    </span>
  )
}
