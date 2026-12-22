/**
 * The studio (epic M20, Tasks 153 and 155): what a mixing and a mastering engineer do after the
 * band has played. The band (funBand.ts) plays into the inputs made here; one graph per style's
 * room, shared by every voice, so its cost does not grow with the notes.
 *
 *   kick ───────────────────────────────┐
 *   drums ── low cut, drive ────────────┤
 *   bass ─── low cut, drive, comp ─┐    ├─ master: EQ, mono lows and width, glue, clip, limit
 *   chords ─ low cut, dip, air ────┤    │
 *   reverb and echo returns ───────┴ pump
 *
 * From the engineers (docs/audio/quality-plan.md has the whole reasoning):
 * - the kick goes straight to the master and everything else ducks under it; every other channel
 *   loses its needless lows; the bass is driven so a small speaker plays its overtones; a hall and
 *   a timed echo are shared sends (docs/web/mix-sos-bts-fake-love.txt);
 * - the master: a cut under 25 Hz, a wide dip at 250 Hz, a little air, 2:1 glue with a 30 ms attack,
 *   nothing wide under 120 Hz, then a clipper before the limiter (docs/web/master-violet-edm.txt,
 *   master-sage-edm-chain.txt);
 * - folk keeps its dynamics: less reverb, polite slow compression (snd-sos-mix-eastern-folk.txt).
 */
import type { FamilyId } from '../styles/families'

export interface Room {
  /** Drive into a soft clipper per bus, 0 (clean) to 1. */
  drive: { drums: number; bass: number }
  /** The chords' bus: low cut (Hz), the dip at 300 Hz and the shelf at 8 kHz (dB). */
  chords: { lowCut: number; dip: number; air: number }
  /** The reverb: decay (s), before it speaks (s), its top (Hz), and the returns' level. */
  reverb: { seconds: number; preDelay: number; top: number; level: number }
  /** The echo in beats, how much it repeats, its level; level 0 = none. */
  echo: { beats: number; feedback: number; level: number }
  /** How much of the snare and clap, and of the cymbals, goes to the reverb. */
  drumSend: { snare: number; cymbal: number }
  /** The master: low shelf 90 Hz, dip 250 Hz, air 10 kHz (dB), side level above 120 Hz, glue
   * (threshold dB, ratio), gain into the clipper, and the trim that keeps rooms equally loud. */
  master: { low: number; mud: number; air: number; width: number; glue: number; ratio: number; push: number; trim: number }
}

/** A room per style family. `trim` is measured (docs/audio/mix.md § The studio), the rest reasoned. */
export const ROOMS: Record<FamilyId, Room> = {
  // Eurovision, K-pop and the dance floor: wide, bright, dense, a long hall ducked by the kick.
  tanssi: {
    drive: { drums: 0.35, bass: 0.5 },
    chords: { lowCut: 170, dip: -2, air: 2 },
    reverb: { seconds: 2.2, preDelay: 0.03, top: 9000, level: 0.55 },
    echo: { beats: 0.75, feedback: 0.35, level: 0.3 },
    drumSend: { snare: 0.22, cymbal: 0.08 },
    master: { low: -3, mud: -1.5, air: 3, width: 1.3, glue: -14, ratio: 2, push: 1.2, trim: 0.88 },
  },
  // Pop with a played band: the same polish, a shorter plate, less push.
  pop: {
    drive: { drums: 0.25, bass: 0.35 },
    chords: { lowCut: 120, dip: -1.5, air: 1.5 },
    reverb: { seconds: 1.5, preDelay: 0.02, top: 8000, level: 0.45 },
    echo: { beats: 0.5, feedback: 0.25, level: 0.12 },
    drumSend: { snare: 0.2, cymbal: 0.06 },
    master: { low: -1, mud: -1.5, air: 3.5, width: 1.3, glue: -14, ratio: 2, push: 1.1, trim: 0.86 },
  },
  // Scandinavian and folk: wood and air. A small room, no echo, hardly any squeeze.
  folk: {
    drive: { drums: 0.08, bass: 0.15 },
    chords: { lowCut: 90, dip: -1, air: 1 },
    reverb: { seconds: 0.9, preDelay: 0.012, top: 7000, level: 0.42 },
    echo: { beats: 0, feedback: 0, level: 0 },
    drumSend: { snare: 0.22, cymbal: 0.12 },
    master: { low: -0.5, mud: -1, air: 2.5, width: 1.25, glue: -20, ratio: 1.5, push: 1, trim: 1.5 },
  },
  // Jazz: a club heard as one room.
  jazz: {
    drive: { drums: 0.08, bass: 0.15 },
    chords: { lowCut: 80, dip: -1, air: 0 },
    reverb: { seconds: 1.1, preDelay: 0.015, top: 6000, level: 0.42 },
    echo: { beats: 0, feedback: 0, level: 0 },
    drumSend: { snare: 0.22, cymbal: 0.14 },
    master: { low: -0.5, mud: -1, air: 1, width: 1, glue: -20, ratio: 1.5, push: 1, trim: 1.3 },
  },
  // Chill: tape. Driven, dark on top, a soft long echo.
  chill: {
    drive: { drums: 0.4, bass: 0.4 },
    chords: { lowCut: 110, dip: -1, air: -1.5 },
    reverb: { seconds: 1.8, preDelay: 0.02, top: 5000, level: 0.45 },
    echo: { beats: 0.75, feedback: 0.3, level: 0.16 },
    drumSend: { snare: 0.15, cymbal: 0.08 },
    master: { low: 0, mud: -1, air: -1, width: 1.2, glue: -16, ratio: 2, push: 1.1, trim: 0.9 },
  },
}

