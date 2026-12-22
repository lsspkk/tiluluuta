/**
 * The dance band (Task 51): the rendered samples in public/sounds/fun/ (scripts/render-fun-sounds.py,
 * docs/audio/fun-sounds.md), played by our own small sampler with smplr's instrument face, so the
 * Sequencer drives it like the piano. It is the sound path the user approved on the listening
 * bench (app/demo/engine.ts):
 * - a note plays the nearest sample, pitched; short notes last at least a little and end with a
 *   straight fade (no clicks, no choked chops);
 * - rhythmic notes skip the sample's slow attack (strings swell in for ~95 ms), so they land on
 *   the beat with the drums; held chords (note id "h…") keep it;
 * - the pump: a lane whose notes dip the bass and chords on each kick (depth = velocity / 127).
 * Loaded only when a song uses a dance style, only the instruments it uses, of the kits only the
 * song's own (`drums` the shared hits, `drums:pop` a lab's kit).
 * Since M20 the band plays the studio bank (public/sounds/studio/, scripts/render-studio-sounds.py)
 * where that has the sound: layers by velocity and takes in turn (layers.ts), through the studio
 * (studio.ts): buses, a room, an echo and a master per style family.
 */
import { ACOUSTIC, acousticOn, PICK_NOISE, voiceOf } from './acoustic'
import { getAudioContext } from './context'
import { layerOf, nextTake } from './layers'
import { masterBus } from './masterBus'
import type { MixRole } from './mix'
import type { DrumEcho } from '../styles/groove'
import { DRUMS_CHANNEL, levelGain, levelOf, type Levels } from './mix'
import { sampleStorage } from './sampleCache'
import { soundsUrl } from './sounds'
import { buildStudio, drumSendOf, ROOMS, sendOf, studioTune, type Studio } from './studio'
import type { FamilyId } from '../styles/families'
import { pieceOf } from '../styles/kits'

interface Manifest {
  instruments: Record<string, number[]>
  drums: Record<string, string>
}
/** The studio bank's files: layers (soft to loud) of takes. */
interface StudioManifest {
  instruments: Record<string, Record<string, string[][]>>
  drums: Record<string, string[][]>
}
type Layers = AudioBuffer[][]

/**
 * Seconds a note fades out after its end, and the shortest a note may sound (by ear on the bench).
 * The steel guitar (Task 129, the user: the high strings "ring too long"): a hand or the next pick
 * stops a string, 0.08 s; its shortest 0.05 s, so a damped chop stays short.
 */
