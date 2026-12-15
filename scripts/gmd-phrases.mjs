// Real drummers' grooves for the pop family's styles (Task 106, the M19 method: docs/patterns/
// style-method.md). Reads the Groove MIDI Dataset's beat takes (Google Magenta, CC BY 4.0, read only:
// research/repos/groove-midi/groove/) and keeps, per take, the grooves its drummer held: two bars
// played again right after (drum-moves.yaml hold: GMD's takes are improvisations, so a groove is
// cut where the drummer repeats it, never a take's bars in order). Each groove is a whole kit, one
// drummer, one moment; hits snapped to the 16th grid, loudness in three levels per drum (a accent,
// n normal, g ghost; drumming.yaml levels), each level's velocity the drummer's own median.
// Then per style the spec (docs/research/styles/pop.yaml) selects: the tempo near the style's, the
// must-haves (kick on 1, backbeat on 2 and 4, 8ths on hats or ride) and must-nots (no toms in the
// groove, no four-on-the-floor kick, straight 8ths); a verse groove and a chorus groove, the chorus
// louder or fuller, from the same drummer (one take when it holds two grooves; drumming.yaml
// form ladder). Ranked by how common the groove's kick and snare are among all drummers' grooves
// (the idiom), then tempo. Writes app/src/lib/styles/popDrums.gen.ts.
// Usage: node scripts/gmd-phrases.mjs [--list style]   (--list prints the ranked candidates)
import { readFileSync, writeFileSync } from 'node:fs'
import { readMidi } from './gmd-midi.mjs'

const ROOT = 'research/repos/groove-midi/groove'
const OUT = 'app/src/lib/styles/popDrums.gen.ts'
// GM / Roland TD-11 notes → our kit pieces (lib/styles/fun.ts FunDrum). Crashes are left out: the
// style's own crash lane and the fill's landing place them. Toms only mark a groove as not plain.
const PIECE = { 36: 'akick', 38: 'asnare', 40: 'asnare', 37: 'rim', 42: 'ahat', 22: 'ahat', 46: 'ahatOpen', 26: 'ahatOpen', 44: 'hatPedal', 51: 'ride', 59: 'ride', 53: 'ride' }
const TOMS = new Set([48, 50, 45, 47, 43, 58])
const CRASH = new Set([49, 55, 57, 52])

/** The styles (lib/styles/poprock.ts) and what their spec allows (docs/research/styles/pop.yaml). */
// keeper: the least 8ths the time-keeper plays per bar; four: a four-on-the-floor kick allowed.
const STYLES = {
  pop: { genres: ['pop', 'rock', 'soul'], bpm: [98, 126], target: 112, keeper: 6, four: false },
  purkkapop: { genres: ['pop', 'rock'], bpm: [118, 145], target: 128, keeper: 6, four: true },
  rock: { genres: ['rock'], bpm: [108, 135], target: 120, keeper: 6, four: true },
  balladi: { genres: ['rock', 'pop', 'soul'], bpm: [58, 86], target: 70, keeper: 4, four: false },
}

function hitsOf(file) {
  const { tpq, notes } = readMidi(readFileSync(`${ROOT}/${file}`))
  const out = []
  let off16 = 0, offT = 0, n = 0
  for (const { tick, n: note, v } of notes) {
    const beat = tick / tpq
    off16 += Math.abs(beat * 4 - Math.round(beat * 4))
    offT += Math.abs(beat * 3 - Math.round(beat * 3)) * (4 / 3)
    n++
    out.push({ step: Math.round(beat * 4), note, v })
  }
  // A take that starts on a pickup beat: shift it so the loud snares fall on 2 and 4.
  const sn = Array(16).fill(0)
  for (const h of out) if ((h.note === 38 || h.note === 40) && h.v > 70) sn[h.step % 16]++
  let shift = 0
  for (let o = 0; o < 16; o++) if (sn[(4 + o) % 16] + sn[(12 + o) % 16] > sn[(4 + shift) % 16] + sn[(12 + shift) % 16]) shift = o
  for (const h of out) h.step -= shift
  out.splice(0, out.length, ...out.filter((h) => h.step >= 0))
  // Straight or swung: the mean distance to the 16th grid against the triplet grid, in 16ths.
  return { hits: out, straight: off16 / n < 0.22 && off16 < offT }
}

