// Our own reader for the POP909 dataset (MIT, Music X Lab; read only, research/repos/pop909/).
// Measures the PIANO (accompaniment) track of every song against its beat and chord annotations:
// left-hand (bass register) and right-hand rhythms per 16th of a 4/4 bar, the left hand's note
// roles against the chord, how it leads into the next chord, chord lengths in beats, by tempo band.
// Usage: node scripts/pop909-measure.mjs [--split 4] [--top 12] [--band slow|mid|fast]
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = 'research/repos/pop909/POP909'
const args = process.argv.slice(2)
const opt = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1] }
const SPLIT = 52 // E3: a piano note at or below it counts as left hand (bass register)
const TOP = Number(opt('--top', 12))
const ONLY = opt('--band', null)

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

const bands = { slow: [0, 85], mid: [85, 110], fast: [110, 999] }
const S = {}
const band = (b) => (S[b] ??= {
  songs: 0, bars: 0, lh: Array(16).fill(0), rh: Array(16).fill(0), lhPat: {}, rhPat: {},
  roleAt: {}, into: {}, changes: 0, chordLen: {}, rhSize: {}, lhOct: 0, lhOnsets: 0,
})
const inc = (o, k, n = 1) => { o[k] = (o[k] ?? 0) + n }

for (const id of readdirSync(ROOT).filter((d) => /^\d+$/.test(d)).sort()) {
  const dir = join(ROOT, id)
  if (!existsSync(join(dir, 'beat_midi.txt'))) continue
  const beats = readFileSync(join(dir, 'beat_midi.txt'), 'utf8').trim().split('\n').map((l) => l.split(/\s+/).map(Number))
  const times = beats.map((b) => b[0])
  const iv = times.slice(1).map((t, i) => t - times[i]).sort((a, b) => a - b)
  const bpm = 60 / iv[iv.length >> 1]
  const bn = Object.keys(bands).find((k) => bpm >= bands[k][0] && bpm < bands[k][1])
  if (ONLY && bn !== ONLY) continue
  const B = band(bn); B.songs++
  const { tpq, tempo, tracks } = readMidi(readFileSync(join(dir, `${id}.mid`)))
  const piano = tracks.find((t) => /PIANO/i.test(t.name))
  if (!piano) continue
  const sec = (tick) => (tick / tpq) * (tempo / 1e6)
  // seconds → beat index (fractional) through the beat times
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
  for (const c of chords) if (c.c) inc(B.chordLen, Math.round(c.to - c.from))
  const chordAt = (beat) => chords.find((c) => beat >= c.from - 0.01 && beat < c.to - 0.01)
  // bars: downbeats (3rd column = 1) followed by 4 beats
  const downs = beats.map((b, i) => (b[2] === 1 ? i : -1)).filter((i) => i >= 0)
  const barOf = new Map()
  downs.forEach((d, k) => { if (downs[k + 1] === d + 4) barOf.set(d, k) })
  const notes = piano.notes.map((n) => ({ ...n, beat: toBeat(sec(n.tick)) }))
  const perBar = new Map()
  for (const n of notes) {
    const bi = Math.floor(n.beat + 0.125)
    const d = downs.filter((x) => x <= bi).pop()
    if (d === undefined || !barOf.has(d)) continue
    const step = Math.round((n.beat - d) * 4)
    if (step < 0 || step > 15) continue
    let bar = perBar.get(d); if (!bar) perBar.set(d, (bar = { lh: Array(16).fill(0), rh: Array(16).fill(0), rhN: Array(16).fill(0) }))
    if (n.n <= SPLIT) bar.lh[step] = 1; else { bar.rh[step] = 1; bar.rhN[step]++ }
    if (n.n <= SPLIT) {
      const ch = chordAt(n.beat)
      if (ch?.c) { inc(B.roleAt, `${step}:${role(ch.c, n.n % 12)}`); B.lhOnsets++ }
    }
  }
  for (const [, bar] of perBar) {
    B.bars++
    const l = bar.lh.join(''), r = bar.rh.join('')
    bar.lh.forEach((v, i) => (B.lh[i] += v)); bar.rh.forEach((v, i) => (B.rh[i] += v))
    inc(B.lhPat, l.replace(/0/g, '.').replace(/1/g, 'x')); inc(B.rhPat, r.replace(/0/g, '.').replace(/1/g, 'x'))
    bar.rhN.forEach((k) => k && inc(B.rhSize, Math.min(k, 5)))
  }
  // into the next chord: the last left-hand note before a change of root, against the next root
  const lhNotes = notes.filter((n) => n.n <= SPLIT).sort((a, b) => a.beat - b.beat)
  for (let i = 0; i + 1 < chords.length; i++) {
    const a = chords[i].c, b = chords[i + 1].c
    if (!a || !b || a.root === b.root) continue
    const at = chords[i + 1].from
    const last = lhNotes.filter((n) => n.beat < at - 0.1 && n.beat >= chords[i].from - 0.1).pop()
    if (!last) continue
    B.changes++
    const d = (b.root - (last.n % 12) + 12) % 12 // semitones up from the last note to the next root
    const r = role(a, last.n % 12)
    const step = Math.round((last.beat - Math.floor(at + 0.01)) * 4) // 16ths before the change (negative)
    const late = step >= -2 ? 'late (last 8th)' : 'earlier'
    const kind = d === 0 ? 'the next root, early (anticipation)'
      : r !== 'x' ? `a chord tone of this chord (${r})`
      : d === 1 ? 'non-chord: half step below the next root' : d === 11 ? 'non-chord: half step above the next root'
      : d === 2 ? 'non-chord: whole step below the next root' : d === 10 ? 'non-chord: whole step above the next root'
      : d === 5 ? 'non-chord: the fifth of the next root' : d === 7 ? 'non-chord: a fifth above the next root'
      : 'non-chord: other'
    inc(B.into, kind)
    inc(B.into, `  timing: ${late}`)
  }
}