const RELEASE: Record<string, number> = {
  strings: 0.35, supersaw: 0.3, epiano: 0.2, pluck: 0.15, guitar: 0.08, brass: 0.12, bass808: 0.1,
  piano: 0.3, upright: 0.1, steelgtr: 0.08, mandolin: 0.06, flute: 0.15, epwarm: 0.3,
  // glockhall: its hall tail is in the sample; a long release lets it ring on.
  celesta: 0.6, glock: 0.6, glockhall: 1.5, warmpad: 0.6,
  // The other pads (2026-12-21): released as the warm pad.
  junopad: 0.6, voxpad: 0.6,
  tuba: 0.1, accordion: 0.12, clarinet: 0.12, nylon: 0.3, drivegtr: 0.08,
  // Rock's amped power chords (Task 161): a quick choke, as a player's hand stops the strings.
  rockgtr: 0.12, rockmute: 0.05, rockcrunch: 0.12, rockbass: 0.06,
  // The clean electric guitar (2026-12-21): its echo and room are in the sample; a long release
  // lets them ring on, as glockhall's (0.5 cut the echo off: the user heard "no effects").
  elgtr: 1.6,
}
const MIN_LEN: Record<string, number> = { epiano: 0.22, pluck: 0.12, strings: 0.3, supersaw: 0.2, brass: 0.12, flute: 0.2, steelgtr: 0.05 }
/** Level per instrument against the kick (by ear on the bench). */
const LEVEL: Record<string, number> = {
  bass: 0.95, epiano: 0.5, guitar: 0.45, strings: 0.38, brass: 0.42, supersaw: 0.3, pluck: 0.36, synthbass: 0.8, bass808: 0.9,
  // Disko's bass with a little synth under it (2026-12-21): normalised as the bass, so as loud.
  // Both now in the bass's bus, 3 dB down (ROLE_TRIM), so 3 dB up here: as loud as they were heard.
  discobass: 1.34,
  // The acoustic bands (M14): a first balance, not yet by ear on the phone.
  piano: 0.5, upright: 0.9, steelgtr: 0.45, mandolin: 0.35, flute: 0.38, epwarm: 0.5,
  // IndieTrip's Christmas sounds (2026-12-13): a first balance, by ear still to come.
  // Measured (Task 100): the bells and the pad were 13 dB under the piano, near inaudible; now the
  // bells 4 dB under it and the pad 6 dB under it (docs/research/mixing.md § 3). The ear decides next.
  celesta: 0.35, glock: 0.82, glockhall: 0.8, warmpad: 0.79,
  // The other pads (2026-12-21): normalised 1 dB under the warm pad, so a little louder; the ear decides.
  junopad: 0.85, voxpad: 0.85,
  // Task 100's instruments, from the measured loudness of each sample (docs/research/mixing.md § 3):
  // a comping instrument as loud as the piano (−14 dB), the clarinet's held top note 2 dB under it,
  // the tuba as loud as the double bass.
  tuba: 1.6, accordion: 0.6, clarinet: 0.3, nylon: 0.5, drivegtr: 0.6,
  // Rock's amped power chords (Task 161): dense and compressed, so a little under drivegtr; the ear decides.
  rockgtr: 0.5, rockmute: 0.45, rockcrunch: 0.5, rockbass: 1.34,
  // Up from 0.5 (the user: it "still looses" under the e-piano's held chords); the ear decides.
  elgtr: 0.75,
}
// hat: 1 (was 0.55): the GS TR-808 hat (2026-12-12) is 14 dB under the kick in its loudest 30 ms;
// at 0.55 with a soft velocity it was some 30 dB under the kick. By ear on the phone still to come.
const DRUM_LEVEL: Record<string, number> = {
  kick: 1, kickLong: 1, clap: 0.7, snare: 0.6, hat: 1, hatOpen: 0.5, shaker: 0.6, crash: 0.5,
  // akick, kickSoft and the hats got the shared room in Task 100: levels moved by the measured change
  // in loudness, so the balance stays (akick +3.0 dB, kickSoft +2.7, ahat −1.6, ahatOpen +1.6, hatPedal +2.2).
  akick: 0.64, asnare: 0.6, ahat: 0.54, ahatOpen: 0.33, hatPedal: 0.35, ride: 0.4, rim: 0.55, brush: 0.6, kickSoft: 0.62,
  // Pop's soft-pop kick (Task 117): rendered as loud as akick, so the same level.
  kickRound: 0.64,
  acrash: 0.4, lkick: 0.95, lsnare: 0.65, lhat: 0.45, jingle: 0.4, tamb: 0.4,
  // The labs' toms (Task 109) are rendered 3 dB under the snare; the snare's level.
  tomHi: 0.6, tomMid: 0.6, tomLow: 0.6,
}
const BASSES = new Set(['bass', 'synthbass', 'bass808', 'upright', 'tuba', 'discobass', 'rockbass'])
/** Hi-hat samples: each chokes the open hat of its kit, as on a real hi-hat. */
const CHOKES: Record<string, string> = { hat: 'hatOpen', hatOpen: 'hatOpen', ahat: 'ahatOpen', ahatOpen: 'ahatOpen', hatPedal: 'ahatOpen' }
/** Voices at once before the oldest is cut (Task 45: a phone's audio thread must not fall behind). */
const MAX_VOICES = 48

interface Graph {
  ctx: BaseAudioContext
  roles: Record<MixRole, GainNode>
  /** The kick, apart from the other drums: in the studio it goes straight to the master. */
  kick: GainNode
  /** The studio's drum sends to the reverb, by their amount, after the drums' fader. */
  drumSends: Map<number, GainNode>
  studio: Studio | null
  pump: GainNode
  /** Each instrument's fader, by name (Task 118). */
  inst: Map<string, GainNode>
  /** The drums' echo (Task 158): a send into a tempo-timed delay with feedback, back into the drums. */
  echo: { send: GainNode; delay: DelayNode; feedback: GainNode }
}

