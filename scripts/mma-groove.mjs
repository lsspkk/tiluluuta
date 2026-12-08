#!/usr/bin/env node
/**
 * MMA groove converter: reads grooves from MMA's library (research/repos/mma, GPL-2.0-or-later)
 * and writes them as plain data for the app: app/src/lib/styles/mma-grooves.gen.ts.
 *
 * Usage: node scripts/mma-groove.mjs
 * The grooves to convert are listed in PICKS below: per style a verse, chorus, intro and ending groove.
 *
 * It understands the subset of MMA the picked grooves use:
 *   Begin <Type> Define … End, Begin <Track> … End, <Track> <Cmd> …, Include, SeqClear, SeqSize,
 *   Time, SwingMode, DefGroove, Groove (also per track), patterns with `;`, `Shift n`, `* n`,
 *   sequences with names, {inline}, `/`, `z`, `*`, `-`.
 * Track settings kept: Sequence, Volume, Articulate, Accent, RVolume, RSkip, RTime, Tone; for
 * arpeggios also Octave, Range and Direction; for a second comping track its Octave (Task 38).
 * Velocity follows MMA/pat.py adjustVolume: vol × (0.6 × track Volume + 0.4 × master 1.0) + accent.
 * Not kept: Voice, Voicing, SeqRnd, Chord-Sus / Scale / Solo tracks. Each run prints per style
 * which MMA tracks became which part of our band, and which were left out.
 * Built-ins only.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const MMA = join(ROOT, 'research/repos/mma')
const OUT = join(ROOT, 'app/src/lib/styles/mma-grooves.gen.ts')

/**
 * [style id, file in lib/stdlib, [verse, chorus, intro, ending] grooves, time signature in the app,
 *  scale (0.5 = a 4/4 bar becomes one 2/4 bar), preset variables]
 * The app counts beats as felt beats: a quarter in 4/4, 3/4 and 2/4, a dotted quarter in 6/8 (two
 * beats a bar, Task 37). MMA writes 6/8 either as Time 2 (a beat = a dotted quarter: scale 1) or
 * as Time 6 (a beat = an eighth: scale 1/3).
 * verse = the calm base groove (part A), chorus = the file's livelier variation (part B), like
 * Band-in-a-Box's "a" and "b" substyles. intro / ending: the file's own; null = none.
 */
const PICKS = [
  ['pop', '8beat', ['8Beat', '8BeatPlus', '8BeatIntro', '8BeatEnd'], '4/4', 1],
  ['rock', 'basicrock', ['BasicRock', 'BasicRock4', 'BasicRockIntro', 'BasicRockEnd'], '4/4', 1],
  ['balladi', 'popballad', ['PopBallad', 'PopBalladPlus', 'PopBalladIntro', 'PopBalladEnd'], '4/4', 1],
  ['swing', 'swing', ['Swing', 'SwingPlus', 'SwingIntro', 'SwingEnd'], '4/4', 1],
  ['folk', 'folk', ['Folk', 'FolkWalk', 'FolkIntro', 'FolkEnd'], '4/4', 1],
  ['country', 'countryswing', ['CountrySwing', 'CountrySwing1', 'CountrySwingIntro', 'CountrySwingEnd'], '4/4', 1],
  ['disko', 'boneym', ['BoneyM', 'BoneyMPlus', 'BoneyMIntro', 'BoneyMEnd'], '4/4', 1],
  ['dance', 'trance', ['Trance', 'Trance1', 'TranceIntro', 'TranceEnd'], '4/4', 1],
  ['purkkapop', 'bubblerock', ['BubbleRock', 'BubbleRockPlus', 'BubbleRockIntro', 'BubbleRockEnd'], '4/4', 1],
  ['bossa', 'bossanova', ['BossaNova', 'BossaNovaPlus', 'BossaNovaIntro', 'BossaNovaEnd'], '4/4', 1],
  ['valssi', 'waltz', ['Waltz', 'Waltz1', 'WaltzIntro', 'WaltzEnd'], '3/4', 1],
  // "Bass" defined = the file's own option to add a bass on beat 1.
  ['kehtolaulu', 'arpeggiowaltz', ['ArpeggioWaltz', 'ArpeggioWaltz8', 'ArpeggioWaltzIntro', null], '3/4', 1, { BASS: '1' }],
  ['kantrivalssi', 'countrywaltz', ['CountryWaltz', 'CountryWaltz1', 'CountryWaltzIntro', 'CountryWaltzEnd'], '3/4', 1],
  ['jazzvalssi', 'jazzwaltz', ['JazzWaltz', 'JazzWaltz1', 'JazzWaltzIntro', 'JazzWaltzEnd'], '3/4', 1],
  // MMA writes these 2/4 dances in 4/4 at double tempo: one MMA bar = one 2/4 bar.
  ['polkka', 'polka', ['Polka', 'Polka1', 'PolkaIntro', 'PolkaEnd'], '2/4', 0.5],
  ['marssi', 'march', ['March', 'March1', 'MilIntro4', 'MarchEnd'], '2/4', 0.5],
  ['dixie', 'dixiemarch', ['DixieMarch', 'DixieMarchPlus', 'DixieMarchIntro', 'DixieMarchEnd'], '2/4', 0.5],
  // 6/8 (Task 37). ballad68 is left out: it writes two 6/8 bars in one MMA bar of Time 4.
  // "Bass" defined = the file's own option to add a bass, as kehtolaulu.
  ['tuutu68', 'arpeggio68', ['Arpeggio68', 'Arpeggio68-816', 'Arpeggio68Intro', null], '6/8', 1 / 3, { BASS: '1' }],
  ['swing68', '68swing', ['68Swing', '68Swing2', '68SwingIntro', '68SwingEnd'], '6/8', 1 / 3],
  ['blues68', 'blues68', ['Blues68', 'Blues68Walk', 'Blues68Intro', 'Blues68End'], '6/8', 1 / 3],
  ['marssi68', '68march', ['68March', '68MarchPlus', '68MarchIntro', '68MarchEnd'], '6/8', 1],
]

