// Our own reader for the POP909 dataset (MIT, Music X Lab; read only, research/repos/pop909/).
// Counts the chord loops of real pop songs: a run of four chord changes that is played again at
// once (A B C D A B C D) is a loop. Loops are named by degree against the song's key (a minor
// key counts from its relative major, as scripts/pop909-harmony.mjs does), roots only (C, Cmaj7
// and C/E are all I), and each loop is counted once per song. A rotation (vi-IV-I-V vs I-V-vi-IV)
// is a different order and kept apart: where a loop starts is what the ear takes as home. The
// families list counts a song once per loop whatever rotation it plays (a long loop shows every rotation).
// For the songbook's progression study collection (Task 94). Usage: node scripts/pop909-loops.mjs [--top 25]
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = 'research/repos/pop909/POP909'
const args = process.argv.slice(2)
const TOP = Number(args[args.indexOf('--top') + 1] || 25)
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
const pcOf = (s) => (PC[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0) + 12) % 12
const NUM = ['I', 'bII', 'II', 'bIII', 'III', 'IV', '#IV', 'V', 'bVI', 'VI', 'bVII', 'VII']
const minorish = (q) => /^(min|dim|hdim)/.test(q)
const name = (root, q, tonic) => { const n = NUM[(root - tonic + 12) % 12]; return minorish(q) ? n.toLowerCase() : n }

const loops = {}, loops3 = {}, families = {}
// A loop's family: all its rotations, named by the rotation that sorts first (one name per family).
const family = (a) => a.map((_, i) => [...a.slice(i), ...a.slice(0, i)].join('-')).sort()[0]
let songs = 0
for (const id of readdirSync(ROOT).filter((d) => /^\d+$/.test(d)).sort()) {
  const dir = join(ROOT, id)
  if (!existsSync(join(dir, 'key_audio.txt'))) continue
  const keyName = readFileSync(join(dir, 'key_audio.txt'), 'utf8').trim().split('\n')[0].split('\t')[2]
  if (!keyName) continue
  const [kr, km] = keyName.split(':')
  const tonic = (pcOf(kr) + (km === 'min' ? 3 : 0)) % 12
  songs++
  const seq = []
  for (const line of readFileSync(join(dir, 'chord_midi.txt'), 'utf8').trim().split('\n')) {
    const n = line.split('\t')[2]
    if (!n || n === 'N') continue
    const [r, rest] = n.split(':')
    const d = name(pcOf(r), rest.split('/')[0], tonic)
    if (seq[seq.length - 1] !== d) seq.push(d)
  }
  const seen = new Set(), seen3 = new Set()
  for (let i = 0; i + 8 <= seq.length; i++) {
    const a = seq.slice(i, i + 4), b = seq.slice(i + 4, i + 8)
    if (new Set(a).size === 4 && a.join() === b.join()) seen.add(a.join('-'))
  }
  for (let i = 0; i + 6 <= seq.length; i++) {
    const a = seq.slice(i, i + 3), b = seq.slice(i + 3, i + 6)
    if (new Set(a).size === 3 && a.join() === b.join()) seen3.add(a.join('-'))
  }
  for (const k of seen) loops[k] = (loops[k] ?? 0) + 1
  for (const f of new Set([...seen].map((k) => family(k.split('-'))))) families[f] = (families[f] ?? 0) + 1
  for (const k of seen3) loops3[k] = (loops3[k] ?? 0) + 1
}
const show = (title, o) => {
  console.log(`\n${title}`)
  for (const [k, n] of Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, TOP)) {
    console.log(`  ${k.padEnd(22)} ${String(n).padStart(4)} songs  ${((100 * n) / songs).toFixed(1)} %`)
  }
}
console.log(`${songs} songs`)
show('Four-chord loops (played twice in a row), songs that have each', loops)
show('Three-chord loops', loops3)
show('Four-chord loop families (every rotation together), songs that have each', families)