/**
 * How much of each instrument goes to the reverb and the echo. Basses go to neither. The plucked
 * and lead sounds take the echo, the pads the hall; an instrument whose sample still carries its
 * own hall (the first bank's strings of effects) takes little. Unnamed: DEFAULT_SEND.
 */
const DEFAULT_SEND = { reverb: 0.16, echo: 0 }
const SENDS: Record<string, { reverb: number; echo: number }> = {
  supersaw: { reverb: 0.3, echo: 0.08 }, pluck: { reverb: 0.25, echo: 0.5 }, strings: { reverb: 0.35, echo: 0 }, brass: { reverb: 0.15, echo: 0 },
  piano: { reverb: 0.18, echo: 0 }, flute: { reverb: 0.32, echo: 0.1 }, epiano: { reverb: 0.1, echo: 0.1 }, epwarm: { reverb: 0.1, echo: 0.12 },
  guitar: { reverb: 0.1, echo: 0.1 }, steelgtr: { reverb: 0.16, echo: 0 }, nylon: { reverb: 0.16, echo: 0 }, mandolin: { reverb: 0.18, echo: 0 }, accordion: { reverb: 0.14, echo: 0 },
  warmpad: { reverb: 0.15, echo: 0 }, junopad: { reverb: 0.12, echo: 0 }, voxpad: { reverb: 0.15, echo: 0 }, glockhall: { reverb: 0, echo: 0 }, elgtr: { reverb: 0.05, echo: 0 },
  rockgtr: { reverb: 0.05, echo: 0 }, rockcrunch: { reverb: 0.05, echo: 0 }, rockmute: { reverb: 0.04, echo: 0 },
}
export const sendOf = (instrument: string) => SENDS[instrument] ?? DEFAULT_SEND

/** The drums' share to the reverb by piece: the backbeat and the cymbals, never a kick. */
export function drumSendOf(room: Room, piece: string): number {
  if (/kick/i.test(piece)) return 0
  return /snare|clap|rim|brush|tom/i.test(piece) ? room.drumSend.snare : room.drumSend.cymbal
}

/**
 * The switches of the listening room's Studio topic. `mix` off: the band as before M20 (one limiter,
 * no room). `sounds` off: the first bank's samples (funBand.ts) instead of the studio bank's.
 */
export const studioTune = { mix: true, sounds: true }

/** Without the reverb and the echo, for a device that can't carry them (fitStudio). */
let light = false
export const isLight = () => light

/** How many times faster than it plays this device must mix the studio; under it, the light one. */
const ENOUGH = 5
const KEPT = 'tiluluuta-studio-speed'
let fitting: Promise<void> | null = null

/**
 * Finds out once per device whether it can carry the studio (Task 149): two seconds of a full band
 * mixed offline, timed. A slow phone gets the light studio instead of crackling. Kept on the device.
 */
