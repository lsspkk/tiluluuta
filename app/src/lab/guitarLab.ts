/**
 * The guitar lab (Tasks 124–131, dev server only: /guitar-lab.html, never built): a style's guitar
 * for a short song, played straight from the arranger's note list, each trick switched and
 * adjusted on the fly. Any change re-arranges at once and goes on from where the loop is.
 */
import { ACOUSTIC, acousticOn, PICK_NOISE } from '../lib/audio/acoustic'
import { unlockAudio } from '../lib/audio/context'
import { funInstrument, loadFun, silenceFun } from '../lib/audio/funBand'
import { arrange, PPQ } from '../lib/audio/arrange'
import type { Quality } from '../lib/theory/chords'
import { dampTune, strumModel, strumTune } from '../lib/theory/guitar'
import { emptyParts, newSong, wholeBar, withTime } from '../lib/song/song'

const SONGS: Record<string, { tonic: number; mode: 'minor' | 'major'; chords: [number, Quality][] }> = {
  'A minor: Am Dm E Am Am Dm E Am': { tonic: 9, mode: 'minor', chords: [[9, 'min'], [2, 'min'], [4, 'maj'], [9, 'min'], [9, 'min'], [2, 'min'], [4, 'maj'], [9, 'min']] },
  'C minor: Cm Fm G Cm Bb Eb Ab G': { tonic: 0, mode: 'minor', chords: [[0, 'min'], [5, 'min'], [7, 'maj'], [0, 'min'], [10, 'maj'], [3, 'maj'], [8, 'maj'], [7, 'maj']] },
  'D major: D G A D Bm G A D': { tonic: 2, mode: 'major', chords: [[2, 'maj'], [7, 'maj'], [9, 'maj'], [2, 'maj'], [11, 'min'], [7, 'maj'], [9, 'maj'], [2, 'maj']] },
}
/** The styles with the guitar (Tasks 123, 127): their meter and tempo. */
const STYLES = { polska: ['3/4', 3, 110], polkka: ['2/4', 2, 116], sottiisi: ['4/4', 4, 146], jenkka: ['4/4', 4, 160] } as const
type LabStyle = keyof typeof STYLES
const G = ACOUSTIC.steelgtr
const withBass = { on: true }

const toggles = document.getElementById('toggles')!
const switches: { input: HTMLInputElement; set: (v: boolean) => void }[] = []
let wait: number | undefined
/** A change re-arranges after the input rests for 0.15 s, so dragging a slider does not cut every note. */
const showValues = () => {
  document.getElementById('values')!.textContent = JSON.stringify({ acousticOn, steelgtr: G, PICK_NOISE, strumModel, strumTune, dampTune }, null, 1)
}
const changed = () => {
  showValues()
  clearTimeout(wait)
  wait = window.setTimeout(() => { if (timer) rearrange() }, 150)
}

function box(text: string, get: () => boolean, set: (v: boolean) => void, trick = true) {
  const label = document.createElement('label')
  const input = document.createElement('input')
  input.type = 'checkbox'
  input.checked = get()
  input.onchange = () => { set(input.checked); changed() }
  if (trick) switches.push({ input, set })
  label.append(input, text)
  toggles.append(label)
}
function slider(text: string, min: number, max: number, step: number, get: () => number, set: (v: number) => void) {
  const label = document.createElement('label')
  label.style.flexWrap = 'wrap'
  const input = document.createElement('input')
  input.type = 'range'
  input.min = String(min); input.max = String(max); input.step = String(step); input.value = String(get())
  input.style.flex = '1 1 160px'
  const out = document.createElement('span')
  out.textContent = String(get())
  input.oninput = () => { set(Number(input.value)); out.textContent = input.value; changed() }
  label.append(text + ' ', input, out)
  toggles.append(label)
}

