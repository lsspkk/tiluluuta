/**
 * Extra chords inside a chord's span from harmony.yaml: inversions that walk the bass (C → G/B →
 * Am), passing chords on the last beat (E7 → Am), borrowed colours (F → Fm → C). The child's chords
 * stay; a rule splits the span before the change into segments. Pure.
 */
import type { Key } from '../key'
import { BOOK, pc, toneInterval, type BookChord, type ChordSpec, type HarmonyRule } from './book'
import { changeName, chordOfNumeral, degreeName } from './degrees'

export interface Segment {
  /** The 16th of the bar where the segment starts (0, 8 or 12). */
  step: number
  chord: BookChord
  /** The bass's pitch class: the root, or the inversion's 3rd, 5th or 7th. */
  bass: number
}

/** Rules that split a span, by id, from every harmony section. */
export const HARMONY_RULES: Record<string, HarmonyRule> = {
  ...BOOK.harmony.inversions.rules,
  ...BOOK.harmony['passing-chords'].rules,
  ...BOOK.harmony.borrowed.rules,
}

const AT: Record<string, number> = { 'first-half': 0, 'second-half': 8, 'beat-3': 8, 'last-beat': 12, 'beat-4': 12 }

function segment(spec: ChordSpec, to: BookChord, key: Key, sameRootKind?: BookChord): Segment {
  const chord = sameRootKind ?? chordOfNumeral(spec.chord, key, to, spec.kind)
  return { step: AT[spec.at] ?? 8, chord, bass: pc(chord.root + (spec.bass != null ? toneInterval(chord.kind, spec.bass) : 0)) }
}

/**
 * The segments of the span of `from` before `to` under rule `id`, or null when the rule doesn't
 * fit this change. The first segment is `from` itself on the bar's first 16th. `first-half-of-V`
 * (the cadential C/G) is not a split of this span and gives null here.
 */
export function segmentsFor(id: string, from: BookChord, to: BookChord, key: Key): Segment[] | null {
  const rule = HARMONY_RULES[id]
  if (!rule) throw new Error(`theory book: no harmony rule '${id}'`)
  if (rule.when?.change && rule.when.change !== changeName(from, to, key)) return null
  if (Array.isArray(rule.when?.next) && !rule.when.next.some((n) => n.toLowerCase() === degreeName(to, key).toLowerCase())) return null
  const own: Segment = { step: 0, chord: from, bass: from.root }
  if (rule.replace) {
    const r = rule.replace
    if (!(r.at in AT)) return null
    // A replace on the same degree keeps the root and may change the kind (IV → iv).
    const same = chordOfNumeral(r.chord, key, to).root === from.root ? { root: from.root, kind: r.kind ?? from.kind } : undefined
    return [own, segment(r, to, key, same)]
  }
  const inserts = rule.insert ? (Array.isArray(rule.insert) ? rule.insert : [rule.insert]) : []
  if (!inserts.length || inserts.some((s) => !(s.at in AT))) return null
  return [own, ...inserts.map((s) => segment(s, to, key))].sort((a, b) => a.step - b.step)
}
