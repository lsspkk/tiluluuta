#!/usr/bin/env node
/**
 * Copies the band's samples from smplr's sample host (smpldsnds.github.io) into
 * app/public/sounds/, so the app serves them from our own site (Task 5).
 *
 * Only what the app loads: app/src/lib/audio/sounds.json names the piano and bass note ranges and
 * the drum files; the selection rule is the one smplr applies to `notesToLoad` (a sample is kept
 * when its key range overlaps the range). m4a only. Files already on disk are skipped; sample
 * files on disk that the set no longer names are deleted (Task 47 slimmed the set).
 *
 *   app/public/sounds/piano/<name>.m4a   Splendid Grand Piano, the velocity layers sounds.json's
 *                                        piano.groups use, notes thinned to piano.maxShift
 *                                        (Public Domain). Writes the kept notes to piano.samples.
 *   app/public/sounds/bass/<sfz> + pizz/  Smolken double bass, pizzicato, the first bass.takes
 *                                        round-robin takes per dynamic (CC0)
 *   app/public/sounds/drums/<dir>/<file>  Hydrogen GMRockKit + h2o808 (GPL-2.0)
 *
 * Plus each set's LICENSE file, and FILES.md: every copied file with its source URL.
 * README.md in that folder (authors, licences) is written by hand. Writes the set's `version` and
 * total `bytes` into sounds.json (the app's device cache is keyed on the version).
 *
 * Usage: node scripts/fetch-sounds.mjs        Built-ins only. Licences: docs/audio/sound-library.md.
 */
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'app/public/sounds')
const CONFIG = JSON.parse(readFileSync(join(ROOT, 'app/src/lib/audio/sounds.json'), 'utf8'))
const SMPLR = join(ROOT, 'app/node_modules/smplr/dist/index.mjs')

const HOST = 'https://smpldsnds.github.io'
const PIANO = `${HOST}/sfzinstruments-splendid-grand-piano/samples`
const BASS = `${HOST}/sfzinstruments-dsmolken-double-bass`
const KIT = `${HOST}/hydrogen-drum-samples`

const overlaps = ([a, b], [c, d]) => a <= d && c <= b

