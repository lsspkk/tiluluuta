// Measures the drummer's moves (Task 79) in the Groove MIDI Dataset (Google Magenta, CC BY 4.0, read
// only; research/repos/groove-midi/groove/): how long a groove is held, where fills fall and how long
// they are, what lands after them, how loud ghost notes and accents are, and whether cymbal changes
// (hat to ride) come after a fill. Each number tests a rule of docs/theory-book/drumming.yaml, so a
// rule is kept, weighted or marked as disagreeing by what ten real drummers did.
// Writes docs/theory-book/drum-moves.yaml (generated: do not edit by hand).
// Usage: node scripts/gmd-moves.mjs   (then python3 scripts/theory-book.py)
import { readFileSync, writeFileSync } from 'node:fs'

const ROOT = 'research/repos/groove-midi/groove'
const OUT = 'docs/theory-book/drum-moves.yaml'
/** A long performance: at least this many bars of continuous playing (fills happen inside it). */
const LONG_BARS = 16

/** GMD's Roland TD-11 notes → kit pieces (the dataset's own mapping, pat-groove-midi-dataset). */
const PIECE = {
  36: 'kick', 38: 'snare', 40: 'snare', 37: 'rim',
  48: 'tom', 50: 'tom', 45: 'tom', 47: 'tom', 43: 'tom', 58: 'tom',
  42: 'hat', 22: 'hat', 46: 'hatOpen', 26: 'hatOpen', 44: 'hatPedal',
  49: 'crash', 55: 'crash', 57: 'crash', 52: 'crash', 51: 'ride', 59: 'ride', 53: 'ride',
}

/**
 * Our 4/4 families on Tyyli (lib/styles/families.ts; Tanssi keeps its own programmed beats) → the
 * GMD genres (the part of `style` before the slash) whose drummers play them.
 */
const GROUPS = {
  pop: ['pop', 'rock', 'punk'], // Pop, Purkkapop, Rock, ballads
  jazz: ['jazz'], // Swing, Swingband
  bossa: ['latin'], // Bossa (in the jazz family)
  folk: ['country', 'reggae'], // Folk, Country, Folkband
  chill: ['hiphop', 'soul', 'funk'], // Chillhop and the indie songs
}

