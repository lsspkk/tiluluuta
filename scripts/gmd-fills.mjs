// Cuts real drummers' fills out of the Groove MIDI Dataset's "fill" clips (Google Magenta, CC BY
// 4.0, read only; research/repos/groove-midi/groove/) for the arranger (Task 109, drumming.yaml
// fills): per family of our styles, the fill bar of each clip from where the time-keeping stops,
// its hits on the 16th grid (jazz also on the triplet grid), the drums as kit pieces (snare, kick,
// three toms) and the loudness as three levels (a accent, n normal, g ghost). Cymbals and hats are
// left out: the arranger adds its own landing. Each fill names its GMD clip.
// Writes app/src/lib/audio/drumFills.gen.ts. Usage: node scripts/gmd-fills.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { readMidi } from './gmd-midi.mjs'

const ROOT = 'research/repos/groove-midi/groove'
const OUT = 'app/src/lib/audio/drumFills.gen.ts'
/** Fills kept per family and length, the most typical first (closest to the family's median density). */
const KEEP = 10
const PIECE = { 36: 'kick', 38: 'snare', 40: 'snare', 48: 'tomHi', 50: 'tomHi', 45: 'tomMid', 47: 'tomMid', 43: 'tomLow', 58: 'tomLow' }
const KEEPS = new Set([42, 22, 46, 26, 51, 59, 53]) // hats and ride: the time-keeper
/** Families (lib/styles/families.ts) → GMD genres; the same groups as scripts/gmd-moves.mjs. */
const GROUPS = { pop: ['pop', 'rock', 'punk'], jazz: ['jazz'], bossa: ['latin'], folk: ['country', 'reggae'], chill: ['hiphop', 'soul', 'funk'] }

/** A beat position snapped to the 16th grid, or for jazz to whichever of 16th and triplet 8th is nearer. */
function snap(beat, triplets) {
  const s16 = Math.round(beat * 4) / 4
  if (!triplets) return s16
  const s3 = Math.round(beat * 3) / 3
  return Math.abs(s3 - beat) < Math.abs(s16 - beat) ? Math.round(s3 * 1000) / 1000 : s16
}

function fillOf(file, triplets) {
  const { tpq, notes } = readMidi(readFileSync(`${ROOT}/${file}`))
  const hits = notes.map(({ tick, n, v }) => ({ beat: snap(tick / tpq, triplets), n, v }))
  const bars = []
  for (const h of hits) { const b = Math.floor((h.beat + 1e-6) / 4); (bars[b] ??= []).push({ ...h, beat: h.beat - b * 4 }) }
  // The fill bar: the most snare and tom hits.
  let best = -1, most = 0
  bars.forEach((b, i) => { const k = (b ?? []).filter((h) => h.n in PIECE && PIECE[h.n] !== 'kick').length; if (k > most) { most = k; best = i } })
  if (best < 0 || most < 3) return null
  const bar = bars[best]
  // Where it starts: the first beat after which the hats and ride are silent.
  let from = 0
  for (let b = 0; b < 4; b++) if (bar.some((h) => KEEPS.has(h.n) && h.beat >= b - 1e-6)) from = b + 1
  if (from > 3) from = 3
  const body = bar.filter((h) => h.n in PIECE && h.beat >= from - 1e-6).sort((a, b) => a.beat - b.beat)
  if (body.filter((h) => PIECE[h.n] !== 'kick').length < 2 || body.length > 20) return null
  const max = Math.max(...body.map((h) => h.v))
  const level = (v) => (v >= 0.85 * max ? 'a' : v < 0.5 * max ? 'g' : 'n')
  // One hit per piece and position (a flam's two notes are one hit).
  const seen = new Set()
  const out = []
  for (const h of body) { const k = `${h.beat}${PIECE[h.n]}`; if (!seen.has(k)) { seen.add(k); out.push([h.beat, PIECE[h.n], level(h.v)]) } }
  return { from, hits: out }
}

const LENGTH = { 0: 'bar', 1: 'bar', 2: 'half', 3: 'beat' }
const rows = readFileSync(`${ROOT}/info.csv`, 'utf8').trim().split('\n').slice(1).map((l) => l.split(','))
const book = {}
for (const [fam, genres] of Object.entries(GROUPS)) {
  const all = { bar: [], half: [], beat: [] }
  const seen = new Set()
  for (const r of rows) {
    if (r[5] !== 'fill' || r[6] !== '4-4' || !genres.includes(r[3].split('/')[0])) continue
    const f = fillOf(r[7], fam === 'jazz')
    if (!f) continue
    const key = JSON.stringify(f.hits)
    if (seen.has(key)) continue
    seen.add(key)
    all[LENGTH[f.from]].push({ src: r[7].replace(/\.mid$/, ''), from: f.from, hits: f.hits })
  }
  book[fam] = {}
  for (const [len, list] of Object.entries(all)) {
    // The most typical: closest to the median number of hits for its length.
    const counts = list.map((f) => f.hits.length).sort((a, b) => a - b)
    const mid = counts[Math.floor(counts.length / 2)] ?? 0
    // Jazz: fills on 8ths and triplets first, the ones a swing style can play (lib/audio/drumMoves.ts).
    const swing = (f) => (fam === 'jazz' && f.hits.every(([b]) => [0, 0.5, 0.333, 0.667].some((x) => Math.abs(b - Math.floor(b) - x) < 0.01)) ? 0 : 1)
    book[fam][len] = list.sort((a, b) => swing(a) - swing(b) || Math.abs(a.hits.length - mid) - Math.abs(b.hits.length - mid) || a.src.localeCompare(b.src)).slice(0, KEEP)
  }
}

let ts = `/**
 * Real drummers' fills (Task 109), cut from the Groove MIDI Dataset's fill clips by
 * scripts/gmd-fills.mjs: generated, do not edit. Groove MIDI Dataset: Google Magenta, CC BY 4.0
 * (Gillick, Roberts, Engel, Eck, Bamman 2019). Per family of our styles and length (a beat, half a
 * bar, a bar): \`from\` the beat it starts on, hits as [beat in the bar, piece, level a/n/g].
 */
export type FillPiece = 'kick' | 'snare' | 'tomHi' | 'tomMid' | 'tomLow'
export interface GmdFill { src: string; from: number; hits: [number, FillPiece, 'a' | 'n' | 'g'][] }
export type FillLength = 'beat' | 'half' | 'bar'

export const GMD_FILLS: Record<string, Record<FillLength, GmdFill[]>> = ${JSON.stringify(book, null, 1)}
`
writeFileSync(OUT, ts)
for (const [f, b] of Object.entries(book)) console.log(`${f}: ${Object.entries(b).map(([l, x]) => `${l} ${x.length}`).join(', ')}`)