let echoNow: (DrumEcho & { bpm: number }) | null = null

/** The style's room and tempo (setFunRoom). */
let roomNow: { family: FamilyId; bpm: number } = { family: 'pop', bpm: 100 }
/** Set while a song is rendered offline (renderFun): the band plays into that context. */
let offline: OfflineAudioContext | null = null
const context = (): BaseAudioContext => offline ?? getAudioContext()

let manifest: Promise<[Manifest, StudioManifest]> | null = null
/** By sound: the first bank's under its name, the studio bank's under `studio/<name>`. */
const samples = new Map<string, Map<number, Layers>>()
const kit = new Map<string, Layers>()
const studioHas = { instruments: new Set<string>(), drums: new Set<string>() }
const keyOf = (name: string, has: Set<string>) => (studioTune.sounds && has.has(name) ? `studio/${name}` : name)
const onsets = new WeakMap<AudioBuffer, number>()
const loading = new Map<string, Promise<void>>()
let graph: Graph | null = null
const live: AudioBufferSourceNode[] = []
const openHats = new Map<string, AudioBufferSourceNode>()
let mixNow: Levels = {}
/** Files asked for and decoded since the loads last all finished: the play button's percent. */
let wanted = 0
let decoded = 0
const progressListeners = new Set<(fraction: number) => void>()

function reportProgress() {
  const fraction = wanted ? decoded / wanted : 1
  progressListeners.forEach((fn) => fn(fraction))
  if (wanted && decoded >= wanted) wanted = decoded = 0
}

/** Subscribe to the loading progress (0..1) of the instruments being loaded. Returns the unsubscribe. */
export function onFunProgress(fn: (fraction: number) => void): () => void {
  progressListeners.add(fn)
  fn(wanted ? decoded / wanted : 0)
  return () => progressListeners.delete(fn)
}

/** The bus graph on the current AudioContext (made again after a sound reset closed the old one). */
function getGraph(): Graph {
  const ctx = context()
  const room = studioTune.mix ? ROOMS[roomNow.family] : null
  if (graph?.ctx === ctx && (graph.studio?.room ?? null) === room) return graph
  // Another room: what still sounds dies away in the old one, then that is let go.
  const old = graph?.ctx === ctx ? graph.studio : null
  if (old) setTimeout(() => old.close(), 4000)
  const studio = room ? buildStudio(ctx, room, roomNow.bpm) : null
  const master = studio ? null : masterBus(ctx, 0.8)
  const pump = studio?.pump ?? ctx.createGain()
  if (master) pump.connect(master)
  const drums = ctx.createGain()
  drums.connect(studio?.drums ?? master!)
  const kick = ctx.createGain()
  kick.connect(studio?.kick ?? master!)
  const bass = ctx.createGain()
  bass.connect(studio?.bass ?? pump)
  const piano = ctx.createGain()
  piano.connect(studio?.chords ?? pump)
  const send = ctx.createGain()
  const delay = ctx.createDelay(2)
  const feedback = ctx.createGain()
  send.connect(delay).connect(feedback).connect(delay)
  delay.connect(drums)
  graph = { ctx, roles: { drums, bass, piano }, kick, drumSends: new Map(), studio, pump, inst: new Map(), echo: { send, delay, feedback } }
  setFunMix(mixNow)
  applyEcho(graph)
  return graph
}

/**
 * How late a sample speaks: the time its level first reaches half its peak (5 ms windows), less
 * 8 ms so a soft edge stays.
 */
function measureOnset(buf: AudioBuffer): number {
  const d = buf.getChannelData(0)
  const win = Math.round(buf.sampleRate * 0.005)
  const end = Math.min(d.length, buf.sampleRate * 0.5)
  let peak = 0
  const rms: number[] = []
  for (let i = 0; i + win <= end; i += win) {
    let sum = 0
    for (let j = i; j < i + win; j++) sum += d[j] * d[j]
    const r = Math.sqrt(sum / win)
    rms.push(r)
    peak = Math.max(peak, r)
  }
  const k = rms.findIndex((r) => r >= peak * 0.5)
  return Math.max(0, k * 0.005 - 0.008)
}