/** Felt beats per bar of each time signature. */
const BEATS = { '4/4': 4, '3/4': 3, '2/4': 2, '6/8': 2 }

/** A missing intro is the verse with the drums at half volume (−6 dB: velocity × 0.7, smplr squares it). */
const SOFT_DRUMS = 0.7

/** The track that plays the piano part, first one found wins. Arpeggio is added on top. */
const PIANO_TRACKS = ['CHORD', 'CHORD-PIANO', 'PLECTRUM', 'CHORD-CLEAN', 'CHORD-GUITAR', 'CHORD-STRAIGHT', 'CHORD-BANJO']

/**
 * A second comping track (a guitar or banjo strum, a second piano) is merged into the piano role
 * a little softer, in its own octave, on the beats the first track leaves free (Task 38: with one
 * chord track only, many styles had the piano "just on the beats"). Distorted guitar, brass and
 * pads don't suit a piano and stay out.
 */
const SECOND_TRACKS = ['CHORD-GUITAR', 'CHORD-PIANO', 'CHORD-BANJO', 'CHORD-CLEAN2', 'PLECTRUM']
const SECOND_VELOCITY = 0.8

/** GM drum tone → our kit (app/src/lib/audio/band.ts). Unlisted tones are dropped and reported. */
const TONES = {
  KICKDRUM1: 'kick', KICKDRUM2: 'kick',
  SNAREDRUM1: 'snare', SNAREDRUM2: 'snare',
  SIDEKICK: 'stick', SLAP: 'stick', STICKS: 'stick',
  HANDCLAP: 'clap',
  CLOSEDHIHAT: 'hat', OPENHIHAT: 'hatOpen', PEDALHIHAT: 'hatPedal',
  RIDECYMBAL1: 'ride', RIDECYMBAL2: 'ride', RIDEBELL: 'rideBell',
  CRASHCYMBAL1: 'crash', CRASHCYMBAL2: 'crash', SPLASHCYMBAL: 'crash', CHINESECYMBAL: 'crash',
  HIGHTOM1: 'tomHi', HIGHTOM2: 'tomHi', MIDTOM1: 'tomMid', MIDTOM2: 'tomMid', LOWTOM1: 'tomLow', LOWTOM2: 'tomLow',
  COWBELL: 'cowbell',
  TAMBOURINE: 'shaker', SHAKER: 'shaker', CABASA: 'shaker', MARACAS: 'shaker',
  CLAVES: 'clave', HIGHWOODBLOCK: 'clave', LOWWOODBLOCK: 'clave',
  HIGHBONGO: 'conga', LOWBONGO: 'conga', MUTEHIGHCONGA: 'conga', OPENHIGHCONGA: 'conga', LOWCONGA: 'conga',
  OPENTRIANGLE: 'rideBell', MUTETRIANGLE: 'rideBell',
}

