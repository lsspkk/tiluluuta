#!/usr/bin/env node
/**
 * Measures the band's samples once and sets the instrument volumes from the measurements.
 * The method and the sources are in docs/audio/mix.md. In short:
 *   1. Loudness of one note per instrument: ffmpeg EBU R128 (ITU BS.1770) momentary max, and
 *      its true peak, at full gain.
 *   2. Gain at the grooves' typical velocity, the way smplr applies it (piano and drums
 *      (v/127)²; the bass follows its sfz amp_velcurve).
 *   3. Notes sounding together add as power: a triad is +10·log10(3) dB, the kit's kick + snare
 *      + hat sum the same way.
 *   4. Drums, bass and chords equally loud (De Man et al. 2014); the bass peak at least 1.5 dB
 *      under the kick peak (Maas). smplr squares the volume: d dB = volume × 10^(d/40).
 * Writes app/src/lib/audio/mix.gen.ts. Downloads go to sample-crate/measure/ (git-ignored).
 *
 * Usage: node scripts/measure-samples.mjs     (needs ffmpeg and network on first run)
 * Built-ins only.
 */
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const CACHE = join(ROOT, 'sample-crate/measure')
const OUT = join(ROOT, 'app/src/lib/audio/mix.gen.ts')
const GROOVES = join(ROOT, 'app/src/lib/styles/mma-grooves.gen.ts')

const KIT = 'https://smpldsnds.github.io/hydrogen-drum-samples/'
const PIANO = 'https://smpldsnds.github.io/sfzinstruments-splendid-grand-piano/samples/'
const BASS = 'https://smpldsnds.github.io/sfzinstruments-dsmolken-double-bass/'

/** Same files as app/src/lib/audio/band.ts. */
const DRUMS = {
  kick: 'h2ogmbd/Kick-Med.m4a',
  snare: 'h2ogmsn/Snare-Med.m4a',
  stick: 'h2ogmsn/SideStick-Med.m4a',
  clap: 'h2ogmcp/HandClap.m4a',
  hat: 'h2ogmhh/HatClosed-Med.m4a',
  hatOpen: 'h2ogmhh/HatOpen-Med.m4a',
  hatPedal: 'h2ogmhh/HatPedal-Med.m4a',
  ride: 'h2ogmcy/Ride-Med.m4a',
  rideBell: 'h2ogmcy/Bell-Med.m4a',
  crash: 'h2ogmcy/Crash-Med.m4a',
  tomHi: 'h2ogmht/Tom1-Med.m4a',
  tomMid: 'h2ogmmt/Tom2-Med.m4a',
  tomLow: 'h2ogmft/TomFloor-Med.m4a',
  cowbell: 'h2ogmcb/Cowbell-Med.m4a',
  shaker: 'h2o808/808_Shaker.m4a',
  clave: 'h2o808/808_Clave.m4a',
  conga: 'h2o808/808_Conga.m4a',
}
/** Piano layers (smplr SplendidGrandPiano), one sample at middle C (their "C3" = MIDI 60). */
const PIANO_LAYERS = [
  { name: 'PPP', vel: [1, 40], file: 'PP C3' }, // PP samples through a 1 kHz low-pass in smplr
  { name: 'PP', vel: [41, 67], file: 'PP C3' },
  { name: 'MP', vel: [68, 84], file: 'Mp C3' },
  { name: 'MF', vel: [85, 100], file: 'MF C3' },
  { name: 'FF', vel: [101, 127], file: 'FF C3' },
]
/** Bass layers (Smolken pizz sfz), one note G1 (MIDI 31); curve = the layer's amp_velcurve. */
const BASS_LAYERS = [
  { name: 'p', vel: [1, 74], file: 'pizz/pizz_g1_pa', curve: (v) => Math.min(1, v / 54) },
  { name: 'm', vel: [75, 120], file: 'pizz/pizz_g1_ma', curve: (v) => v / 120 },
  { name: 'f', vel: [121, 127], file: 'pizz/pizz_g1_fa', curve: (v) => (v / 127) ** 2 },
]

const db = (gain) => 20 * Math.log10(gain)
const powerSum = (levels) => 10 * Math.log10(levels.reduce((s, l) => s + 10 ** (l / 10), 0))
const r1 = (x) => Math.round(x * 10) / 10

function fetchOnce(url, name) {
  mkdirSync(CACHE, { recursive: true })
  const path = join(CACHE, name.replace(/[/ ]/g, '_'))
  if (!existsSync(path)) execFileSync('curl', ['-sfL', '-o', path, url])
  return path
}

/** EBU R128 momentary max (LUFS) and true peak (dBFS) of a file, mono, at full gain. */
function measureFile(path) {
  const run = spawnSync(
    'ffmpeg',
    ['-hide_banner', '-nostats', '-v', 'verbose', '-i', path, '-ac', '1', '-af', 'apad=pad_dur=1,ebur128=peak=true:framelog=verbose', '-f', 'null', '-'],
    { encoding: 'utf8' },
  )
  const out = run.stderr
  const moments = [...out.matchAll(/ M:\s*(-?[\d.]+)/g)].map((m) => Number(m[1])).filter((x) => x > -120)
  const peak = /Peak:\s*(-?[\d.]+) dBFS/.exec(out.slice(out.lastIndexOf('Summary')))
  if (!moments.length) throw new Error(`no loudness for ${path}`)
  return { momentary: Math.max(...moments), peak: peak ? Number(peak[1]) : NaN }
}

