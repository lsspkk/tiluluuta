/**
 * The piano: Splendid Grand Piano samples (Public Domain), our slimmer cut of smplr's
 * `SplendidGrandPiano` (Task 47). smplr's own loads all five velocity layers; we ship two, a soft
 * (MP) and a loud (MF) one, and every third semitone or so (no note shifted more than one
 * semitone). The cut is made by scripts/fetch-sounds.mjs into sounds.json (piano.groups, .samples);
 * velocity still sets the loudness inside a layer (smplr's velocity gain), and the softest notes go
 * through the same 1 kHz low-pass smplr's PPP layer uses. Sources: docs/audio/sound-library.md.
 */
import { Instrument } from 'smplr'
import type { SmplrPreset, SmplrRegion } from 'smplr'
import { SOUNDS, soundsUrl } from './sounds'

type Sample = [midi: number, name: string]

/** Each sample plays the notes nearer to it than to its neighbours (smplr's spreadKeyRanges). */
export function spreadKeys(samples: Sample[]): SmplrRegion[] {
  const sorted = [...samples].sort((a, b) => a[0] - b[0])
  return sorted.map(([midi, name], i) => ({
    sample: name,
    pitch: midi,
    keyRange: [i === 0 ? 0 : Math.floor((sorted[i - 1][0] + midi) / 2) + 1, i === sorted.length - 1 ? 127 : Math.floor((midi + sorted[i + 1][0]) / 2)],
  }))
}

export function pianoPreset(decayTime: number): SmplrPreset {
  const { groups } = SOUNDS.piano
  // JSON arrays type as (string | number)[]: back to [midi, name] pairs.
  const samples = SOUNDS.piano.samples as Record<string, (string | number)[][]>
  const layer = (name: string): Sample[] => samples[name].map(([midi, file]) => [Number(midi), String(file)])
  return {
    samples: { baseUrl: soundsUrl('piano'), formats: ['m4a'] },
    defaults: { ampRelease: decayTime },
    groups: groups.map((g) => ({
      velRange: [g.vel[0], g.vel[1]],
      ...('cutoff' in g ? { lpfCutoffHz: g.cutoff } : {}),
      regions: spreadKeys(layer(g.layer)),
    })),
  }
}

/** The grand piano as a smplr instrument (same options as smplr's own instruments). */
export const Piano = Instrument<{ decayTime?: number }>((_ctx, options, smplr) => smplr.loadInstrument(pianoPreset(options?.decayTime ?? 0.4)))
