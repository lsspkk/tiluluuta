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
/**
 * `power`: the rock guitar's power chord, root, fifth and octave from the root in E2–E3 (no third:
 * distortion makes a third sound muddy; Task 100, docs/theory-book/genres.yaml rock).
 */
export type VoicingKind = 'triad' | 'seventh' | 'ninth' | 'wide' | 'power'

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
  if (kind === 'power') return [0, chord.quality === 'dim' ? 6 : 7, 12]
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
 * How the voices move into the next chord (voice-leading motion types: music21's
 * VoiceLeadingQuartet, [lib-music21-voiceleading](../../../../docs/web/lib-music21-voiceleading.txt);
 * common tones and the shortest way, [vl-berklee-voice-leading](../../../../docs/web/vl-berklee-voice-leading.txt),
 * [vl-wiki-voice-leading](../../../../docs/web/vl-wiki-voice-leading.txt)):
 * - near: the least total movement (the law of the shortest way);
 * - common: keep as many notes as possible where they are, then the least movement;
 * - contrary: the voices move against the bass (bass up, voices down, and back);
 * - up / down: the voices rise / fall together (similar motion), the top note too.
 * Every kind avoids a top voice in parallel fifths or octaves with the bass where it can.
 */
export type Lead = 'near' | 'common' | 'contrary' | 'up' | 'down'
export const LEADS: Lead[] = ['near', 'common', 'contrary', 'up', 'down']
/** A lead the arranger plays: a voice-leading lead, or a top-tone lead of the theory book (voicing.yaml). */
export type AnyLead = Lead | `top.${string}`
export const isTopLead = (lead: AnyLead | undefined): lead is `top.${string}` => !!lead && lead.startsWith('top.')

/** The bass's move into this chord (MIDI notes), for contrary motion and parallels. */
export interface BassMove { from: number; to: number }

/** Signed movement of each voice, voice by voice from the bottom. */
function motion(v: number[], prev: number[]): number[] {
  return Array.from({ length: Math.min(v.length, prev.length) }, (_, i) => v[i] - prev[i])
}

/**
 * Voices a chord after the previous voicing by `lead` (near when unset); the first chord sits with
 * its top near G4 (MIDI 67). Inversions an octave either way are tried, kept between C3 and C6.
 */
export function voiceChord(chord: Chord, kind: VoicingKind, key: Key | null, prev: number[] | null, lead: Lead = 'near', bass?: BassMove): number[] {
  const ivs = colourIntervals(chord, kind, key)
  if (kind === 'power') {
    const r = 40 + pc(chord.root - 40)
    return [r, r + (chord.quality === 'dim' ? 6 : 7), r + 12]
  }
  if (kind === 'wide') {
    const r = 48 + pc(chord.root - 48)
    return [...new Set([r, r + 7, ...ivs.filter((i) => i !== 0 && i !== 7).map((i) => r + 12 + pc(i)), r + 19])].sort((a, b) => a - b)
  }
  const base = inversions([...new Set(ivs.map((i) => pc(chord.root + i)))], 55)
  if (!prev?.length) return base.reduce((a, b) => (Math.abs(a.at(-1)! - 67) <= Math.abs(b.at(-1)! - 67) ? a : b))
  const all = [-12, 0, 12].flatMap((o) => base.map((v) => v.map((n) => n + o))).filter((v) => v[0] >= 48 && v.at(-1)! <= 84)
  const bassDir = bass ? Math.sign(bass.to - bass.from) : 0
  const parallel = (v: number[]) => {
    if (!bass || !bassDir) return 0
    const top = v.at(-1)! - prev.at(-1)!
    const was = pc(prev.at(-1)! - bass.from), now = pc(v.at(-1)! - bass.to)
    return Math.sign(top) === bassDir && was === now && (now === 0 || now === 7) ? 6 : 0
  }
  const cost = (v: number[]) => motion(v, prev).reduce((s, m) => s + Math.abs(m), 0) + 0.6 * Math.abs(v.at(-1)! - prev.at(-1)!) + parallel(v)
  const sum = (v: number[]) => motion(v, prev).reduce((s, m) => s + m, 0)
  const best = (vs: number[][]) => vs.reduce((a, b) => (cost(a) <= cost(b) ? a : b))
  const toward = (dir: number) => all.filter((v) => Math.sign(sum(v)) === dir && Math.sign(v.at(-1)! - prev.at(-1)!) !== -dir)
  const pick = (vs: number[][]) => (vs.length ? best(vs) : best(all))
  switch (lead) {
    case 'up': return pick(toward(1))
    case 'down': return pick(toward(-1))
    case 'contrary': return bassDir ? pick(toward(-bassDir)) : best(all)
    case 'common': {
      const shared = (v: number[]) => v.filter((n) => prev.includes(n)).length
      const most = Math.max(...all.map(shared))
      return best(all.filter((v) => shared(v) === most))
    }
    default: return best(all)
  }
}