/** smplr's Splendid Grand Piano table (not exported): layer name → [midi, sample name][]. */
function pianoLayers() {
  const src = readFileSync(SMPLR, 'utf8')
  const start = src.indexOf('var LAYERS = [', src.indexOf('// src/splendid-grand-piano.ts'))
  if (start < 0) throw new Error('Splendid Grand Piano table not found in smplr; did smplr change?')
  const block = src.slice(start, src.indexOf('\n];', start))
  return Object.fromEntries(
    block
      .split(/\n  \{\n/)
      .slice(1)
      .map((layer) => [/name: "(\w+)"/.exec(layer)[1], [...layer.matchAll(/\[(\d+), "([^"]+)"\]/g)].map((m) => [Number(m[1]), m[2]])]),
  )
}

/**
 * The fewest samples of one layer that play every note low..high shifted by at most maxShift
 * semitones (smplr gives each note its nearest sample). Greedy: for the lowest note not yet
 * covered, the highest sample within reach.
 */
function thin(samples, low, high, maxShift) {
  const sorted = [...samples].sort((a, b) => a[0] - b[0])
  const kept = []
  let covered = low - 1
  while (covered < high) {
    const note = covered + 1
    const reach = sorted.filter(([midi]) => Math.abs(midi - note) <= maxShift)
    if (!reach.length) throw new Error(`no piano sample within ${maxShift} of MIDI ${note}`)
    const pick = reach[reach.length - 1]
    kept.push(pick)
    covered = pick[0] + maxShift
  }
  return kept
}

/** layer name → the kept [midi, sample name][] for every layer piano.groups uses. */
function pianoSamples() {
  const { low, high, maxShift, groups } = CONFIG.piano
  const layers = pianoLayers()
  return Object.fromEntries([...new Set(groups.map((g) => g.layer))].map((name) => [name, thin(layers[name], low, high, maxShift)]))
}

function pianoFiles(samples) {
  return Object.values(samples)
    .flat()
    .map(([, name]) => ({ url: `${PIANO}/${encodeURIComponent(name)}.m4a`, to: `piano/${name}.m4a` }))
}

/** Sample paths of the pizz sfz whose key range overlaps the bass range, takes 1..bass.takes (group values inherited). */
function bassFiles(sfz) {
  const range = [CONFIG.bass.low, CONFIG.bass.high]
  const files = new Set()
  const takes = CONFIG.bass.takes ?? Infinity
  let group = {}
  let current = null
  const flush = () => {
    if (!current?.sample) return
    const p = { ...group, ...current }
    const take = Number(p.seq_position ?? 1)
    if (take <= takes && overlaps([Number(p.lokey ?? 0), Number(p.hikey ?? 127)], range)) files.add(p.sample.replace(/\\/g, '/').replace(/\.wav$/i, ''))
  }
  for (const raw of sfz.split('\n')) {
    const line = raw.replace(/\/\/.*$/, '').trim()
    if (line === '<group>') (flush(), (group = {}), (current = null))
    else if (line === '<region>') (flush(), (current = {}))
    else if (line.includes('=')) {
      const [k, ...v] = line.split('=')
      ;(current ?? group)[k.trim()] = v.join('=').trim()
    }
  }
  flush()
  return [...files].map((f) => ({ url: `${BASS}/${f.split('/').map(encodeURIComponent).join('/')}.m4a`, to: `bass/${f}.m4a` }))
}

async function download({ url, to }) {
  const path = join(OUT, to)
  if (existsSync(path)) return 0
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${res.status} ${url}`)
  const data = Buffer.from(await res.arrayBuffer())
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, data)
  return data.length
}

const sfzRes = await fetch(`${BASS}/${CONFIG.bass.sfz}`)
if (!sfzRes.ok) throw new Error(`${sfzRes.status} bass sfz`)
const sfz = await sfzRes.text()
mkdirSync(join(OUT, 'bass'), { recursive: true })
writeFileSync(join(OUT, 'bass', CONFIG.bass.sfz), sfz)

// The licence texts travel with the samples (GPL-2.0 asks for it; the CC0 deed for clarity).
const RAW = 'https://raw.githubusercontent.com/smpldsnds'
const licences = [
  { url: `${RAW}/hydrogen-drum-samples/main/LICENSE`, to: 'drums/LICENSE' },
  { url: `${RAW}/sfzinstruments-dsmolken-double-bass/main/LICENSE`, to: 'bass/LICENSE' },
]
const samples = pianoSamples()
const jobs = [
  ...pianoFiles(samples),
  ...bassFiles(sfz),
  ...Object.values(CONFIG.drums).map((f) => ({ url: `${KIT}/${f}`, to: `drums/${f}` })),
  ...licences,
]
let bytes = 0
for (let i = 0; i < jobs.length; i += 8) bytes += (await Promise.all(jobs.slice(i, i + 8).map(download))).reduce((a, b) => a + b, 0)
// Sample files a slimmer set no longer names go away, so the site serves only what the app loads.
const wanted = new Set(jobs.map((j) => j.to))
const onDisk = (dir) =>
  existsSync(join(OUT, dir)) ? readdirSync(join(OUT, dir), { recursive: true }).map((f) => `${dir}/${f}`).filter((f) => f.endsWith('.m4a')) : []
const stale = ['piano', 'bass', 'drums'].flatMap(onDisk).filter((f) => !wanted.has(f))
for (const f of stale) rmSync(join(OUT, f))
if (stale.length) console.log(`removed ${stale.length} sample files the set no longer uses`)
// FILES.md: every file in app/public/sounds/, the URL it was copied from (provenance record).
const seen = new Set()
const rows = jobs.filter((j) => !seen.has(j.to) && seen.add(j.to)).map((j) => `| ${j.to} | ${j.url} |`)
rows.unshift(`| bass/${CONFIG.bass.sfz} | ${BASS}/${CONFIG.bass.sfz} |`)
writeFileSync(
  join(OUT, 'FILES.md'),
  `# Every copied file and where it came from\n\nWritten by scripts/fetch-sounds.mjs; authors and licences: README.md in this folder.\n\n| File | Copied from |\n| ---- | ----------- |\n${rows.join('\n')}\n`,
)
// sounds.json gets the version and size of this set: the app keys its device cache on the
// version (a new set is downloaded again) and tells the child how big the download is.
const CONFIG_PATH = join(ROOT, 'app/src/lib/audio/sounds.json')
const files = [...seen, `bass/${CONFIG.bass.sfz}`].sort()
const sizes = files.map((f) => statSync(join(OUT, f)).size)
const version = createHash('sha1').update(files.map((f, i) => `${f} ${sizes[i]}`).join('\n')).digest('hex').slice(0, 8)
const config = JSON.parse(readFileSync(CONFIG_PATH, 'utf8'))
const piano = { ...config.piano, samples }
writeFileSync(CONFIG_PATH, JSON.stringify({ ...config, piano, version, bytes: sizes.reduce((a, b) => a + b, 0) }, null, 2) + '\n')
console.log(`${jobs.length} files in app/public/sounds/ (${(bytes / 1e6).toFixed(1)} MB downloaded now)`)

// The app's per-file list (path, size, sha1): what the device downloads and keeps (Task 54).
await import('./sound-files.mjs')