const VOLUMES = { OFF: 0, PPPP: 0.05, PPP: 0.1, PP: 0.25, P: 0.4, MP: 0.7, M: 1, MF: 1.1, F: 1.3, FF: 1.6, FFF: 1.8, FFFF: 2 }
const TICKS_PER_BEAT = 192 // MMA's BperQ

// ---------- state ----------

let time = 4
let seqSize = 1
let swing = false
/** defines[type][NAME] = events */
let defines = {}
/** tracks[NAME] = track */
let tracks = {}
/** MMA variables (Set / $Name); a pick may preset some. */
let vars = {}
/** StackValue / $_StackValue */
const stack = []
/** grooves[NAME] = { seqSize, time, tracks } */
const grooves = {}
const warnings = new Set()

const typeOf = (name) => name.split('-')[0]
const TRACK_TYPES = ['DRUM', 'CHORD', 'BASS', 'WALK', 'ARPEGGIO', 'SCALE', 'PLECTRUM', 'SOLO', 'MELODY', 'ARIA', 'DRUMS']
const isTrack = (word) => TRACK_TYPES.includes(typeOf(word.toUpperCase()))

const clone = (x) => JSON.parse(JSON.stringify(x))

function newTrack(name) {
  return {
    name, type: typeOf(name), seq: [], volume: [1], artic: [90], accent: [], rvolume: 0, rskip: 0, rtime: 0, tone: [],
    octave: 4, range: 1, direction: 'UP',
  }
}

function track(name) {
  const key = name.toUpperCase()
  tracks[key] ??= newTrack(key)
  return tracks[key]
}

// ---------- patterns ----------

/** "4" → 1 beat, "8" → .5, "2." → 3, "4+8" → 1.5, "96t" → ticks. */
function lenToBeats(tok) {
  return tok.replace(/-/g, '+-').split('+').filter(Boolean).reduce((sum, signed) => {
    const sign = signed.startsWith('-') ? -1 : 1
    const part = signed.replace(/^-/, '')
    if (/t$/i.test(part)) return sum + (sign * Number(part.slice(0, -1))) / TICKS_PER_BEAT
    const m = /^(\d+(?:\.\d+)?)(\.*)$/.exec(part)
    if (!m) {
      warnings.add(`length "${tok}"`)
      return sum
    }
    const n = Number(m[1])
    let beats = n === 0 ? 0 : 4 / n
    for (let i = 0; i < m[2].length; i++) beats *= 1.5
    return sum + sign * beats
  }, 0)
}

/** One raw note spec → an event. Beats stay 1-based like MMA's. */
function rawEvent(type, t) {
  const num = (s) => Number(s)
  switch (type) {
    case 'DRUM':
      return { beat: num(t[0]), len: 0, vol: num(t[2] ?? t[1]) }
    case 'CHORD':
      return { beat: num(t[0]), len: lenToBeats(t[1]), vol: Math.max(...t.slice(2).map(num)) }
    case 'PLECTRUM':
      return { beat: num(t[0]), len: -1, vol: Math.max(...t.slice(2).map(num)) }
    case 'BASS':
      return { beat: num(t[0]), len: lenToBeats(t[1]), deg: t[2], vol: num(t[3]) }
    default: // WALK, ARPEGGIO, SCALE
      return { beat: num(t[0]), len: lenToBeats(t[1]), vol: num(t[2]) }
  }
}

