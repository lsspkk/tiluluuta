import { useEffect, useRef } from 'react'
import type { MouseEvent, PointerEvent } from 'react'

const HOLD_MS = 450
/** A finger that moved this far is scrolling. */
const MOVED_PX = 10

/** Handlers for a long press on one of many targets; the click that follows a long press is swallowed. */
export function useLongPress(onLongPress: ((target: number) => void) | undefined) {
  const timer = useRef<number | undefined>(undefined)
  const from = useRef({ x: 0, y: 0 })
  const fired = useRef(false)
  const stop = () => clearTimeout(timer.current)
  useEffect(() => stop, [])

  return (target: number) => ({
    onPointerDown: (e: PointerEvent) => {
      fired.current = false
      stop()
      if (!onLongPress || !e.isPrimary) return
      from.current = { x: e.clientX, y: e.clientY }
      timer.current = window.setTimeout(() => {
        fired.current = true
        onLongPress(target)
      }, HOLD_MS)
    },
    onPointerMove: (e: PointerEvent) => {
      if (Math.hypot(e.clientX - from.current.x, e.clientY - from.current.y) > MOVED_PX) stop()
    },
    onPointerUp: stop,
    onPointerCancel: stop,
    onPointerLeave: stop,
    // Android opens a menu on a long press.
    onContextMenu: (e: MouseEvent) => e.preventDefault(),
    onClickCapture: (e: MouseEvent) => {
      if (!fired.current) return
      fired.current = false
      e.preventDefault()
      e.stopPropagation()
    },
  })
}