export function fitStudio(): Promise<void> {
  fitting ??= (async () => {
    let speed = Number(localStorage.getItem(KEPT))
    if (!speed) {
      speed = await studioSpeed()
      localStorage.setItem(KEPT, speed.toFixed(1))
    }
    light = speed < ENOUGH
  })().catch(() => undefined)
  return fitting
}

/** Seconds of music mixed in a second: 32 voices through the heaviest room. */
export async function studioSpeed(seconds = 2): Promise<number> {
  const ctx = new OfflineAudioContext(2, 44100 * seconds, 44100)
  const studio = buildStudio(ctx, ROOMS.tanssi, 120)
  const buffer = impulse(ctx, ROOMS.tanssi.reverb)
  for (let i = 0; i < 32; i++) {
    const src = new AudioBufferSourceNode(ctx, { buffer, loop: true, playbackRate: 1 + i / 40 })
    const amp = new GainNode(ctx, { gain: 0.05 })
    src.connect(amp).connect([studio.chords, studio.drums, studio.bass, studio.reverb][i % 4])
    src.start()
  }
  const from = performance.now()
  await ctx.startRendering()
  return (seconds * 1000) / Math.max(1, performance.now() - from)
}

export interface Studio {
  kick: GainNode
  drums: GainNode
  bass: GainNode
  chords: GainNode
  /** Ducked by the kick: the bass, the chords and the returns pass it. */
  pump: GainNode
  reverb: GainNode
  echo: GainNode | null
  room: Room
  /** Another tempo: the echo follows. */
  tempo(bpm: number): void
  close(): void
}

const db = (v: number) => 10 ** (v / 20)

/** A soft clipper: straight when quiet, rounded near full scale; `drive` bends it earlier. */
export function softClip(drive: number, points = 1025): Float32Array<ArrayBuffer> {
  const k = 0.2 + drive * 2.5
  const curve = new Float32Array(points)
  for (let i = 0; i < points; i++) {
    const x = (i / (points - 1)) * 2 - 1
    curve[i] = Math.tanh(k * x) / k
  }
  return curve
}

/**
 * A room's answer to a click, made here (nothing to download, no licence): noise that dies away,
 * its top dying first, each side its own noise so the room is wide. Pure numbers.
 */
export function roomNoise(seconds: number, preDelay: number, top: number, rate: number, side: number): Float32Array<ArrayBuffer> {
  const start = Math.round(preDelay * rate)
  const out = new Float32Array(start + Math.round(seconds * rate))
  let seed = 1234567 + side * 7654321
  let y = 0
  let energy = 0
  for (let i = start; i < out.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const t = (i - start) / rate
    const a = 1 - Math.exp((-2 * Math.PI * top * Math.exp((-1.5 * t) / seconds)) / rate)
    y += a * ((seed / 2 ** 31 - 1) * Math.exp((-6.9 * t) / seconds) - y)
    out[i] = y
    energy += y * y
  }
  const scale = 1 / Math.sqrt(energy || 1)
  for (let i = start; i < out.length; i++) out[i] *= scale
  return out
}

const impulses = new Map<string, AudioBuffer>()
function impulse(ctx: BaseAudioContext, r: Room['reverb']): AudioBuffer {
  const key = `${r.seconds}/${r.preDelay}/${r.top}/${ctx.sampleRate}`
  let buf = impulses.get(key)
  if (!buf) {
    const sides = [0, 1].map((s) => roomNoise(r.seconds, r.preDelay, r.top, ctx.sampleRate, s))
    buf = new AudioBuffer({ length: sides[0].length, numberOfChannels: 2, sampleRate: ctx.sampleRate })
    sides.forEach((d, s) => buf!.copyToChannel(d, s))
    impulses.set(key, buf)
  }
  return buf
}