/** A pattern definition ("D1; D23 Shift .5", "1 1 90 * 4", "{…}") → events. */
function parsePattern(type, text) {
  const out = []
  for (const item of text.split(';')) {
    const toks = item.trim().split(/\s+/).filter(Boolean)
    if (!toks.length) continue
    const cut = toks.findIndex((t) => /^(shift|\*)$/i.test(t))
    const head = cut < 0 ? toks : toks.slice(0, cut)
    const mods = cut < 0 ? [] : toks.slice(cut)
    let events
    if (head.length === 1) {
      const def = defines[type]?.[head[0].toUpperCase()]
      if (!def) {
        warnings.add(`${type} pattern ${head[0]} not found`)
        continue
      }
      events = clone(def)
    } else events = [rawEvent(type, head)]
    while (mods.length) {
      const cmd = mods.shift().toUpperCase()
      const arg = Number(mods.shift())
      if (cmd === 'SHIFT') events.forEach((e) => (e.beat += arg))
      else {
        // MMA mulPatRiff: N copies across the bar, offsets and lengths ÷ N.
        const copies = []
        for (let i = 0; i < arg; i++) {
          for (const e of events) copies.push({ ...e, beat: 1 + (e.beat - 1) / arg + (i * time) / arg, len: e.len > 0 ? e.len / arg : e.len })
        }
        events = copies
      }
    }
    out.push(...events)
  }
  out.sort((a, b) => a.beat - b.beat)
  if (swing) {
    // MMA/swing.py with the default 2:1 feel: on-beat 8ths get 2/3, off-beat 8ths move to the last third.
    for (const e of out) {
      const frac = (e.beat - 1) % 1
      const is8 = Math.abs(e.len - 0.5) < 1e-6 || type === 'DRUM'
      if (!is8) continue
      if (Math.abs(frac) < 1e-6 && e.len > 0) e.len = 2 / 3
      else if (Math.abs(frac - 0.5) < 1e-6) {
        e.beat += 1 / 6
        if (e.len > 0) e.len = 1 / 3
      }
    }
  }
  return out
}

/** Splits "a {b; c} / z" into items, keeping braces together. */
function seqItems(text) {
  const items = []
  let depth = 0
  let cur = ''
  for (const ch of text) {
    if (ch === '{') depth++
    if (ch === '}') depth--
    if (/\s/.test(ch) && depth === 0) {
      if (cur) items.push(cur)
      cur = ''
    } else cur += ch
  }
  if (cur) items.push(cur)
  return items
}

function setSequence(t, text) {
  if (text.trim() === '-') {
    t.seq = []
    return
  }
  const old = t.seq
  const seq = []
  seqItems(text).forEach((item, i) => {
    if (item === '/') seq.push(clone(seq[seq.length - 1] ?? []))
    else if (/^z$/i.test(item) || item === '-') seq.push([])
    else if (item === '*') seq.push(clone(old[i] ?? []))
    else if (item.startsWith('{')) seq.push(parsePattern(t.type, item.slice(1, -1)))
    else seq.push(parsePattern(t.type, item))
  })
  t.seq = seq
}

/** Per-bar list, repeated to `n` like MMA's seqBump. */
const fit = (list, n) => Array.from({ length: n }, (_, i) => list[i % list.length])

function parseVolume(tok) {
  const up = tok.toUpperCase()
  if (up in VOLUMES) return VOLUMES[up]
  if (/^\d+$/.test(up)) return Number(up) / 100
  warnings.add(`volume ${tok}`)
  return 1
}

// ---------- commands ----------

function trackCommand(t, cmd, args) {
  const words = args.trim().split(/\s+/).filter(Boolean)
  switch (cmd.toUpperCase()) {
    case 'SEQUENCE':
      return setSequence(t, args)
    case 'VOLUME':
      t.volume = words.map(parseVolume)
      return
    case 'ARTICULATE':
      t.artic = words.map(Number)
      return
    case 'ACCENT': {
      // "Accent 1 40 3 10" or per bar "{1 40} {…}": beat/percent pairs (first bar's set for all).
      const nums = args.replace(/[{}]/g, ' ').trim().split(/\s+/).map(Number)
      t.accent = []
      for (let i = 0; i + 1 < nums.length; i += 2) t.accent.push([nums[i], nums[i + 1] / 100])
      return
    }
    case 'RVOLUME':
      t.rvolume = Number(words[0].split(',').pop()) / 100
      return
    case 'RSKIP':
      t.rskip = Number(words[0]) / 100
      return
    case 'RTIME':
      t.rtime = Number(words[0].split(',').pop()) / TICKS_PER_BEAT
      return
    case 'TONE':
      t.tone = words.map((w) => w.toUpperCase())
      return
    case 'OCTAVE': {
      // The first bar's octave; "+1" / "-1" move it.
      const w = words[0] ?? '4'
      t.octave = /^[+-]/.test(w) ? t.octave + Number(w) : Number(w)
      return
    }
    case 'RANGE':
      t.range = Number(words[0]) || 1
      return
    case 'DIRECTION':
      t.direction = (words[0] ?? 'UP').toUpperCase()
      return
    case 'GROOVE': {
      const g = grooves[words[0].toUpperCase()]
      if (g?.tracks[t.name]) Object.assign(t, clone(g.tracks[t.name]))
      return
    }
    default: // Voice, Octave, Voicing, Range, Invert, Direction, SeqRnd, Unify, … do not change the notes we use.
  }
}

