import { useRef } from 'react'
import type { PointerEvent } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { FamilyId } from '../../lib/styles/families'
import { fill, T } from '../../lib/texts/fi'
import { Art } from './Art'

/** A horizontal drag this long (px) switches the group and is not a tap. */
const SWIPE = 40

interface Props {
  /** The lab shown: its id names the picture. */
  id: string
  name: string
  family: FamilyId
  /** Which group of how many, counted from 0. */
  index: number
  count: number
  onMove: (step: -1 | 1) => void
  onOpen: () => void
}

/** The lab name's lettering per group, from its banner's palette: fill, outline, shadow (literal classes for Tailwind). */
const LETTERING: Record<FamilyId, string> = {
  tanssi: 'text-[#22d3ee] [-webkit-text-stroke:6px_#2e1065] [text-shadow:3px_3px_0_#f472b6]',
  pop: 'text-[#18393c] [-webkit-text-stroke:6px_#fbf1d6] [text-shadow:3px_3px_0_#e76f51]',
  jazz: 'text-[#fde68a] [-webkit-text-stroke:6px_#0f172a] [text-shadow:3px_3px_0_#0f172a]',
  folk: 'text-[#c1272d] [-webkit-text-stroke:6px_#f7efdc] [text-shadow:3px_3px_0_#1c1a17]',
  chill: 'text-[#fff7ed] [-webkit-text-stroke:6px_#3b2417] [text-shadow:3px_3px_0_#f97316]',
}

const ARROW =
  'absolute top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-ink shadow-md backdrop-blur-sm active:scale-95'

/** The group's lab banner, and the switcher between the groups: arrows, swipe, a counter (ux-patterns § Tyyli). */
export function LabSwitcher({ id, name, family, index, count, onMove, onOpen }: Props) {
  const start = useRef<number | null>(null)
  const swiped = useRef(false)
  const down = (e: PointerEvent) => {
    start.current = e.clientX
    swiped.current = false
  }
  const up = (e: PointerEvent) => {
    if (start.current === null) return
    const dx = e.clientX - start.current
    start.current = null
    if (Math.abs(dx) < SWIPE) return
    swiped.current = true
    onMove(dx < 0 ? 1 : -1)
  }
  return (
    <div className="relative aspect-[3/1] w-full touch-pan-y overflow-hidden rounded-2xl" onPointerDown={down} onPointerUp={up} onPointerCancel={() => (start.current = null)}>
      <button
        type="button"
        onClick={() => (swiped.current ? (swiped.current = false) : onOpen())}
        className="absolute inset-0 block text-left active:scale-[0.99]"
      >
        <Art key={id} id={id} family={family} />
        <span className="absolute inset-y-0 left-14 flex items-center">
          <span className={`font-display-fun text-3xl leading-none font-extrabold [paint-order:stroke_fill] ${LETTERING[family]}`}>{name}</span>
        </span>
        <span className="absolute right-2 bottom-2 rounded-full bg-black/40 px-2 py-0.5 text-xs text-white tabular-nums">
          {fill(T.tyyli.groupOf, { n: index + 1, total: count })}
        </span>
      </button>
      <button type="button" aria-label={T.tyyli.prevGroup} onClick={() => onMove(-1)} className={`${ARROW} left-2`}>
        <ChevronLeft size={24} aria-hidden />
      </button>
      <button type="button" aria-label={T.tyyli.nextGroup} onClick={() => onMove(1)} className={`${ARROW} right-2`}>
        <ChevronRight size={24} aria-hidden />
      </button>
    </div>
  )
}
