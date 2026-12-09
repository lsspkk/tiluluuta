/**
 * Style voicings: how a style colours and stacks the child's chords (docs/research/fun-patterns.md
 * § 7). The child's chord stays the chord; a style may add its 7th and 9th from the song's key and
 * moves each chord to the inversion nearest the last one (voice leading). Pure, no audio.
 */
import type { Chord } from './chords'
import type { Key } from './key'

/**
 * triad: the chord as entered (with its own 7th if it has one). seventh: the key's own 7th added
 * (Am → Am7, F → Fmaj7, G → G7 in C). ninth: 3rd, 5th, 7th and 9th, the root left to the bass
 * (rootless; no 9th where it would be a ♭9). wide: the future-bass spread, root and 5th low, the
 * colour notes an octave up.
 */
export type VoicingKind = 'triad' | 'seventh' | 'ninth' | 'wide'

const OWN: Record<Chord['quality'], number[]> = {
  maj: [0, 4, 7], min: [0, 3, 7], '7': [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], dim: [0, 3, 6], sus4: [0, 5, 7],
}
const SCALE = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10] }

const pc = (n: number) => ((n % 12) + 12) % 12

/** Is the note (semitones over the chord root) in the key? Without a key: a natural guess. */
function inKey(chord: Chord, interval: number, key: Key | null): boolean {
  if (!key) return interval === 2 || interval === (chord.quality === 'min' ? 10 : 11)
  return SCALE[key.mode].includes(pc(chord.root + interval - key.tonic))
}

/** The chord's 7th: its own, else the key's (minor 7th or major 7th), else none. */
function seventhOf(chord: Chord, key: Key | null): number | null {
  const own = OWN[chord.quality].find((i) => i >= 10)
  if (own) return own
  if (chord.quality === 'dim' || chord.quality === 'sus4') return null
  if (inKey(chord, 10, key)) return 10
  if (inKey(chord, 11, key)) return 11
  return null
}

/** Intervals over the root a voicing kind plays (the bass has the root in `ninth`). */
export function colourIntervals(chord: Chord, kind: VoicingKind, key: Key | null): number[] {
  const own = OWN[chord.quality]
  if (kind === 'triad' || chord.quality === 'dim' || chord.quality === 'sus4') return own
  const seventh = seventhOf(chord, key)
  const withSeventh = seventh ? [...own.filter((i) => i < 10), seventh] : own
  if (kind === 'seventh') return withSeventh
  const ninth = inKey(chord, 2, key) ? 14 : null
  const upper = withSeventh.filter((i) => i !== 0)
  return ninth ? [...upper, ninth] : upper.length >= 3 ? upper : withSeventh
}

/** Every way to stack the chord's notes upward from a bottom note in [lo, lo + 12). */
function inversions(pcs: number[], lo: number): number[][] {
  return pcs.map((_, b) => {
    const order = [...pcs.slice(b), ...pcs.slice(0, b)]
    let note = lo + pc(order[0] - lo)
    const v = [note]
    for (const p of order.slice(1)) {
      note += pc(p - note) || 12
      v.push(note)
    }
    return v
  })
}

/**
 * Voices a chord close to the previous voicing: the inversion with the least total movement, the
 * top note held steady when it can be; the first chord sits with its top near G4 (MIDI 67).
 */
export function voiceChord(chord: Chord, kind: VoicingKind, key: Key | null, prev: number[] | null): number[] {
  const ivs = colourIntervals(chord, kind, key)
  if (kind === 'wide') {
    const r = 48 + pc(chord.root - 48)
    return [...new Set([r, r + 7, ...ivs.filter((i) => i !== 0 && i !== 7).map((i) => r + 12 + pc(i)), r + 19])].sort((a, b) => a - b)
  }
  const all = inversions([...new Set(ivs.map((i) => pc(chord.root + i)))], 55)
  if (!prev?.length) return all.reduce((a, b) => (Math.abs(a.at(-1)! - 67) <= Math.abs(b.at(-1)! - 67) ? a : b))
  const cost = (v: number[]) => {
    let s = 0
    for (let i = 0; i < Math.min(v.length, prev.length); i++) s += Math.abs(v[i] - prev[i])
    return s + 0.6 * Math.abs(v.at(-1)! - prev.at(-1)!)
  }
  return all.reduce((a, b) => (cost(a) <= cost(b) ? a : b))
}
