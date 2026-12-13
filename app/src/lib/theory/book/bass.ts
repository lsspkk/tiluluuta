/**
 * Bass bars from the theory book's bass.yaml: a line (rhythm × roles), an ending into the next
 * chord, then the constraints that rewrite a line (the user's two rules). Each role resolves from
 * the note played before, so a passing note is computed from the real last note (passing.ts).
 * Pure, MIDI numbers.
 */
import type { Key } from '../key'
import { passingNote } from '../passing'
import { BOOK, keyScale, kindOf, nearest, pc, toneInterval, type BassLine, type BookChord, type ToneName } from './book'

export interface BassCtx {
  chord: BookChord
  /** The chord after this bar; null or the same root means the chord is held. */
  next: BookChord | null
  key: Key
  /** The last bass note played before this bar, if any. */
  prev: number | null
}

export interface BassNote { step: number; len: number; note: number; tie?: boolean; dead?: boolean }

const RANGE = BOOK.voicing.spacing.range.bass
const REF = 40 // E2: where a line starts when nothing was played before

/** The note a role names, from the note before (`prev`). */
export function resolveRole(role: ToneName, ctx: BassCtx, prev: number | null): number {
  const range = RANGE
  const ref = prev ?? REF
  const r = String(role)
  const target = () => nearest(ctx.next?.root ?? ctx.chord.root, ref, range)
  switch (r) {
    case 'same': case 'dead': return prev ?? nearest(ctx.chord.root, REF, range)
    case 'oct': return prev == null ? nearest(ctx.chord.root, REF, range) : prev + 12 <= range[1] ? prev + 12 : prev - 12
    case 'next.R': return target()
    case 'pedal': return nearest(ctx.key.tonic, ref, range)
    case 'passing': return passingNote(ref, target(), 'scale', keyScale(ctx.key))
    case 'approach': return passingNote(ref, target(), 'half', keyScale(ctx.key))
    case 'step-toward-next': {
      // A step into the next root from its far side: the line passes it and turns back.
      const t = target()
      const dir = Math.sign(t - ref) || 1
      const scale = keyScale(ctx.key)
      for (const d of [1, 2]) if (scale.has(pc(t + dir * d))) return t + dir * d
      return t + dir
    }
    case 'chord-or-scale': {
      const tones = kindOf(ctx.chord.kind).tones.map((t) => pc(ctx.chord.root + t))
      const cands = tones.map((p) => nearest(p, ref, range)).filter((n) => n !== prev)
      return cands.reduce((a, b) => (Math.abs(a - ref) <= Math.abs(b - ref) ? a : b))
    }
    default: return nearest(ctx.chord.root + toneInterval(ctx.chord.kind, r), ref, range)
  }
}

interface Event { step: number; role: ToneName; tie?: boolean }

const STEP_OF: Record<string, number> = { last: 12, 'last-eighth': 14, 'last-16th': 15 }

/**
 * One bar of bass: `line` (a bass.yaml id or a line of its own), the `ending` (a bass.yaml id)
 * when the chord changes after the bar, and the `constraints` (bass.yaml ids) that rewrite it.
 * A constraint applies when `rand()` is under its strength (default: always). Returns null for an
 * ending the bar can't play alone (`second-half`: an inversion, made by harmony.ts).
 */
export function bassBar(
  line: string | BassLine, ending: string | null, ctx: BassCtx,
  opts: { constraints?: string[]; rand?: () => number } = {},
): BassNote[] | null {
  const l = typeof line === 'string' ? BOOK.bass.lines[line] : line
  if (!l) throw new Error(`theory book: no bass line '${line}'`)
  if (!l.rhythm) throw new Error(`theory book: bass line '${line}' has no rhythm`)
  const onsets = [...l.rhythm].flatMap((c, i) => (c === '.' ? [] : [i]))
  let ev: Event[] = onsets.map((step, i) => ({ step, role: l.roles[i % l.roles.length] }))
  const changes = ctx.next != null && ctx.next.root !== ctx.chord.root

  if (changes && ending) {
    const e = BOOK.bass.endings[ending]
    if (!e) throw new Error(`theory book: no bass ending '${ending}'`)
    if (e.at === 'second-half') return null
    const at = STEP_OF[e.at]
    if (e.at === 'last' && ev.at(-1)!.step >= at) ev.at(-1)!.role = e.role
    else ev = [...ev.filter((x) => x.step < at), { step: at, role: e.role, tie: e.tie }]
  }

  const lens = () => ev.map((x, i) => (ev[i + 1]?.step ?? 16) - x.step)
  const rand = opts.rand ?? (() => 0)
  for (const id of opts.constraints ?? []) {
    const c = BOOK.bass.constraints[id]
    if (!c) throw new Error(`theory book: no bass constraint '${id}'`)
    const d = c.when.durations
    if (!d || rand() >= c.strength) continue
    if (c.when.chord === 'held-bar' && changes) continue
    if (c.when.first && String(ev[0]?.role) !== c.when.first) continue
    const ls = lens()
    if (c.then.roles) {
      // The whole bar must have the rule's rhythm.
      if (ls.length === d.length && ls.every((x, i) => x === d[i])) c.then.roles.forEach((r, i) => (ev[i].role = r))
    } else if (c.then.second === 'same') {
      for (let i = 0; i + 1 < ev.length; i++) if (ls[i] === d[0] && ls[i + 1] === d[1]) ev[i + 1].role = 'same'
    }
  }

  const out: BassNote[] = []
  let prev = ctx.prev
  const ls = lens()
  ev.forEach((x, i) => {
    const note = resolveRole(x.role, ctx, prev)
    out.push({ step: x.step, len: x.tie ? ls[i] + 2 : ls[i], note, ...(x.tie ? { tie: true } : {}), ...(String(x.role) === 'dead' ? { dead: true } : {}) })
    prev = note
  })
  return out
}
