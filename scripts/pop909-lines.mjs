// Our own reader for the POP909 dataset (MIT, Music X Lab; read only, research/repos/pop909/).
// Measures the bass line (the lowest left-hand note at each onset, MIDI <= 52) as pitch AND rhythm
// together (Task 82, docs/research/theory-bank.md): what follows a dotted quarter, what beats 3 and 4
// play on a bar that holds one chord, the commonest one-bar lines, how the last note before a change
// relates to the note before it and to the next root. Usage: node scripts/pop909-lines.mjs [--top 15]
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = 'research/repos/pop909/POP909'
const args = process.argv.slice(2)
const TOP = Number(args[args.indexOf('--top') + 1] || 15)
const SPLIT = 52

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

const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
const pcOf = (s) => (PC[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0) + 12) % 12
// chord_midi.txt names: "B:maj", "C#:min7/b7", "N"
function chordOf(name) {
  if (name === 'N') return null
  const [r, q] = name.split(':')
  const quality = q.split('/')[0]
  const third = /min|dim|hdim/.test(quality) ? 3 : /sus2/.test(quality) ? 2 : /sus4/.test(quality) ? 5 : 4
  const fifth = /dim|hdim/.test(quality) ? 6 : /aug/.test(quality) ? 8 : 7
  const seventh = /maj7/.test(quality) ? 11 : /7/.test(quality) ? (quality === 'dim7' ? 9 : 10) : /6/.test(quality) ? 9 : null
  return { root: pcOf(r), quality, tones: [0, third, fifth, seventh].filter((x) => x !== null) }
}
function role(chord, pc) {
  const i = (pc - chord.root + 12) % 12
  if (i === 0) return 'R'
  if (i === chord.tones[1]) return '3'
  if (i === chord.tones[2]) return '5'
  if (i === chord.tones[3]) return '7'
  return 'x'
}


const NAMES = { 0: 'R', 1: 'b2', 2: '2', 3: 'b3', 4: '3', 5: '4', 6: 'b5', 7: '5', 8: 'b6', 9: '6', 10: 'b7', 11: '7' }
const deg = (root, n) => NAMES[(n - root + 120) % 12]
const inc = (o, k, n = 1) => { o[k] = (o[k] ?? 0) + n }
const top = (o, n = TOP) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n)
const pct = (a, b) => (b ? ((100 * a) / b).toFixed(1) + ' %' : '-')

const dotted = { same: 0, octave: 0, step: 0, other: 0, n: 0 }
const quarterPair = { same: 0, n: 0 }
const beats34 = {}; let held = 0
const lines = {}
const lastMove = {}; let changes = 0
const motionAll = {}

