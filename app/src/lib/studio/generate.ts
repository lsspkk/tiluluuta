/**
 * The variation generator (Task 85): candidates for a style, compiled from the theory book's rules
 * (docs/theory-book/) into the lane patterns the arranger already plays (lib/styles/fun.ts letters
 * and masks). Only the first, most common set of rules (docs/research/variation-studio.md § 2):
 * bass lines and endings, comping rhythms and top-tone leads, drum thinning, ghost notes and the
 * end-of-phrase cut. Nothing is invented here: every candidate names the book rule it comes from.
 * Pure.
 */
import { BOOK, LEAD_IDS, rulesOf, type BassLine, type Comping, type CompingBand, type DrumFamily } from '../theory/book/book'
import type { FunStyle, FunStyleId, LanePattern } from '../styles/fun'
import { lanesOf, type LaneRef, type PartName } from '../styles/funEdits'
import { STEP_VIEWS } from '../styles/moves'
import type { Step } from '../styles/pick'

/** What a slot chooses: the bar while the chord holds, the move into one change, a phrase's last bar. */
export type SlotKind = 'groove' | 'change' | 'phrase'
/** Which book section a candidate comes from (the studio names it from these). */
export type RuleGroup = 'own' | 'line' | 'ending' | 'comp' | 'pianist' | 'lead' | 'anticipate' | 'drummer' | 'thin' | 'ghost' | 'endcut' | 'edit'

export interface Candidate {
  /** The pattern's id in its lane: `bar0` for the lane's own bar, else `gen.…`. */
  id: string
  group: RuleGroup
  /** The book rule's id (`root.halves`, `pass.scale`, `top.3` …); empty for the own bar. */
  rule: string
  steps: string
  /** A measured pattern (drummers, pianists): % of the real players' bars it was played in. */
  share?: number
  /** The lane pattern to add; none for the lane's own bar. */
  pattern?: LanePattern
}

export interface Slot {
  id: string
  part: PartName
  lane: LaneRef
  kind: SlotKind
  step?: Step
  candidates: Candidate[]
}

/** The book's style tags our styles answer to (bass.yaml and rhythm.yaml `style:`). */
const FAMILY: Record<FunStyleId, string> = {
  diskopop: 'disco', euroviisu: 'pop', synthpop: 'pop', futurebass: 'pop',
  popballad: 'ballad', swingband: 'swing', folkband: 'folk', chillhop: 'chillhop', jouluyo: 'ballad', porokyyti: 'ballad', sylvia: 'ballad', maakaunis: 'ballad', varpunen: 'ballad', taivassyli: 'ballad',
  // Task 100
  pop: 'pop', rock: 'pop', purkkapop: 'pop', balladi: 'ballad', disko: 'disco', dance: 'disco',
  swing: 'swing', dixie: 'swing', jazzvalssi: 'swing', bossa: 'swing', swing68: 'swing', blues68: 'ballad',
  folk: 'folk', country: 'folk', kantrivalssi: 'folk',
  valssi: 'folk', kehtolaulu: 'ballad', polkka: 'folk', marssi: 'folk', marssi68: 'folk', tuutu68: 'ballad',
  pelimannivalssi: 'folk', hidasvalssi: 'folk', polska: 'folk', sottiisi: 'folk', jenkka: 'folk',
}
/** Our styles → the drum families of drums.yaml (measured from the Groove MIDI Dataset). */
const DRUM_FAMILY: Record<FunStyleId, string> = {
  diskopop: 'dance', euroviisu: 'dance', synthpop: 'dance', futurebass: 'dance',
  popballad: 'ballad', swingband: 'swing', folkband: 'folk', chillhop: 'hiphop', porokyyti: 'ballad', sylvia: 'ballad', maakaunis: 'ballad',
  // The 3/4 ones: the drummers' waltz bars (Task 100).
  jouluyo: 'waltz', varpunen: 'waltz', taivassyli: 'waltz',
  // Task 100: rock, latin, neworleans, rock68 and waltz were measured for these (scripts/gmd-patterns.mjs).
  pop: 'rock', rock: 'rock', purkkapop: 'rock', balladi: 'ballad', disko: 'dance', dance: 'dance',
  swing: 'swing', dixie: 'neworleans', jazzvalssi: 'waltz', bossa: 'latin', swing68: 'rock68', blues68: 'rock68',
  folk: 'folk', country: 'folk', kantrivalssi: 'waltz',
  valssi: 'waltz', kehtolaulu: 'waltz', polkka: 'folk', marssi: 'neworleans', marssi68: 'rock68', tuutu68: 'rock68',
  pelimannivalssi: 'waltz', hidasvalssi: 'waltz', polska: 'waltz', sottiisi: 'folk', jenkka: 'folk',
}
/** Our lane drums → the drum measured in the dataset. */
const DRUM_OF: Record<string, string> = {
  kick: 'kick', akick: 'kick', lkick: 'kick', kickSoft: 'kick', kickRound: 'kick', snare: 'snare', asnare: 'snare', lsnare: 'snare',
  clap: 'snare', brush: 'snare', hat: 'hat', ahat: 'hat', lhat: 'hat', shaker: 'hat', hatOpen: 'hatOpen',
  ahatOpen: 'hatOpen', hatPedal: 'hatPedal', ride: 'ride', rim: 'rim', jingle: 'hat', tamb: 'hat',
}
const fits = (tag: string | string[] | undefined, family: string) => tag == null || (Array.isArray(tag) ? tag.includes(family) : tag === family)

