/**
 * Editing the song's form (the order of the parts) on Kappale: insert, move, copy and remove a
 * block, and the song's length. Pure, no React. Each edit returns the new form and the index of
 * the block that is selected after it.
 */
import type { PartId, Song } from './song'
import { meterOf } from './song'

export interface FormEdit {
  form: PartId[]
  selected: number | null
}

/** Puts `part` right after block `after` (null = at the end) and selects it. */
export function insertBlock(form: PartId[], after: number | null, part: PartId): FormEdit {
  const at = after === null ? form.length : after + 1
  return { form: [...form.slice(0, at), part, ...form.slice(at)], selected: at }
}

/**
 * Moves block `from` to the gap `gap` (0 = before the first block, form.length = after the last),
 * counted in the form as it was before the move; it stays selected (drag and drop).
 */
export function moveBlockTo(form: PartId[], from: number, gap: number): FormEdit {
  const to = gap > from ? gap - 1 : gap
  if (to === from) return { form, selected: from }
  const next = form.filter((_, i) => i !== from)
  next.splice(to, 0, form[from])
  return { form: next, selected: to }
}

/** Puts `part` into gap `gap` (drag and drop from the add row) and selects it. */
export function insertBlockAt(form: PartId[], gap: number, part: PartId): FormEdit {
  return { form: [...form.slice(0, gap), part, ...form.slice(gap)], selected: gap }
}

/** A copy of block `index` right after it, selected (A becomes A A). */
export function copyBlock(form: PartId[], index: number): FormEdit {
  return insertBlock(form, index, form[index])
}

/** Removes block `index`; the block before it (or the new first one) is selected. */
export function removeBlock(form: PartId[], index: number): FormEdit {
  const next = form.filter((_, i) => i !== index)
  return { form: next, selected: next.length ? Math.max(0, index - 1) : null }
}

/** The song's length: bars in the whole form, and seconds at its tempo (no count-in). */
export function songLength(song: Song): { bars: number; seconds: number } {
  const bars = song.form.reduce((sum, p) => sum + song.parts[p].length, 0)
  return { bars, seconds: Math.round((bars * meterOf(song) * 60) / song.bpm) }
}

/** "1:35" */
export function minutes(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}
