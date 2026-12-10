/**
 * Old band A/B bench (Task 65; dev server only: /demo/band.html, not in the app build).
 * Two copies of the acoustic band, raw and processed (scripts/render-band-sounds.py writes both
 * into ./band-sounds/), are loaded side by side with the app's own presets, volumes and arranger;
 * the sequencer's tracks forward each note to the chosen set, so A and B switch while playing.
 * The master compressor (lib/audio/masterBus.ts) can be switched on and off live too.
 */
import { Instrument, Sampler, Sequencer } from 'smplr'
import type { SequencerNote } from 'smplr'
import { arrange, PPQ } from '../src/lib/audio/arrange'
import { bassPreset } from '../src/lib/audio/doubleBass'
import { masterBus } from '../src/lib/audio/masterBus'
import { volumeFor } from '../src/lib/audio/mix'
import { pianoPreset } from '../src/lib/audio/piano'
import { noteRange, SOUNDS, soundsUrl } from '../src/lib/audio/sounds'
import type { Song } from '../src/lib/song/song'
import { newSong, wholeBar, withTime } from '../src/lib/song/song'
import type { StyleDef } from '../src/lib/styles/styles'
import { familyOf, STYLES } from '../src/lib/styles/styles'
import type { Chord, Quality } from '../src/lib/theory/chords'

type SetId = 'raw' | 'processed'
type Role = 'piano' | 'bass' | 'drums'
interface Note { note: string | number; time?: number; duration?: number; velocity?: number }
interface Player { start: (e: Note) => unknown; stop: () => void; output: { volume: number } }
type BandSet = Record<Role, Player> & { ready: Promise<unknown> }

const LAST = 'tiluluuta-demo-band'
const saved = JSON.parse(localStorage.getItem(LAST) ?? '{}') as Partial<{ set: SetId; master: boolean; style: string; prog: number; bpm: number }>

const STYLE_LIST: StyleDef[] = STYLES.filter((s) => familyOf(s) !== 'dancepop')
const c = (root: number, quality: Quality = 'maj'): Chord => ({ root, quality })
const PROGRESSIONS: { name: string; A: Chord[]; B: Chord[] }[] = [
  { name: 'C Am F G', A: [c(0), c(9, 'min'), c(5), c(7)], B: [c(5), c(7), c(0), c(9, 'min')] },
  { name: 'Am F C G', A: [c(9, 'min'), c(5), c(0), c(7)], B: [c(2, 'min'), c(7), c(0), c(4, '7')] },
  { name: 'G Em C D7', A: [c(7), c(4, 'min'), c(0), c(2, '7')], B: [c(0), c(2, '7'), c(7), c(7)] },
]

const state = {
  set: saved.set ?? ('raw' as SetId),
  master: saved.master ?? true,
  style: STYLE_LIST.find((s) => s.id === saved.style) ?? STYLE_LIST[0],
  prog: PROGRESSIONS[saved.prog ?? 0] ?? PROGRESSIONS[0],
  bpm: saved.bpm ?? 100,
  solo: null as Role | null,
}

// ---------- sound ----------

const ctx = new AudioContext({ latencyHint: 'playback' })
const busIn = masterBus(ctx)
/** Both sets play into this; it goes through the master bus or straight out. */
const pre = ctx.createGain()
function route() {
  pre.disconnect()
  pre.connect(state.master ? busIn : ctx.destination)
}
route()

const AB = `${import.meta.env.BASE_URL}demo/band-sounds/`

function loadSet(set: SetId): BandSet {
  const base = `${AB}${set}/`
  const PianoAt = Instrument<object>((_c, _o, smplr) => smplr.loadInstrument({ ...pianoPreset(0.4), samples: { baseUrl: `${base}piano/`, formats: ['m4a'] } }))
  const BassAt = Instrument<object>((_c, _o, smplr) =>
    fetch(`${soundsUrl('bass')}${SOUNDS.bass.sfz}`)
      .then((r) => r.text())
      .then((sfz) =>
        smplr.loadInstrument(
          { ...bassPreset(sfz), samples: { baseUrl: `${base}bass/`, formats: ['m4a'] } },
          { notesToLoad: { notes: noteRange(SOUNDS.bass), fallback: 'nearest' } },
        ),
      ),
  )
  const piano = PianoAt(ctx, { destination: pre, volume: volumeFor('piano'), maxVoices: 32 })
  const bass = BassAt(ctx, { destination: pre, volume: volumeFor('bass'), maxVoices: 8 })
  const buffers = Object.fromEntries(Object.entries(SOUNDS.drums as Record<string, string>).map(([name, file]) => [name, `${base}drums/${file}`]))
  const drums = Sampler(ctx, { buffers, destination: pre, volume: volumeFor('drums'), maxVoices: 24 })
  return { piano, bass, drums, ready: Promise.all([piano.ready, bass.ready, drums.ready]) } as unknown as BandSet
}

