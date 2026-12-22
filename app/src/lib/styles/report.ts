/**
 * The style report (scripts/styles.mjs): every style's facts a developer needs to pick the next one
 * to refine: its band, parts, options, edits and its history of refinements. Pure data, no sound.
 */
import REPO_EDITS from './fun-edits.json'
import { FUN_STYLES } from './fun'
import { lanesOf } from './funEdits'
import { familyOfStyle } from './families'
import { HISTORY_CODES, type HistoryStep } from './history'
import { WORLDS } from './worlds'
import { T } from '../texts/fi'

export interface StyleReport {
  id: string
  name: string
  time: string
  bpm: number
  family?: string
  world?: string
  dancepop: boolean
  /** The parts the style has (intro, verse, chorus, ending, build, c, d). */
  parts: string[]
  drums: string[]
  bass: string[]
  chords: string[]
  /** Alternatives over every lane of every part. */
  alternatives: number
  /** Lanes changed by the repo's edits (fun-edits.json, the workbench). */
  editedLanes: number
  history: readonly HistoryStep[]
  /** The newest step's date (YYYY-MM-DD). */
  lastDate: string
  /** Work codes the style has had, with how many times. */
  work: Record<string, number>
}

const uniq = (xs: string[]) => [...new Set(xs)]

export function styleReport(): StyleReport[] {
  const edits = REPO_EDITS as Record<string, Record<string, Record<string, unknown>>>
  return FUN_STYLES.map((s) => {
    const parts = Object.entries(s.parts).filter(([, p]) => p) as [string, Parameters<typeof lanesOf>[0]][]
    const lanes = parts.flatMap(([, p]) => lanesOf(p))
    const history = s.history ?? []
    const work: Record<string, number> = {}
    for (const step of history.slice(1)) work[step.code] = (work[step.code] ?? 0) + 1
    const names = T.styles as Record<string, string>
    return {
      id: s.id,
      name: names[s.id] ?? s.id,
      time: s.time ?? '4/4',
      bpm: s.bpm,
      family: familyOfStyle(s.id)?.id,
      world: WORLDS.find((w) => w.styles.includes(s.id))?.id,
      dancepop: Boolean(s.dancepop),
      parts: parts.map(([name]) => name),
      drums: uniq(lanes.filter((l) => l.kind === 'drum').map((l) => l.name)),
      bass: uniq(lanes.filter((l) => l.kind === 'bass').map((l) => l.name)),
      chords: uniq(lanes.filter((l) => l.kind === 'chord').map((l) => l.name)),
      alternatives: lanes.reduce((n, l) => n + (l.lane.alts?.length ?? 0), 0),
      editedLanes: Object.values(edits[s.id] ?? {}).reduce((n, part) => n + Object.keys(part ?? {}).length, 0),
      history,
      lastDate: history.reduce((d, step) => (step.date > d ? step.date : d), ''),
      work,
    }
  })
}

/** Every history code with its kind and meaning, for the report's legend. */
export const historyCodes = () => HISTORY_CODES
