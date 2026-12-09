/**
 * Fun band demo engine (dev only): loads the rendered samples (app/public/sounds/fun/), voices
 * chords, and schedules a style's grooves. Styles live in ./families/, one file per family.
 *
 * Groove strings: one string per bar, any length (16 = 16ths, 24 = 16th triplets, 32 = 32nds,
 * 12 = 8th triplets); character k sounds at k / length of the bar. '.' is a rest, every other
 * letter looks up its velocity in the track's `vel` table.
 */

// ---------- types a family file uses ----------

export interface Track { bars: string[]; vel: Record<string, number> }
export const t = (vel: Record<string, number>, ...bars: string[]): Track => ({ bars, vel })

/**
 * Bass letters: 1 root, 8 octave, 7 minor 7th under the octave, 5 fifth, 3 third, d dead note
 * (a very short quiet octave), p the next chord's root (a push). Chord letters: x the chord,
 * n the next chord (a push), h the chord held, a one arpeggio note (cycling up the voicing),
 * t the top note only.
 */
export interface BassPart { inst: string; t: Track; len: number; octave?: number }
export interface ChordPart { inst: string; t: Track; len: number; voicing?: VoicingKind; top?: number; octave?: number }
export interface Part {
  drums: Record<string, Track>
  bass?: BassPart
  chords: ChordPart[]
  /** Pump depth on each kick (and on the 'duck' drum track), 0..1. */
  pump: number
}
export type Section = 'intro' | 'verse' | 'chorus' | 'build' | 'ending'
export interface Variant {
  id: string
  name: string
  bpm: number
  /** Short text behind the info button: influences and the sources they come from. */
  info: string
  voicing: VoicingKind
  /** 16th swing, 0 = straight, 0.56 = 56 % (UK garage). */
  swing?: number
  longKick?: boolean
  parts: Record<Section, Part>
}
export interface Family { id: string; name: string; info: string; variants: Variant[] }

/**
 * How a style colours the child's chords. triad: as entered. seventh: the key's own 7th added
 * (Am → Am7, F → Fmaj7, G → G7). ninth: 7th and 9th, the root left to the bass (Am9, Fmaj9, G9;
 * no 9th where it would clash a half step). wide: future-bass spread, root and fifth low, 3rd,
 * 7th and 9th an octave up. sus2: the 3rd replaced by the 2nd, 7th added.
 */
export type VoicingKind = 'triad' | 'seventh' | 'ninth' | 'wide' | 'sus2'

// ---------- chords and voicing ----------

export interface Chord { root: number; minor: boolean }
export interface Progression { id: string; name: string; key: number; minorKey: boolean; chords: Chord[] }

const pc = (n: number) => ((n % 12) + 12) % 12
const MAJOR = [0, 2, 4, 5, 7, 9, 11]

export const PROGRESSIONS: Progression[] = [
  { id: 'aeolian', name: 'Am F C G', key: 0, minorKey: true, chords: [{ root: 9, minor: true }, { root: 5, minor: false }, { root: 0, minor: false }, { root: 7, minor: false }] },
  { id: 'royal', name: 'F G Em Am', key: 0, minorKey: false, chords: [{ root: 5, minor: false }, { root: 7, minor: false }, { root: 4, minor: true }, { root: 9, minor: true }] },
  { id: 'pop', name: 'C G Am F', key: 0, minorKey: false, chords: [{ root: 0, minor: false }, { root: 7, minor: false }, { root: 9, minor: true }, { root: 5, minor: false }] },
]

/** The next scale note at or above `from` semitones over the root (C major scale; all examples are in it). */
function scaleAbove(root: number, from: number): number {
  for (let i = from; i < from + 3; i++) if (MAJOR.includes(pc(root + i))) return i
  return from
}

/** Pitch classes (as intervals over the root) of a chord in a voicing kind. */
function intervals(c: Chord, kind: VoicingKind): number[] {
  const third = c.minor ? 3 : 4
  const seventh = scaleAbove(c.root, 10) // 10 or 11, whichever the key has
  const ninth = scaleAbove(c.root, 13) === 14 ? 14 : null // skip a ♭9
  switch (kind) {
    case 'triad': return [0, third, 7]
    case 'seventh': return [0, third, 7, seventh]
    case 'ninth': return ninth ? [third, 7, seventh, ninth] : [third, 7, seventh]
    case 'sus2': return [0, 2, 7, seventh]
    case 'wide': return [third, seventh, ninth ?? 12]
  }
}

