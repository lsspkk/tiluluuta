/**
 * Where a dragged block lands in the wrapped row of form blocks. Pure geometry, no DOM: the
 * caller passes the blocks' rectangles, measured when the drag starts.
 */
export interface Box {
  left: number
  top: number
  right: number
  bottom: number
}

/**
 * The gap (0 = before the first block, boxes.length = after the last) nearest to the point, or
 * null when the point is outside `area` (the form's frame): letting go there does nothing.
 * The nearest block decides: left of its middle means before it, right of it means after it.
 */
export function dropGap(boxes: Box[], area: Box, x: number, y: number): number | null {
  if (x < area.left || x > area.right || y < area.top || y > area.bottom) return null
  if (boxes.length === 0) return 0
  let best = 0
  let bestDistance = Infinity
  boxes.forEach((b, i) => {
    // Rows first: a block on the finger's row beats a closer-looking one on the next row.
    const dy = y < b.top ? b.top - y : y > b.bottom ? y - b.bottom : 0
    const dx = x < b.left ? b.left - x : x > b.right ? x - b.right : 0
    const distance = dy * 4 + dx
    if (distance < bestDistance) {
      bestDistance = distance
      best = i
    }
  })
  const b = boxes[best]
  return x < (b.left + b.right) / 2 ? best : best + 1
}
