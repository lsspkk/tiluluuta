/**
 * Loops one pattern of a dance style over chords it fits, through the app's own arranger and band
 * (the workbench, Task 61, and the style worlds, Task 56): only that pattern of its lane is
 * switched on; `listen` may solo or mute the lane.
 */
import type { FunStyle } from '../styles/fun'
import type { LaneRef, PartName } from '../styles/funEdits'
import type { Step } from '../styles/pick'
import { soloPattern, withEdits } from '../styles/funEdits'
import { funStyleDef, getStyle } from '../styles/styles'
import type { PartId } from '../song/song'
import { testSong } from '../song/testSong'
import type { Listen } from './laneFilter'
import { filterLane } from './laneFilter'
import { loop } from './player'

const PART_OF: Record<PartName, PartId> = { verse: 'A', chorus: 'B', c: 'C', d: 'D', intro: 'intro', build: 'A', ending: 'loppu' }

/** `step`: play it over that chord change (the world page's chosen change, V-I …), not the pattern's own. */
export function loopPattern(style: FunStyle, part: PartName, ref: LaneRef, patternId: string, listen: Listen = 'all', step?: Step): Promise<void> {
  const lane = soloPattern(ref.lane, patternId)
  const solo = withEdits(style, { [part]: { [ref.key]: { bars: lane.bars, weight: lane.weight, alts: lane.alts } } })
  const pattern = lane.alts?.find((a) => a.id === patternId)
  const beats = Math.max(1, (pattern?.steps ?? lane.bars[0]).length / 4)
  const mask = ref.lane.alts?.find((a) => a.id === patternId)?.mask
  const song = testSong(style.id, PART_OF[part], beats, step ? { kinds: mask?.kinds, steps: [step] } : mask, style.bpm)
  return loop(song, (id, time) => (id === style.id ? funStyleDef(solo) : getStyle(id, time)), (a) => filterLane(a, listen, ref))
}

/**
 * Loops several lanes at once, each playing only its chosen pattern (the style studio, Task 86):
 * the moment's choices heard together; `listen` solos or mutes `focus`. `step`: over that change.
 */
export function loopPatterns(style: FunStyle, part: PartName, lanes: { ref: LaneRef; patternId: string }[], focus: LaneRef, listen: Listen, step?: Step): Promise<void> {
  const edits = Object.fromEntries(
    lanes.map(({ ref, patternId }) => {
      const lane = soloPattern(ref.lane, patternId)
      return [ref.key, { bars: lane.bars, weight: lane.weight, alts: lane.alts }]
    }),
  )
  const solo = withEdits(style, { [part]: edits })
  // A change: one bar each (C → G for V-I …). The held bar (no change): each chord held for two
  // bars (C C F F), so the pattern is heard while the chord stays, as well as into a change.
  const song = step ? testSong(style.id, PART_OF[part], 4, { steps: [step] }, style.bpm) : testSong(style.id, PART_OF[part], 8, undefined, style.bpm)
  return loop(song, (id, time) => (id === style.id ? funStyleDef(solo) : getStyle(id, time)), (a) => filterLane(a, listen, focus))
}