function getManifest(): Promise<[Manifest, StudioManifest]> {
  const read = (bank: 'fun' | 'studio') => sampleStorage.fetch(soundsUrl(bank) + 'manifest.json').then((r) => r.json())
  manifest ??= Promise.all([read('fun') as Promise<Manifest>, read('studio') as Promise<StudioManifest>]).then(([first, studio]) => {
    Object.keys(studio.instruments).forEach((n) => studioHas.instruments.add(n))
    Object.keys(studio.drums).forEach((n) => studioHas.drums.add(n))
    return [first, studio]
  })
  manifest.catch(() => (manifest = null))
  return manifest
}

async function decode(path: string, bank: 'fun' | 'studio' = 'fun'): Promise<AudioBuffer> {
  wanted++
  try {
    const response = await sampleStorage.fetch(soundsUrl(bank) + path)
    return await getAudioContext().decodeAudioData(await response.arrayBuffer())
  } finally {
    // A failed file counts as done too, so the percent never sticks.
    decoded++
    reportProgress()
  }
}

const decodeLayers = (layers: string[][]): Promise<Layers> => Promise.all(layers.map((takes) => Promise.all(takes.map((p) => decode(p, 'studio')))))

/** The drum hits of a group: `drums` the shared ones, `drums:pop` a lab's kit. */
const hitsOf = (group: string, all: string[]) => {
  const lab = group.split(':')[1]
  return all.filter((hit) => (lab ? hit.startsWith(`${lab}.`) : !hit.includes('.')))
}
const isKit = (name: string) => name === 'drums' || name.startsWith('drums:')
const jobKey = (name: string) => (studioTune.sounds ? `studio/${name}` : name)

function loadOne(name: string): Promise<void> {
  const known = loading.get(jobKey(name))
  if (known) return known
  const job = (async () => {
    const [first, studio] = await getManifest()
    if (isKit(name)) {
      await Promise.all(
        hitsOf(name, Object.keys(first.drums)).map(async (hit) => {
          const key = keyOf(hit, studioHas.drums)
          if (!kit.has(key)) kit.set(key, key === hit ? [[await decode(first.drums[hit])]] : await decodeLayers(studio.drums[hit]))
        }),
      )
      return
    }
    const key = keyOf(name, studioHas.instruments)
    if (samples.has(key)) return
    const files: [number, () => Promise<Layers>][] =
      key === name
        ? (first.instruments[name] ?? []).map((n) => [n, async () => [[await decode(`${name}/${n}.m4a`)]]])
        : Object.entries(studio.instruments[name]).map(([n, layers]) => [Number(n), () => decodeLayers(layers)])
    const map = new Map<number, Layers>()
    await Promise.all(
      files.map(async ([n, read]) => {
        const layers = await read()
        layers.flat().forEach((buf) => onsets.set(buf, measureOnset(buf)))
        map.set(n, layers)
      }),
    )
    samples.set(key, map)
  })()
  loading.set(jobKey(name), job)
  job.catch(() => loading.delete(jobKey(name)))
  return job
}

/** Loads the instruments a song needs (names from arrange.ts funNeeds; the pump needs none). */
export function loadFun(names: string[]): Promise<void> {
  return Promise.all(names.filter((n) => n !== 'pump').map(loadOne)).then(() => undefined)
}

/** True when these instruments are loaded and decoded. */
export function isFunReady(names: string[]): boolean {
  return names.every((n) => {
    if (n === 'pump') return true
    if (!isKit(n)) return samples.has(keyOf(n, studioHas.instruments))
    return hitsOf(n, [...kit.keys()].map((k) => k.replace('studio/', ''))).length > 0
  })
}

function keep(src: AudioBufferSourceNode) {
  // Offline every note is known ahead, and none may be cut.
  if (offline) return
  live.push(src)
  src.addEventListener('ended', () => {
    const i = live.indexOf(src)
    if (i >= 0) live.splice(i, 1)
  })
  if (live.length > MAX_VOICES) {
    try { live.shift()?.stop() } catch { /* already done */ }
  }
}