/** All ways to stack the chord's pitch classes upward from a bottom note in [lo, lo + 12). */
function candidates(c: Chord, kind: VoicingKind, lo: number): number[][] {
  const ivs = intervals(c, kind)
  const pcs = ivs.map((i) => pc(c.root + i))
  const out: number[][] = []
  for (let b = 0; b < pcs.length; b++) {
    const order = [...pcs.slice(b), ...pcs.slice(0, b)]
    let note = lo + pc(order[0] - lo)
    const v = [note]
    for (const p of order.slice(1)) {
      note += pc(p - note) || 12
      v.push(note)
    }
    out.push(v)
  }
  return out
}

/**
 * Voices one chord close to the previous voicing (least total movement, the top note held
 * steady), in the register around middle C: what a keyboard player does without thinking.
 */
export function voice(c: Chord, kind: VoicingKind, prev: number[] | null): number[] {
  if (kind === 'wide') {
    // Future bass: root and fifth low, the colour notes an octave up, the fifth again on top.
    const r = 48 + pc(c.root - 48)
    const up = intervals(c, 'wide').map((i) => r + 12 + i)
    return [r, r + 7, ...up, r + 19].sort((a, b) => a - b)
  }
  const all = candidates(c, kind, 55)
  if (!prev) return all.reduce((a, b) => (Math.abs(a.at(-1)! - 67) <= Math.abs(b.at(-1)! - 67) ? a : b))
  const cost = (v: number[]) => {
    let s = 0
    for (let i = 0; i < Math.min(v.length, prev.length); i++) s += Math.abs(v[i] - prev[i])
    return s + 0.6 * Math.abs(v.at(-1)! - prev.at(-1)!)
  }
  return all.reduce((a, b) => (cost(a) <= cost(b) ? a : b))
}

// ---------- samples ----------

const BASE = `${import.meta.env.BASE_URL}sounds/fun/`
let ac: AudioContext | null = null
const inst: Record<string, Map<number, AudioBuffer>> = {}
const drums: Record<string, AudioBuffer> = {}
let bus: { drums: GainNode; music: GainNode; pump: GainNode } | null = null
const live = new Set<AudioScheduledSourceNode>()

export async function setup(onStatus: (s: string) => void): Promise<void> {
  if (ac) return
  const nav = navigator as Navigator & { audioSession?: { type: string } }
  if (nav.audioSession) nav.audioSession.type = 'playback'
  const ctx = (ac = new AudioContext({ latencyHint: 'playback' }))
  const limiter = ctx.createDynamicsCompressor()
  limiter.threshold.value = -6
  limiter.ratio.value = 8
  limiter.attack.value = 0.002
  limiter.release.value = 0.12
  limiter.connect(ctx.destination)
  const master = ctx.createGain()
  master.gain.value = 0.8
  master.connect(limiter)
  const drumsBus = ctx.createGain()
  drumsBus.connect(master)
  const pump = ctx.createGain()
  pump.connect(master)
  const music = ctx.createGain()
  music.connect(pump)
  bus = { drums: drumsBus, music, pump }

  const manifest: { instruments: Record<string, number[]>; drums: Record<string, string> } = await (await fetch(BASE + 'manifest.json')).json()
  const jobs = [
    ...Object.entries(manifest.instruments).flatMap(([name, notes]) => notes.map((n) => [name, n, `${name}/${n}.m4a`] as const)),
    ...Object.entries(manifest.drums).map(([name, path]) => ['', name, path] as const),
  ]
  let done = 0
  await Promise.all(
    jobs.map(async ([name, key, path]) => {
      const buf = await ctx.decodeAudioData(await (await fetch(BASE + path)).arrayBuffer())
      if (name) {
        ;(inst[name] ??= new Map()).set(key as number, buf)
        onset.set(buf, measureOnset(buf))
      }
      else drums[key as string] = buf
      onStatus(`loading ${++done} / ${jobs.length}`)
    }),
  )
}

