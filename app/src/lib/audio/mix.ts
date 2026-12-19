/**
 * The mix: the child's level per role (drums, bass, chords), as a gain on the lane band's role
 * buses (funBand.ts). Each instrument's own level against the others is in funBand.ts (LEVEL,
 * DRUM_LEVEL). Method: docs/audio/mix.md.
 */

export type MixRole = 'drums' | 'bass' | 'piano'

export const MIX_ROLES: MixRole[] = ['drums', 'bass', 'piano']

/** The child's level per instrument: 0 = off, 5 = normal (as measured), 10 = loudest. */
export type Mix = Record<MixRole, number>

export const MIX_MAX = 10
export const MIX_NORMAL = 5

export const DEFAULT_MIX: Mix = { drums: MIX_NORMAL, bass: MIX_NORMAL, piano: MIX_NORMAL }

/** dB for a level: 3 dB a step below normal (1 = −12 dB), 0.8 dB a step above it (+4 dB at 10). */
function levelDb(level: number): number {
  if (level <= 0) return -Infinity
  return level <= MIX_NORMAL ? (level - MIX_NORMAL) * 3 : (level - MIX_NORMAL) * 0.8
}

/** Gain (0..) for a level. */
export function levelGain(level: number): number {
  const db = levelDb(level)
  return db === -Infinity ? 0 : 10 ** (db / 20)
}

/**
 * The device's mix (Task 118): a level per channel for every song and style: `drums` the kit, and
 * each instrument by its name (bass, piano, strings …), so a style with strings sets the strings.
 */
export type Levels = Record<string, number>
/** The kit's channel in Levels. */
export const DRUMS_CHANNEL = 'drums'

/** A saved level, or normal when missing or not a number (older saves). */
export function levelOf(mix: Partial<Record<string, number>> | undefined, role: string): number {
  const v = mix?.[role]
  return typeof v === 'number' ? Math.max(0, Math.min(MIX_MAX, v)) : MIX_NORMAL
}