let sets: Record<SetId, BandSet> | null = null
let seq: ReturnType<typeof Sequencer> | null = null

/** A track instrument that plays each note on the chosen set (and only the solo role, if any). */
const forward = (role: Role) => ({
  start: (e: Note) => {
    if (!sets || (state.solo && state.solo !== role)) return
    return sets[state.set][role].start(e)
  },
})

function song(): Song {
  const base = withTime(newSong(), state.style.time)
  const meter = base.meter ?? 4
  const parts = { ...base.parts, A: state.prog.A.map((ch) => wholeBar(ch, meter)), B: state.prog.B.map((ch) => wholeBar(ch, meter)) }
  const id = state.style.id
  return { ...base, parts, form: ['A', 'B'], styles: { frame: id, A: id, B: id }, bpm: state.bpm }
}

async function play() {
  stop()
  void ctx.resume()
  $('where').textContent = 'loading both sets…'
  sets ??= { raw: loadSet('raw'), processed: loadSet('processed') }
  await Promise.all([sets.raw.ready, sets.processed.ready])
  const a = arrange(song(), { countIn: false })
  const s = Sequencer(ctx, { bpm: state.bpm, ppq: PPQ, timeSignature: a.meter, loop: true, loopEnd: a.totalTicks, lookaheadMs: 500, intervalMs: 25 })
  const tracks: [Role, SequencerNote[]][] = [['drums', a.drums], ['bass', a.bass], ['piano', a.piano]]
  for (const [role, notes] of tracks) s.addTrack(forward(role), notes, { id: role })
  s.on('beat', (beat: number) => {
    $('where').textContent = `bar ${Math.floor((beat - 1) / a.meter) % a.bars.length + 1} / ${a.bars.length}`
  })
  seq = s
  s.start()
  render()
}

function stop() {
  seq?.stop()
  seq = null
  if (sets) for (const set of Object.values(sets)) for (const r of ['piano', 'bass', 'drums'] as Role[]) set[r].stop()
  $('where').textContent = ''
}

// ---------- page ----------

const $ = (id: string) => document.getElementById(id)!
const button = (label: string, on: boolean, data: string) => `<button class="${on ? 'on' : ''}" ${data}>${label}</button>`

function render() {
  localStorage.setItem(LAST, JSON.stringify({ set: state.set, master: state.master, style: state.style.id, prog: PROGRESSIONS.indexOf(state.prog), bpm: state.bpm }))
  $('play').textContent = seq ? 'Stop' : 'Play'
  $('bpm').textContent = String(state.bpm)
  $('sets').innerHTML =
    button('A<small>as now</small>', state.set === 'raw', 'data-set="raw"') + button('B<small>processed</small>', state.set === 'processed', 'data-set="processed"')
  $('master').innerHTML = button('On', state.master, 'data-master="on"') + button('Off', !state.master, 'data-master="off"')
  $('styles').innerHTML = STYLE_LIST.map((s) => button(`${s.name} <small>${s.time}</small>`, s === state.style, `data-style="${s.id}/${s.time}"`)).join('')
  $('progs').innerHTML = PROGRESSIONS.map((p, i) => button(p.name, p === state.prog, `data-prog="${i}"`)).join('')
  $('solo').innerHTML = button('All', !state.solo, 'data-solo=""') + (['drums', 'bass', 'piano'] as Role[]).map((r) => button(r, state.solo === r, `data-solo="${r}"`)).join('')
}

const restart = () => (seq ? void play() : render())

document.addEventListener('click', (e) => {
  const t = (e.target as HTMLElement).closest('button')
  if (!t) return
  const d = t.dataset
  if (t.id === 'play') return seq ? (stop(), render()) : void play()
  if (t.id === 'slower' || t.id === 'faster') {
    state.bpm = Math.max(40, Math.min(200, state.bpm + (t.id === 'faster' ? 5 : -5)))
    return restart()
  }
  if (d.set) state.set = d.set as SetId
  if (d.master) {
    state.master = d.master === 'on'
    route()
  }
  if (d.solo !== undefined) state.solo = (d.solo || null) as Role | null
  if (d.prog) {
    state.prog = PROGRESSIONS[Number(d.prog)]
    return restart()
  }
  if (d.style) {
    state.style = STYLE_LIST.find((s) => `${s.id}/${s.time}` === d.style) ?? state.style
    return restart()
  }
  render()
})

render()
