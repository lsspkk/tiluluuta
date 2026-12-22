#!/usr/bin/env node
// Genre profiles of human-made patterns (Task 144): every 4/4 pattern of MMA's grooves, Impro-Visor's
// styles and our real players' phrase files (Groove MIDI drummers, POP909 pianists), measured by
// app/src/lib/styles/score/features.ts, summed up per style family and role as quartiles. The
// scores (lib/styles/score/score.ts) say how typical one of our patterns is against these.
// Reads research/repos (data only, never run) and the app's generated files through the app's Vite;
// writes app/src/lib/styles/score/profiles.gen.ts.
//
//   node scripts/variation-profiles.mjs          write the profiles
//   node scripts/variation-profiles.mjs --print  print them, write nothing

import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, join } from 'node:path'
import { createRequire } from 'node:module'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const APP = join(ROOT, 'app')
const SCORE = join(APP, 'src', 'lib', 'styles', 'score')
const IV = join(ROOT, 'research', 'repos', 'improvisor', 'styles')

const requireApp = createRequire(join(APP, 'package.json'))
const vite = await import(pathToFileURL(requireApp.resolve('vite')).href)
const load = async (path) => (await vite.runnerImport(path, { root: APP, configFile: false, logLevel: 'silent' })).module
const { featuresOf, shapeOfSteps, drumRole, FEATURES } = await load(join(SCORE, 'features.ts'))
const { MMA_GROOVES } = await load(join(APP, 'src', 'lib', 'styles', 'mma-grooves.gen.ts'))
const { POP_DRUMS } = await load(join(APP, 'src', 'lib', 'styles', 'popDrums.gen.ts'))
const { POP_PIANO } = await load(join(APP, 'src', 'lib', 'styles', 'popPiano.gen.ts'))

/** Samples per family and role: { f: features, w: weight, src }. */
const samples = {}
const add = (family, role, shape, w, src) => {
  if (!shape.hits.length) return
  ;((samples[family] ??= {})[role] ??= []).push({ f: featuresOf(role, shape), w, src })
}

// ---------- MMA ----------