function defGroove(name) {
  const snap = {}
  for (const [k, t] of Object.entries(tracks)) if (t.seq.length) snap[k] = { ...clone(t), seq: fit(t.seq, seqSize) }
  grooves[name.toUpperCase()] = { name, seqSize, time, tracks: snap }
}

function loadGroove(name) {
  const g = grooves[name.toUpperCase()]
  if (!g) return warnings.add(`groove ${name}`)
  seqSize = g.seqSize
  tracks = clone(g.tracks)
}

/** Reads an MMA file line by line. */
function run(path) {
  const lines = readFileSync(path, 'utf8')
    .replace(/\\\r?\n/g, ' ')
    .split(/\r?\n/)
    .map((l) => l.replace(/\/\/.*$/, '').trim())
  let mode = null // { kind: 'define', type } | { kind: 'track', t } | { kind: 'skip' }
    /** Stack of If states: true = lines are read. */
  const ifs = []
  for (const raw of lines) {
    if (!raw) continue
    vars._SWINGMODE = swing ? 'On' : 'Off'
    const line = raw.replace(/\$(\w+)/g, (m, v) => (v.toUpperCase() === '_STACKVALUE' ? stack.pop() : vars[v.toUpperCase()]) ?? m)
    const [first, ...rest] = line.split(/\s+/)
    const word = first.toUpperCase()
    const args = rest.join(' ')
    if (mode?.kind === 'skip') {
      if (word === 'END') mode = null
      continue
    }
    if (word === 'IF') {
      // Only "If Def X" / "If Ndef X" are understood; any other test reads as false.
      const [test, name] = rest.map((w) => w.toUpperCase())
      const known = test === 'DEF' || test === 'NDEF'
      const value = known && (test === 'DEF') === (name in vars)
      ifs.push(ifs.every(Boolean) && value)
      continue
    }
    if (word === 'ELSE') {
      const top = ifs.pop()
      ifs.push(ifs.every(Boolean) && !top)
      continue
    }
    if (word === 'ENDIF') {
      ifs.pop()
      continue
    }
    if (!ifs.every(Boolean)) continue
    if (word === 'STACKVALUE') {
      stack.push(rest.join(' '))
      continue
    }
    if (word === 'SET') {
      vars[rest[0].toUpperCase()] = rest.slice(1).join(' ')
      continue
    }
    if (word === 'END' && mode) {
      mode = null
      continue
    }
    if (mode?.kind === 'define') {
      defines[mode.type] ??= {}
      defines[mode.type][word] = parsePattern(mode.type, args)
      continue
    }
    if (mode?.kind === 'track') {
      trackCommand(mode.t, first, args)
      continue
    }
    if (word === 'BEGIN') {
      const [name, sub] = rest
      if (sub?.toUpperCase() === 'DEFINE') mode = { kind: 'define', type: typeOf(name.toUpperCase()) }
      else if (isTrack(name)) mode = { kind: 'track', t: track(name) }
      else mode = { kind: 'skip' }
      continue
    }
    switch (word) {
      case 'SEQCLEAR':
        tracks = {}
        continue
      case 'SEQSIZE':
        seqSize = Number(rest[0])
        continue
      case 'TIME':
        time = Number(rest[0])
        continue
      case 'SWINGMODE': {
        const v = (rest[0] ?? '').toUpperCase()
        if (v === 'ON' || v === '1') swing = true
        if (v === 'OFF' || v === '0') swing = false
        continue
      }
      case 'INCLUDE':
        run(join(MMA, 'includes', rest[0].replace(/\.mma$/, '') + '.mma'))
        continue
      case 'DEFGROOVE':
        defGroove(rest[0])
        continue
      case 'GROOVE':
        loadGroove(rest[0])
        continue
    }
    if (isTrack(first)) {
      const [cmd, ...more] = rest
      if (cmd?.toUpperCase() === 'DEFINE') {
        const type = typeOf(word)
        defines[type] ??= {}
        defines[type][more[0].toUpperCase()] = parsePattern(type, more.slice(1).join(' '))
      } else if (cmd) trackCommand(track(first), cmd, more.join(' '))
    }
  }
}

