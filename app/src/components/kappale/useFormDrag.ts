import { useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import type { PartId } from '../../lib/song/song'
import type { Box } from './dropGap'
import { dropGap } from './dropGap'

/** What is being dragged: a block already in the form, or a new part from the add row. */
export type DragSource = { kind: 'block'; index: number } | { kind: 'new'; part: PartId }

export interface DragState {
  source: DragSource
  /** Where it would land now; null = outside the form (letting go does nothing). */
  gap: number | null
}

/** A drag starts after this many pixels, so a tap stays a tap. */
const START_PX = 8
/** The form's frame counts as "inside" a little beyond its edges, for a thumb. */
const SLACK_PX = 24
/** Near the top or bottom of the screen the page scrolls by this much per move. */
const EDGE_PX = 72
const SCROLL_STEP = 12

interface Pending {
  source: DragSource
  x: number
  y: number
  started: boolean
}

/**
 * Drag and drop on Kappale with pointer events (touch and mouse alike; ux-patterns §4 Kappale).
 * Put `areaRef` on the form's grid and `data-block` on each tile in it; put `ghostRef` on the
 * element that follows the finger (moved imperatively, so a drag doesn't re-render per pixel).
 * `bind(source, onTap)` gives a draggable element its handlers; a plain tap calls `onTap`.
 */
export function useFormDrag(onDrop: (source: DragSource, gap: number) => void) {
  const areaRef = useRef<HTMLDivElement>(null)
  const ghostRef = useRef<HTMLDivElement>(null)
  const pending = useRef<Pending | null>(null)
  /** When the last drag ended: the click a browser may send right after it is not a tap. */
  const dragEndedAt = useRef(0)
  const [drag, setDrag] = useState<DragState | null>(null)

  const moveGhost = (x: number, y: number) => {
    if (ghostRef.current) ghostRef.current.style.transform = `translate(${x}px, ${y}px)`
  }

  function measure(): { boxes: Box[]; area: Box } {
    const frame = areaRef.current
    const r = frame?.getBoundingClientRect()
    const area = r
      ? { left: r.left - SLACK_PX, top: r.top - SLACK_PX, right: r.right + SLACK_PX, bottom: r.bottom + SLACK_PX }
      : { left: 0, top: 0, right: 0, bottom: 0 }
    const boxes = [...(frame?.querySelectorAll('[data-block]') ?? [])].map((el) => {
      const b = el.getBoundingClientRect()
      return { left: b.left, top: b.top, right: b.right, bottom: b.bottom }
    })
    return { boxes, area }
  }

  function bind(source: DragSource, onTap: () => void) {
    return {
      onPointerDown: (e: ReactPointerEvent<HTMLElement>) => {
        if (e.button !== 0) return
        e.currentTarget.setPointerCapture(e.pointerId)
        pending.current = { source, x: e.clientX, y: e.clientY, started: false }
      },
      onPointerMove: (e: ReactPointerEvent<HTMLElement>) => {
        const p = pending.current
        if (!p) return
        if (!p.started) {
          if (Math.hypot(e.clientX - p.x, e.clientY - p.y) < START_PX) return
          p.started = true
        }
        moveGhost(e.clientX, e.clientY)
        if (e.clientY < EDGE_PX) window.scrollBy(0, -SCROLL_STEP)
        else if (e.clientY > window.innerHeight - EDGE_PX) window.scrollBy(0, SCROLL_STEP)
        // Measured on every move: the page may scroll, and the insertion bar shifts no tile.
        const { boxes, area } = measure()
        const gap = dropGap(boxes, area, e.clientX, e.clientY)
        setDrag((d) => (d && d.gap === gap ? d : { source: p.source, gap }))
      },
      onPointerUp: (e: ReactPointerEvent<HTMLElement>) => {
        const p = pending.current
        pending.current = null
        if (!p?.started) return
        dragEndedAt.current = Date.now()
        setDrag(null)
        const { boxes, area } = measure()
        const gap = dropGap(boxes, area, e.clientX, e.clientY)
        if (gap !== null) onDrop(p.source, gap)
      },
      onPointerCancel: () => {
        pending.current = null
        setDrag(null)
      },
      onClick: () => {
        if (Date.now() - dragEndedAt.current < 400) return
        onTap()
      },
    }
  }

  return { areaRef, ghostRef, drag, bind }
}