/** Most candidates one slot offers besides the lane's own bar. */
export const MAX_PER_SLOT = 16
/** The common chord changes, the world page's. */
export const CHANGES = STEP_VIEWS.filter((v) => v.common).map((v) => v.step)
/** The book's endings with a lane letter (lib/styles/fun.ts BASS_DEG). */
const ENDING_LETTER: Record<string, string> = { 'own.root': '1', 'own.fifth': '5', 'next.early': 'T', 'pass.scale': 'P', 'pass.half': 'H' }
/**
 * Approach notes on beat 4 into the next root (lib/theory/approach.ts, tonal's
 * `Scale.approaches`; the walking-bass approaches of docs/research/theory-variations.md § 5):
 * rule id → the lane letter the arranger plays (lib/audio/arrange.ts APPROACH).
 */
const APPROACH_LETTER: Record<string, string> = {
  'approach.below': '<', 'approach.above': '>', 'approach.scaleBelow': 'v', 'approach.scaleAbove': '^', 'approach.dominant': 'D',
}
/** Every top-tone lead of the book (voicing.yaml). */
const LEADS = LEAD_IDS.filter((l) => l.startsWith('top.'))
const ROLE_LETTER: Record<string, string> = { R: '1', '1': '1', '2': '2', '3': '3', '4': '4', '5': '5', '6': '6', oct: '8' }

const bar = (steps: string) => (steps.length >= 16 ? steps.slice(0, 16) : steps.padEnd(16, '.'))
const onsetsOf = (steps: string) => [...steps].flatMap((c, i) => (c === '.' ? [] : [i]))

/** A book bass line as lane letters, or null when a role has no letter (approach, pedal …). */
export function lineSteps(line: BassLine): string | null {
  if (!line.rhythm) return null
  const out = [...'.'.repeat(16)]
  let prev = '1'
  for (const [i, step] of onsetsOf(line.rhythm).entries()) {
    const role = String(line.roles[i % line.roles.length])
    const letter = role === 'same' ? prev : ROLE_LETTER[role]
    if (!letter) return null
    out[step] = letter
    prev = letter
  }
  return out.join('')
}

/** A bar with the book ending on its last note (or added on beat 4), as lane letters. */
export function endingSteps(base: string, ending: string): string | null {
  const e = BOOK.bass.endings[ending]
  const letter = ENDING_LETTER[ending]
  if (!e || !letter) return null
  const out = [...bar(base)]
  if (e.at === 'last-eighth') {
    out[14] = letter
    out[15] = '.'
  } else if (e.at === 'last') {
    const last = onsetsOf(out.join('')).at(-1) ?? 0
    out[last >= 12 ? last : 12] = letter
  } else return null
  return out.join('')
}

/** A bar with an approach note on beat 4 (replacing a later onset), as lane letters. */
export function approachSteps(base: string, rule: string): string | null {
  const letter = APPROACH_LETTER[rule]
  if (!letter) return null
  const out = [...bar(base)]
  for (let k = 13; k < 16; k++) out[k] = '.'
  out[12] = letter
  return out.join('')
}

/**
 * A measured drum pattern in the lane's letters: each hit gets the letter whose loudness, relative
 * to the lane's loudest, is nearest the hit's, relative to the pattern's loudest.
 */