const pct = (a, n) => (n ? Math.round((100 * a) / n) : 0)
const top = (o, n = TOP) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n)
for (const [bn, B] of Object.entries(S)) {
  console.log(`\n## ${bn} (${bands[bn][0]}–${bands[bn][1]} bpm): ${B.songs} songs, ${B.bars} 4/4 bars`)
  console.log('step      ' + Array.from({ length: 16 }, (_, i) => String(i + 1).padStart(3)).join(''))
  console.log('LH onset% ' + B.lh.map((v) => String(pct(v, B.bars)).padStart(3)).join(''))
  console.log('RH onset% ' + B.rh.map((v) => String(pct(v, B.bars)).padStart(3)).join(''))
  console.log('\nLH bar rhythms (x = onset, 16ths):'); for (const [p, c] of top(B.lhPat)) console.log(`  ${p}  ${pct(c, B.bars)}%`)
  console.log('RH bar rhythms:'); for (const [p, c] of top(B.rhPat)) console.log(`  ${p}  ${pct(c, B.bars)}%`)
  console.log('RH notes per onset:', top(B.rhSize, 6).map(([k, c]) => `${k}:${pct(c, Object.values(B.rhSize).reduce((a, b) => a + b, 0))}%`).join(' '))
  console.log('LH role by beat (R 3 5 7 x=other, % of LH notes on that step):')
  for (const s of [0, 2, 4, 6, 8, 10, 12, 14]) {
    const tot = ['R', '3', '5', '7', 'x'].reduce((a, r) => a + (B.roleAt[`${s}:${r}`] ?? 0), 0)
    console.log(`  step ${String(s + 1).padStart(2)} (${tot} notes): ` + ['R', '3', '5', '7', 'x'].map((r) => `${r} ${pct(B.roleAt[`${s}:${r}`] ?? 0, tot)}%`).join('  '))
  }
  console.log(`Last LH note before a root change (${B.changes} changes):`); for (const [k, c] of top(B.into, 14)) console.log(`  ${k}: ${pct(c, B.changes)}%`)
  const cl = Object.values(B.chordLen).reduce((a, b) => a + b, 0)
  console.log('Chord lengths in beats:', top(B.chordLen, 8).map(([k, c]) => `${k}:${pct(c, cl)}%`).join(' '))
}