/** Builds the studio for a room at a tempo, into `destination`. */
export function buildStudio(ctx: BaseAudioContext, room: Room, bpm: number, destination: AudioNode = ctx.destination): Studio {
  const gain = (v = 1) => new GainNode(ctx, { gain: v })
  const eq = (type: BiquadFilterType, frequency: number, g = 0, Q = 0.7) => new BiquadFilterNode(ctx, { type, frequency, gain: g, Q })
  const clip = (drive: number, oversample: OverSampleType = 'none') => new WaveShaperNode(ctx, { curve: softClip(drive), oversample })
  const chain = (...nodes: AudioNode[]) => nodes.reduce((a, b) => a.connect(b))

  // The master, from its end: limiter, clipper, glue, width, EQ.
  const m = room.master
  const input = gain()
  const wide = gain()
  chain(input, eq('highpass', 25), eq('lowshelf', 90, m.low), eq('peaking', 250, m.mud, 0.6), eq('highshelf', 10000, m.air), wide)
  // Width: side = (L - R) / 2, without its lows, added back to each side.
  const split = new ChannelSplitterNode(ctx, { numberOfOutputs: 2 })
  const merge = new ChannelMergerNode(ctx, { numberOfInputs: 2 })
  const mid = gain(0.5)
  const side = gain(0.5)
  const flip = gain(-1)
  wide.connect(split)
  split.connect(mid, 0)
  split.connect(mid, 1)
  split.connect(side, 0)
  split.connect(flip, 1).connect(side)
  const sideOut = chain(side, eq('highpass', 120), gain(m.width))
  const back = gain(-1)
  mid.connect(merge, 0, 0)
  mid.connect(merge, 0, 1)
  sideOut.connect(merge, 0, 0)
  sideOut.connect(back).connect(merge, 0, 1)
  chain(
    merge,
    new DynamicsCompressorNode(ctx, { threshold: m.glue, ratio: m.ratio, attack: 0.03, release: 0.2, knee: 12 }),
    gain(m.push),
    clip(0.32, '2x'),
    gain(m.trim),
    new DynamicsCompressorNode(ctx, { threshold: -3, ratio: 20, attack: 0.001, release: 0.08, knee: 0 }),
    // The limiter makes its own gain up; this keeps the peaks 1 dB under full scale.
    gain(db(-2.7)),
    destination,
  )

  const pump = gain()
  pump.connect(input)
  const kick = gain()
  kick.connect(input)
  const drums = gain()
  chain(drums, eq('highpass', 60), clip(room.drive.drums), input)
  const bass = gain()
  chain(bass, eq('highpass', 32), clip(room.drive.bass), new DynamicsCompressorNode(ctx, { threshold: -18, ratio: 3, attack: 0.015, release: 0.12, knee: 6 }), gain(db(-3)), pump)
  const chords = gain()
  chain(chords, eq('highpass', room.chords.lowCut), eq('peaking', 300, room.chords.dip, 0.8), eq('highshelf', 8000, room.chords.air), pump)

  // The returns go through the pump too: the hall breathes with the kick.
  const reverb = gain()
  const convolver = new ConvolverNode(ctx, { buffer: impulse(ctx, room.reverb), disableNormalization: true })
  if (!light) chain(reverb, eq('highpass', 250), convolver, gain(room.reverb.level), pump)
  let echo: GainNode | null = null
  let tempo: Studio['tempo'] = () => undefined
  if (room.echo.level > 0 && !light) {
    // Ping-pong: the right side repeats what the left said, a step later.
    echo = gain()
    const step = (at: number) => Math.min(2, (room.echo.beats * 60) / at)
    const time = step(bpm)
    const left = new DelayNode(ctx, { maxDelayTime: 2, delayTime: time })
    const right = new DelayNode(ctx, { maxDelayTime: 2, delayTime: time })
    tempo = (at) => [left, right].forEach((d) => (d.delayTime.value = step(at)))
    const again = gain(room.echo.feedback)
    const sides = new ChannelMergerNode(ctx, { numberOfInputs: 2 })
    // Its feed is one channel, so the two sides stay apart.
    echo.channelCount = 1
    echo.channelCountMode = 'explicit'
    chain(echo, eq('highpass', 350), eq('lowpass', 5500), left)
    left.connect(right).connect(again).connect(left)
    left.connect(sides, 0, 0)
    right.connect(sides, 0, 1)
    sides.connect(gain(room.echo.level)).connect(pump)
  }
  return { kick, drums, bass, chords, pump, reverb, echo, room, tempo, close: () => [input, pump, kick, drums, bass, chords, reverb, echo].forEach((n) => n?.disconnect()) }
}