/**
 * A measured bar (drums.yaml: 16 16ths in 4/4, 12 in 3/4 and 6/8) in a lane's bar of `length` steps
 * on `grid` steps a beat, or null when it doesn't fit: 2/4 takes the first half of a 4/4 bar, 6/8
 * (six 8ths) every other 16th of a 6/8 bar, a triplet grid the beat and the swung 8th (Task 100).
 */
export function fitSteps(measured: string, length: number, grid: number): string | null {
  if (measured.length === length) return measured
  if (measured.length === 16 && length === 8) return measured.slice(0, 8)
  if (measured.length === 12 && length === 6) return [...measured].filter((_, i) => i % 2 === 0).join('')
  if (measured.length === 16 && grid === 3 && length === 12) {
    return Array.from({ length: 4 }, (_, b) => `${measured[b * 4]}.${measured[b * 4 + 2]}`).join('')
  }
  return null
}

export function drumSteps(measured: string, vel: Record<string, number>): string {
  const letters = Object.entries(vel)
  const top = Math.max(...letters.map(([, v]) => v))
  const max = Math.max(...[...measured].filter((c) => c !== '.').map(Number))
  return [...measured]
    .map((c) => {
      if (c === '.') return '.'
      const r = Number(c) / max
      return letters.reduce((best, l) => (Math.abs(l[1] / top - r) < Math.abs(best[1] / top - r) ? l : best))[0]
    })
    .join('')
}

/** The measured piano rhythms for a tempo (comping.yaml bands). */
function compingBand(bpm: number): CompingBand | undefined {
  return Object.values(BOOK.comping).find((b): b is CompingBand => typeof b === 'object' && !Array.isArray(b) && bpm >= b.bpm[0] && bpm < b.bpm[1])
}

/** A measured rhythm with every hit on `letter` ('x' a chord struck, 'a' an arpeggio note). */
export const rhythmSteps = (measured: string, letter: string) => [...measured].map((c) => (c === '.' ? '.' : letter)).join('')

/** Anticipation (rhythm.yaml `anticipate`): the bar's last hit moves to the last 8th and ties into the next chord. */
export function anticipateSteps(base: string): string | null {
  const out = [...bar(base)]
  const last = onsetsOf(out.join('')).at(-1)
  if (last == null || last === 14) return null
  if (last > 8) out[last] = '.'
  out[14] = 'N'
  return out.join('')
}

/** A comping rhythm (rhythm.yaml) as chord letters: the chord on each onset, the last tied into the next chord. */
export function compSteps(c: Comping): string | null {
  if (c.roles) return null
  const out = [...'.'.repeat(16)]
  c.onsets.forEach((k) => (out[k] = 'x'))
  if (c['tie-to-next']) out[c.onsets.at(-1)!] = 'N'
  return out.join('')
}

/** Thinning (rhythm.yaml `thin`): the hits on the weakest places of the bar left out. */
export function thinSteps(steps: string): string | null {
  const w = BOOK.rhythm['metric-weight']
  const on = onsetsOf(bar(steps))
  const weakest = Math.min(...on.map((k) => w[k]))
  const kept = on.filter((k) => w[k] > weakest)
  if (!kept.length || kept.length === on.length) return null
  return [...'.'.repeat(16)].map((_, k) => (kept.includes(k) ? steps[k] : '.')).join('')
}

/** Ghost notes (rhythm.yaml `ghost`): a quiet `g` on the 16th before beats 2 and 4. */
export function ghostSteps(steps: string): string | null {
  const out = [...bar(steps)]
  let added = false
  for (const k of [3, 11]) if (out[k] === '.' && out[k + 1] !== '.') { out[k] = 'g'; added = true }
  return added ? out.join('') : null
}

/** The end-of-phrase cut (rhythm.yaml `endcut`): beat 4 left empty. */
export function endcutSteps(steps: string): string | null {
  const out = [...bar(steps)]
  if (out.slice(12).every((c) => c === '.')) return null
  for (let k = 12; k < 16; k++) out[k] = '.'
  return out.join('')
}

/** Drops a candidate that plays the same as the own bar or an earlier one (same steps and lead). */
function uniq(own: string, cands: Candidate[]): Candidate[] {
  const sig = (c: Candidate) => `${c.steps}|${c.pattern?.lead ?? ''}`
  const seen = new Set([`${own}|`])
  return cands.filter((c) => !seen.has(sig(c)) && seen.add(sig(c)))
}