interface StartEvent { note: string | number; time?: number; duration?: number; velocity?: number; noteId?: string | number }

function playNote(name: string, e: StartEvent) {
  // The other bank's while this one's still loads (the listening room's switch).
  const map = samples.get(keyOf(name, studioHas.instruments)) ?? samples.get(name)
  if (!map?.size) return
  const g = getGraph()
  const midi = Number(e.note)
  let best = 0
  for (const n of map.keys()) if (!best || Math.abs(n - midi) < Math.abs(best - midi)) best = n
  const time = Math.max(e.time ?? g.ctx.currentTime, g.ctx.currentTime)
  const len = Math.max(e.duration ?? 0.3, MIN_LEN[name] ?? 0)
  const rel = RELEASE[name] ?? 0.06
  const vel = (e.velocity ?? 100) / 127
  const v = vel ** 1.5 * (LEVEL[name] ?? 0.5)
  const buffer = nextTake(`${name}/${best}`, layerOf(map.get(best)!, vel))
  const src = g.ctx.createBufferSource()
  src.buffer = buffer
  src.playbackRate.value = 2 ** ((midi - best) / 12)
  const amp = g.ctx.createGain()
  amp.gain.setValueAtTime(v, time)
  amp.gain.setValueAtTime(v, time + len)
  amp.gain.linearRampToValueAtTime(0, time + len + rel)
  // An acoustic voice (Task 124, lib/audio/acoustic.ts): darker when soft, a little out of tune,
  // a hard low string sharp at first, the strings spread in stereo.
  const acoustic = ACOUSTIC[name]
  let out: AudioNode = amp
  if (acoustic) {
    const voice = voiceOf(acoustic, midi, vel, Math.random())
    src.detune.setValueAtTime(voice.startCents, time)
    if (voice.startCents !== voice.restCents) src.detune.setTargetAtTime(voice.restCents, time, voice.settle / 3)
    if (voice.cutoff) {
      const lp = g.ctx.createBiquadFilter()
      lp.type = 'lowpass'
      lp.frequency.value = voice.cutoff
      lp.Q.value = 0.5
      out = out.connect(lp)
    }
    if (voice.pan) {
      const pan = g.ctx.createStereoPanner()
      pan.pan.value = voice.pan
      out = out.connect(pan)
    }
  }
  src.connect(amp)
  out.connect(channel(g, name))
  const held = String(e.noteId ?? '').startsWith('h')
  const onset = onsets.get(buffer) ?? 0
  if (acoustic && acousticOn.stroke && !held) {
    // Keep the pick's stroke (Task 128): the sample from its start, begun earlier by its onset so
    // the note still speaks on time (when that is not already past).
    const at = Math.max(g.ctx.currentTime, time - onset)
    src.start(at, Math.max(0, onset - (time - at)))
    if (acousticOn.noise) pickNoise(g, at, v, out)
  } else {
    src.start(time, held ? 0 : onset)
  }
  src.stop(time + len + rel + 0.02)
  keep(src)
}

