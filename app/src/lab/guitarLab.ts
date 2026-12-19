/**
 * The guitar lab (Task 124, dev server only: /guitar-lab.html, never built): the arranger's
 * Polska guitar for a short song, played straight from the note list, with each part of the
 * acoustic voice (lib/audio/acoustic.ts) on or off, to compare by ear.
 */
import { acousticOn } from '../lib/audio/acoustic'
import { strumModel } from '../lib/theory/guitar'
import { unlockAudio } from '../lib/audio/context'
import { funInstrument, loadFun, silenceFun } from '../lib/audio/funBand'
import { arrange, PPQ } from '../lib/audio/arrange'
import type { Quality } from '../lib/theory/chords'
import { emptyParts, newSong, wholeBar, withTime } from '../lib/song/song'

const SONGS: Record<string, { tonic: number; mode: 'minor' | 'major'; chords: [number, Quality][] }> = {
  'A minor: Am Dm E Am Am Dm E Am': { tonic: 9, mode: 'minor', chords: [[9, 'min'], [2, 'min'], [4, 'maj'], [9, 'min'], [9, 'min'], [2, 'min'], [4, 'maj'], [9, 'min']] },
  'C minor: Cm Fm G Cm Bb Eb Ab G': { tonic: 0, mode: 'minor', chords: [[0, 'min'], [5, 'min'], [7, 'maj'], [0, 'min'], [10, 'maj'], [3, 'maj'], [8, 'maj'], [7, 'maj']] },
  'D major: D G A D Bm G A D': { tonic: 2, mode: 'major', chords: [[2, 'maj'], [7, 'maj'], [9, 'maj'], [2, 'maj'], [11, 'min'], [7, 'maj'], [9, 'maj'], [2, 'maj']] },
}
const PARTS: [keyof typeof acousticOn, string][] = [
  ['filter', 'Darker when soft (velocity to low-pass)'],
  ['cents', 'A few cents out of tune per note'],
  ['sharp', 'Hard low strings start sharp'],
  ['pan', 'Strings spread in stereo'],
]
const withBass = { on: true }

const toggles = document.getElementById('toggles')!
const box = (text: string, get: () => boolean, set: (v: boolean) => void) => {
  const label = document.createElement('label')
  const input = document.createElement('input')
  input.type = 'checkbox'
  input.checked = get()
  input.onchange = () => set(input.checked)
  label.append(input, text)
  toggles.append(label)
}
for (const [k, text] of PARTS) box(text, () => acousticOn[k], (v) => (acousticOn[k] = v))
box('Measured strum (GuitarSet: 3–4 strings, uneven gaps); off = Task 123 model', () => strumModel.measured, (v) => (strumModel.measured = v))
box('With the double bass', () => withBass.on, (v) => (withBass.on = v))

const select = document.getElementById('song') as HTMLSelectElement
for (const name of Object.keys(SONGS)) select.append(new Option(name, name))
const status = document.getElementById('status')!

let timer: number | undefined
function stop() {
  if (timer) clearInterval(timer)
  timer = undefined
  silenceFun()
}

async function play() {
  stop()
  const ctx = unlockAudio()
  status.textContent = 'Loading…'
  await loadFun(['steelgtr', 'upright'])
  const s = SONGS[select.value]
  const A = s.chords.map(([root, quality]) => wholeBar({ root, quality }, 3))
  const base = withTime({ ...newSong(), form: ['A', 'A'], parts: { ...emptyParts(), A } }, '3/4')
  const song = { ...base, bpm: 110, key: { tonic: s.tonic, mode: s.mode }, styles: { frame: 'polska' as const, A: 'polska' as const, B: 'polska' as const } }
  status.textContent = 'Playing (loops)'
  const sec = (ticks: number) => (ticks / PPQ) * (60 / song.bpm)
  // The notes of one loop, arranged anew each loop (the patterns are drawn again), in time order.
  // They are started a short window ahead, as the app's sequencer does: the sampler keeps a few
  // dozen voices and stops the oldest, so starting a whole loop at once would cut its first notes.
  type Ev = { lane: string; at: number; note: string | number; duration: number; velocity?: number }
  let events: Ev[] = []
  let next = 0
  let loopStart = 0
  let loopLen = 0
  const newLoop = (t: number) => {
    const a = arrange(song, { countIn: false, ending: false })
    loopLen = sec(a.totalTicks)
    loopStart = t
    events = Object.entries(a.fun)
      .filter(([lane]) => lane === 'steelgtr' || (withBass.on && lane === 'upright'))
      .flatMap(([lane, ns]) => ns.map((n) => ({ lane, at: sec(Number(n.at)), note: n.note, duration: sec(Number(n.duration ?? PPQ)), velocity: n.velocity })))
      .sort((x, y) => x.at - y.at)
    next = 0
  }
  newLoop(ctx.currentTime + 0.15)
  const tick = () => {
    const until = ctx.currentTime + 0.3
    while (true) {
      if (next >= events.length) newLoop(loopStart + loopLen)
      const e = events[next]
      if (!e || loopStart + e.at > until) break
      funInstrument(e.lane).start({ note: e.note, time: loopStart + e.at, duration: e.duration, velocity: e.velocity })
      next++
    }
  }
  tick()
  timer = window.setInterval(tick, 100)
}

document.getElementById('play')!.onclick = () => void play()
document.getElementById('stop')!.onclick = stop
