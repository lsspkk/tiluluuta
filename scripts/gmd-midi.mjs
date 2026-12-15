// A small MIDI reader for the Groove MIDI Dataset scripts (gmd-fills, gmd-phrases): every note-on
// with its tick, note number and velocity, and the ticks per quarter note. Built-ins only.
export function readMidi(buf) {
  let p = 0
  const u32 = () => { const v = buf.readUInt32BE(p); p += 4; return v }
  const u16 = () => { const v = buf.readUInt16BE(p); p += 2; return v }
  const vlq = () => { let v = 0, b; do { b = buf[p++]; v = (v << 7) | (b & 0x7f) } while (b & 0x80); return v }
  p = 8; u16(); const ntr = u16(); const tpq = u16()
  const notes = []
  for (let t = 0; t < ntr; t++) {
    while (buf.toString('ascii', p, p + 4) !== 'MTrk') p++
    p += 4; const end = u32() + p; let tick = 0, status = 0
    while (p < end) {
      tick += vlq()
      const b = buf[p]
      if (b & 0x80) { status = b; p++ }
      const hi = status & 0xf0
      if (status === 0xff) { p++; const len = vlq(); p += len }
      else if (status === 0xf0 || status === 0xf7) { const len = vlq(); p += len }
      else if (hi === 0x90) { const n = buf[p++], v = buf[p++]; if (v) notes.push({ tick, n, v }) }
      else if (hi === 0xc0 || hi === 0xd0) p += 1
      else p += 2
    }
  }
  return { tpq, notes }
}