for (const id of readdirSync(ROOT).filter((d) => /^\d+$/.test(d)).sort()) {
  const dir = join(ROOT, id)
  if (!existsSync(join(dir, 'beat_midi.txt'))) continue
  const beats = readFileSync(join(dir, 'beat_midi.txt'), 'utf8').trim().split('\n').map((l) => l.split(/\s+/).map(Number))
  const times = beats.map((b) => b[0])
  const iv = times.slice(1).map((t, i) => t - times[i]).sort((a, b) => a - b)
  const { tpq, tempo, tracks } = readMidi(readFileSync(join(dir, `${id}.mid`)))
  const piano = tracks.find((t) => /PIANO/i.test(t.name))
  if (!piano) continue
  const sec = (tick) => (tick / tpq) * (tempo / 1e6)
  const toBeat = (s) => {
    let lo = 0, hi = times.length - 1
    if (s <= times[0]) return (s - times[0]) / (times[1] - times[0])
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (times[m] <= s) lo = m; else hi = m }
    const span = (times[lo + 1] ?? times[lo] + iv[iv.length >> 1]) - times[lo]
    return lo + (s - times[lo]) / span
  }
  const chords = readFileSync(join(dir, 'chord_midi.txt'), 'utf8').trim().split('\n').map((l) => {
    const [a, b, n] = l.split('\t'); return { from: toBeat(+a), to: toBeat(+b), c: chordOf(n) }
  })
  const chordAt = (beat) => chords.find((c) => beat >= c.from - 0.05 && beat < c.to - 0.05)
  // The bass line: per onset (rounded to a 16th), the lowest left-hand note.
  const byStep = new Map()
  for (const n of piano.notes) {
    if (n.n > SPLIT) continue
    const b = Math.round(toBeat(sec(n.tick)) * 4) / 4
    const o = byStep.get(b)
    if (!o || n.n < o.n) byStep.set(b, { beat: b, n: n.n })
  }
  const line = [...byStep.values()].sort((a, b) => a.beat - b.beat)
  // 1. Rhythm and pitch: what follows a dotted quarter (IOI 1.5) when the next IOI is an 8th.
  for (let i = 0; i + 2 < line.length; i++) {
    const a = line[i], b = line[i + 1], c = line[i + 2]
    const ioi1 = b.beat - a.beat, ioi2 = c.beat - b.beat
    const d = Math.abs(b.n - a.n)
    if (Math.abs(ioi1 - 1.5) < 0.01 && Math.abs(ioi2 - 0.5) < 0.01) {
      dotted.n++
      if (d === 0) dotted.same++; else if (d === 12) dotted.octave++; else if (d <= 2) dotted.step++; else dotted.other++
    }
    if (Math.abs(ioi1 - 1) < 0.01 && Math.abs(ioi2 - 1) < 0.01) { quarterPair.n++; if (d === 0) quarterPair.same++ }
    const ch = chordAt(a.beat)
    if (ch?.c && Math.abs(ioi1 - 1) < 0.01) { const m = b.n - a.n; inc(motionAll, m === 0 ? '0' : m > 0 ? `+${m}` : `${m}`) }
  }
  // 2. Bars that hold one chord from beat 1 to 4 and start on the root: beats 3 and 4.
  const downs = beats.map((b, i) => (b[2] === 1 ? i : -1)).filter((i) => i >= 0)
  for (const d of downs) {
    const ch = chordAt(d + 0.01)
    if (!ch?.c || ch.from > d + 0.05 || ch.to < d + 3.95) continue
    const notes = line.filter((x) => x.beat >= d - 0.01 && x.beat < d + 3.99)
    const first = notes.find((x) => Math.abs(x.beat - d) < 0.01)
    if (!first || deg(ch.c.root, first.n) !== 'R') continue
    held++
    const on = (k) => notes.find((x) => Math.abs(x.beat - (d + k)) < 0.01)
    const b3 = on(2), b4 = on(3)
    inc(beats34, `${b3 ? deg(ch.c.root, b3.n) : '-'} ${b4 ? deg(ch.c.root, b4.n) : '-'}`)
    // 3. The whole bar as a line: 16th step:degree (octave marked ').
    inc(lines, notes.map((x) => `${Math.round((x.beat - d) * 4)}:${deg(ch.c.root, x.n)}${x.n - first.n >= 12 ? "'" : ''}`).join(' '))
  }
  // 4. Into a change of root: the last note before it, against the note before it and the next root.
  for (let i = 0; i + 1 < chords.length; i++) {
    const a = chords[i].c, b = chords[i + 1].c
    if (!a || !b || a.root === b.root) continue
    const at = chords[i + 1].from
    const before = line.filter((x) => x.beat < at - 0.05 && x.beat >= chords[i].from - 0.05)
    const next = line.find((x) => Math.abs(x.beat - at) < 0.3)
    if (before.length < 2 || !next) continue
    changes++
    const [p, l] = before.slice(-2)
    const between = (l.n - p.n) * (next.n - l.n) > 0 // l moves on in the same direction into next
    const stepIn = Math.abs(next.n - l.n) <= 2
    const kind = l.n === next.n ? 'next root early' : stepIn && between ? 'passing (step, same direction)' : stepIn ? 'step in, direction turns' : deg(a.root, l.n) === 'R' ? 'own root, leap' : deg(a.root, l.n) === '5' ? 'own fifth, leap' : 'other leap'
    inc(lastMove, kind)
  }
}
console.log(`1. After a dotted quarter then an 8th (${dotted.n}): same note ${pct(dotted.same, dotted.n)}, octave ${pct(dotted.octave, dotted.n)}, step ${pct(dotted.step, dotted.n)}, other ${pct(dotted.other, dotted.n)}`)
console.log(`   compare: quarter then quarter, same note ${pct(quarterPair.same, quarterPair.n)} (${quarterPair.n})`)
console.log(`   quarter-to-quarter motion in semitones: ${top(motionAll, 12).map(([k, v]) => `${k} ${pct(v, Object.values(motionAll).reduce((s, x) => s + x, 0))}`).join(', ')}`)
console.log(`2. Bars holding one chord from the root (${held}), beats 3 and 4 ('-' no onset):`)
for (const [k, v] of top(beats34)) console.log(`   ${k.padEnd(8)} ${pct(v, held)}`)
console.log(`3. Commonest one-bar bass lines on a held chord (16th:degree):`)
for (const [k, v] of top(lines)) console.log(`   ${pct(v, held).padStart(7)}  ${k}`)
console.log(`4. Into a change of root (${changes}), the last note:`)
for (const [k, v] of top(lastMove)) console.log(`   ${k.padEnd(34)} ${pct(v, changes)}`)