function readMidi(buf) {
  let p = 0
  const u32 = () => { const v = buf.readUInt32BE(p); p += 4; return v }
  const u16 = () => { const v = buf.readUInt16BE(p); p += 2; return v }
  const vlq = () => { let v = 0, b; do { b = buf[p++]; v = (v << 7) | (b & 0x7f) } while (b & 0x80); return v }
  if (buf.toString('ascii', 0, 4) !== 'MThd') throw new Error('not midi')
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

/** A 4/4 file → bars of hits { piece, step (0–15, nearest 16th), v }. A hit just before a downbeat counts on it. */
function barsOf(file) {
  const { tpq, notes } = readMidi(readFileSync(`${ROOT}/${file}`))
  const out = []
  for (const { tick, n, v } of notes) {
    const piece = PIECE[n]
    if (!piece) continue
    const q = Math.round(tick / (tpq / 4))
    const bar = Math.floor(q / 16)
    ;(out[bar] ??= []).push({ piece, step: q % 16, v })
  }
  for (let i = 0; i < out.length; i++) out[i] ??= []
  return out
}

const has = (bar, piece, from = 0, to = 16) => bar.some((h) => h.piece === piece && h.step >= from && h.step < to)
const keeps = (bar, from, to) => bar.some((h) => (h.piece === 'hat' || h.piece === 'ride' || h.piece === 'hatOpen') && h.step >= from && h.step < to)

/**
 * A fill bar: the drummer leaves the groove. The time-keeping cymbal stops in the bar's second half
 * while the hands play three hits or more on the drums there; or, in a performance whose groove does
 * not use toms (toms in under a quarter of its bars), two toms or more.
 */
function isFill(bar, tomGroove) {
  const toms = bar.filter((h) => h.piece === 'tom').length
  if (!tomGroove && toms >= 2) return true
  const lateDrums = bar.filter((h) => h.step >= 8 && (h.piece === 'snare' || h.piece === 'tom')).length
  return keeps(bar, 0, 8) && !keeps(bar, 8, 16) && lateDrums >= 3
}
const tomGrooveOf = (bars) => bars.filter((b) => b.filter((h) => h.piece === 'tom').length >= 2).length > bars.length / 4

/** Where a fill starts: the first step of the bar from which every hit is a drum, not the time-keeper. */
function fillStart(bar) {
  for (let s = 0; s < 16; s += 4) if (!keeps(bar, s, 16) && bar.some((h) => h.step >= s && (h.piece === 'snare' || h.piece === 'tom'))) return s
  const firstTom = bar.filter((h) => h.piece === 'tom').map((h) => h.step).sort((a, b) => a - b)[0]
  return firstTom === undefined ? 0 : Math.floor(firstTom / 4) * 4
}
const LENGTH = { 0: 'bar', 4: 'three-beats', 8: 'half', 12: 'beat' }

/**
 * The groove's skeleton: kick onsets and the loud snare hits (at least 64), as a set of steps. Ghost
 * notes vary from bar to bar in every groove, so they are left out of "the same groove".
 */
const skeleton = (bar) => new Set(bar.filter((h) => h.piece === 'kick' || (h.piece === 'snare' && h.v >= 64)).map((h) => `${h.piece}${h.step}`))
/** Two bars play the same groove when their skeletons share at least 3/4 of their hits (Jaccard). */
function same(a, b) {
  const x = skeleton(a), y = skeleton(b)
  const both = [...x].filter((k) => y.has(k)).length
  const any = new Set([...x, ...y]).size
  return any === 0 || both / any >= 0.75
}

const pct = (a, b) => (b ? Math.round((1000 * a) / b) / 10 : 0)
const median = (xs) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : 0 }
const count = (xs) => xs.reduce((m, x) => m.set(x, (m.get(x) ?? 0) + 1), new Map())
const shares = (m, total, top = 6) => Object.fromEntries([...m].sort((a, b) => b[1] - a[1]).slice(0, top).map(([k, n]) => [k, pct(n, total)]))

const rows = readFileSync(`${ROOT}/info.csv`, 'utf8').trim().split('\n').slice(1).map((l) => l.split(','))
const info = rows.map((r) => ({ genre: r[3].split('/')[0], type: r[5], meter: r[6], file: r[7] })).filter((r) => r.meter === '4-4')
const groupOf = (genre) => Object.keys(GROUPS).find((g) => GROUPS[g].includes(genre))

