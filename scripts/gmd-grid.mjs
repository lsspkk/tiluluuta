// Our own reader for Groove MIDI Dataset files (CC-BY 4.0 data, read only).
// Data: research/repos/groove-midi/ (groove-v1.0.0-midionly.zip, unzipped; git-ignored).
// Usage: node scripts/gmd-grid.mjs [--triplets] <file.mid> [...]  → per drum, per 16th step of a 4/4 bar
// (with --triplets: per 8th-note triplet, 12 steps, for swing):
// how often it is hit (% of bars), mean velocity, mean timing offset (ms) from the grid.
import { readFileSync } from 'node:fs'

const MAP = {
  36: 'kick', 38: 'snare', 40: 'snare', 37: 'stick', 42: 'hat', 22: 'hat', 44: 'hatPedal',
  46: 'hatOpen', 26: 'hatOpen', 49: 'crash', 55: 'crash', 57: 'crash', 52: 'crash',
  51: 'ride', 59: 'ride', 53: 'rideBell', 43: 'tomLow', 58: 'tomLow', 45: 'tomMid', 47: 'tomMid',
  48: 'tomHi', 50: 'tomHi',
}

function readMidi(buf) {
  let p = 0
  const u32 = () => { const v = buf.readUInt32BE(p); p += 4; return v }
  const u16 = () => { const v = buf.readUInt16BE(p); p += 2; return v }
  const vlq = () => { let v = 0, b; do { b = buf[p++]; v = (v << 7) | (b & 0x7f) } while (b & 0x80); return v }
  if (buf.toString('ascii', 0, 4) !== 'MThd') throw new Error('not midi')
  p = 8; u16(); const ntr = u16(); const tpq = u16()
  const notes = []; let tempo = 500000
  for (let t = 0; t < ntr; t++) {
    while (buf.toString('ascii', p, p + 4) !== 'MTrk') p++
    p += 4; const end = u32() + p; let tick = 0, status = 0
    while (p < end) {
      tick += vlq()
      let b = buf[p]
      if (b & 0x80) { status = b; p++ }
      const hi = status & 0xf0
      if (status === 0xff) { const type = buf[p++]; const len = vlq(); if (type === 0x51) tempo = buf.readUIntBE(p, 3); p += len }
      else if (status === 0xf0 || status === 0xf7) { p += vlq() }
      else if (hi === 0x90) { const n = buf[p++], v = buf[p++]; if (v) notes.push({ tick, n, v }) }
      else if (hi === 0xc0 || hi === 0xd0) p += 1
      else p += 2
    }
  }
  return { tpq, tempo, notes }
}

const TRIP = process.argv.includes('--triplets')
const STEPS = TRIP ? 12 : 16
const stats = {}; let barsTotal = 0
for (const f of process.argv.slice(2).filter((a) => a !== '--triplets')) {
  const { tpq, tempo, notes } = readMidi(readFileSync(f))
  const msPerTick = tempo / 1000 / tpq
  const stepTicks = tpq / (STEPS / 4)
  const bars = Math.ceil((notes.at(-1)?.tick ?? 0) / (tpq * 4))
  barsTotal += bars
  for (const { tick, n, v } of notes) {
    const drum = MAP[n] ?? `n${n}`
    const q = Math.round(tick / stepTicks)
    const step = q % STEPS
    const off = (tick - q * stepTicks) * msPerTick
    const s = (stats[drum] ??= Array.from({ length: STEPS }, () => ({ c: 0, v: 0, off: 0 })))[step]
    s.c++; s.v += v; s.off += off
  }
}
console.log(`bars: ${barsTotal}`)
console.log('drum      ' + Array.from({ length: STEPS }, (_, i) => String(i + 1).padStart(4)).join(''))
for (const [drum, steps] of Object.entries(stats).sort((a, b) => b[1].reduce((x, s) => x + s.c, 0) - a[1].reduce((x, s) => x + s.c, 0))) {
  const pct = steps.map((s) => String(Math.round((100 * s.c) / barsTotal)).padStart(4)).join('')
  const vel = steps.map((s) => String(s.c ? Math.round(s.v / s.c) : '').padStart(4)).join('')
  const off = steps.map((s) => String(s.c ? Math.round(s.off / s.c) : '').padStart(4)).join('')
  console.log(`${drum.padEnd(10)}${pct}   % of bars`)
  console.log(`${''.padEnd(10)}${vel}   mean velocity`)
  console.log(`${''.padEnd(10)}${off}   mean offset ms`)
}