/** Release (seconds) per instrument, and the shortest a note may be: short chops end softly. */
/**
 * How late a sample speaks: the time its level first reaches half its peak (5 ms windows).
 * Strings and e-piano swell in for 30–150 ms, so a chop scheduled on the beat sounds behind the
 * guitar and the drums. A rhythmic note starts that far into the sample (less 8 ms, keeping a
 * soft edge); a held chord ('h') keeps its swell.
 */
const onset = new Map<AudioBuffer, number>()
function measureOnset(buf: AudioBuffer): number {
  const d = buf.getChannelData(0)
  const win = Math.round(buf.sampleRate * 0.005)
  const rms: number[] = []
  for (let i = 0; i + win <= Math.min(d.length, buf.sampleRate * 0.5); i += win) {
    let sum = 0
    for (let j = i; j < i + win; j++) sum += d[j] * d[j]
    rms.push(Math.sqrt(sum / win))
  }
  const peak = Math.max(...rms)
  const k = rms.findIndex((r) => r >= peak * 0.5)
  return Math.max(0, k * 0.005 - 0.008)
}
export const onsets = () => [...Object.entries(inst)].map(([name, m]) => `${name} ${Math.round(1000 * Math.max(...[...m.values()].map((b) => onset.get(b) ?? 0)))}ms`)

const RELEASE: Record<string, number> = { strings: 0.35, supersaw: 0.3, epiano: 0.2, pluck: 0.15, guitar: 0.08, brass: 0.12, bass808: 0.1 }
const MIN_LEN: Record<string, number> = { epiano: 0.22, pluck: 0.12, strings: 0.3, supersaw: 0.2, brass: 0.12 }
/** Level per instrument against the kick (by ear in this demo). */
const LEVEL: Record<string, number> = {
  bass: 0.95, epiano: 0.5, guitar: 0.45, strings: 0.38, brass: 0.42,
  supersaw: 0.3, pluck: 0.36, synthbass: 0.8, bass808: 0.9,
}
const DRUM_LEVEL: Record<string, number> = {
  kick: 1, kickLong: 1, clap: 0.7, snare: 0.6, hat: 0.55, hatOpen: 0.5, shaker: 0.6, crash: 0.5, conga: 0.55, clave: 0.45,
}

export const mix = { muted: new Set<string>(), pumpOn: true, longKick: false }
const group = (name: string) => (['bass', 'synthbass', 'bass808'].includes(name) ? 'bass' : 'chords')

function note(name: string, midi: number, time: number, dur: number, vel: number, pan = 0, held = false) {
  const map = inst[name]
  if (!ac || !bus || !map || mix.muted.has(group(name))) return
  let best = 0
  for (const n of map.keys()) if (!best || Math.abs(n - midi) < Math.abs(best - midi)) best = n
  const src = ac.createBufferSource()
  src.buffer = map.get(best)!
  src.playbackRate.value = 2 ** ((midi - best) / 12)
  const g = ac.createGain()
  const v = (vel / 127) ** 1.5 * (LEVEL[name] ?? 0.5)
  const rel = RELEASE[name] ?? 0.06
  const len = Math.max(dur, MIN_LEN[name] ?? 0)
  g.gain.setValueAtTime(v, time)
  g.gain.setValueAtTime(v, time + len)
  g.gain.linearRampToValueAtTime(0, time + len + rel) // a straight fade, never a click
  let out: AudioNode = g
  if (pan) {
    const p = ac.createStereoPanner()
    p.pan.value = pan
    g.connect(p)
    out = p
  }
  src.connect(g)
  out.connect(bus.music)
  src.start(time, held ? 0 : (onset.get(src.buffer!) ?? 0)) // offset is in buffer time
  src.stop(time + len + rel + 0.02)
  track(src)
}