// ---------- output ----------

const round = (x, d = 3) => Math.round(x * 10 ** d) / 10 ** d

const ARP_DIRECTIONS = { UP: 'up', DOWN: 'down', BOTH: 'both', RANDOM: 'random' }

/** MMA octave → semitones from the octave our arpeggios start in (`home`), at most one octave either way. */
const octaveShift = (octave, home) => Math.max(-12, Math.min(12, (octave - home) * 12))

/** Per groove: the MMA tracks and the ones we kept (printed after the run). */
let report = []

/** MMA's velocity for one note of a track in bar `bar`. */
function velocity(t, e, bar) {
  const vol = fit(t.volume, seqSize)[bar]
  let v = e.vol * (0.6 * vol + 0.4 * 1.0)
  for (const [b, a] of t.accent) if (Math.abs(b - e.beat) < 1e-6) v += v * a
  return Math.max(1, Math.min(127, Math.round(v)))
}

/** Events of one track → app notes per bar, beats from 0, scaled to the app's meter. */
function notes(t, scale, meter) {
  return t.seq.map((events, bar) => {
    const artic = fit(t.artic, seqSize)[bar] / 100
    const list = events
      .filter((e) => e.vol > 0)
      .map((e) => ({ ...e, beat: (e.beat - 1) * scale }))
      .filter((e) => e.beat >= 0 && e.beat < meter - 1e-6)
    return list.map((e, i) => {
      // Plectrum strums ring until the next strum.
      const len = e.len < 0 ? (list[i + 1]?.beat ?? meter) - e.beat : e.len * scale * artic
      const n = { beat: round(e.beat), len: round(Math.max(0.05, len)), vel: velocity(t, e, bar) }
      if (e.deg !== undefined) n.deg = e.deg
      return n
    })
  })
}

const human = (t, scale) => ({ vol: round(t.rvolume, 2), skip: round(t.rskip, 2), time: round(t.rtime * scale, 4) })

