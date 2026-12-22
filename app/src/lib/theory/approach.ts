/**
 * Approach notes into the next chord's bass note, from tonal (MIT, `Scale.approaches` with the
 * chord's scale in the song's key: docs/research/theory-libraries.md). Our small face, so the
 * rest of the app doesn't import tonal. Pure, no audio.
 *
 * Kinds (the common ways a walking bass moves into a chord change; their weights per style:
 * docs/research/theory-variations.md § 5): a half step below or above the target, the scale step
 * below or above it, the target's fifth (its dominant) above or below.
 */
import { chordScale } from '@tonaljs/chord'
import { fromMidiSharps, midi } from '@tonaljs/note'
import { approaches } from '@tonaljs/scale'
import type { Chord } from './chords'
import type { Key } from './key'

export type ApproachKind = 'below' | 'above' | 'scaleBelow' | 'scaleAbove' | 'dominantBelow' | 'dominantAbove'

const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
/** tonal's names for our kinds: the same ids, but for major and minor (Task 96). */
const SUFFIX: Partial<Record<Chord['quality'], string>> = { maj: '', min: 'm' }

/** The chord as a tonal symbol ("C#m7"). */
export function tonalSymbol(chord: Chord): string {
  return NAMES[chord.root] + (SUFFIX[chord.quality] ?? chord.quality)
}

/** The key as a tonal key name ("A minor"). */
export function tonalKey(key: Key): string {
  return `${NAMES[key.tonic]} ${key.mode}`
}

/**
 * The approach note of `kind` into `target` (a MIDI note: the next chord's bass), over the scale
 * `chord` (the next chord) has in `key`. A half step below when tonal gives nothing.
 */
export function approachNote(kind: ApproachKind, target: number, chord: Chord, key: Key | null): number {
  const scale = chordScale(tonalSymbol(chord), key ? { key: tonalKey(key) } : undefined)
  const note = approaches(scale, fromMidiSharps(target))[kind]
  return midi(note) ?? target - 1
}
