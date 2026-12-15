// Measures the most common one-bar right-hand rhythms of the piano accompaniment in POP909 (MIT,
// Music X Lab; read only, research/repos/pop909/) and writes them into the theory book as
// docs/theory-book/comping.yaml. Per tempo band: "block" = steps where two or more right-hand
// notes start together (a chord struck), "broken" = steps where any right-hand note starts (a
// broken chord or arpeggio). Each a 16-step bar on the songs' annotated beats; mean velocity per step.
// Usage: node scripts/pop909-comping.mjs   (then python3 scripts/theory-book.py)
import { readFileSync, readdirSync, existsSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = 'research/repos/pop909/POP909'
const OUT = 'docs/theory-book/comping.yaml'
const SPLIT = 52 // E3: a piano note above it counts as right hand
const TOP = 12
const BANDS = { slow: [0, 85], mid: [85, 110], fast: [110, 999] }

function readMidi(buf) {
  let p = 0
  const u32 = () => { const v = buf.readUInt32BE(p); p += 4; return v }
  const u16 = () => { const v = buf.readUInt16BE(p); p += 2; return v }
  const vlq = () => { let v = 0, b; do { b = buf[p++]; v = (v << 7) | (b & 0x7f) } while (b & 0x80); return v }
  p = 8; u16(); const ntr = u16(); const tpq = u16()
  const tracks = []; let tempo = 500000
  for (let t = 0; t < ntr; t++) {
    while (buf.toString('ascii', p, p + 4) !== 'MTrk') p++
    p += 4; const end = u32() + p; let tick = 0, status = 0
    const tr = { name: '', notes: [] }; const open = new Map()
    while (p < end) {
      tick += vlq()
      const b = buf[p]
      if (b & 0x80) { status = b; p++ }
      const hi = status & 0xf0
      if (status === 0xff) {
        const type = buf[p++]; const len = vlq()
        if (type === 0x51) tempo = buf.readUIntBE(p, 3)
        if (type === 0x03) tr.name = buf.toString('latin1', p, p + len)
        p += len
      } else if (status === 0xf0 || status === 0xf7) p += vlq()
      else if (hi === 0x90 || hi === 0x80) {
        const n = buf[p++], v = buf[p++]
        if (hi === 0x90 && v) open.set(n, { tick, n, v })
        else if (open.has(n)) { const o = open.get(n); open.delete(n); tr.notes.push({ ...o, len: tick - o.tick }) }
      } else if (hi === 0xc0 || hi === 0xd0) p += 1
      else p += 2
    }
    tracks.push(tr)
  }
  return { tpq, tempo, tracks }
}


const S = {}
const inc = (o, k, vel) => { const e = (o[k] ??= { n: 0, vel: Array(16).fill(0) }); e.n++; vel.forEach((v, i) => (e.vel[i] += v)) }
for (const id of readdirSync(ROOT).filter((d) => /^\d+$/.test(d)).sort()) {
  const dir = join(ROOT, id)
  if (!existsSync(join(dir, 'beat_midi.txt'))) continue
  const beats = readFileSync(join(dir, 'beat_midi.txt'), 'utf8').trim().split('\n').map((l) => l.split(/\s+/).map(Number))
  const times = beats.map((b) => b[0])
  const iv = times.slice(1).map((t, i) => t - times[i]).sort((a, b) => a - b)
  const bpm = 60 / iv[iv.length >> 1]
  const bn = Object.keys(BANDS).find((k) => bpm >= BANDS[k][0] && bpm < BANDS[k][1])
  const B = (S[bn] ??= { songs: 0, bars: 0, block: {}, broken: {} })
  const { tpq, tempo, tracks } = readMidi(readFileSync(join(dir, `${id}.mid`)))
  const piano = tracks.find((t) => /PIANO/i.test(t.name))
  if (!piano) continue
  B.songs++
  const sec = (tick) => (tick / tpq) * (tempo / 1e6)
  const toBeat = (s) => {
    let lo = 0, hi = times.length - 1
    if (s <= times[0]) return (s - times[0]) / (times[1] - times[0])
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (times[m] <= s) lo = m; else hi = m }
    const span = (times[lo + 1] ?? times[lo] + iv[iv.length >> 1]) - times[lo]
    return lo + (s - times[lo]) / span
  }
  const downs = beats.map((b, i) => (b[2] === 1 ? i : -1)).filter((i) => i >= 0)
  const full = new Set(downs.filter((d, k) => downs[k + 1] === d + 4))
  const perBar = new Map()
  for (const n of piano.notes) {
    if (n.n <= SPLIT) continue
    const beat = toBeat(sec(n.tick))
    const bi = Math.floor(beat + 0.125)
    const d = downs.filter((x) => x <= bi).pop()
    if (d === undefined || !full.has(d)) continue
    const step = Math.round((beat - d) * 4)
    if (step < 0 || step > 15) continue
    const bar = perBar.get(d) ?? perBar.set(d, { k: Array(16).fill(0), v: Array(16).fill(0) }).get(d)
    bar.k[step]++
    bar.v[step] = Math.max(bar.v[step], n.v)
  }
  for (const [, bar] of perBar) {
    B.bars++
    const block = bar.k.map((k) => (k >= 2 ? 'x' : '.')).join('')
    const broken = bar.k.map((k) => (k >= 1 ? 'x' : '.')).join('')
    if (block.includes('x')) inc(B.block, block, bar.k.map((k, i) => (k >= 2 ? bar.v[i] : 0)))
    if (broken.includes('x')) inc(B.broken, broken, bar.v)
  }
}

const digits = (key, e) => [...key].map((c, i) => (c === '.' ? '.' : String(Math.max(1, Math.round((e.vel[i] / e.n / 127) * 9))))).join('')
let y = `# Comping rhythms measured: the most common one-bar right-hand rhythms of the piano accompaniment
# in POP909 (909 Chinese pop songs, MIT, Music X Lab), per tempo band, by scripts/pop909-comping.mjs.
# block: steps where two or more right-hand notes start together (a chord struck);
# broken: steps where any right-hand note starts (broken chords, arpeggios).
# steps: 16 characters, '.' a rest, 1–9 the mean velocity (127 = 9). share: % of the band's bars.
# Do not edit by hand: rerun the script.
source: data:pop909
`
for (const [bn, B] of Object.entries(S)) {
  y += `\n${bn}:\n  bpm: [${BANDS[bn][0]}, ${BANDS[bn][1]}]\n  measured: { songs: ${B.songs}, bars: ${B.bars} }\n`
  for (const kind of ['block', 'broken']) {
    y += `  ${kind}:\n`
    for (const [key, e] of Object.entries(B[kind]).sort((a, b) => b[1].n - a[1].n).slice(0, TOP)) {
      y += `    - { steps: '${digits(key, e)}', share: ${Math.round((1000 * e.n) / B.bars) / 10} }\n`
    }
  }
}
writeFileSync(OUT, y)
console.log(Object.entries(S).map(([b, B]) => `${b}: ${B.songs} songs, ${B.bars} bars`).join('\n'))
