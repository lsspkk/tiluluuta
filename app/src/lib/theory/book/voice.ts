/**
 * Chord voicing by its top tone (voicing.yaml leads): the ear follows the top notes as a melody,
 * so the lead names the top tone (R, 3, 5, the held common tone, a step, against the bass), and
 * among the close voicings with that top the one nearest the previous chord is played. Tendency
 * tones (the leading tone up, a 7th down by step) cost a voicing that ignores them. Pure, MIDI.
 */
import type { Key } from '../key'
import { BOOK, kindOf, pc, rulesOf, toneInterval, type BookChord, type LeadRule, type TendencyRule } from './book'
import { changeName } from './degrees'

/**
 * Every close voicing (all tones inside one octave) of the chord within the chords' range; `tones`
 * (semitones over the root) replaces the kind's own, for a style that adds its 7th or 9th.
 */
export function closeVoicings(chord: BookChord, tones?: number[]): number[][] {
  const [lo, hi] = BOOK.voicing.spacing.range.chords
  const pcs = [...new Set((tones ?? kindOf(chord.kind).tones).map((t) => pc(chord.root + t)))]
  const out: number[][] = []
  for (let b = 0; b < pcs.length; b++) {
    const order = [...pcs.slice(b), ...pcs.slice(0, b)]
    for (let bottom = lo + pc(order[0] - lo); bottom <= hi; bottom += 12) {
      const v = [bottom]
      for (const p of order.slice(1)) v.push(v.at(-1)! + (pc(p - v.at(-1)!) || 12))
      if (v.at(-1)! <= hi) out.push(v)
    }
  }
  return out
}

/** The first chord of a song: the close voicing whose top is nearest G4. */
export function firstVoicing(chord: BookChord): number[] {
  return closeVoicings(chord).reduce((a, b) => (Math.abs(a.at(-1)! - 67) <= Math.abs(b.at(-1)! - 67) ? a : b))
}

const movement = (v: number[], prev: number[]) => v.reduce((s, n) => s + Math.min(...prev.map((p) => Math.abs(n - p))), 0)

/** Where the tendency tones of the previous chord want to go, for this change. */
function tendencyGoals(prev: number[], prevChord: BookChord, chord: BookChord, key: Key): { goal: number[]; strength: number }[] {
  const change = changeName(prevChord, chord, key)
  const chordPcs = kindOf(chord.kind).tones.map((t) => pc(chord.root + t))
  const out: { goal: number[]; strength: number }[] = []
  for (const t of Object.values(rulesOf<TendencyRule>(BOOK.voicing.tendency))) {
    const when = t.when?.change
    if (when && !(Array.isArray(when) ? when : [when]).includes(change)) continue
    const tonePc =
      t.tone === 'key.7' ? pc(key.tonic - 1)
      : t.tone === 'V.b7' ? pc(prevChord.root + 10)
      : t.tone === 'chord.7' ? (() => { const k = kindOf(prevChord.kind); const i = k.names.findIndex((n) => /7$/.test(String(n))); return i < 0 ? null : pc(prevChord.root + k.tones[i]) })()
      : null
    if (tonePc == null || pc(chord.root - prevChord.root) === 0) continue
    for (const n of prev.filter((x) => pc(x) === tonePc)) {
      const steps = t.step ? [t.step] : [-1, -2]
      const goal = steps.map((s) => n + s).filter((g) => chordPcs.includes(pc(g)))
      if (goal.length) out.push({ goal, strength: t.strength })
    }
  }
  return out
}

/**
 * The voicing of `chord` after `prev` by the lead `leadId` (voicing.yaml leads). `bass` is the
 * bass's move into the chord (for contrary motion); `prevChord` and `key` switch the tendency tones
 * on. A lead with no voicing to offer falls back to the nearest one.
 */
export function voiceByTop(
  chord: BookChord, leadId: string, prev: number[],
  opts: { bass?: { from: number; to: number }; prevChord?: BookChord; key?: Key; tones?: number[] } = {},
): number[] {
  const lead = rulesOf<LeadRule>(BOOK.voicing.leads)[leadId]
  if (!lead) throw new Error(`theory book: no lead '${leadId}'`)
  const all = closeVoicings(chord, opts.tones)
  const prevTop = prev.at(-1)!
  const chordPcs = new Set(all[0].map(pc))
  const goals = opts.prevChord && opts.key ? tendencyGoals(prev, opts.prevChord, chord, opts.key) : []
  const cost = (v: number[]) => movement(v, prev) + goals.reduce((s, g) => s + (g.goal.some((n) => v.includes(n)) ? 0 : 4 * g.strength), 0)
  const top = String(lead.top)
  const bassDir = opts.bass ? Math.sign(opts.bass.to - opts.bass.from) : 0
  let fit: number[][]
  if (top === 'common-tone') fit = chordPcs.has(pc(prevTop)) ? all.filter((v) => v.at(-1) === prevTop) : all
  else if (top === 'nearest-by-step') {
    const moves = all.map((v) => Math.abs(v.at(-1)! - prevTop)).filter((m) => m > 0)
    const want = moves.some((m) => m <= 2) ? (m: number) => m > 0 && m <= 2 : (m: number) => m === Math.min(...moves)
    fit = all.filter((v) => want(Math.abs(v.at(-1)! - prevTop)))
  } else if (top === 'nearest') fit = lead.motion === 'contrary-to-bass' && bassDir ? all.filter((v) => Math.sign(v.at(-1)! - prevTop) === -bassDir) : all
  else fit = all.filter((v) => pc(v.at(-1)!) === pc(chord.root + toneInterval(chord.kind, top)))
  const pool = fit.length ? fit : all
  return pool.reduce((a, b) => (cost(a) <= cost(b) ? a : b))
}
