#!/usr/bin/env node
// A style's variations with their scores (Task 144): per part and lane, every alternative's weight
// in the code, its score 0–9 (typicality against human-made patterns plus the theory book's
// points), the features behind it and the rules that applied; then the found variations (small
// changes of the patterns) a scored version adds. Reads the app's styles through the app's Vite.
//
//   node scripts/variation-scores.mjs pop diskopop      these styles
//   node scripts/variation-scores.mjs pop --verse       only the verse (or --chorus)
//   node scripts/variation-scores.mjs pop --why         every feature, not only those off the profile
//   node scripts/variation-scores.mjs pop --masked      also the masked moves (they keep their data odds)

import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, join } from 'node:path'
import { createRequire } from 'node:module'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const APP = join(ROOT, 'app')
const args = process.argv.slice(2)
const ids = args.filter((a) => !a.startsWith('--'))
if (!ids.length || args.includes('--help')) {
  console.log('node scripts/variation-scores.mjs <style id> [...] [--verse|--chorus] [--why]')
  process.exit(0)
}
const requireApp = createRequire(join(APP, 'package.json'))
const vite = await import(pathToFileURL(requireApp.resolve('vite')).href)
const load = async (p) => (await vite.runnerImport(join(APP, 'src', p), { root: APP, configFile: false, logLevel: 'silent' })).module
const { FUN_STYLES } = await load('lib/styles/fun.ts')
const { scoreSteps, foundFor, profileFamily } = await load('lib/styles/score/score.ts')

const why = args.includes('--why')
const masked = args.includes('--masked')
const parts = args.includes('--verse') ? ['verse'] : args.includes('--chorus') ? ['chorus'] : ['verse', 'chorus']
const show = (s) => {
  const f = Object.entries(s.features).filter(([, v]) => why || v.off > 0).map(([k, v]) => `${k} ${v.value}${v.off ? ` (off ${v.off})` : ''}`)
  const r = s.rules.map((x) => `${x.id} ${x.points > 0 ? '+' : ''}${x.points}`)
  return [f.length ? f.join(', ') : 'typical', ...r].join('; ')
}
for (const id of ids) {
  const style = FUN_STYLES.find((s) => s.id === id)
  if (!style) { console.log(`no style ${id}`); continue }
  const family = profileFamily(id)
  const grid = style.grid ?? 4
  console.log(`\n${id} (profile: ${family})`)
  for (const part of parts) {
    const p = style.parts[part]
    const lanes = [
      ...Object.entries(p.drums).map(([piece, l]) => [`drums.${piece}`, { kind: 'drum', piece }, l]),
      ...(p.bass ? [[`bass (${p.bass.inst})`, { kind: 'bass' }, p.bass.lane]] : []),
      ...p.chords.map((c, i) => [`chords.${i} (${c.inst})`, { kind: 'chords' }, c.lane]),
    ]
    console.log(` ${part}`)
    for (const [name, kind, lane] of lanes) {
      if (lane.real) { console.log(`  ${name}: a real player's phrase, not scored`); continue }
      const pats = [...lane.bars.map((steps, b) => ({ id: `bar${b}`, steps, weight: lane.weight ?? 5 })), ...(lane.alts ?? [])]
      if (pats.length < 2) continue
      console.log(`  ${name}`)
      const hidden = pats.filter((a) => a.mask).length
      for (const a of pats) {
        if (a.mask && !masked) continue
        const s = scoreSteps(family, kind, a.steps, grid)
        if (!s) continue
        const mask = a.mask ? ' [masked: keeps its weight]' : ''
        console.log(`    ${a.id.padEnd(16)} ${a.steps.padEnd(18)} w ${String(a.weight).padStart(2)} → ${s.score.toFixed(1)}${mask}  ${show(s)}`)
      }
      if (hidden && !masked) console.log(`    (${hidden} masked moves keep their weights; --masked shows them)`)
      for (const f of foundFor(family, kind, lane, grid)) console.log(`    + ${f.id.padEnd(14)} ${f.steps.padEnd(18)} w ${String(f.weight).padStart(2)}   score ${f.score.toFixed(1)}`)
    }
  }
}
