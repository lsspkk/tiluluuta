/**
 * Moves into the next chord, one set per chord change (ux-patterns §4 Style worlds, the user's
 * tests 2026-12-10): a lane's base bar with its last note left open (`?`) becomes one pattern per
 * change and ending, masked to that change by degrees in the song's key (V-I, IV-V, vi-IV …), so
 * each change carries its own weights. And the share: how often the arranger picks an option where
 * it competes (its weight over the total of the options that fit the same spot and length,
 * lib/styles/pick.ts). Pure.
 */
import type { Lane, LanePattern } from './fun'
import type { Move, Step } from './pick'
import type { Lead } from '../theory/voicing'
import { degreeSemis } from './pick'

/** The interval move of a step (V-I is up a fourth, like I-IV). */
export function moveOfStep(step: Step): Move {
  const [a, b] = step.split('-')
  const MOVES: Move[] = ['same', 'up2', 'up2', 'up3', 'up3', 'up4', 'tritone', 'up5', 'down3', 'down3', 'down2', 'down2']
  return MOVES[(degreeSemis(b) - degreeSemis(a) + 12) % 12]
}

/**
 * The changes the world page offers, common first (the pop and folk progressions: I-IV-V-I,
 * I-V-vi-IV, ii-V-I), then rare ones.
 */
export const STEP_VIEWS: { step: Step; label: string; common: boolean }[] = [
  ...['I-IV', 'I-V', 'IV-V', 'V-I', 'IV-I', 'I-vi', 'vi-IV', 'V-vi', 'ii-V'].map((step) => ({ step, common: true })),
  ...['vi-ii', 'ii-vi', 'iii-vi', 'I-iii', 'IV-vi', 'V-IV', 'iii-IV', 'I-ii', '♭VII-I'].map((step) => ({ step, common: false })),
].map((v) => ({ ...v, label: v.step.replace('-', ' → ') }))

/**
 * One pattern per change and ending letter: `base` with `?` replaced by the letter, id
 * `<letter>@<step>`, weight from `weights` (per letter, or per letter and interval move: the
 * fifth above (D) leads well into a fourth up, whether I-IV or V-I).
 */
export function moveAlts(base: string, weights: Record<string, number | Partial<Record<Move, number>>>): LanePattern[] {
  if (!base.includes('?')) throw new Error(`no ? in ${base}`)
  return STEP_VIEWS.flatMap(({ step }) =>
    Object.entries(weights).map(([letter, w]) => ({
      id: `${letter}@${step}`,
      steps: base.replace('?', letter),
      weight: typeof w === 'number' ? w : (w[moveOfStep(step)] ?? 1),
      mask: { steps: [step] },
    })),
  )
}

/**
 * A bass line into each change: `template` has `#` for the note before and `?` for the passing
 * note (P the scale tone, H the half step between that note and the next root, computed at play
 * time: lib/theory/passing.ts). One pattern per change, note before and ending, id
 * `<ending><before>@<step>` (P3@V-I: the third, then the scale passing tone into V-I).
 */
export function lineAlts(template: string, befores: string[], weights: Record<'P' | 'H', number>): LanePattern[] {
  if (!template.includes('#') || !template.includes('?')) throw new Error(`no # or ? in ${template}`)
  return STEP_VIEWS.flatMap(({ step }) =>
    befores.flatMap((before) =>
      (Object.entries(weights) as ['P' | 'H', number][]).map(([ending, weight]) => ({
        id: `${ending}${before}@${step}`,
        steps: template.replace('#', before).replace('?', ending),
        weight,
        mask: { steps: [step] },
      })),
    ),
  )
}

/**
 * The chords into each change, one pattern per voice-leading lead (lib/theory/voicing.ts: near,
 * common tones, contrary to the bass, up, down), id `<lead>@<step>`; the rhythm is `steps`.
 */
export function leadAlts(steps: string, weights: Partial<Record<Lead, number>>, tag?: string): LanePattern[] {
  return STEP_VIEWS.flatMap(({ step }) =>
    (Object.entries(weights) as [Lead, number][]).map(([lead, weight]) => ({
      id: `${lead}@${step}${tag ? `~${tag}` : ''}`, steps, weight, lead, mask: { steps: [step] },
    })),
  )
}

/** A pattern made with a tag (leadAlts' `~tag`: `~synk`, the tied anticipation), or undefined. */
export function tagOf(id: string): string | undefined {
  const at = id.indexOf('~')
  return at > 0 ? id.slice(at + 1) : undefined
}

/** A move pattern's ending letter, or undefined for another pattern. */
export function endingOf(id: string): string | undefined {
  const at = id.indexOf('@')
  return at > 0 ? id.slice(0, at) : undefined
}

/** An option of a lane as the world page lists it: the own bars as one ("own"), then the alts. */
export interface LaneOption {
  id: string
  beats: number
  weight: number
  /** How many patterns share the weight (the own bars: one per bar). */
  count: number
  moves?: Move[]
  steps?: Step[]
}

/** `barBeats`: the style's beats a bar (3 in 3/4, 2 in 2/4 and 6/8); `grid`: its steps a beat (3 on a triplet grid). */
export function laneOptions(lane: Lane, barBeats = 4, grid = 4): LaneOption[] {
  return [
    { id: 'own', beats: barBeats, weight: lane.weight ?? 5, count: lane.bars.length },
    ...(lane.alts ?? []).map((a) => ({ id: a.id, beats: a.steps.length / grid, weight: a.weight, count: 1, moves: a.mask?.next, steps: a.mask?.steps })),
  ]
}

/** An option without a mask on the next chord: it plays before any change. */
export const isPlain = (o: LaneOption) => !o.moves && !o.steps

/** The options that compete with each other: same length; the plain ones, and those fitting `step`. */
export function competing(options: LaneOption[], beats: number, step?: Step): LaneOption[] {
  const fits = (o: LaneOption) =>
    isPlain(o) || (step !== undefined && (o.steps ? o.steps.includes(step) : !!o.moves?.includes(moveOfStep(step))))
  return options.filter((o) => o.beats === beats && fits(o))
}

/** An option's share in percent among `group` (the arranger's draw; a 9 wins outright). */
export function shareOf(option: LaneOption, group: LaneOption[]): number {
  if (option.weight <= 0) return 0
  const nines = group.filter((o) => o.weight >= 9)
  if (nines.length) return option.weight >= 9 ? Math.round((100 * option.count) / nines.reduce((n, o) => n + o.count, 0)) : 0
  const total = group.reduce((sum, o) => sum + o.weight * o.count, 0)
  return total ? Math.round((100 * option.weight * option.count) / total) : 0
}
