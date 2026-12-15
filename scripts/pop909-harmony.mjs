// Our own reader for the POP909 dataset (MIT, Music X Lab; read only, research/repos/pop909/).
// Measures harmony from the chord annotations (chord_midi.txt) against the key (key_audio.txt),
// for the theory book (docs/theory-book/): chord colours, inversions and what they connect,
// suspensions and how they resolve, the commonest changes by degree, secondary dominants,
// borrowed chords, pedal-like repeated bass. Usage: node scripts/pop909-harmony.mjs [--top 25]
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = 'research/repos/pop909/POP909'
const args = process.argv.slice(2)
const TOP = Number(args[args.indexOf('--top') + 1] || 25)
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
const pcOf = (s) => (PC[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0) + 12) % 12
const NUM = ['I', 'bII', 'II', 'bIII', 'III', 'IV', '#IV', 'V', 'bVI', 'VI', 'bVII', 'VII']
const BASS = { '3': 4, b3: 3, '5': 7, b7: 10, '7': 11, '2': 2, '4': 5, '6': 9 }
const MAJOR = [0, 2, 4, 5, 7, 9, 11]
const inc = (o, k, n = 1) => { o[k] = (o[k] ?? 0) + n }
const top = (o, n = TOP) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n)
const sum = (o) => Object.values(o).reduce((s, x) => s + x, 0)
const pct = (a, b) => (b ? ((100 * a) / b).toFixed(1) + ' %' : '-')
const minorish = (q) => /^(min|dim|hdim)/.test(q)
// Degree name relative to the major tonic (a minor key counts from its relative major), case by quality.
const name = (c, tonic) => { const n = NUM[(c.root - tonic + 12) % 12]; return minorish(c.q) ? n.toLowerCase() : n }

const quality = {}, invCtx = {}, susCtx = {}, inv = {}, invMove = {}, sus = {}, changes = {}, secondary = {}, borrowed = {}
let chordsN = 0, invN = 0, susN = 0, changesN = 0, diatonicRoot = 0, songs = 0, minorKeys = 0
for (const id of readdirSync(ROOT).filter((d) => /^\d+$/.test(d)).sort()) {
  const dir = join(ROOT, id)
  if (!existsSync(join(dir, 'key_audio.txt'))) continue
  const keyName = readFileSync(join(dir, 'key_audio.txt'), 'utf8').trim().split('\n')[0].split('\t')[2]
  if (!keyName) continue
  const [kr, km] = keyName.split(':')
  const tonic = (pcOf(kr) + (km === 'min' ? 3 : 0)) % 12
  if (km === 'min') minorKeys++
  songs++
  const raw = readFileSync(join(dir, 'chord_midi.txt'), 'utf8').trim().split('\n').map((l) => l.split('\t')[2])
  const seq = raw.filter((n, i) => n && n !== 'N' && n !== raw[i - 1]).map((n) => {
    const [r, rest] = n.split(':'); const [q, b] = rest.split('/')
    const root = pcOf(r)
    return { n, root, q, bass: b ? (root + (BASS[b] ?? 0)) % 12 : root, inverted: !!b }
  })
  seq.forEach((c, i) => {
    chordsN++
    inc(quality, c.q)
    if (MAJOR.includes((c.root - tonic + 12) % 12)) diatonicRoot++
    const prev = seq[i - 1], next = seq[i + 1]
    if (c.inverted) {
      invN++
      inc(inv, `${c.q}/${c.n.split('/')[1]}`)
      if (prev && next) {
        const d1 = ((c.bass - prev.bass + 18) % 12) - 6, d2 = ((next.bass - c.bass + 18) % 12) - 6
        const kind = Math.abs(d1) <= 2 && Math.abs(d2) <= 2 && Math.sign(d1) === Math.sign(d2) && d1 !== 0
          ? (d1 < 0 ? 'bass walks down by step through it' : 'bass walks up by step through it')
          : Math.abs(d2) <= 2 && d2 !== 0 ? 'bass steps into the next chord' : prev.root === c.root ? 'same chord, new bass' : 'other'
        inc(invMove, kind)
        inc(invCtx, `${name(prev, tonic)} ${name(c, tonic)}/${c.n.split('/')[1]} ${name(next, tonic)}`)
      }
    }
    if (/^sus/.test(c.q)) {
      susN++
      if (next) inc(susCtx, `${name(c, tonic)}${c.q} ${name(next, tonic)}${next.q === 'maj' || next.q === 'min' ? '' : next.q}`)
      inc(sus, !next ? 'end' : next.root === c.root && /^(maj|min|7)/.test(next.q) ? `resolves on the same root (${next.q.replace(/\/.*/, '')})` : next.root === c.root ? 'another sus or colour, same root' : 'moves to another root unresolved')
    }
    if (next && next.root !== c.root) {
      changesN++
      inc(changes, `${name(c, tonic)}-${name(next, tonic)}`)
      // a major or 7 chord on a non-tonic degree whose root is a fifth above the next root
      const deg = (c.root - tonic + 12) % 12
      const dom = !minorish(c.q) && (next.root - c.root + 12) % 12 === 5
      if (dom && ![7, 5, 0, 10].includes(deg)) inc(secondary, `${name(c, tonic)}${c.q === '7' ? '7' : ''} → ${name(next, tonic)}`)
    }
    const deg = (c.root - tonic + 12) % 12
    if ((deg === 5 && minorish(c.q)) || deg === 10 || deg === 8 || deg === 3) inc(borrowed, name(c, tonic))
  })
}
console.log(`${songs} songs (${minorKeys} in minor, counted from the relative major), ${chordsN} chords, roots in the key ${pct(diatonicRoot, chordsN)}`)
console.log(`Chord colours: ${top(Object.fromEntries(Object.entries(quality).map(([k, v]) => [k, v])), 16).map(([k, v]) => `${k} ${pct(v, chordsN)}`).join(', ')}`)
console.log(`Inversions: ${pct(invN, chordsN)} of chords; ${top(inv, 10).map(([k, v]) => `${k} ${pct(v, invN)}`).join(', ')}`)
console.log(`What an inversion does: ${top(invMove).map(([k, v]) => `${k} ${pct(v, sum(invMove))}`).join('; ')}`)
console.log(`Commonest inversion contexts: ${top(invCtx, 14).map(([k, v]) => `${k} ${pct(v, invN)}`).join(', ')}`)
console.log(`Suspensions: ${pct(susN, chordsN)} of chords; ${top(sus).map(([k, v]) => `${k} ${pct(v, susN)}`).join('; ')}`)
console.log(`Commonest suspensions: ${top(susCtx, 12).map(([k, v]) => `${k} ${pct(v, susN)}`).join(', ')}`)
console.log(`Changes (${changesN}), top ${TOP}:`)
for (const [k, v] of top(changes)) console.log(`   ${k.padEnd(10)} ${pct(v, changesN)}`)
console.log(`Secondary dominants: ${pct(sum(secondary), changesN)} of changes; ${top(secondary, 10).map(([k, v]) => `${k} ${v}`).join(', ')}`)
console.log(`Borrowed or flat-side chords: ${pct(sum(borrowed), chordsN)} of chords; ${top(borrowed, 8).map(([k, v]) => `${k} ${v}`).join(', ')}`)
