// Measures the most common one-bar patterns per drum in the Groove MIDI Dataset (Google Magenta,
// CC BY 4.0, read only; research/repos/groove-midi/groove/) and writes them into the theory book
// as docs/theory-book/drums.yaml. Per family of our styles, per drum: the distinct onset patterns
// real drummers played, counted over every 4/4 "beat" bar (fills left out), with the mean velocity
// per step. Nothing is invented: a pattern is in the book because drummers played it.
// Usage: node scripts/gmd-patterns.mjs   (then python3 scripts/theory-book.py)
import { readFileSync, writeFileSync } from 'node:fs'

const ROOT = 'research/repos/groove-midi/groove'
const OUT = 'docs/theory-book/drums.yaml'
/** How many patterns per drum go into the book. */
const TOP = 12
/** A pattern must be played in at least this many bars. */
const MIN_BARS = 3

const MAP = {
  36: 'kick', 38: 'snare', 40: 'snare', 37: 'rim', 42: 'hat', 22: 'hat', 44: 'hatPedal',
  46: 'hatOpen', 26: 'hatOpen', 51: 'ride', 59: 'ride', 53: 'ride',
}

/** Our style families → GMD styles (the part before the slash) and a tempo window. */
const FAMILIES = {
  dance: { styles: ['dance', 'funk', 'soul', 'pop', 'disco'], bpm: [95, 200], say: 'Diskopop, Euroviisu, Synthpop, Future bass' },
  ballad: { styles: ['pop', 'soul', 'rock', 'gospel'], bpm: [50, 100], say: 'Popballadi' },
  swing: { styles: ['jazz'], bpm: [80, 260], triplets: true, say: 'Swingtrio' },
  folk: { styles: ['country', 'rock', 'pop', 'reggae'], bpm: [80, 150], say: 'Akustinen folk' },
  hiphop: { styles: ['hiphop', 'soul'], bpm: [60, 110], say: 'Chillhop' },
  // Task 100: the families of the rewritten MMA styles.
  rock: { styles: ['rock', 'punk'], bpm: [90, 200], say: 'Rock, Pop, Purkkapop' },
  latin: { styles: ['latin'], bpm: [80, 200], say: 'Bossa' },
  neworleans: { styles: ['neworleans'], bpm: [60, 260], say: 'Dixie (New Orleans second line, street beat)' },
  rock68: { styles: ['rock'], bpm: [40, 200], meter: '6-8', quarters: 3, say: '6/8 styles (a bar of six 8ths on 12 16th steps)' },
  waltz: { styles: ['jazz', 'latin', 'rock'], bpm: [60, 260], meter: '3-4', quarters: 3, say: 'Valssit (3/4; jazz, latin and rock drummers)' },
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

/** One file → per bar, per drum: step → velocity (16 steps; swing: 8th triplets, the middle one dropped). */
function bars(file, triplets, quarters = 4) {
  const { tpq, notes } = readMidi(readFileSync(`${ROOT}/${file}`))
  const per = quarters * (triplets ? 3 : 4)
  const stepTicks = (tpq * 4 * quarters) / 4 / per
  const out = new Map()
  for (const { tick, n, v } of notes) {
    const drum = MAP[n]
    if (!drum) continue
    const q = Math.round(tick / stepTicks)
    const bar = Math.floor(q / per)
    let step = q % per
    if (triplets) {
      // A swung bar on the 16th grid: the beat and the swung 8th (the third triplet) are steps 0 and 2.
      const beat = Math.floor(step / 3), t = step % 3
      if (t === 1) continue
      step = beat * 4 + (t === 2 ? 2 : 0)
    }
    const b = out.get(bar) ?? out.set(bar, {}).get(bar)
    const d = (b[drum] ??= {})
    d[step] = Math.max(d[step] ?? 0, v)
  }
  // The last bar is often cut short; leave it out.
  const last = Math.max(...out.keys())
  out.delete(last)
  return [...out.values()]
}

const rows = readFileSync(`${ROOT}/info.csv`, 'utf8').trim().split('\n').slice(1).map((l) => l.split(','))
const book = {}
for (const [fam, f] of Object.entries(FAMILIES)) {
  const files = rows.filter((r) => r[5] === 'beat' && r[6] === (f.meter ?? '4-4') && f.styles.includes(r[3].split('/')[0]) && +r[4] >= f.bpm[0] && +r[4] <= f.bpm[1]).map((r) => r[7])
  const count = {}
  let total = 0
  for (const file of files) {
    for (const bar of bars(file, f.triplets, f.quarters)) {
      total++
      for (const [drum, steps] of Object.entries(bar)) {
        const key = Array.from({ length: (f.quarters ?? 4) * 4 }, (_, i) => (i in steps ? 'x' : '.')).join('')
        const c = ((count[drum] ??= {})[key] ??= { n: 0, vel: Array((f.quarters ?? 4) * 4).fill(0) })
        c.n++
        for (const [i, v] of Object.entries(steps)) c.vel[i] += v
      }
    }
  }
  book[fam] = { say: f.say, gmd: f.styles.join(' '), files: files.length, bars: total, drums: {} }
  for (const [drum, pats] of Object.entries(count)) {
    const top = Object.entries(pats).filter(([, c]) => c.n >= MIN_BARS).sort((a, b) => b[1].n - a[1].n).slice(0, TOP)
    if (!top.length) continue
    // Steps as velocity digits 1–9 (mean velocity / 127 × 9), '.' a rest.
    book[fam].drums[drum] = top.map(([key, c]) => ({
      steps: [...key].map((ch, i) => (ch === '.' ? '.' : String(Math.max(1, Math.round((c.vel[i] / c.n / 127) * 9))))).join(''),
      share: Math.round((1000 * c.n) / total) / 10,
    }))
  }
}

let y = `# Drums: the most common one-bar patterns real drummers play, per drum and family of our styles.
# Measured by scripts/gmd-patterns.mjs from the Groove MIDI Dataset (Google Magenta, CC BY 4.0;
# Gillick, Roberts, Engel, Eck, Bamman 2019): every 4/4 "beat" bar, fills left out, hits put on the
# nearest 16th (swing: on the beat and the swung 8th). Do not edit by hand: rerun the script.
# steps: 16 characters, '.' a rest, 1–9 the mean velocity (127 = 9). share: % of the family's bars.
# History: 2026-12-11 measured (Task 82, Task 100 added 3/4 and 6/8). 2026-12-15 (Task 79): each
# drum is counted on its own, across all drummers of a family, so a kick pattern and a snare pattern
# here never need to come from the same bar or drummer. Do not combine them into a beat; take whole
# bars (Task 106). The drummer's moves (fills, landing, ghosts, holding): drumming.yaml, drum-moves.yaml.
source: data:groove-midi
`
for (const [fam, b] of Object.entries(book)) {
  y += `\n${fam}:\n  say: ${b.say}\n  gmd: ${b.gmd}\n  measured: { files: ${b.files}, bars: ${b.bars} }\n  drums:\n`
  for (const [drum, pats] of Object.entries(b.drums)) {
    y += `    ${drum}:\n`
    for (const p of pats) y += `      - { steps: '${p.steps}', share: ${p.share} }\n`
  }
}
writeFileSync(OUT, y)
console.log(Object.entries(book).map(([f, b]) => `${f}: ${b.files} files, ${b.bars} bars, ${Object.entries(b.drums).map(([d, p]) => `${d} ${p.length}`).join(', ')}`).join('\n'))