// ---------- 1. measure ----------

const drums = Object.fromEntries(Object.entries(DRUMS).map(([k, f]) => [k, measureFile(fetchOnce(KIT + f, f))]))
const piano = PIANO_LAYERS.map((l) => ({ ...l, ...measureFile(fetchOnce(PIANO + encodeURI(l.file) + '.ogg', l.file + '.ogg')) }))
const bass = BASS_LAYERS.map((l) => ({ ...l, ...measureFile(fetchOnce(BASS + l.file + '.ogg', l.file + '.ogg')) }))

// ---------- 2. typical velocities from the grooves ----------

const src = readFileSync(GROOVES, 'utf8')
const grooves = JSON.parse(src.slice(src.indexOf('= [') + 2))
const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b)
  return s[Math.floor(s.length / 2)]
}
const vels = (roles, drum) =>
  grooves.flatMap((g) => g.tracks.filter((t) => roles.includes(t.role) && (!drum || drum.includes(t.drum))).flatMap((t) => t.bars.flat().map((n) => n.vel)))
const typical = {
  drums: median(vels(['drums'], ['kick', 'snare', 'hat'])),
  bass: median(vels(['bass', 'walk'])),
  piano: median(vels(['piano'])),
}
const layerOf = (layers, v) => layers.find((l) => v >= l.vel[0] && v <= l.vel[1])

// ---------- 3. one "unit" per instrument at its typical velocity, gain 1 ----------

const vGain = (v) => db((v / 127) ** 2)
const kitParts = ['kick', 'snare', 'hat'].map((k) => drums[k].momentary + vGain(typical.drums))
const unit = {
  drums: powerSum(kitParts),
  bass: (() => {
    const l = layerOf(bass, typical.bass)
    return l.momentary + db(l.curve(typical.bass))
  })(),
  piano: layerOf(piano, typical.piano).momentary + vGain(typical.piano) + 10 * Math.log10(3),
}

// ---------- 4. volumes: equal loudness, drums as the anchor ----------

const DRUM_VOLUME = 100
const volGain = (vol) => 40 * Math.log10(vol / 127) // dB
const fromGain = (g) => 127 * 10 ** (g / 40)
const target = unit.drums + volGain(DRUM_VOLUME)
const gains = { drums: volGain(DRUM_VOLUME), bass: target - unit.bass, piano: target - unit.piano }

// Maas: the bass peak sits 1.5–4 dB under the kick. Take the gentle end (1.5) as a ceiling.
const kickPeak = drums.kick.peak + vGain(typical.drums) + gains.drums
const bassLayer = layerOf(bass, typical.bass)
const bassPeak = bassLayer.peak + db(bassLayer.curve(typical.bass)) + gains.bass
const bassCut = Math.max(0, bassPeak - (kickPeak - 1.5))
gains.bass -= bassCut

// Leave 4 dB headroom under smplr's 127 for the mixer's "loud" setting (lib/audio/mix.ts),
// moving all three down together.
const HEADROOM_DB = 4
const over = Math.max(0, ...Object.values(gains).map((g) => g + HEADROOM_DB))
for (const k of Object.keys(gains)) gains[k] -= over
const volumes = Object.fromEntries(Object.entries(gains).map(([k, g]) => [k, Math.round(fromGain(g))]))

// ---------- report and write ----------

console.log('typical velocity', typical)
console.log('drums (momentary LUFS / peak dBFS):')
for (const [k, m] of Object.entries(drums)) console.log(`  ${k.padEnd(9)} ${r1(m.momentary)} / ${r1(m.peak)}`)
for (const l of piano) console.log(`  piano ${l.name.padEnd(4)} ${r1(l.momentary)} / ${r1(l.peak)}`)
for (const l of bass) console.log(`  bass ${l.name.padEnd(5)} ${r1(l.momentary)} / ${r1(l.peak)}`)
console.log('unit loudness at gain 1:', Object.fromEntries(Object.entries(unit).map(([k, v]) => [k, r1(v)])))
console.log(`bass peak rule: cut ${r1(bassCut)} dB; moved all down ${r1(over)} dB`)
console.log('volumes', volumes)

const measured = {
  typicalVelocity: typical,
  drums: Object.fromEntries(Object.entries(drums).map(([k, m]) => [k, { momentary: r1(m.momentary), peak: r1(m.peak) }])),
  piano: Object.fromEntries(piano.map((l) => [l.name, { momentary: r1(l.momentary), peak: r1(l.peak) }])),
  bass: Object.fromEntries(bass.map((l) => [l.name, { momentary: r1(l.momentary), peak: r1(l.peak) }])),
  unit: Object.fromEntries(Object.entries(unit).map(([k, v]) => [k, r1(v)])),
  bassPeakCutDb: r1(bassCut),
}
writeFileSync(
  OUT,
  `/**
 * GENERATED by scripts/measure-samples.mjs — do not edit; run it again after changing samples or
 * grooves. Method and sources: docs/audio/mix.md. Trim by ear in lib/audio/mix.ts, not here.
 */

/** smplr instrument volumes (0..127) that make drums, bass and chords equally loud. */
export const BASE_VOLUME = ${JSON.stringify(volumes)} as const

/** What was measured (LUFS momentary max / dBFS true peak at full gain) and derived. */
export const MEASURED = ${JSON.stringify(measured, null, 1)}
`,
)
console.log(`wrote ${OUT.replace(ROOT + '/', '')}`)
