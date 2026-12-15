// Our own reader for JJazzLab's walking bass phrase database (LGPL; read only, statistics only:
// the provenance of the phrases is not stated, see docs/research/repos/jjazzlab.md).
// research/repos/jjazzlab/plugins/JJSwing/src/main/resources/org/jjazz/jjswing/bass/db/*.mid
// Markers: chord symbols at their position, "_Session" starts a session, "#tag" tags it.
// Measures, per quarter of a 4/4 bar: the bass note's role in the chord, and how the last note
// before a chord change leads into the next root.
// Usage: node scripts/jjswing-bass-measure.mjs [WalkingBassMidiDB.mid | WalkingBass2feelAMidiDB.mid ...]
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const DIR = 'research/repos/jjazzlab/plugins/JJSwing/src/main/resources/org/jjazz/jjswing/bass/db'
const files = process.argv.slice(2).length ? process.argv.slice(2) : ['WalkingBassMidiDB.mid']

function readMidi(buf) {
  let p = 0
  const u32 = () => { const v = buf.readUInt32BE(p); p += 4; return v }
  const u16 = () => { const v = buf.readUInt16BE(p); p += 2; return v }
  const vlq = () => { let v = 0, b; do { b = buf[p++]; v = (v << 7) | (b & 0x7f) } while (b & 0x80); return v }
  p = 8; u16(); const ntr = u16(); const tpq = u16()
  const notes = [], marks = []
  for (let t = 0; t < ntr; t++) {
    while (buf.toString('ascii', p, p + 4) !== 'MTrk') p++
    p += 4; const end = u32() + p; let tick = 0, status = 0
    while (p < end) {
      tick += vlq()
      const b = buf[p]
      if (b & 0x80) { status = b; p++ }
      const hi = status & 0xf0
      if (status === 0xff) { const type = buf[p++]; const len = vlq(); if (type === 6 || type === 1) marks.push({ beat: tick / tpq, text: buf.toString('latin1', p, p + len).trim() }); p += len }
      else if (status === 0xf0 || status === 0xf7) p += vlq()
      else if (hi === 0x90) { const n = buf[p++], v = buf[p++]; if (v) notes.push({ beat: tick / tpq, n }) }
      else if (hi === 0xc0 || hi === 0xd0) p += 1
      else p += 2
    }
  }
  return { notes: notes.sort((a, b) => a.beat - b.beat), marks: marks.sort((a, b) => a.beat - b.beat) }
}

const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
function chordOf(s) {
  const m = /^([A-G])([b#]?)(.*)$/.exec(s); if (!m) return null
  const root = (PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12) % 12
  const q = m[3].split('/')[0]
  const minor = /^m(?!aj|7M)/.test(q) || /^-/.test(q)
  const dim = /dim|°|m7b5|ø/.test(q)
  const third = q.startsWith('sus') || /7sus/.test(q) ? 5 : minor || dim ? 3 : 4
  const fifth = dim || /b5/.test(q) ? 6 : /#5|\+|aug/.test(q) ? 8 : 7
  const seventh = /maj7|M7|7M|Δ/.test(q) ? 11 : /dim7|°7/.test(q) ? 9 : /7|9|11|13/.test(q) ? 10 : /6/.test(q) ? 9 : null
  return { root, tones: [0, third, fifth, seventh] }
}
const role = (c, pc) => { const i = (pc - c.root + 12) % 12; return i === 0 ? 'R' : i === c.tones[1] ? '3' : i === c.tones[2] ? '5' : i === c.tones[3] ? '7' : 'x' }
const inc = (o, k) => { o[k] = (o[k] ?? 0) + 1 }

for (const f of files) {
  const { notes, marks } = readMidi(readFileSync(join(DIR, f)))
  const chords = marks.filter((m) => /^[A-G]/.test(m.text)).map((m) => ({ beat: m.beat, c: chordOf(m.text), name: m.text }))
  const sessions = marks.filter((m) => m.text.startsWith('_')).map((m) => m.beat)
  const chordAt = (b) => { let r = null; for (const c of chords) { if (c.beat <= b + 0.05) r = c; else break } return r }
  const roleAt = {}, into = {}, lens = {}, perBeat = {}
  let changes = 0
  for (const n of notes) {
    const c = chordAt(n.beat); if (!c?.c) continue
    const q = Math.round(n.beat * 2) / 2 // to the 8th
    const pos = q % 4; inc(roleAt, `${pos}:${role(c.c, n.n % 12)}`)
    inc(perBeat, pos)
  }
  for (let i = 0; i + 1 < chords.length; i++) {
    const a = chords[i], b = chords[i + 1]
    if (!a.c || !b.c || sessions.some((s) => s > a.beat && s <= b.beat)) continue
    inc(lens, Math.round(b.beat - a.beat))
    if (a.c.root === b.c.root) continue
    const last = notes.filter((n) => n.beat < b.beat - 0.05 && n.beat >= a.beat - 0.05).pop()
    const first = notes.find((n) => Math.abs(n.beat - b.beat) < 0.1)
    if (!last) continue
    changes++
    const d = (b.c.root - (last.n % 12) + 12) % 12
    const dir = first ? Math.sign(first.n - last.n) : 0
    const r = role(a.c, last.n % 12)
    const kind = d === 0 ? 'the next root itself' : d === 1 ? 'half step below' : d === 11 ? 'half step above'
      : d === 2 ? 'whole step below' : d === 10 ? 'whole step above' : d === 5 ? 'fifth above (dominant, down a 5th... or up a 4th)' : d === 7 ? 'fourth above (fifth below)' : `other (${d} semitones below the next root)`
    inc(into, `${kind}${r === 'x' ? ', non-chord tone' : `, = ${r} of this chord`}`)
    if (first) inc(into, `   first note of next chord: ${role(b.c, first.n % 12) === 'R' ? 'its root' : `its ${role(b.c, first.n % 12)}`}`)
  }
  const pct = (a, n) => (n ? Math.round((100 * a) / n) : 0)
  console.log(`\n## ${f}: ${notes.length} notes, ${chords.length} chord marks, ${sessions.length} sessions`)
  console.log('Role by position (beat 1 = 0; R 3 5 7 x=other):')
  for (const pos of [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5]) {
    const tot = perBeat[pos] ?? 0; if (!tot) continue
    console.log(`  beat ${pos + 1} (${tot}): ` + ['R', '3', '5', '7', 'x'].map((r) => `${r} ${pct(roleAt[`${pos}:${r}`] ?? 0, tot)}%`).join('  '))
  }
  console.log(`Last note before a root change (${changes}):`)
  for (const [k, c] of Object.entries(into).sort((a, b) => b[1] - a[1]).slice(0, 18)) console.log(`  ${k}: ${pct(c, changes)}%`)
  const lt = Object.values(lens).reduce((a, b) => a + b, 0)
  console.log('Chord lengths in beats:', Object.entries(lens).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, c]) => `${k}:${pct(c, lt)}%`).join(' '))
}
