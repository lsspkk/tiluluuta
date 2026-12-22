/**
 * Pelimannivalssi, the bass's third (the user, 2026-12-22: "in pelimannivalssi the 3rds are most
 * common passing tones for the bass"): the same style, the bass's note on beat 3 before a change
 * mostly the chord's third (C E | F, C E | G, C E | Am), the scale passing tone, the half step and
 * the fifth less often. Every other lane as the code has it.
 */
import { FUN_STYLES, type FunStyle, type PartLanes } from '../../lib/styles/fun'
import { lane, withAlts } from '../../lib/styles/laneKit'
import { moveAlts } from '../../lib/styles/moves'
import type { Candidate } from '../versions'

const code = FUN_STYLES.find((s) => s.id === 'pelimannivalssi') as FunStyle
const BASS = withAlts(lane({ 1: 92, 5: 82, 3: 80 }, '1...........', '5...........'), [...moveAlts('1.......?...', { 3: 5, P: 2, H: 1, 5: 1 })])
const withBass = (p: PartLanes): PartLanes => ({ ...p, bass: { inst: 'upright', lane: BASS, len: 1.6 } })
const verse = withBass(code.parts.verse)
const chorus = withBass(code.parts.chorus)

export const candidate: Candidate = {
  about: "the bass's passing note into a change mostly the chord's third (the user's ear), then the scale tone, the half step, the fifth",
  style: { ...code, parts: { ...code.parts, verse, chorus, c: verse, d: chorus } },
  step: { code: 'compared', date: '2026-12-22', task: 'chat', note: "the bass's passing note mostly the third", sources: [] },
}
