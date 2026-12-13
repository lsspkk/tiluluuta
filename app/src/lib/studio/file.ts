/**
 * The studio's export file (ux-patterns §4 Tyylistudio): every part's band patterns and chord-change
 * patterns, and the style edits they make, in one JSON. `edits` is the fun-edits.json format (lane
 * letters: scale degrees and roles relative to the chord, so one pattern fits every key). Pure.
 */
import type { FunEdits } from '../styles/funEdits'
import { mergeEdits } from '../styles/funEdits'
import type { Work } from './bands'

export const FORMAT = 'tiluluuta-styles'

export interface StudioFile {
  format: typeof FORMAT
  version: 2
  work: Work
  edits: FunEdits
}

export function toFile(work: Work, edits: FunEdits): string {
  const file: StudioFile = { format: FORMAT, version: 2, work, edits }
  return `${JSON.stringify(file, null, 2)}\n`
}

/** Reads a file; null when it is not ours (or an older version). */
export function fromFile(text: string): StudioFile | null {
  try {
    const f = JSON.parse(text) as Partial<StudioFile>
    return f.format === FORMAT && f.version === 2 && f.work && f.edits ? (f as StudioFile) : null
  } catch {
    return null
  }
}

/** The file over this device's work and edits: what the file has wins, the rest stays. */
export function mergeFile(work: Work, edits: FunEdits, file: StudioFile): { work: Work; edits: FunEdits } {
  return { work: { ...work, ...file.work }, edits: mergeEdits(edits, file.edits) }
}
