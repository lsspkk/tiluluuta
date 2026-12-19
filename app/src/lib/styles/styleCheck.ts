/**
 * The automated style checks (Task 106, the M19 method: docs/patterns/style-method.md § 5): a
 * style's arranged drums measured against the drummers' rules in the theory book
 * (docs/theory-book/drumming.yaml). Each check names its rule, reads its limit from the book's
 * `check` field where the rule has one, and reports the measured value; the checks judge, not ears.
 * Pure: the caller arranges a test song and passes the drum hits with each bar's place in the form.
 */
import book from '../theory/book/book.json'

export interface Hit { piece: string; bar: number; step: number; vel: number }
/** A bar's place in the song: its part kind and whether it is the part's first or last bar. */
export interface BarInfo { slot: 'verse' | 'chorus' | 'other'; first: boolean; last: boolean }
export interface CheckResult { rule: string; say: string; value: number; limit: number; pass: boolean }

type Checks = Record<string, number | string>
const drumming = (book as unknown as { drumming: Record<string, Record<string, { check?: Checks }> & { check?: Checks }> }).drumming
const limit = (section: string, rule: string | null, key: string): number => {
  const node = rule ? drumming[section][rule] : drumming[section]
  const v = (node as { check?: Checks }).check?.[key]
  if (typeof v !== 'number') throw new Error(`drumming.yaml ${section}.${rule ?? ''} has no check ${key}`)
  return v
}

const SNARES = new Set(['asnare', 'rim', 'lsnare', 'brush'])
const KEEPERS = new Set(['ahat', 'ahatOpen', 'ride', 'lhat'])
const KICKS = new Set(['akick', 'lkick', 'kickSoft', 'kickRound'])
const TOMS = new Set(['tomHi', 'tomMid', 'tomLow'])
const CRASH = 'acrash'

/** The bars a groove plays: verse and chorus bars that are not a part's last bar (where fills go). */
const grooveBars = (info: BarInfo[]) => info.flatMap((b, i) => (b.slot !== 'other' && !b.last ? [i] : []))
const byBar = (hits: Hit[]) => {
  const m = new Map<number, Hit[]>()
  for (const h of hits) (m.get(h.bar) ?? m.set(h.bar, []).get(h.bar)!).push(h)
  return m
}
const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] ?? 0
const share = (ok: number, all: number) => (all ? ok / all : 1)

/** The spec's and the rules' checks for a pop-family style. `keeper`: the least 8ths per bar on hats or ride. */
export function checkDrums(hits: Hit[], info: BarInfo[], spec: { keeper: number; fourOnFloor: boolean }): CheckResult[] {
  const bars = byBar(hits)
  const groove = grooveBars(info)
  const at = (b: number) => bars.get(b) ?? []
  const out: CheckResult[] = []
  const push = (rule: string, say: string, value: number, lim: number, atLeast = true) =>
    out.push({ rule, say, value: Math.round(value * 1000) / 1000, limit: lim, pass: atLeast ? value >= lim - 1e-9 : value <= lim + 1e-9 })

  // groove.backbeat: a snare (or cross-stick) on 2 and 4 in every groove bar, not a ghost.
  const backbeat = groove.filter((b) => [4, 12].every((s) => at(b).some((h) => SNARES.has(h.piece) && h.step === s)))
  push('groove.backbeat', 'a snare on 2 and 4 in every groove bar', share(backbeat.length, groove.length), 1)

  // levels (ghost-below): every snare off 2 and 4 under half the backbeat's velocity.
  const snares = groove.flatMap((b) => at(b).filter((h) => SNARES.has(h.piece)))
  const back = median(snares.filter((h) => h.step === 4 || h.step === 12).map((h) => h.vel))
  const ghosts = snares.filter((h) => h.step !== 4 && h.step !== 12)
  const ghostMax = ghosts.length ? Math.max(...ghosts.map((h) => h.vel)) / back : 0
  push('levels', "every ghost under half the backbeat's velocity", ghostMax, limit('levels', null, 'ghost-below'), false)

  // groove.time-keeper (pop.yaml): 8ths on hats or ride.
  const keeps = groove.filter((b) => [0, 2, 4, 6, 8, 10, 12, 14].filter((s) => at(b).some((h) => KEEPERS.has(h.piece) && h.step === s)).length >= spec.keeper)
  push('groove.time-keeper', `the hats or ride on ${spec.keeper} of 8 eighths at least`, share(keeps.length, groove.length), 1)

  // pop.yaml: the kick on 1; no four-on-the-floor where the spec forbids it.
  push('pop.kick-on-one', 'the kick on 1 of every groove bar', share(groove.filter((b) => at(b).some((h) => KICKS.has(h.piece) && h.step === 0)).length, groove.length), 1)
  if (!spec.fourOnFloor) {
    const four = groove.filter((b) => [0, 4, 8, 12].every((s) => at(b).some((h) => KICKS.has(h.piece) && h.step === s)))
    push('pop.no-four-on-floor', 'no bar with the kick on every beat', share(four.length, groove.length), 0, false)
  }

  // groove.hold (same-groove-in-section): a groove bar plays the bar two before it again (the
  // groove holds, one or two bars long); cymbals on a part's first beat don't count.
  const sig = (b: number) => at(b).filter((h) => h.piece !== CRASH).map((h) => `${h.piece}${h.step}`).sort().join()
  const held = groove.filter((b) => b >= 2 && info[b - 2]?.slot === info[b].slot && !info[b - 2].last)
  push('groove.hold', "a section's groove bars repeat its groove", share(held.filter((b) => sig(b) === sig(b - 2)).length, held.length), limit('groove', 'hold', 'same-groove-in-section'))

  // fills.where (fills-on-phrase-ends): toms only on a part's last bar.
  const tomBars = [...new Set(hits.filter((h) => TOMS.has(h.piece)).map((h) => h.bar))]
  push('fills.where', 'every fill on the last bar of a part', share(tomBars.filter((b) => info[b]?.last || info[b + 1]?.slot === 'other').length, tomBars.length), limit('fills', 'where', 'fills-on-phrase-ends'))

  // fills.how-often (per-8-bars-max): bars that leave the groove, per 8 bars.
  const changed = info.filter((b, i) => b.slot !== 'other' && i >= 2 && info[i - 2].slot === b.slot && sig(i) !== sig(i - 2)).length
  push('fills.how-often', 'at most 1.5 fills per 8 bars', (changed * 8) / Math.max(1, info.length), limit('fills', 'how-often', 'per-8-bars-max'), false)

  // landing (crash-after-fill-into-chorus): a crash on the first beat of every chorus.
  const choruses = info.flatMap((b, i) => (b.slot === 'chorus' && b.first ? [i] : []))
  push('landing.crash-on-one', 'a crash on the first beat of every chorus', share(choruses.filter((b) => at(b).some((h) => h.piece === CRASH && h.step === 0)).length, choruses.length), limit('landing', 'crash-on-one', 'crash-after-fill-into-chorus'))

  // form.ladder: the chorus's drums louder or fuller than the verse's (velocity per groove bar).
  const energy = (slot: BarInfo['slot']) => {
    const bs = groove.filter((b) => info[b].slot === slot && !info[b].first)
    return bs.reduce((s, b) => s + at(b).reduce((t, h) => t + h.vel, 0), 0) / Math.max(1, bs.length)
  }
  push('form.ladder', "the chorus's drums lift over the verse's", energy('chorus') / Math.max(1, energy('verse')), 1.05)
  return out
}

