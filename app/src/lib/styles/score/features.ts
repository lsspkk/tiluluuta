/**
 * A pattern's features (Task 144): a few cheap, musical numbers measured the same way on our lane
 * patterns and on human-made ones (MMA's grooves, Impro-Visor's styles, the Groove MIDI drummers
 * and POP909 pianists in our generated phrase files), so one can be compared with the other.
 * Pure.
 */

/** A pattern as onsets: beats from its start, with the bass's note role where known. */
export interface Hit { beat: number; role?: NoteRole }
export interface Shape { beats: number; hits: Hit[] }

/** What a bass note is to its chord. */
export type NoteRole = 'root' | 'fifth' | 'chord' | 'step' | 'approach'

/** The parts of a band a pattern is measured for: drums by kind of piece, bass, chords. */
export type ScoreRole = 'kick' | 'snare' | 'hat' | 'bass' | 'chords'

export type Features = Record<string, number>

/** The features of each role, in the order printed. */
export const FEATURES: Record<ScoreRole, string[]> = {
  kick: ['density', 'off8', 'off16', 'repeat'],
  snare: ['density', 'off8', 'off16', 'repeat'],
  hat: ['density', 'off8', 'off16', 'repeat'],
  bass: ['density', 'off8', 'off16', 'push', 'repeat', 'root', 'fifth', 'moving'],
  chords: ['density', 'off8', 'off16', 'push', 'repeat'],
}

const near = (x: number, y: number) => Math.abs(x - y) < 0.02

/**
 * density: onsets per beat; off8: share of onsets on an 8th off the beat; off16: share on a 16th
 * between; push: an onset in the last half beat (an anticipation of the next chord); repeat: how
 * alike the two halves are (shared onsets over all, 1 for a one-beat pattern); root, fifth: the
 * bass's share of roots and fifths; moving: its share of scale steps and approaches.
 */
export function featuresOf(role: ScoreRole, s: Shape): Features {
  const n = s.hits.length
  const frac = (b: number) => b - Math.floor(b + 1e-6)
  const off8 = n ? s.hits.filter((h) => near(frac(h.beat), 0.5)).length / n : 0
  const off16 = n ? s.hits.filter((h) => near(frac(h.beat), 0.25) || near(frac(h.beat), 0.75)).length / n : 0
  const half = s.beats / 2
  let repeat = 1
  if (s.beats >= 2) {
    const a = new Set(s.hits.filter((h) => h.beat < half - 1e-6).map((h) => Math.round(h.beat * 12)))
    const b = new Set(s.hits.filter((h) => h.beat >= half - 1e-6).map((h) => Math.round((h.beat - half) * 12)))
    const all = new Set([...a, ...b])
    repeat = all.size ? [...a].filter((x) => b.has(x)).length / all.size : 1
  }
  const f: Features = { density: n / s.beats, off8, off16, repeat }
  if (role === 'bass' || role === 'chords') f.push = s.hits.some((h) => h.beat >= s.beats - 0.5 - 1e-6 && h.beat > 0) ? 1 : 0
  if (role === 'bass') {
    const share = (r: NoteRole[]) => (n ? s.hits.filter((h) => h.role && r.includes(h.role)).length / n : 0)
    f.root = share(['root'])
    f.fifth = share(['fifth'])
    f.moving = share(['step', 'approach'])
  }
  return f
}

/** Our lane letters' roles (lib/styles/fun.ts): bass letters to a NoteRole. */
export function letterRole(ch: string): NoteRole {
  if (ch === '1' || ch === '8' || ch === 'd' || ch === 'p' || ch === 'T') return 'root'
  if (ch === '5' || ch === 'f' || ch === 'D') return 'fifth'
  if (ch === '3' || ch === '7' || ch === '9') return 'chord'
  if (ch === '2' || ch === '4' || ch === '6' || ch === 'P' || ch === 'Q') return 'step'
  return 'approach'
}

/** A lane pattern's steps (16ths, or `grid` per beat) as a Shape. */
export function shapeOfSteps(steps: string, grid = 4, bass = false): Shape {
  const hits: Hit[] = []
  for (let k = 0; k < steps.length; k++) if (steps[k] !== '.') hits.push({ beat: k / grid, ...(bass ? { role: letterRole(steps[k]) } : {}) })
  return { beats: steps.length / grid, hits }
}

/** The role of a drum lane by its piece name (our kit names and MMA's / Impro-Visor's drums). */
export function drumRole(piece: string): 'kick' | 'snare' | 'hat' | null {
  const p = piece.toLowerCase()
  if (/kick|bass_drum/.test(p)) return 'kick'
  if (/snare|clap|rim|stick|brush/.test(p)) return 'snare'
  if (/hat|ride|shaker|tamb|jingle|cymbal/.test(p)) return 'hat'
  return null
}