let noiseBuf: AudioBuffer | null = null
/** The pick's scrape on one string (Task 128): a short band of noise, as loud as the note allows. */
function pickNoise(g: Graph, at: number, v: number, out: AudioNode) {
  if (!noiseBuf || noiseBuf.sampleRate !== g.ctx.sampleRate) {
    noiseBuf = g.ctx.createBuffer(1, Math.round(g.ctx.sampleRate * 0.05), g.ctx.sampleRate)
    const d = noiseBuf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  const src = g.ctx.createBufferSource()
  src.buffer = noiseBuf
  const bp = g.ctx.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.value = PICK_NOISE.hz
  bp.Q.value = PICK_NOISE.q
  const amp = g.ctx.createGain()
  amp.gain.setValueAtTime(0, at)
  amp.gain.linearRampToValueAtTime(v * PICK_NOISE.level, at + 0.002)
  amp.gain.exponentialRampToValueAtTime(0.0001, at + PICK_NOISE.len)
  src.connect(bp).connect(amp).connect(out)
  src.start(at)
  src.stop(at + 0.05)
}

function playHit(e: StartEvent) {
  const name = String(e.note)
  // A lab kit's sample (`pop.akick`): its level and choke go by the piece (lib/styles/kits.ts).
  const piece = pieceOf(name)
  const prefix = name.slice(0, name.length - piece.length)
  const layers = kit.get(keyOf(name, studioHas.drums)) ?? kit.get(name)
  if (!layers) return
  const buffer = nextTake(name, layerOf(layers, (e.velocity ?? 100) / 127))
  const g = getGraph()
  const time = Math.max(e.time ?? g.ctx.currentTime, g.ctx.currentTime)
  // A closed or open hat chokes the open one, as on a real hi-hat.
  const choke = CHOKES[piece] ? prefix + CHOKES[piece] : undefined
  const open = choke ? openHats.get(choke) : undefined
  if (open) {
    try { open.stop(time) } catch { /* already done */ }
    openHats.delete(choke!)
  }
  const src = g.ctx.createBufferSource()
  src.buffer = buffer
  const amp = g.ctx.createGain()
  amp.gain.value = ((e.velocity ?? 100) / 127) ** 1.6 * (DRUM_LEVEL[piece] ?? 0.6)
  const isKick = /kick/i.test(piece)
  src.connect(amp).connect(isKick ? g.kick : g.roles.drums)
  if (g.studio && !isKick) amp.connect(drumSend(g, drumSendOf(g.studio.room, piece)))
  if (echoNow?.pieces.includes(piece)) {
    amp.connect(g.echo.send)
    rollVariation(g, echoNow, time)
  }
  src.start(time)
  keep(src)
  if (piece === 'hatOpen' || piece === 'ahatOpen') openHats.set(name, src)
}

function duck(e: StartEvent) {
  const g = getGraph()
  const depth = Math.min(0.9, (e.velocity ?? 0) / 127)
  if (depth <= 0) return
  const time = Math.max(e.time ?? g.ctx.currentTime, g.ctx.currentTime)
  const gain = g.pump.gain
  gain.setValueAtTime(1, time)
  gain.linearRampToValueAtTime(1 - depth, time + 0.006)
  gain.setTargetAtTime(1, time + 0.03, 0.09)
}

/** One lane of the dance band as a Sequencer instrument: an instrument, the kit, or the pump. */
export function funInstrument(name: string): { start: (e: StartEvent) => void } {
  if (name === 'pump') return { start: duck }
  if (name === 'drums') return { start: playHit }
  return { start: (e) => playNote(name, e) }
}

/**
 * The bass 3 dB under the rest at every level, in every style (Task 118, the user: "the bass is
 * always too loud in every style. add -3 to it now. and make that 0 for all").
 */
const BASS_TRIM_DB = -3
const ROLE_TRIM: Record<MixRole, number> = { drums: 1, bass: 10 ** (BASS_TRIM_DB / 20), piano: 1 }

/** The way from the drums to the reverb for this amount, following the drums' fader. */
function drumSend(g: Graph, amount: number): GainNode {
  let node = g.drumSends.get(amount)
  if (!node) {
    node = new GainNode(g.ctx, { gain: amount * levelGain(levelOf(mixNow, DRUMS_CHANNEL)) })
    node.connect(g.studio!.reverb)
    g.drumSends.set(amount, node)
  }
  return node
}

/** An instrument's own fader (Task 118): a gain into its role's bus, made on its first note. */
function channel(g: Graph, name: string): GainNode {
  let node = g.inst.get(name)
  if (!node) {
    node = g.ctx.createGain()
    node.gain.value = levelGain(levelOf(mixNow, name))
    const isBass = BASSES.has(name)
    node.connect(g.roles[isBass ? 'bass' : 'piano'])
    if (g.studio && !isBass) {
      const send = sendOf(name)
      const to = (target: AudioNode | null, amount: number) => target && amount > 0 && node!.connect(new GainNode(g.ctx, { gain: amount })).connect(target)
      to(g.studio.reverb, send.reverb)
      to(g.studio.echo, send.echo)
    }
    g.inst.set(name, node)
  }
  return node
}

/**
 * Each echoed stroke moves the echo a little (the user: "the drums rolls sound mechanical. need a
 * bit variation in that echo roll"): the repeats' spacing ±4 % and how long the roll lasts
 * (feedback ×0.85–1.08), as a drummer's hand presses each roll a bit differently. A seeded draw
 * from the stroke's count since the echo was set, so a song plays the same every time.
 */
let strokes = 0
function rollVariation(g: Graph, e: DrumEcho & { bpm: number }, time: number) {
  const r = (k: number) => {
    const x = Math.sin((strokes * 2 + k) * 12.9898 + 78.233) * 43758.5453
    return x - Math.floor(x)
  }
  strokes++
  const spacing = ((e.beats * 60) / e.bpm) * (0.96 + 0.08 * r(0))
  const feedback = Math.min(0.85, e.feedback * (0.85 + 0.23 * r(1)))
  g.echo.delay.delayTime.setTargetAtTime(Math.min(2, spacing), time, 0.004)
  g.echo.feedback.gain.setTargetAtTime(feedback, time, 0.004)
}

function applyEcho(g: Graph) {
  const e = echoNow
  g.echo.send.gain.value = e ? e.wet : 0
  g.echo.feedback.gain.value = e ? Math.min(0.85, e.feedback) : 0
  if (e) g.echo.delay.delayTime.value = Math.min(2, (e.beats * 60) / e.bpm)
}

/** The playing style's drum echo at this tempo (none: off). Works while playing; call again on a tempo change. */
export function setFunEcho(echo: DrumEcho | undefined, bpm: number): void {
  echoNow = echo ? { ...echo, bpm } : null
  strokes = 0
  if (graph) applyEcho(graph)
}

/** The playing style's room (studio.ts) and tempo. Works while playing. */
export function setFunRoom(family: FamilyId, bpm: number): void {
  roomNow = { family, bpm }
  graph?.studio?.tempo(bpm)
}

/** One note for renderFun, in seconds from the start. */
export interface TimedNote extends StartEvent { lane: string; at: number }

/**
 * Plays loaded notes into an OfflineAudioContext, through the same samples and studio as live: for
 * measuring the mix and how much faster than real time this device mixes it. Stop the band first.
 */
export async function renderFun(notes: TimedNote[], seconds: number, sampleRate = 44100): Promise<AudioBuffer> {
  silenceFun()
  const live = graph
  const ctx = new OfflineAudioContext(2, Math.ceil(seconds * sampleRate), sampleRate)
  offline = ctx
  graph = null
  try {
    getGraph()
    applyEcho(graph!)
    for (const n of notes) if (n.at < seconds) funInstrument(n.lane).start({ ...n, time: n.at })
    return await ctx.startRendering()
  } finally {
    offline = null
    graph = live
    openHats.clear()
  }
}

/** The child's levels (Soitto's faders: the kit and each instrument). Works while playing. */
export function setFunMix(levels: Levels = {}): void {
  mixNow = levels
  if (!graph) return
  const drums = levelGain(levelOf(levels, DRUMS_CHANNEL))
  graph.roles.drums.gain.value = graph.kick.gain.value = drums
  for (const [amount, node] of graph.drumSends) node.gain.value = amount * drums
  graph.roles.bass.gain.value = ROLE_TRIM.bass
  graph.roles.piano.gain.value = ROLE_TRIM.piano
  for (const [name, node] of graph.inst) node.gain.value = levelGain(levelOf(levels, name))
}

/** Forgets the decoded sounds and the manifest, so the next load reads the files again. */
export function forgetFun(): void {
  silenceFun()
  kit.clear()
  samples.clear()
  loading.clear()
  manifest = null
  wanted = decoded = 0
}

/** Stops everything the dance band plays or has scheduled. */
export function silenceFun(): void {
  const now = graph?.ctx.currentTime ?? 0
  for (const src of live.splice(0)) {
    try { src.stop(now) } catch { /* not started */ }
  }
  openHats.clear()
  if (graph) {
    graph.pump.gain.cancelScheduledValues(now)
    graph.pump.gain.setValueAtTime(1, now)
  }
}