/** The take's bars: per bar, per piece, 16 velocities (0 = rest); and whether it has toms or crashes. */
function barsOf(hits) {
  const bars = []
  for (const h of hits) {
    const b = Math.floor(h.step / 16), s = h.step % 16
    const bar = (bars[b] ??= { kit: {}, toms: 0, crash: [] })
    if (TOMS.has(h.note)) bar.toms++
    if (CRASH.has(h.note)) bar.crash.push(s)
    const p = PIECE[h.note]
    if (!p) continue
    const row = (bar.kit[p] ??= Array(16).fill(0))
    row[s] = Math.max(row[s], h.v)
  }
  return Array.from(bars, (b) => b ?? { kit: {}, toms: 0, crash: [] })
}

const set = (bar, pieces) => new Set(pieces.flatMap((p) => (bar.kit[p] ?? []).flatMap((v, s) => (v ? [`${p}${s}`] : []))))
function jaccard(a, b) {
  let i = 0
  for (const x of a) if (b.has(x)) i++
  const u = a.size + b.size - i
  return u ? i / u : 1
}
const ALL = ['akick', 'asnare', 'rim', 'ahat', 'ahatOpen', 'ride', 'hatPedal']
const sim = (x, y) => jaccard(set(x, ALL), set(y, ALL))
const loudSet = (bar) => new Set(['akick', 'asnare', 'rim'].flatMap((p) => (bar.kit[p] ?? []).flatMap((v, s) => (v > 50 ? [`${p}${s}`] : []))))
/** The same groove again: the loud kick and snare the same, the whole kit mostly (drum-moves.yaml hold). */
const again = (x, y) => jaccard(loudSet(x), loudSet(y)) >= 0.75 && sim(x, y) >= 0.6
const on = (bar, p, s, min = 0) => (bar.kit[p]?.[s] ?? 0) > min

/** The spec's must-haves for every pop-family groove, one bar (pop.yaml groove): no toms, no crash
 * (its hole in the time-keeper would stay: the style places its own), the kick on 1, a snare or cross-stick (not a ghost) on 2 and 4. */
function plain(bar) {
  if (bar.toms || bar.crash.length) return false
  if (!on(bar, 'akick', 0)) return false
  return [4, 12].every((s) => on(bar, 'asnare', s, 50) || on(bar, 'rim', s, 50))
}
/** The time-keeper's hits on the 8ths (the most of hats, ride, open hat) and a four-on-the-floor kick. */
const keeper = (bar) => Math.max(...['ahat', 'ride', 'ahatOpen'].map((p) => [0, 2, 4, 6, 8, 10, 12, 14].filter((s) => on(bar, p, s)).length))
const four = (bar) => [0, 4, 8, 12].every((s) => on(bar, 'akick', s))
/** A style's own must-haves and must-nots on a groove's two bars (pop.yaml per style). */
const meets = (g, st) => g.bars.every((b) => keeper(b) >= st.keeper && (st.four || !four(b)))

/** The grooves a take holds: two plain bars played again right after; a later one must differ. */
function groovesOf(bars) {
  const out = []
  for (let k = 0; k + 3 < bars.length; k++) {
    const [a, b, c, d] = bars.slice(k, k + 4)
    if (![a, b].every(plain)) continue
    if (!again(a, c) || !again(b, d)) continue
    if (out.some((g) => sim(g.bars[0], a) >= 0.7 && sim(g.bars[1], b) >= 0.7)) continue
    out.push({ at: k, bars: [a, b] })
    k += 3
  }
  return out
}