/** Every slot of one part of a style, each with the lane's own bar and the generated candidates. */
export function slotsOf(style: FunStyle, part: PartName): Slot[] {
  const family = FAMILY[style.id]
  const slots: Slot[] = []
  for (const lane of lanesOf(style.parts[part])) {
    const base = lane.lane.bars[0]
    if (!base || base.length < 16) continue
    const own: Candidate = { id: 'bar0', group: 'own', rule: '', steps: base }
    const add = (kind: SlotKind, cands: Candidate[], step?: Step) => {
      const list = uniq(base, cands).slice(0, MAX_PER_SLOT)
      if (list.length) slots.push({ id: `${part}/${lane.key}/${kind}${step ? `@${step}` : ''}`, part, lane, kind, step, candidates: [own, ...list] })
    }
    const make = (group: RuleGroup, rule: string, steps: string | null, extra: Partial<LanePattern> = {}, tag = ''): Candidate[] => {
      if (!steps) return []
      const id = `gen.${group}.${rule}${tag}`
      return [{ id, group, rule, steps, pattern: { id, steps, weight: 5, ...extra } }]
    }

    if (lane.kind === 'bass') {
      const lines = Object.entries(rulesOf<BassLine>(BOOK.bass.lines))
        .filter(([, l]) => fits(l.style, family))
        // A line made for this style first, then by POP909's share.
        .sort(([, a], [, b]) => Number(b.style != null) - Number(a.style != null) || (b.measured ?? -1) - (a.measured ?? -1))
      add('groove', lines.flatMap(([id, l]) => make('line', id, lineSteps(l))))
      for (const step of CHANGES) {
        const mask = { mask: { steps: [step] } }
        add('change', [
          ...Object.keys(ENDING_LETTER).flatMap((e) => make('ending', e, endingSteps(base, e), mask, `@${step}`)),
          ...Object.keys(APPROACH_LETTER).flatMap((a) => make('ending', a, approachSteps(base, a), mask, `@${step}`)),
        ], step)
      }
      add('phrase', make('endcut', 'endcut', endcutSteps(base), { mask: { phrase: ['last'] } }))
    } else if (lane.kind === 'chord' && /[xn]/.test(base)) {
      const comps = Object.entries(rulesOf<Comping>(BOOK.rhythm.comping)).filter(([, c]) => fits(c.style, family))
      const measured = (compingBand(style.bpm)?.block ?? []).flatMap((p, i) => make('pianist', `block${i + 1}`, rhythmSteps(p.steps, 'x')).map((c) => ({ ...c, share: p.share })))
      add('groove', [...comps.flatMap(([id, c]) => make('comp', id, compSteps(c))), ...measured])
      for (const step of CHANGES) {
        const mask = { steps: [step] }
        add('change', [
          ...LEADS.flatMap((l) => make('lead', l, base, { lead: l as LanePattern['lead'], mask }, `@${step}`)),
          ...make('anticipate', 'anticipate', anticipateSteps(base), { mask }, `@${step}`),
        ], step)
      }
    } else if (lane.kind === 'chord' && /a/.test(base)) {
      // A broken-chord lane (arpeggio): the measured broken right-hand rhythms on its arpeggio letter.
      const measured = (compingBand(style.bpm)?.broken ?? []).flatMap((p, i) => make('pianist', `broken${i + 1}`, rhythmSteps(p.steps, 'a')).map((c) => ({ ...c, share: p.share })))
      add('groove', measured)
    } else if (lane.kind === 'drum') {
      const fam = BOOK.drums[DRUM_FAMILY[style.id]] as DrumFamily | undefined
      const fitted = (fam?.drums[DRUM_OF[lane.name]] ?? []).map((p) => ({ ...p, steps: fitSteps(p.steps, base.length, style.grid ?? 4) }))
      const measured = fitted.flatMap((p, i) =>
        p.steps && /[^.]/.test(p.steps) ? make('drummer', `${i + 1}`, drumSteps(p.steps, lane.lane.vel)).map((c) => ({ ...c, share: p.share })) : [],
      )
      add('groove', [...measured, ...make('thin', 'thin', thinSteps(base)), ...('g' in lane.lane.vel ? make('ghost', 'ghost', ghostSteps(base)) : [])])
      add('phrase', make('endcut', 'endcut', endcutSteps(base), { mask: { phrase: ['last'] } }))
    }
  }
  return slots
}
