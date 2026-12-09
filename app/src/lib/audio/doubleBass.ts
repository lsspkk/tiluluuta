/**
 * The double bass: D. Smolken's pizzicato sfz (royalty-free), loaded through smplr with our own
 * reading of the sfz file. smplr 1.3's `Smolken` reads this file wrong in two ways, and every bass
 * note then plays about 12 samples at once (some 15–20 dB too loud):
 *   - a group's velocity range is kept only when it has both `lovel` and `hivel`; the soft group
 *     (only `hivel=74`) and the loud one (only `lovel=121`) then play at every velocity.
 *     sfz defaults are lovel=0, hivel=127.
 *   - `seq_length` (the round-robin) is read only on `<group>`; this file puts it on each
 *     `<region>`, so all four takes of a note sound together instead of taking turns.
 * Same samples and sound otherwise, served from our own site (sounds.ts), but only the first take
 * of each note and dynamic (Task 47: round-robin is hardly heard under a band, and it was 3/4 of
 * the bass download). Sources: docs/audio/sound-library.md.
 */
import { Instrument } from 'smplr'
import type { Curve, SmplrGroup, SmplrPreset, SmplrRegion } from 'smplr'
import { sampleStorage } from './sampleCache'
import { SOUNDS, noteRange, soundsUrl } from './sounds'

const BASE_URL = soundsUrl('bass')
const SFZ_URL = `${BASE_URL}${SOUNDS.bass.sfz}`
/** Round-robin takes per note and dynamic that we ship (sounds.json; the sfz has four or five). */
const TAKES = SOUNDS.bass.takes

type Props = Record<string, string>

const num = (props: Props, key: string): number | undefined => (key in props ? Number(props[key]) : undefined)

/** `amp_velcurve_N=v` points → smplr curve, (0,0) and (1,1) added as sfz does. */
function velCurve(props: Props): Curve | undefined {
  const points: [number, number][] = []
  for (const [key, value] of Object.entries(props)) {
    const m = /^amp_velcurve_(\d+)$/.exec(key)
    if (m && Number(m[1]) <= 127) points.push([Number(m[1]) / 127, Number(value)])
  }
  if (!points.length) return undefined
  if (!points.some(([x]) => x === 0)) points.push([0, 0])
  if (!points.some(([x]) => x === 1)) points.push([1, 1])
  return points.sort((a, b) => a[0] - b[0])
}

/** The sfz as headers with their `key=value` lines, comments removed. */
function tokenize(sfz: string): { header: string; props: Props }[] {
  const scopes: { header: string; props: Props }[] = []
  for (const raw of sfz.split('\n')) {
    const line = raw.replace(/\/\/.*$/, '').trim()
    if (!line) continue
    const header = /^<(\w+)>$/.exec(line)
    if (header) scopes.push({ header: header[1], props: {} })
    else {
      const eq = line.indexOf('=')
      if (eq > 0 && scopes.length) scopes[scopes.length - 1].props[line.slice(0, eq).trim()] = line.slice(eq + 1).trim()
    }
  }
  return scopes
}

/** sfz text → smplr preset, with sfz's velocity defaults and the round-robin length per group. */
export function bassPreset(sfz: string): SmplrPreset {
  const groups: SmplrGroup[] = []
  let groupProps: Props = {}
  let group: SmplrGroup | null = null
  for (const { header, props } of tokenize(sfz)) {
    if (header === 'group') {
      groupProps = props
      group = {
        velRange: [num(props, 'lovel') ?? 0, num(props, 'hivel') ?? 127],
        group: num(props, 'group'),
        offBy: num(props, 'off_by'),
        ampRelease: num(props, 'ampeg_release'),
        regions: [],
      }
      groups.push(group)
    } else if (header === 'region' && group && props.sample) {
      const merged = { ...groupProps, ...props }
      const lokey = num(merged, 'lokey') ?? 0
      const hikey = num(merged, 'hikey') ?? 127
      // Only the first `takes` round-robin takes are on our site (Task 47).
      const seqPosition = num(merged, 'seq_position') ?? 1
      if (seqPosition > TAKES) continue
      const seqLength = num(merged, 'seq_length')
      if (seqLength !== undefined) group.seqLength = Math.min(seqLength, TAKES)
      const region: SmplrRegion = {
        sample: props.sample.replace(/\\/g, '/').replace(/\.wav$/i, ''),
        keyRange: [lokey, hikey],
        pitch: num(merged, 'pitch_keycenter') ?? lokey,
        seqPosition,
      }
      const curve = velCurve(merged)
      if (curve) region.ampVelCurve = curve
      group.regions.push(region)
    }
  }
  return { samples: { baseUrl: BASE_URL, formats: ['m4a'] }, groups: groups.filter((g) => g.regions.length) }
}

/** The pizzicato double bass as a smplr instrument (same options as smplr's own instruments). */
export const DoubleBass = Instrument<object>((_ctx, _options, smplr) =>
  sampleStorage
    .fetch(SFZ_URL)
    .then((r) => {
      if (!r.ok) throw new Error(`bass sfz: ${r.status}`)
      return r.text()
    })
    // Only the notes the band plays: the sfz's noise regions and top notes are not on our site.
    .then((sfz) => smplr.loadInstrument(bassPreset(sfz), { notesToLoad: { notes: noteRange(SOUNDS.bass), fallback: 'nearest' } })),
)
