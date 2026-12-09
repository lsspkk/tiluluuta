/**
 * The mix: measured base volumes (mix.gen.ts) + one trim per instrument + the child's level.
 * Method and numbers: docs/audio/mix.md. smplr squares the volume, so d dB = volume × 10^(d/40).
 */
import { BASE_VOLUME } from './mix.gen'

export type MixRole = 'drums' | 'bass' | 'piano'

export const MIX_ROLES: MixRole[] = ['drums', 'bass', 'piano']

/** Trim by ear after a phone test, in dB ("bass −3" = bass: -3). 0 = as measured. */
// 2026-12-07 phone test, after the bass sfz fix: drums 6, bass 4, piano 6 sounded even on almost
// every style, i.e. the bass 3.8 dB under the other two (docs/audio/mix.md).
export const TRIM_DB: Record<MixRole, number> = { drums: 0, bass: -3.8, piano: 0 }

/** The child's level per instrument: 0 = off, 5 = normal (as measured), 10 = loudest. */
export type Mix = Record<MixRole, number>

export const MIX_MAX = 10
export const MIX_NORMAL = 5

export const DEFAULT_MIX: Mix = { drums: MIX_NORMAL, bass: MIX_NORMAL, piano: MIX_NORMAL }

/**
 * dB for a level: 3 dB a step below normal (1 = −12 dB), 0.8 dB a step above it, up to the
 * +4 dB headroom the base volumes leave under smplr's maximum (scripts/measure-samples.mjs).
 */
function levelDb(level: number): number {
  if (level <= 0) return -Infinity
  return level <= MIX_NORMAL ? (level - MIX_NORMAL) * 3 : (level - MIX_NORMAL) * 0.8
}

/** Gain (0..) for a level, the same steps in dB as the smplr instruments (the dance band, Task 51). */
export function levelGain(level: number): number {
  const db = levelDb(level)
  return db === -Infinity ? 0 : 10 ** (db / 20)
}

/** A saved level, or normal when missing or not a number (older saves). */
export function levelOf(mix: Partial<Mix> | undefined, role: MixRole): number {
  const v = mix?.[role]
  return typeof v === 'number' ? Math.max(0, Math.min(MIX_MAX, v)) : MIX_NORMAL
}

/** smplr volume (0..127) for an instrument at a level. */
export function volumeFor(role: MixRole, level: number = MIX_NORMAL): number {
  const db = TRIM_DB[role] + levelDb(level)
  if (db === -Infinity) return 0
  return Math.min(127, Math.round(BASE_VOLUME[role] * 10 ** (db / 40)))
}