/** A groove as lanes: per piece two 16-step strings of a / n / g and the drummer's velocity per level. */
function lanesOf(g) {
  const lanes = {}
  for (const p of ALL) {
    const rows = g.bars.map((b) => b.kit[p] ?? Array(16).fill(0))
    const all = rows.flat().filter(Boolean)
    if (!all.length) continue
    const max = Math.max(...all)
    const level = (v) => (v >= 0.85 * max ? 'a' : v < 0.5 * max ? 'g' : 'n')
    const by = { a: [], n: [], g: [] }
    const bars = rows.map((r) => r.map((v) => (v ? (by[level(v)].push(v), level(v)) : '.')).join(''))
    const med = (xs) => xs.sort((x, y) => x - y)[Math.floor(xs.length / 2)]
    const vel = Object.fromEntries(Object.entries(by).filter(([, xs]) => xs.length).map(([l, xs]) => [l, med(xs)]))
    lanes[p] = { bars: bars[0] === bars[1] ? [bars[0]] : bars, vel }
  }
  return lanes
}
const loudness = (g) => g.bars.flatMap((b) => Object.values(b.kit).flat()).reduce((s, v) => s + v, 0)
const skeleton = (g) => g.bars.map((b) => ['akick', 'asnare'].map((p) => (b.kit[p] ?? []).map((v) => (v > 40 ? 'x' : '.')).join('')).join('|')).join(' ')

const rows = readFileSync(`${ROOT}/info.csv`, 'utf8').trim().split('\n').slice(1).map((l) => l.split(','))
const takes = []
for (const r of rows) {
  if (r[5] !== 'beat' || r[6] !== '4-4') continue
  const genre = r[3].split('/')[0]
  if (!['pop', 'rock', 'soul'].includes(genre)) continue
  const { hits, straight } = hitsOf(r[7])
  if (!straight) continue
  const grooves = groovesOf(barsOf(hits))
  if (grooves.length) takes.push({ src: r[7].replace(/\.mid$/, ''), drummer: r[0], genre, style: r[3], bpm: +r[4], grooves })
}
// The idiom: how many drummers' grooves share a groove's kick and snare (per bar, over both bars).
const common = new Map()
for (const t of takes) for (const g of t.grooves) for (const b of g.bars) {
  const k = ['akick', 'asnare'].map((p) => (b.kit[p] ?? []).map((v) => (v > 40 ? 'x' : '.')).join('')).join('|')
  common.set(k, (common.get(k) ?? 0) + 1)
}
const idiom = (g) => g.bars.reduce((s, b) => s + (common.get(['akick', 'asnare'].map((p) => (b.kit[p] ?? []).map((v) => (v > 40 ? 'x' : '.')).join('')).join('|')) ?? 0), 0) / 2

/**
 * How much the chorus lifts over the verse (drumming.yaml form.ladder and form.cymbal-change): the
 * ride or an open hat comes in, more kicks, louder. A pair needs one lift at least.
 */
const has = (g, p) => g.bars.some((b) => (b.kit[p] ?? []).some(Boolean))
const kicks = (g) => g.bars.reduce((n, b) => n + (b.kit.akick ?? []).filter((v) => v > 50).length, 0)
const lift = (v, c) => (has(c, 'ride') && !has(v, 'ride') ? 1 : 0) + (has(c, 'ahatOpen') && !has(v, 'ahatOpen') ? 1 : 0) + (kicks(c) > kicks(v) ? 1 : 0) + (loudness(c) > 1.1 * loudness(v) ? 1 : 0) - (has(v, 'ride') && !has(c, 'ride') ? 1 : 0)

/** Verse and chorus pairs for a style: from one take (two grooves) or one drummer at a near tempo. */
function pairsFor(id) {
  const st = STYLES[id]
  const fit = takes.filter((t) => st.genres.includes(t.genre) && t.bpm >= st.bpm[0] && t.bpm <= st.bpm[1])
    .map((t) => ({ ...t, grooves: t.grooves.filter((g) => meets(g, st)) })).filter((t) => t.grooves.length)
  const pairs = []
  for (const t of fit) for (const u of fit) {
    if (u.drummer !== t.drummer || Math.abs(u.bpm - t.bpm) > 8) continue
    for (const v of t.grooves) for (const c of u.grooves) {
      if (v === c || lift(v, c) < 1 || (u !== t && sim(v.bars[0], c.bars[0]) >= 0.7)) continue
      pairs.push({ verse: { t, g: v }, chorus: { t: u, g: c }, same: u === t, lift: lift(v, c) })
    }
  }
  // The idiom first (how many drummers play the kick and snare), one take, the lift, the tempo.
  const top = Math.max(...[...common.values()])
  const score = (p) => (3 * (idiom(p.verse.g) + idiom(p.chorus.g))) / top + (p.same ? 2 : 0) + 3 * p.lift - Math.abs(p.verse.t.bpm - st.target) / 6
  return pairs.sort((a, b) => score(b) - score(a)).map((p) => ({ ...p, score: score(p) }))
}

