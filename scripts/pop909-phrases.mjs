// Real pianists' comping phrases for the pop family (Task 107, the M19 method: docs/patterns/
// style-method.md). Reads POP909's piano accompaniment (MIT, Music X Lab; read only:
// research/repos/pop909/POP909/), the right hand (above E3; our bass plays the left hand's job) on
// the songs' annotated beats, and keeps the phrases a pianist held: two bars of rhythm played again
// right after. Per 16th: x a chord struck (two or more notes start), a one note (a broken chord),
// '.' a rest; the pianist's median velocity of each and median note length. Then per style a verse
// and a chorus phrase from one song (one pianist), the chorus the fuller (more onsets or louder),
// near the style's tempo; ranked by how common the rhythm is among all pianists' held phrases.
// Our voicing (lib/theory/voicing.ts) puts each hit onto our chords (rule 5: theory fits).
// Writes app/src/lib/styles/popPiano.gen.ts. Usage: node scripts/pop909-phrases.mjs [--list style]
import { readFileSync, readdirSync, existsSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = 'research/repos/pop909/POP909'
const OUT = 'app/src/lib/styles/popPiano.gen.ts'
const SPLIT = 52 // E3: a piano note above it counts as right hand (as scripts/pop909-comping.mjs)
/** The styles whose piano is replaced, their tempo range and target; `min`: least onsets per bar. */
const STYLES = {
  pop: { bpm: [92, 128], target: 112, min: 2 },
  purkkapop: { bpm: [112, 150], target: 128, min: 4 },
  balladi: { bpm: [60, 84], target: 70, min: 2 },
}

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

/** A song's full 4/4 bars in order: per step the right hand's onsets, velocities and lengths (beats). */
function songBars(id) {
  const dir = join(ROOT, id)
  if (!existsSync(join(dir, 'beat_midi.txt'))) return null
  const beats = readFileSync(join(dir, 'beat_midi.txt'), 'utf8').trim().split('\n').map((l) => l.split(/\s+/).map(Number))
  const times = beats.map((b) => b[0])
  const iv = times.slice(1).map((t, i) => t - times[i]).sort((a, b) => a - b)
  const bpm = Math.round(60 / iv[iv.length >> 1])
  const { tpq, tempo, tracks } = readMidi(readFileSync(join(dir, `${id}.mid`)))
  const piano = tracks.find((t) => /PIANO/i.test(t.name))
  if (!piano) return null
  const sec = (tick) => (tick / tpq) * (tempo / 1e6)
  const toBeat = (s) => {
    let lo = 0, hi = times.length - 1
    if (s <= times[0]) return (s - times[0]) / (times[1] - times[0])
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (times[m] <= s) lo = m; else hi = m }
    const span = (times[lo + 1] ?? times[lo] + iv[iv.length >> 1]) - times[lo]
    return lo + (s - times[lo]) / span
  }
  const downs = beats.map((b, i) => (b[2] === 1 ? i : -1)).filter((i) => i >= 0)
  const full = downs.filter((d, k) => downs[k + 1] === d + 4)
  const at = new Map(full.map((d) => [d, { k: Array(16).fill(0), v: Array(16).fill(0), lens: [], lh: Array(16).fill(null) }]))
  // The chord roots in time (chord_midi.txt: start, end, label such as Bb:min or C:maj/3).
  const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
  const chords = readFileSync(join(dir, 'chord_midi.txt'), 'utf8').trim().split('\n').map((l) => {
    const [a, b, label] = l.split(/\s+/)
    const m = /^([A-G])([#b]?)/.exec(label)
    return { a: +a, b: +b, root: m ? (PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? 11 : 0)) % 12 : null }
  })
  const rootAt = (t) => chords.find((c) => t >= c.a - 0.05 && t < c.b - 0.05)?.root ?? null
  for (const n of piano.notes) {
    if (n.n <= SPLIT) {
      // The left hand: the lowest note per step, with the chord root sounding and the next one.
      const beat = toBeat(sec(n.tick))
      const d = downs.filter((x) => x <= Math.floor(beat + 0.125)).pop()
      const bar = at.get(d)
      if (!bar) continue
      const step = Math.round((beat - d) * 4)
      if (step < 0 || step > 15) continue
      const t = sec(n.tick)
      const old = bar.lh[step]
      if (!old || n.n < old.n) bar.lh[step] = { n: n.n, v: n.v, len: toBeat(sec(n.tick + n.len)) - beat, root: rootAt(t + 0.03), next: rootAt(times[Math.min(times.length - 1, Math.floor(beat) + 1)] + 0.03) }
      continue
    }
    const beat = toBeat(sec(n.tick))
    const d = downs.filter((x) => x <= Math.floor(beat + 0.125)).pop()
    const bar = at.get(d)
    if (!bar) continue
    const step = Math.round((beat - d) * 4)
    if (step < 0 || step > 15) continue
    bar.k[step]++
    bar.v[step] = Math.max(bar.v[step], n.v)
    bar.lens.push(toBeat(sec(n.tick + n.len)) - beat)
  }
  // Consecutive full bars only (a gap breaks a phrase).
  return { id, bpm, bars: full.map((d, i) => ({ d, next: full[i + 1] === d + 4, ...at.get(d) })) }
}

/**
 * The left hand of a phrase's two bars as a bass lane: per onset the role of its lowest note against
 * the chord root (1 root, 8 the octave above the phrase's lowest root, 5 fifth, 3 third, 7 the minor
 * seventh; a note on no chord tone just before a change is the passing tone P into the next root).
 */
function bassOf(bars) {
  const notes = bars.flatMap((b) => b.lh.filter(Boolean))
  const roots = notes.filter((x) => x.root !== null && (x.n - x.root + 120) % 12 === 0).map((x) => x.n)
  const low = roots.length ? Math.min(...roots) : Math.min(...notes.map((x) => x.n))
  const role = (x, s) => {
    if (x.root === null) return '1'
    const iv = (x.n - x.root + 120) % 12
    if (iv === 0) return x.n >= low + 12 ? '8' : '1'
    if (iv === 7) return '5'
    if (iv === 3 || iv === 4) return '3'
    if (iv === 10) return '7'
    return s >= 12 && x.next !== null && x.next !== x.root ? 'P' : '1'
  }
  const lanes = bars.map((b) => b.lh.map((x, s) => (x ? role(x, s) : '.')).join(''))
  const vs = notes.map((x) => x.v).sort((a, b) => a - b)
  const lens = notes.map((x) => x.len).sort((a, b) => a - b)
  return { bars: lanes[0] === lanes[1] ? [lanes[0]] : lanes, vel: vs[vs.length >> 1], len: Math.round(Math.min(2, Math.max(0.2, lens[lens.length >> 1])) * 100) / 100 }
}

const rhythm = (bar) => bar.k.map((k) => (k >= 2 ? 'x' : k === 1 ? 'a' : '.')).join('')
const onsets = (r) => [...r].filter((c) => c !== '.').length

/** The phrases a song holds: two bars whose rhythm the pianist plays again right after. */
function phrasesOf(song) {
  const out = []
  const B = song.bars
  for (let i = 0; i + 3 < B.length; i++) {
    if (![0, 1, 2].every((j) => B[i + j].next)) continue
    const r = [0, 1, 2, 3].map((j) => rhythm(B[i + j]))
    if (r[0] !== r[2] || r[1] !== r[3]) continue
    if (onsets(r[0]) < 2 || onsets(r[1]) < 2 || !r[0].startsWith('x') && !r[0].startsWith('a')) continue
    const key = r[0] + r[1]
    if (out.some((p) => p.key === key)) continue
    const bars = [B[i], B[i + 1]]
    const vel = (c) => { const vs = bars.flatMap((b) => b.v.filter((_, s) => rhythm(b)[s] === c)).sort((a, b) => a - b); return vs[vs.length >> 1] }
    const lens = bars.flatMap((b) => b.lens).sort((a, b) => a - b)
    out.push({ at: i, key, bass: bassOf(bars), bars: r[0] === r[1] ? [r[0]] : [r[0], r[1]], vel: { x: vel('x'), a: vel('a') }, len: Math.round(Math.min(2, Math.max(0.2, lens[lens.length >> 1])) * 100) / 100, loud: bars.reduce((s, b) => s + b.v.reduce((t, v) => t + v, 0), 0) })
    i += 3
  }
  return out
}

const songs = readdirSync(ROOT).filter((d) => /^\d+$/.test(d)).sort().map(songBars).filter(Boolean)
const held = songs.map((s) => ({ ...s, phrases: phrasesOf(s) })).filter((s) => s.phrases.length)
const common = new Map()
for (const s of held) for (const p of s.phrases) for (const r of p.bars) common.set(r, (common.get(r) ?? 0) + 1)
const top = Math.max(...common.values())
const idiom = (p) => p.bars.reduce((n, r) => n + (common.get(r) ?? 0), 0) / p.bars.length / top

function pairsFor(id) {
  const st = STYLES[id]
  const pairs = []
  for (const s of held) {
    if (s.bpm < st.bpm[0] || s.bpm > st.bpm[1]) continue
    const ok = s.phrases.filter((p) => p.bars.every((r) => onsets(r) >= st.min))
    for (const v of ok) for (const c of ok) {
      const lift = (onsets(c.key) > onsets(v.key) ? 1 : 0) + (c.loud > 1.1 * v.loud ? 1 : 0)
      if (v === c || !lift) continue
      pairs.push({ s, v, c, lift, score: 3 * (idiom(v) + idiom(c)) + 2 * lift - Math.abs(s.bpm - st.target) / 6 })
    }
  }
  return pairs.sort((a, b) => b.score - a.score)
}

const list = process.argv.indexOf('--list')
if (list >= 0) {
  const id = process.argv[list + 1]
  console.log(`${held.length} of ${songs.length} songs hold a phrase; ${id}:`)
  for (const p of pairsFor(id).slice(0, 8)) console.log(`${p.score.toFixed(2)} song ${p.s.id} @${p.s.bpm}  verse ${p.v.bars.join('|')} len ${p.v.len}  chorus ${p.c.bars.join('|')} len ${p.c.len}`)
  process.exit(0)
}

const book = {}
const used = new Set()
for (const id of Object.keys(STYLES)) {
  const p = pairsFor(id).find((x) => !used.has(x.s.id))
  if (!p) throw new Error(`no phrase pair for ${id}`)
  used.add(p.s.id)
  const part = (ph) => ({ src: `POP909 ${p.s.id} bars ${ph.at + 1}-${ph.at + 2}`, bpm: p.s.bpm, bars: ph.bars, vel: Object.fromEntries(Object.entries(ph.vel).filter(([, v]) => v)), len: ph.len, bass: ph.bass })
  book[id] = { verse: part(p.v), chorus: part(p.c) }
}
const ts = `/**
 * Real pianists' comping phrases for the pop family (Task 107): generated by
 * scripts/pop909-phrases.mjs, do not edit. POP909 (Music X Lab, MIT; Wang et al. 2020). Per style a
 * verse and a chorus phrase from one song, each two bars of rhythm the pianist played again right
 * after: x a chord struck, a one note of it (broken), with the pianist's median velocity of each and
 * median note length in beats; \`src\` names the song and its bars. Our voicing fits the chords.
 * \`bass\`: the same bars' left hand as bass roles (Task 108: 1 root, 8 octave, 5 fifth, 3 third,
 * 7 minor seventh, P the passing tone into the next root), its velocity and note length.
 */
export interface RealBass { bars: string[]; vel: number; len: number }
export interface RealComp { src: string; bpm: number; bars: string[]; vel: Partial<Record<'x' | 'a', number>>; len: number; bass: RealBass }

export const POP_PIANO: Record<string, { verse: RealComp; chorus: RealComp }> = ${JSON.stringify(book, null, 1)}
`
writeFileSync(OUT, ts)
for (const [id, p] of Object.entries(book)) for (const k of ['verse', 'chorus']) console.log(`${id} ${k}: ${p[k].src} piano ${p[k].bars.join('|')} len ${p[k].len}; bass ${p[k].bass.bars.join('|')} len ${p[k].bass.len}`)