const MMA_FAMILY = { pop: 'pop', rock: 'pop', balladi: 'pop', purkkapop: 'pop', disko: 'tanssi', dance: 'tanssi', swing: 'jazz', bossa: 'jazz', folk: 'folk', country: 'folk' }
const mmaRole = (deg = '1') => {
  if (deg[0] === 'A') return 'approach'
  const d = deg.replace(/[+\-#b]/g, '')
  return d === '1' ? 'root' : d === '5' ? 'fifth' : d === '3' || d === '7' ? 'chord' : 'step'
}
let mmaCount = 0
for (const set of MMA_GROOVES) {
  const family = MMA_FAMILY[set.id]
  if (!family || set.time !== '4/4') continue
  for (const part of ['verse', 'chorus']) {
    const g = set.variants[part]
    for (let b = 0; b < g.bars; b++) {
      const drums = {}
      for (const t of g.tracks) {
        const notes = t.bars[b] ?? []
        if (t.role === 'drums') {
          const r = drumRole(t.drum ?? '')
          if (r) (drums[r] ??= []).push(...notes.map((n) => ({ beat: n.beat })))
        } else if ((t.role === 'bass' || t.role === 'walk') && notes.length) {
          add(family, 'bass', { beats: 4, hits: notes.map((n) => ({ beat: n.beat, role: mmaRole(n.deg) })) }, 1, `mma ${set.id}`)
          mmaCount++
        } else if (t.role === 'piano' || t.role === 'arp') {
          add(family, 'chords', { beats: 4, hits: dedupe(notes.map((n) => ({ beat: n.beat }))) }, 1, `mma ${set.id}`)
          mmaCount++
        }
      }
      for (const [r, hits] of Object.entries(drums)) add(family, r, { beats: 4, hits: dedupe(hits) }, 1, `mma ${set.id}`), mmaCount++
    }
  }
}

function dedupe(hits) {
  const seen = new Set()
  return hits.filter((h) => !seen.has(Math.round(h.beat * 48)) && seen.add(Math.round(h.beat * 48))).sort((a, b) => a.beat - b.beat)
}

// ---------- Impro-Visor ----------

const IV_FAMILY = [
  [/^(funk|funk-disco|beegees|bigbeat)$/, 'tanssi'],
  [/^(rock-(heavy-even|light-even|light|medium-even|medium|slow|brushes|50s)|pop-blues|ballad|rhythm-and-blues|soul-surge)$/, 'pop'],
  [/^(swing.*|bossa.*|bosamba|samba|latin.*|traditional-jazz|two-beat)$/, 'jazz'],
  [/^(folk-rock|irish|bluegrass|country-boogie|achy-breaky|ozark|zydeco|oldtime1-A)$/, 'folk'],
]
/** A duration like 4, 8., 2/3, 4+8 → beats. */
const beatsOf = (d) => d.split('+').reduce((sum, t) => {
  const m = /^(\d+)(\/3)?(\.)?$/.exec(t)
  if (!m) return sum
  let b = 4 / Number(m[1])
  if (m[2]) b *= 2 / 3
  if (m[3]) b *= 1.5
  return sum + b
}, 0)
/** One rule list → hits, the bass's roles by Impro-Visor's letters (B bass, C chord, S scale, A approach, X a degree). */
function readRules(text, bass) {
  const hits = []
  let at = 0
  const tokens = text.match(/\([^)]*\)|[A-Z][\d./+]*/g) ?? []
  for (const tok of tokens) {
    if (tok.startsWith('(')) {
      const [, deg, dur] = tok.slice(1, -1).trim().split(/\s+/)
      const d = (deg ?? '').replace(/[#b]/g, '')
      hits.push({ beat: at, ...(bass ? { role: d === '1' || d === '8' ? 'root' : d === '5' ? 'fifth' : d === '3' || d === '7' ? 'chord' : 'step' } : {}) })
      at += beatsOf(dur ?? '4')
      continue
    }
    const letter = tok[0]
    const len = beatsOf(tok.slice(1))
    if (letter !== 'R') {
      const role = letter === 'B' || letter === 'N' ? 'root' : letter === 'C' ? 'chord' : letter === 'A' ? 'approach' : 'step'
      hits.push({ beat: at, ...(bass ? { role } : {}) })
    }
    at += len
  }
  return { beats: at, hits }
}
let ivCount = 0
for (const file of readdirSync(IV).filter((f) => f.endsWith('.sty'))) {
  const name = file.slice(0, -4)
  const family = IV_FAMILY.find(([rx]) => rx.test(name))?.[1]
  if (!family) continue
  const text = readFileSync(join(IV, file), 'utf8')
  const weight = (block) => Number(/\(weight\s+([\d.]+)\)/.exec(block)?.[1] ?? 1) || 1
  for (const m of text.matchAll(/\((bass|chord)-pattern\s*\(rules([^]*?)\)\s*\(weight\s+([\d.]+)\)\)/g)) {
    const s = readRules(m[2], m[1] === 'bass')
    if (s.beats > 0 && s.beats <= 8) add(family, m[1] === 'bass' ? 'bass' : 'chords', s, Number(m[3]) || 1, `iv ${name}`), ivCount++
  }
  for (const m of text.matchAll(/\(drum-pattern([^]*?)\(weight\s+([\d.]+)\)/g)) {
    const roles = {}
    let beats = 0
    for (const d of m[1].matchAll(/\(drum\s+(\S+)([^)]*)\)/g)) {
      const r = drumRole(d[1])
      const s = readRules(d[2], false)
      beats = Math.max(beats, s.beats)
      if (r) (roles[r] ??= []).push(...s.hits)
    }
    for (const [r, hits] of Object.entries(roles)) if (beats > 0 && beats <= 8) add(family, r, { beats, hits: dedupe(hits) }, Number(m[2]) || 1, `iv ${name}`), ivCount++
  }
}

// ---------- our real players (Groove MIDI, POP909) ----------

let realCount = 0
for (const [id, parts] of Object.entries(POP_DRUMS)) {
  for (const g of Object.values(parts)) {
    for (const [piece, l] of Object.entries(g.lanes)) {
      const r = drumRole(piece)
      if (r) for (const bar of l.bars) add('pop', r, shapeOfSteps(bar), 3, `gmd ${id}`), realCount++
    }
  }
}
for (const [id, parts] of Object.entries(POP_PIANO)) {
  for (const p of Object.values(parts)) {
    for (const bar of p.bars) add('pop', 'chords', shapeOfSteps(bar), 3, `pop909 ${id}`), realCount++
    for (const bar of p.bass.bars) add('pop', 'bass', shapeOfSteps(bar, 4, true), 3, `pop909 ${id}`), realCount++
  }
}

// ---------- quartiles ----------

function quantile(list, q) {
  const sorted = [...list].sort((a, b) => a.v - b.v)
  const total = sorted.reduce((s, x) => s + x.w, 0)
  let acc = 0
  for (const x of sorted) {
    acc += x.w
    if (acc >= q * total) return x.v
  }
  return sorted[sorted.length - 1]?.v ?? 0
}
const round = (x) => Math.round(x * 1000) / 1000
const profiles = {}
for (const [family, roles] of Object.entries(samples)) {
  for (const [role, list] of Object.entries(roles)) {
    const out = { n: list.length, sources: [...new Set(list.map((s) => s.src.split(' ')[0]))], features: {} }
    for (const f of FEATURES[role]) {
      const vals = list.map((s) => ({ v: s.f[f] ?? 0, w: s.w }))
      out.features[f] = [round(quantile(vals, 0.25)), round(quantile(vals, 0.5)), round(quantile(vals, 0.75))]
    }
    ;(profiles[family] ??= {})[role] = out
  }
}

if (process.argv.includes('--print')) {
  console.log(JSON.stringify(profiles, null, 1))
  console.log(`MMA ${mmaCount}, Impro-Visor ${ivCount}, real players ${realCount} patterns`)
  process.exit(0)
}
const head = `/**
 * GENERATED by scripts/variation-profiles.mjs, do not edit (Task 144). Per style family and role,
 * the quartiles [q1, median, q3] of each feature (lib/styles/score/features.ts) over human-made 4/4
 * patterns: MMA's grooves (GPL-2.0-or-later), Impro-Visor's styles (GPL-2.0-or-later, its own
 * weights), the Groove MIDI drummers (CC BY 4.0) and POP909 pianists (MIT) of our phrase files
 * (weight 3). Numbers only: no pattern is copied. MMA ${mmaCount}, Impro-Visor ${ivCount}, real players ${realCount} patterns.
 */
export interface Profile { n: number; sources: string[]; features: Record<string, [number, number, number]> }

export const PROFILES: Record<string, Record<string, Profile>> = `
writeFileSync(join(SCORE, 'profiles.gen.ts'), `${head}${JSON.stringify(profiles, null, 1)}\n`)
console.log(`wrote profiles.gen.ts: MMA ${mmaCount}, Impro-Visor ${ivCount}, real players ${realCount} patterns`)
