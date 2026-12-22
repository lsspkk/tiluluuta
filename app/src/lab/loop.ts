/**
 * The listening room's player (dev only): a song arranged by the real arranger and played on the
 * lane band, looped. A change re-arranges at once and goes on from where the loop is, so a
 * control is heard within half a second. (Was the guitar lab's own loop, Tasks 124–131.)
 */
import { unlockAudio } from '../lib/audio/context'
import { funInstrument, loadFun, renderFun, setFunEcho, setFunRoom, silenceFun } from '../lib/audio/funBand'
import { arrange, funNeeds, PPQ, type PickInfo } from '../lib/audio/arrange'
import { lookOf } from '../lib/styles/families'
import { meterOf, timeOf, type Song } from '../lib/song/song'
import { styleOf } from './versions'

type Ev = { lane: string; at: number; note: string | number; duration: number; velocity?: number }

/** Seconds ahead that notes are started: a change is heard after at most this. */
const AHEAD = 0.25

let timer: number | undefined
let ctx: AudioContext
let song: Song
let plays: (lane: string) => boolean = () => true
let events: Ev[] = []
let next = 0
let loopStart = 0
let loopLen = 0
/** The seeded picks' draw (New seed); 0 is the app's. */
let seed = 0
let picks: PickInfo[] = []
/** Vary each loop (Task 158): each pass draws again, the seed moved by the pass number. */
let vary = false
let pass = 0
export function setVary(on: boolean): void {
  vary = on
}
let onArranged: (picks: PickInfo[]) => void = () => {}

const sec = (ticks: number) => (ticks / PPQ) * (60 / song.bpm)
/** A demo song with its Loppu plays its ending; a loop of A B does not. */
const withEnding = (s: Song) => s.form.includes('loppu')

/** The song bar playing now (from 0), or null when stopped. */
export function barNow(): number | null {
  if (!isPlaying() || !loopLen) return null
  const bar = sec(meterOf(song) * PPQ)
  const t = (ctx.currentTime - loopStart + loopLen) % loopLen
  return Math.max(0, Math.floor(t / bar))
}

/** The lanes this song's arrangement has (all of them, before any filter). */
export function lanesOf(s: Song): string[] {
  return Object.keys(arrange(s, { countIn: false, ending: withEnding(s), styleOf }).fun)
}

/** Loads what the song needs, for the bank chosen in the Studio topic. */
export const loadFor = (s: Song) => loadFun(funNeeds(arrange(s, { countIn: false, ending: withEnding(s), styleOf })))

/** The song from its start, mixed offline as it plays (docs/audio/mix.md § The studio). */
export async function renderSong(s: Song, seconds: number): Promise<AudioBuffer> {
  stopLoop()
  song = s
  plays = () => true
  await loadFor(s)
  build()
  return renderFun(events, Math.min(seconds, loopLen))
}

/** The song's patterns picked, bar by bar (lanes with alternatives only), as the arranger drew them. */
export function picksOf(s: Song): PickInfo[] {
  const out: PickInfo[] = []
  arrange(s, { countIn: false, ending: withEnding(s), styleOf, seed, onPick: (p) => out.push(p) })
  return out
}

/** Told the picks every time the loop is arranged. */
export function onArrange(fn: (picks: PickInfo[]) => void): void {
  onArranged = fn
}

export const seedOf = () => seed

/** Another draw of the picks; heard from the next bar if playing. */
export function setSeed(n: number): void {
  seed = n
}

function build() {
  picks = []
  const a = arrange(song, { countIn: false, ending: withEnding(song), styleOf, seed: vary ? seed + pass * 7919 : seed, onPick: (p) => picks.push(p) })
  onArranged(picks)
  // The style's drum echo at the song's tempo (Task 158).
  setFunEcho(styleOf(song.styles.A, timeOf(song)).echo, song.bpm)
  setFunRoom(lookOf(song.styles.A), song.bpm)
  loopLen = sec(a.totalTicks)
  events = Object.entries(a.fun)
    .filter(([lane]) => plays(lane))
    .flatMap(([lane, ns]) => ns.map((n) => ({ lane, at: sec(Number(n.at)), note: n.note, duration: sec(Number(n.duration ?? PPQ)), velocity: n.velocity })))
    .sort((x, y) => x.at - y.at)
}

function tick() {
  const until = ctx.currentTime + AHEAD
  while (true) {
    if (next >= events.length) {
      loopStart += loopLen
      pass++
      build()
      next = 0
      if (!events.length) break
    }
    const e = events[next]
    if (!e || loopStart + e.at > until) break
    if (loopStart + e.at >= ctx.currentTime - 0.01) funInstrument(e.lane).start({ note: e.note, time: loopStart + e.at, duration: e.duration, velocity: e.velocity })
    next++
  }
}

export const isPlaying = () => timer !== undefined

export function stopLoop(): void {
  if (timer) clearInterval(timer)
  timer = undefined
  silenceFun()
}

/** Plays this song in a loop; `lanes` picks the lanes heard (read again on every change). */
export async function playLoop(s: Song, lanes: (lane: string) => boolean): Promise<void> {
  stopLoop()
  ctx = unlockAudio()
  song = s
  plays = lanes
  await loadFor(s)
  loopStart = ctx.currentTime + 0.15
  pass = 0
  build()
  next = 0
  tick()
  timer = window.setInterval(tick, 50)
}

/**
 * A change: arranged anew, the notes not yet started replaced, the loop goes on where it is.
 * `atBar`: the bar playing ends as it was and the new arrangement starts on the next bar line (a
 * version or a seed switched).
 */
export function rearrange(atBar = false): void {
  if (!isPlaying()) return
  const now = ctx.currentTime - loopStart
  if (!atBar) {
    silenceFun()
    build()
    next = events.findIndex((e) => e.at >= now)
    if (next < 0) next = events.length
    return
  }
  const bar = sec(meterOf(song) * PPQ)
  const from = Math.ceil(now / bar - 1e-6) * bar
  const old = events.slice(next).filter((e) => e.at < from)
  build()
  events = [...old, ...events.filter((e) => e.at >= from)]
  next = 0
}

/**
 * Another version while the loop plays (the user, 2026-12-20: "if i change version i wish the song
 * would just play"): its instruments loaded first, then heard from the next bar line, no restart.
 */
export async function switchAtBar(): Promise<void> {
  if (!isPlaying()) return
  await loadFor(song)
  rearrange(true)
}