/** One groove snapshot → app data. */
function grooveData(g, file, meter, scale) {
  if (Math.abs(g.time * scale - meter) > 1e-9) throw new Error(`${file}: ${g.name} time ${g.time} × ${scale} is not ${meter}`)
  seqSize = g.seqSize
  const out = { source: `MMA lib/stdlib/${file}.mma, groove ${g.name}`, bars: g.seqSize, tracks: [] }
  const dropped = new Set()
  for (const t of Object.values(g.tracks)) {
    if (t.type === 'DRUM') {
      const tones = fit(t.tone.length ? t.tone : ['SNAREDRUM1'], seqSize)
      const drum = TONES[tones[0]]
      if (!drum) {
        dropped.add(tones[0])
        continue
      }
      out.tracks.push({ role: 'drums', drum, mma: t.name, human: human(t, scale), bars: notes(t, scale, meter) })
    } else if (t.type === 'BASS' && t.name === 'BASS') {
      out.tracks.push({ role: 'bass', mma: t.name, human: human(t, scale), bars: notes(t, scale, meter) })
    } else if (t.type === 'WALK' && t.name === 'WALK') {
      out.tracks.push({ role: 'walk', mma: t.name, human: human(t, scale), bars: notes(t, scale, meter) })
    } else if (t.type === 'ARPEGGIO' && t.name === 'ARPEGGIO') {
      const arp = { range: t.range, direction: ARP_DIRECTIONS[t.direction] ?? 'up' }
      out.tracks.push({ role: 'arp', mma: t.name, human: human(t, scale), octave: octaveShift(t.octave, 5), arp, bars: notes(t, scale, meter) })
    }
  }
  const piano = PIANO_TRACKS.map((n) => g.tracks[n]).find(Boolean)
  if (piano) {
    const main = notes(piano, scale, meter)
    out.tracks.push({ role: 'piano', mma: piano.name, human: human(piano, scale), bars: main })
    const second = SECOND_TRACKS.map((n) => g.tracks[n]).find((t) => t && t !== piano)
    if (second) {
      // On the beats the first track leaves free, softer, an octave up if MMA sets it higher.
      const bars = notes(second, scale, meter).map((list, b) =>
        list
          .filter((n) => !main[b].some((m) => Math.abs(m.beat - n.beat) < 0.05))
          .map((n) => ({ ...n, vel: Math.max(1, Math.round(n.vel * SECOND_VELOCITY)) })),
      )
      // Only ever up: a guitar an octave under our piano window would muddy the bass.
      const octave = second.octave > piano.octave ? 12 : 0
      out.tracks.push({ role: 'piano', mma: second.name, human: human(second, scale), ...(octave ? { octave } : {}), bars })
    }
  }
  report.push({ name: g.name, tracks: Object.keys(g.tracks), kept: out.tracks.map((t) => t.mma) })
  out.tracks = out.tracks.filter((t) => t.bars.some((b) => b.length))
  if (dropped.size) out.dropped = [...dropped]
  return out
}

function convert([id, file, names, timeSig, scale, preset = {}]) {
  const meter = BEATS[timeSig]
  report = []
  vars = { ...preset }
  time = 4
  seqSize = 1
  swing = false
  defines = {}
  tracks = {}
  for (const k of Object.keys(grooves)) delete grooves[k]
  run(join(MMA, 'lib/stdlib', file + '.mma'))
  const get = (name) => {
    if (!name) return null
    const g = grooves[name.toUpperCase()]
    if (!g) throw new Error(`${file}: no groove ${name}`)
    return grooveData(g, file, meter, scale)
  }
  const [verse, chorus, intro, ending] = names.map(get)
  const softIntro = () => ({
    ...clone(verse),
    source: verse.source + ', drums at half volume (no intro groove in the file)',
    tracks: verse.tracks.map((t) =>
      t.role === 'drums' ? { ...t, bars: t.bars.map((b) => b.map((n) => ({ ...n, vel: Math.max(1, Math.round(n.vel * SOFT_DRUMS)) }))) } : t,
    ),
  })
  const variants = { verse, chorus, intro: intro ?? softIntro() }
  if (ending) variants.ending = ending
  reports.push({ id, report })
  return { id, time: timeSig, variants }
}

const reports = []
const result = PICKS.map(convert)
for (const s of result) {
  const v = s.variants
  console.log(`${s.id.padEnd(13)} ${s.time}  verse ${v.verse.bars} · chorus ${v.chorus.bars} · intro ${v.intro.bars} · ending ${v.ending?.bars ?? '-'}`)
  // What became of each MMA track (verse and chorus): kept ones by our role order, the rest left out.
  for (const r of reports.find((x) => x.id === s.id).report.slice(0, 2)) {
    const left = r.tracks.filter((t) => !r.kept.includes(t))
    console.log(`    ${r.name}: kept ${r.kept.join(' ')}${left.length ? ` · left out ${left.join(' ')}` : ''}`)
  }
}
if (warnings.size) console.log('warnings:', [...warnings].join('; '))

const header = `/**
 * GENERATED by scripts/mma-groove.mjs — do not edit by hand; change PICKS there and run it again.
 * Grooves from MMA (Musical MIDI Accompaniment) by Bob van der Poel, GPL-2.0-or-later,
 * converted for this GPL-3.0-or-later app. Sources per groove in \`source\`; see docs/patterns/sources.md.
 */
import type { GrooveSet } from './groove'

export const MMA_GROOVES: GrooveSet[] = `
writeFileSync(OUT, header + JSON.stringify(result, null, 1) + '\n')
console.log(`wrote ${OUT.replace(ROOT + '/', '')}`)