function measure(group) {
  const mine = info.filter((r) => (group === 'all' ? groupOf(r.genre) : groupOf(r.genre) === group))
  const longs = mine.filter((r) => r.type === 'beat').map((r) => barsOf(r.file).slice(0, -1)).filter((b) => b.length >= LONG_BARS)
  const m = { performances: longs.length, bars: 0, fillBars: 0, gaps: [], lengths: [], after: { crash: 0, crashKick: 0, all: 0 }, downbeatCrash: 0, held: 0, pairs: 0, runs: [], switches: 0, switchesAfterFill: 0, crescendo: [0, 0], phraseEnd4: 0, phraseEnd8: 0, held2: 0, pairs2: 0 }
  const snare = { back: [], other: [] }, hat = { on: [], off: [] }, ghostSteps = []
  for (const bars of longs) {
    const tg = tomGrooveOf(bars)
    const fillAt = bars.map((b) => isFill(b, tg))
    let lastFill = -1, run = 1
    const ruler = bars.map((b) => (b.filter((h) => h.piece === 'ride').length > b.filter((h) => h.piece === 'hat' || h.piece === 'hatOpen').length ? 'ride' : 'hat'))
    for (let i = 0; i < bars.length; i++) {
      const bar = bars[i]
      m.bars++
      if (has(bar, 'crash', 0, 1)) m.downbeatCrash++
      const fill = fillAt[i]
      if (fill) {
        m.fillBars++
        if (i % 4 === 3) m.phraseEnd4++
        if (i % 8 === 7) m.phraseEnd8++
        if (lastFill >= 0) m.gaps.push(i - lastFill)
        lastFill = i
        const s = fillStart(bar)
        m.lengths.push(LENGTH[s])
        // Crescendo: the fill's last beat louder than its first beat (mean velocity of the drums).
        const loud = (a, b) => { const v = bar.filter((h) => h.step >= a && h.step < b && (h.piece === 'snare' || h.piece === 'tom' || h.piece === 'kick')).map((h) => h.v); return v.length ? v.reduce((x, y) => x + y) / v.length : 0 }
        const first = loud(s, s + 4), last = loud(12, 16)
        if (first && last) { m.crescendo[1]++; if (last > first + 4) m.crescendo[0]++ }
        if (i + 1 < bars.length) {
          m.after.all++
          const next = bars[i + 1]
          if (has(next, 'crash', 0, 1)) { m.after.crash++; if (has(next, 'kick', 0, 1)) m.after.crashKick++ }
        }
      }
      if (!fill) {
        // Ghost notes and accents, measured in groove bars only.
        for (const h of bar) {
          if (h.piece === 'snare') (h.step === 4 || h.step === 12 ? snare.back : snare.other).push(h.v)
          if (h.piece === 'hat') (h.step % 4 === 0 ? hat.on : hat.off).push(h.v)
        }
      }
      if (i > 0) {
        if (ruler[i] !== ruler[i - 1]) { m.switches++; if (fillAt[i - 1]) m.switchesAfterFill++ }
        if (!fill && !fillAt[i - 1]) {
          m.pairs++
          if (i > 1 && !fillAt[i - 2]) { m.pairs2++; if (same(bar, bars[i - 1]) || same(bar, bars[i - 2])) m.held2++ }
          if (same(bar, bars[i - 1])) { m.held++; run++ } else { m.runs.push(run); run = 1 }
        }
      }
    }
    m.runs.push(run)
  }
  const backMid = median(snare.back)
  // Three levels: a ghost is a snare hit softer than half the backbeat's median; an accent is near it.
  const ghosts = snare.other.filter((v) => v < backMid / 2)
  for (const bars of longs) { const tg = tomGrooveOf(bars); for (const bar of bars) if (!isFill(bar, tg)) for (const h of bar) if (h.piece === 'snare' && h.step !== 4 && h.step !== 12 && h.v < backMid / 2) ghostSteps.push(h.step) }
  const gapCount = count(m.gaps.map((g) => (g <= 8 ? String(g) : g <= 16 ? '9-16' : 'longer')))
  return {
    measured: { performances: m.performances, bars: m.bars },
    hold: {
      say: 'consecutive groove bars playing the same skeleton (kick and loud snare, 3/4 of hits shared)',
      'same-as-before': pct(m.held, m.pairs),
      'same-as-one-of-two-before': pct(m.held2, m.pairs2),
      'run-median-bars': median(m.runs),
      'runs-of-4-or-more': pct(m.runs.filter((r) => r >= 4).length, m.runs.length),
    },
    fills: {
      'per-100-bars': pct(m.fillBars, m.bars),
      'gap-bars': shares(gapCount, m.gaps.length, 10),
      'on-bar-4-of-4': pct(m.phraseEnd4, m.fillBars),
      'on-bar-8-of-8': pct(m.phraseEnd8, m.fillBars),
      'by-chance': { 'bar-4-of-4': 25, 'bar-8-of-8': 12.5 },
      length: shares(count(m.lengths), m.lengths.length),
      crescendo: pct(m.crescendo[0], m.crescendo[1]),
    },
    crash: {
      'after-fill': pct(m.after.crash, m.after.all),
      'after-fill-with-kick': pct(m.after.crashKick, m.after.all),
      'any-downbeat': pct(m.downbeatCrash, m.bars),
    },
    'cymbal-switch': {
      say: 'bars where the time-keeper changes between hat and ride',
      'per-100-bars': pct(m.switches, m.bars),
      'right-after-fill': pct(m.switchesAfterFill, m.switches),
      'fill-bar-base-rate': pct(m.fillBars, m.bars),
    },
    dynamics: {
      say: 'MIDI velocity medians in groove bars; ghost = an off-backbeat snare under half the backbeat',
      'snare-backbeat': backMid,
      'snare-other': median(snare.other),
      ghost: median(ghosts),
      'ghost-share-of-off-backbeat-snares': pct(ghosts.length, snare.other.length),
      'ghost-steps': shares(count(ghostSteps.map(String)), ghostSteps.length, 5),
      'hat-on-beat': median(hat.on),
      'hat-off-beat': median(hat.off),
    },
  }
}