let openHat: AudioBufferSourceNode | null = null
function hit(name: string, time: number, vel: number) {
  const buf = drums[name === 'kick' && mix.longKick ? 'kickLong' : name]
  if (!ac || !bus || !buf || mix.muted.has('drums')) return
  if ((name === 'hat' || name === 'hatOpen') && openHat) {
    try { openHat.stop(time) } catch { /* done */ }
    openHat = null
  }
  const src = ac.createBufferSource()
  src.buffer = buf
  const g = ac.createGain()
  g.gain.value = (vel / 127) ** 1.6 * (DRUM_LEVEL[name] ?? 0.6)
  src.connect(g).connect(bus.drums)
  src.start(time)
  track(src)
  if (name === 'hatOpen') openHat = src
}

function duck(time: number, depth: number, beat: number) {
  if (!bus || depth <= 0 || !mix.pumpOn) return
  const g = bus.pump.gain
  g.setValueAtTime(1, time)
  g.linearRampToValueAtTime(1 - depth, time + 0.006)
  g.setTargetAtTime(1, time + 0.03, beat * 0.2)
}

function track(src: AudioScheduledSourceNode) {
  live.add(src)
  src.addEventListener('ended', () => live.delete(src))
}

// ---------- the player ----------

export const FORMS: Record<string, Section[]> = {
  verse: ['verse', 'verse', 'verse', 'verse'],
  chorus: ['chorus', 'chorus', 'chorus', 'chorus'],
  song: ['intro', 'intro', 'verse', 'verse', 'verse', 'build', 'chorus', 'chorus', 'chorus', 'chorus', 'ending'],
}

const TICKS = 96 // per bar: divisible by 12, 16, 24 and 32
const play = {
  variant: null as Variant | null,
  form: 'chorus',
  progression: PROGRESSIONS[0],
  bpm: 120,
  timer: undefined as number | undefined,
  nextTime: 0,
  tick: 0,
  arp: 0,
  voicings: new Map<string, number[]>(), // last voicing per chord track, for voice leading
}

export const isPlaying = () => play.timer !== undefined
export function setTempo(bpm: number) { play.bpm = bpm }

/** Which character of a bar string sounds on this tick, with swing on the off 16ths. */
function charAt(s: string, tick: number): string | null {
  const per = TICKS / s.length
  if (!Number.isInteger(per) || tick % per) return null
  return s[tick / per]
}

/** Swing: an off 16th (2nd and 4th of each beat) is late by (swing − 0.5) × 2 sixteenths. */
function swingDelay(tick: number, len: number, beat: number, swing: number): number {
  if (!swing || len !== 16) return 0
  const step = tick / (TICKS / 16)
  return step % 2 === 1 ? (swing - 0.5) * 2 * (beat / 4) : 0
}

function scheduleTick(i: number, time: number, onBar: (bar: number, section: Section) => void) {
  const v = play.variant!
  const form = FORMS[play.form]
  const bar = Math.floor(i / TICKS) % form.length
  const tk = i % TICKS
  const section = form[bar]
  const part = v.parts[section]
  const chords = play.progression.chords
  const chord = chords[bar % chords.length]
  const next = chords[(bar + 1) % chords.length]
  const beat = 60 / play.bpm
  let partBar = 0
  for (let b = bar - 1; b >= 0 && form[b] === section; b--) partBar++
  const at = (tr: Track) => {
    const s = tr.bars[partBar % tr.bars.length]
    const ch = charAt(s, tk)
    return ch && tr.vel[ch] ? { ch, vel: tr.vel[ch], when: time + swingDelay(tk, s.length, beat, v.swing ?? 0) } : null
  }

  for (const [name, tr] of Object.entries(part.drums)) {
    const h = at(tr)
    if (!h) continue
    if (name === 'duck') { duck(h.when, part.pump, beat); continue }
    hit(name, h.when, h.vel)
    if (name === 'kick') duck(h.when, part.pump, beat)
  }
  if (part.bass) {
    const h = at(part.bass.t)
    if (h) {
      const r = 36 + pc(chord.root - 36) // C2–B2: roots an octave above the low E string
      const third = chord.minor ? 3 : 4
      const midi = ({ 1: r, 8: r + 12, 7: r + 10, 5: r + 7, 3: r + third, d: r + 12, p: 36 + pc(next.root - 36) } as Record<string, number>)[h.ch] ?? r
      note(part.bass.inst, midi + (part.bass.octave ?? 0), h.when, (h.ch === 'd' ? 0.06 : part.bass.len) * beat, h.vel)
    }
  }
  part.chords.forEach((c, ci) => {
    const h = at(c.t)
    if (!h) return
    const key = `${ci}:${c.inst}`
    const of = h.ch === 'n' ? next : chord
    const kind = c.voicing ?? v.voicing
    const vc = voice(of, kind, play.voicings.get(key) ?? null)
    play.voicings.set(key, vc)
    const notes = vc.map((n) => n + (c.octave ?? 0))
    const len = c.len * beat
    if (h.ch === 'a') note(c.inst, notes[play.arp++ % notes.length], h.when, len, h.vel)
    else if (h.ch === 't') note(c.inst, notes.at(-1)!, h.when, len, h.vel)
    else (c.top ? notes.slice(-c.top) : notes).forEach((n, k, arr) => note(c.inst, n, h.when, len, h.vel, arr.length > 2 ? (k / (arr.length - 1) - 0.5) * 0.4 : 0, h.ch === 'h'))
  })
  if (tk === 0) {
    play.arp = 0
    const ms = Math.max(0, (time - (ac?.currentTime ?? 0)) * 1000)
    setTimeout(() => onBar(bar, section), ms)
  }
}