/**
 * The comping checks (Task 107; style-method.md § 5, rule 3): the piano holds its phrase through a
 * section (a bar plays the onsets of the bar two before it), as the drums' groove.hold; and the
 * chorus is at least as full as the verse (onsets per bar). `onsets`: the piano's onset steps per bar.
 */
export function checkComping(onsets: Map<number, number[]>, info: BarInfo[]): CheckResult[] {
  const groove = grooveBars(info)
  const sig = (b: number) => [...new Set(onsets.get(b) ?? [])].sort((x, y) => x - y).join()
  const held = groove.filter((b) => b >= 2 && info[b - 2]?.slot === info[b].slot && !info[b - 2].last)
  const lim = limit('groove', 'hold', 'same-groove-in-section')
  const holdShare = share(held.filter((b) => sig(b) === sig(b - 2)).length, held.length)
  const per = (slot: BarInfo['slot']) => {
    const bs = groove.filter((b) => info[b].slot === slot)
    return bs.reduce((n, b) => n + new Set(onsets.get(b) ?? []).size, 0) / Math.max(1, bs.length)
  }
  const lift = per('chorus') / Math.max(1e-9, per('verse'))
  return [
    { rule: 'comping.hold', say: "a section's bars repeat the pianist's phrase", value: Math.round(holdShare * 1000) / 1000, limit: lim, pass: holdShare >= lim },
    { rule: 'comping.lift', say: "the chorus's piano at least as full as the verse's", value: Math.round(lift * 1000) / 1000, limit: 1, pass: lift >= 1 },
  ]
}

/** The bass's limits (docs/research/styles/pop.yaml bass.check). */
export const BASS_LIMITS = { rootOnChange: 1, kickLock: 0.75 }

/**
 * The bass checks (Task 108; pop.yaml bass): the root on every chord change (the bar's first note
 * is the chord's root), and the bass follows the kick (most of the drummer's loud kicks have a bass
 * note on the same 16th). `bass`: the bass's notes; `roots`: each bar's chord root (pitch class).
 */
export function checkBass(bass: { bar: number; step: number; pc: number; len: number }[], hits: Hit[], info: BarInfo[], roots: number[], snareGap: boolean): CheckResult[] {
  const groove = grooveBars(info)
  // The root struck on the one, or tied over from the bar before (bass.yaml next.early: the next
  // root an 8th early, an exception of root-on-change).
  const first = groove.filter((b) => bass.some((n) => n.pc === roots[b] && ((n.bar === b && n.step === 0) || (n.bar === b - 1 && n.step + n.len * 4 > 16.01))))
  const kicks = hits.filter((h) => KICKS.has(h.piece) && groove.includes(h.bar) && h.vel >= 40)
  const locked = kicks.filter((k) => bass.some((n) => n.bar === k.bar && n.step === k.step))
  const r = share(first.length, groove.length), l = share(locked.length, kicks.length)
  // pop.yaml bass.length: no note rings over the snare on 2 and 4 (steps 4 and 12) unless it starts there.
  const over = bass.filter((n) => groove.includes(n.bar) && [4, 12].some((s) => n.step < s && n.step + n.len * 4 > s + 0.2))
  const gap = 1 - share(over.length, bass.filter((n) => groove.includes(n.bar)).length)
  return [
    ...(snareGap ? [{ rule: 'bass.snare-room', say: 'no bass note rings over the snare on 2 and 4', value: Math.round(gap * 1000) / 1000, limit: 1, pass: gap >= 1 }] : []),
    { rule: 'bass.root-on-change', say: "the chord's root on the first beat of every bar", value: Math.round(r * 1000) / 1000, limit: BASS_LIMITS.rootOnChange, pass: r >= BASS_LIMITS.rootOnChange },
    { rule: 'bass.kick-lock', say: "a bass note on most of the drummer's loud kicks", value: Math.round(l * 1000) / 1000, limit: BASS_LIMITS.kickLock, pass: l >= BASS_LIMITS.kickLock },
  ]
}