/** The short "fill" clips GMD drummers played on request: their length and what they are made of. */
function fillClips(group) {
  const mine = info.filter((r) => r.type === 'fill' && (group === 'all' || groupOf(r.genre) === group))
  const lengths = [], kinds = [], cresc = [0, 0]
  for (const r of mine) {
    const bars = barsOf(r.file)
    // The clip's fill is its last bar with drums before the landing; take the bar with the most tom or snare hits.
    let best = -1, most = 0
    bars.forEach((b, i) => { const k = b.filter((h) => h.piece === 'tom' || h.piece === 'snare').length; if (k > most) { most = k; best = i } })
    if (best < 0) continue
    const bar = bars[best]
    lengths.push(LENGTH[fillStart(bar)])
    const toms = bar.filter((h) => h.piece === 'tom').length, sn = bar.filter((h) => h.piece === 'snare').length, kk = bar.filter((h) => h.piece === 'kick').length
    kinds.push(toms >= 2 ? (sn >= 2 ? 'snare-to-toms' : 'toms') : kk >= sn / 2 && kk >= 2 ? 'kick-snare' : 'snare')
    const v = (a, b) => { const x = bar.filter((h) => h.step >= a && h.step < b && h.piece !== 'hat' && h.piece !== 'ride').map((h) => h.v); return x.length ? x.reduce((p, q) => p + q) / x.length : 0 }
    const s = fillStart(bar), first = v(s, s + 4), last = v(12, 16)
    if (first && last) { cresc[1]++; if (last > first + 4) cresc[0]++ }
  }
  return { clips: mine.length, length: shares(count(lengths), lengths.length), kind: shares(count(kinds), kinds.length), crescendo: pct(cresc[0], cresc[1]) }
}

const book = {}
for (const g of ['all', ...Object.keys(GROUPS)]) book[g] = { gmd: g === 'all' ? 'every 4/4 file' : GROUPS[g].join(' '), ...measure(g), clips: fillClips(g) }

/** A small YAML writer for nested maps of numbers and short strings (flow maps for leaves). */
const leaf = (o) => Object.values(o).every((v) => typeof v !== 'object')
const scalar = (v) => (typeof v === 'number' ? String(v) : /^[\w .-]+$/.test(v) && !/^\d/.test(v) ? v : JSON.stringify(v))
const flow = (o) => `{ ${Object.entries(o).map(([k, v]) => `${scalar(k)}: ${scalar(v)}`).join(', ')} }`
function yaml(o, ind = '') {
  return Object.entries(o).map(([k, v]) => (typeof v === 'object' ? (leaf(v) && Object.keys(v).length <= 8 ? `${ind}${scalar(k)}: ${flow(v)}\n` : `${ind}${scalar(k)}:\n${yaml(v, ind + '  ')}`) : `${ind}${scalar(k)}: ${scalar(v)}\n`)).join('')
}

const head = `# The drummer's moves, measured: how ten real drummers held a groove, placed and shaped fills,
# landed after them, and played ghost notes and accents (Task 79). Written by scripts/gmd-moves.mjs from
# the Groove MIDI Dataset (Google Magenta, CC BY 4.0; Gillick, Roberts, Engel, Eck, Bamman 2019):
# every 4/4 "beat" performance of ${LONG_BARS} bars or more (fills happen inside them), and the short
# "fill" clips. Hits on the nearest 16th. A fill bar: two toms or more, or the hat or ride stops in
# the second half while the hands play the drums. Percentages unless named. Do not edit by hand.
# The rules these numbers test: drumming.yaml.
source: data:groove-midi
`
writeFileSync(OUT, head + '\n' + yaml(book))
for (const [g, b] of Object.entries(book)) console.log(`${g}: ${b.measured.performances} performances, ${b.measured.bars} bars, fills ${b.fills['per-100-bars']} / 100 bars, gaps ${JSON.stringify(b.fills['gap-bars'])}, crash after fill ${b.crash['after-fill']} %`)