const list = process.argv.indexOf('--list')
if (list >= 0) {
  const id = process.argv[list + 1]
  console.log(`${takes.length} takes hold a plain groove; ${id}:`)
  for (const p of pairsFor(id).slice(0, 12)) {
    console.log(`${p.score.toFixed(1)} lift ${p.lift} ${p.same ? 'same take' : 'same drummer'}  ${p.verse.t.src} @${p.verse.t.bpm} → ${p.chorus.t.src}`)
    console.log(`   verse  ${skeleton(p.verse.g)}  ${Object.keys(lanesOf(p.verse.g)).join(' ')}`)
    console.log(`   chorus ${skeleton(p.chorus.g)}  ${Object.keys(lanesOf(p.chorus.g)).join(' ')}`)
  }
  process.exit(0)
}

// One pair per style, no take used twice across the styles: the assignment with the best total
// score over every order of the styles (each style takes its best pair still free).
const ids = Object.keys(STYLES)
const ranked = Object.fromEntries(ids.map((id) => [id, pairsFor(id)]))
const orders = (xs) => (xs.length < 2 ? [xs] : xs.flatMap((x, i) => orders([...xs.slice(0, i), ...xs.slice(i + 1)]).map((o) => [x, ...o])))
let best = null
for (const order of orders(ids)) {
  const used = new Set(), pick = {}
  let total = 0
  for (const id of order) {
    const p = ranked[id].find((x) => !used.has(x.verse.t.src) && !used.has(x.chorus.t.src))
    if (!p) { total = -Infinity; break }
    used.add(p.verse.t.src); used.add(p.chorus.t.src)
    pick[id] = p; total += p.score
  }
  if (!best || total > best.total) best = { total, pick }
}
const book = {}
const part = ({ t, g }) => ({ src: `${t.src} bars ${g.at + 1}-${g.at + 2}`, bpm: t.bpm, lanes: lanesOf(g) })
for (const id of ids) book[id] = { verse: part(best.pick[id].verse), chorus: part(best.pick[id].chorus) }

const ts = `/**
 * Real drummers' grooves for the pop family (Task 106): generated by scripts/gmd-phrases.mjs, do not
 * edit. Groove MIDI Dataset: Google Magenta, CC BY 4.0 (Gillick, Roberts, Engel, Eck, Bamman 2019).
 * Per style a verse and a chorus groove, each two bars one drummer held (played again right after),
 * chosen by the spec in docs/research/styles/pop.yaml and the rules drumming.yaml levels, groove.hold,
 * groove.two-bar, groove.backbeat and form.ladder. Lanes per kit piece: a accent, n normal, g ghost,
 * with the drummer's own median velocity per level; \`src\` names the take and its bars.
 */
export interface RealLane { bars: string[]; vel: Partial<Record<'a' | 'n' | 'g', number>> }
export interface RealGroove { src: string; bpm: number; lanes: Record<string, RealLane> }

export const POP_DRUMS: Record<string, { verse: RealGroove; chorus: RealGroove }> = ${JSON.stringify(book, null, 1)}
`
writeFileSync(OUT, ts)
for (const [id, p] of Object.entries(book)) console.log(`${id}: verse ${p.verse.src} (${Object.keys(p.verse.lanes).join(' ')}); chorus ${p.chorus.src} (${Object.keys(p.chorus.lanes).join(' ')})`)