export async function start(variant: Variant, form: string, progression: Progression, bpm: number, onBar: (bar: number, section: Section) => void) {
  if (!ac) return
  await ac.resume()
  stop()
  Object.assign(play, { variant, form, progression, bpm, tick: 0, arp: 0 })
  play.voicings.clear()
  play.nextTime = ac.currentTime + 0.1
  const run = () => {
    while (ac && play.nextTime < ac.currentTime + 0.12) {
      scheduleTick(play.tick, play.nextTime, onBar)
      play.nextTime += 60 / play.bpm / (TICKS / 4)
      play.tick = (play.tick + 1) % (FORMS[play.form].length * TICKS)
    }
  }
  play.timer = window.setInterval(run, 20)
  run()
}

export function stop() {
  if (play.timer !== undefined) window.clearInterval(play.timer)
  play.timer = undefined
  const now = ac?.currentTime ?? 0
  live.forEach((src) => { try { src.stop(now) } catch { /* not started */ } })
  live.clear()
  openHat = null
}

// ---------- helpers for family files ----------

export const FOUR = (v: number) => t({ x: v }, 'x...x...x...x...')
export const BUILD_DRUMS: Record<string, Track> = {
  snare: t({ 1: 55, 2: 62, 3: 70, 4: 78, 5: 86, 6: 94, 7: 102, 8: 110, 9: 118 }, '1...2...3.4.5678'),
  clap: t({ x: 95 }, '............xxxx'),
}

/** Intro, build and ending made from a variant's verse and chorus, for families that don't write their own. */
export function frame(verse: Part, held: ChordPart, bass?: BassPart): Pick<Variant['parts'], 'intro' | 'build' | 'ending'> {
  const { kick: _k, ...introDrums } = verse.drums
  void _k
  return {
    intro: { drums: introDrums, chords: [{ ...held, t: t({ h: 50 }, 'h') }], pump: 0 },
    build: { drums: BUILD_DRUMS, chords: [{ ...held, t: t({ h: 60 }, 'h') }], pump: 0 },
    ending: {
      drums: { kick: t({ x: 118 }, 'x'), clap: t({ x: 100 }, 'x'), crash: t({ c: 110 }, 'c') },
      bass: bass ? { ...bass, t: t({ 1: 110 }, '1'), len: 2 } : undefined,
      chords: [{ ...held, t: t({ h: 70 }, 'h'), len: 3 }],
      pump: 0,
    },
  }
}

/** Bar strings must divide the 96 ticks of a bar; a typo would play out of time. */
export function check(families: Family[]): void {
  for (const f of families) for (const v of f.variants) for (const [sec, p] of Object.entries(v.parts)) {
    const tracks = [...Object.values(p.drums), ...(p.bass ? [p.bass.t] : []), ...p.chords.map((c) => c.t)]
    for (const tr of tracks) for (const b of tr.bars) if (TICKS % b.length) console.warn(`${f.id}/${v.id}/${sec}: bar of ${b.length} steps`, b)
  }
}