box('Darker when soft (velocity to low-pass)', () => acousticOn.filter, (v) => (acousticOn.filter = v))
slider('… darkest cutoff Hz', 600, 6000, 100, () => G.darkHz, (v) => (G.darkHz = v))
box('High strings keep their brightness (filter follows pitch)', () => acousticOn.keytrack, (v) => (acousticOn.keytrack = v))
box('A few cents out of tune per note', () => acousticOn.cents, (v) => (acousticOn.cents = v))
slider('… cents', 0, 15, 1, () => G.cents, (v) => (G.cents = v))
box('Hard low strings start sharp', () => acousticOn.sharp, (v) => (acousticOn.sharp = v))
box('Strings spread in stereo', () => acousticOn.pan, (v) => (acousticOn.pan = v))
slider('… width', 0, 1, 0.05, () => G.width, (v) => (G.width = v))
box('Keep the pick stroke (sample from its start)', () => acousticOn.stroke, (v) => (acousticOn.stroke = v))
box('Pick scrape noise per string', () => acousticOn.noise, (v) => (acousticOn.noise = v))
slider('… noise level', 0, 0.3, 0.01, () => PICK_NOISE.level, (v) => (PICK_NOISE.level = v))
slider('… noise Hz', 1000, 8000, 100, () => PICK_NOISE.hz, (v) => (PICK_NOISE.hz = v))
box('Measured strum (GuitarSet: 3–4 strings, uneven gaps); off = Task 123 model', () => strumModel.measured, (v) => (strumModel.measured = v))
slider('… sweep speed (x measured; smaller = faster)', 0.3, 2, 0.05, () => strumTune.sweep, (v) => (strumTune.sweep = v))
box('Unstruck strings ring along (sympathetic)', () => strumModel.sympathetic, (v) => (strumModel.sympathetic = v))
slider('… sympathetic level', 0, 0.5, 0.01, () => strumTune.sympathy, (v) => (strumTune.sympathy = v))
box('Measured damping (hand damps before a far strum; off = pick only)', () => strumModel.damp, (v) => (strumModel.damp = v))
const D = dampTune
slider('… pick stops the strings when the next strum is closer than (ms)', 100, 1000, 25, () => D.pickMs, (v) => (D.pickMs = v))
slider('… ring to the next pick (share; 1 = until it hits)', 0.3, 1, 0.05, () => D.ring, (v) => (D.ring = v))
slider('… missed strings ring on (gaps)', 0.5, 4, 0.25, () => D.missedGaps, (v) => (D.missedGaps = v))
slider('… a far strum is farther than (ms)', 300, 1500, 25, () => D.farMs, (v) => (D.farMs = v))
slider('… hand damps at, between the two (share of gap)', 0.2, 1, 0.05, () => D.near, (v) => (D.near = v))
slider('… hand damps at, far strums (share of gap)', 0.2, 1, 0.05, () => D.far, (v) => (D.far = v))
box('With the double bass / tuba', () => withBass.on, (v) => (withBass.on = v), false)

const all = (v: boolean) => { switches.forEach(({ input, set }) => { input.checked = v; set(v) }); changed() }
document.getElementById('allOff')!.onclick = () => all(false)
document.getElementById('allOn')!.onclick = () => all(true)
const styleSelect = document.getElementById('style') as HTMLSelectElement
for (const name of Object.keys(STYLES)) styleSelect.append(new Option(name[0].toUpperCase() + name.slice(1), name))
styleSelect.onchange = () => { if (timer) void play() }
const select = document.getElementById('song') as HTMLSelectElement
for (const name of Object.keys(SONGS)) select.append(new Option(name, name))
select.onchange = () => { if (timer) void play() }
const status = document.getElementById('status')!

type Ev = { lane: string; at: number; note: string | number; duration: number; velocity?: number }
let timer: number | undefined
let ctx: AudioContext
let song: Parameters<typeof arrange>[0]
let events: Ev[] = []
let next = 0
let loopStart = 0
let loopLen = 0
/** Seconds ahead that notes are started: a change is heard after at most this. */
const AHEAD = 0.25

function stop() {
  if (timer) clearInterval(timer)
  timer = undefined
  silenceFun()
}

const sec = (ticks: number) => (ticks / PPQ) * (60 / song.bpm)
function build() {
  const a = arrange(song, { countIn: false, ending: false })
  loopLen = sec(a.totalTicks)
  events = Object.entries(a.fun)
    .filter(([lane]) => lane === 'steelgtr' || (withBass.on && (lane === 'upright' || lane === 'tuba')))
    .flatMap(([lane, ns]) => ns.map((n) => ({ lane, at: sec(Number(n.at)), note: n.note, duration: sec(Number(n.duration ?? PPQ)), velocity: n.velocity })))
    .sort((x, y) => x.at - y.at)
}
/** A change: arranged anew, the notes not yet started replaced, the loop goes on where it is. */
function rearrange() {
  silenceFun()
  build()
  const now = ctx.currentTime - loopStart
  next = events.findIndex((e) => e.at >= now)
  if (next < 0) next = events.length
}
function tick() {
  const until = ctx.currentTime + AHEAD
  while (true) {
    if (next >= events.length) {
      loopStart += loopLen
      build()
      next = 0
    }
    const e = events[next]
    if (!e || loopStart + e.at > until) break
    if (loopStart + e.at >= ctx.currentTime - 0.01) funInstrument(e.lane).start({ note: e.note, time: loopStart + e.at, duration: e.duration, velocity: e.velocity })
    next++
  }
}

async function play() {
  stop()
  ctx = unlockAudio()
  status.textContent = 'Loading…'
  await loadFun(['steelgtr', 'upright', 'tuba'])
  const s = SONGS[select.value]
  const id = styleSelect.value as LabStyle
  const [time, beats, bpm] = STYLES[id]
  const A = s.chords.map(([root, quality]) => wholeBar({ root, quality }, beats))
  const base = withTime({ ...newSong(), form: ['A', 'A'], parts: { ...emptyParts(), A } }, time)
  song = { ...base, bpm, key: { tonic: s.tonic, mode: s.mode }, styles: { frame: id, A: id, B: id } }
  status.textContent = 'Playing (loops). A change is heard within half a second.'
  loopStart = ctx.currentTime + 0.15
  build()
  next = 0
  tick()
  timer = window.setInterval(tick, 50)
}

showValues()
document.getElementById('play')!.onclick = () => void play()
document.getElementById('stop')!.onclick = stop
