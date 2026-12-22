/**
 * The listening room (dev server only: /listen.html, never built). One page, a tab per topic
 * (topics/index.ts): pick a style and a test song (pills), a version (cards: tap plays it from the
 * top), play it in a loop, roll other draws of its variations and mark them good or bad, change
 * the topic's controls while it plays, save two settings as A and B, star the best version, write
 * what you heard, and copy the JSON for Claude. Since Task 156: styles waiting for the ear first,
 * a panel with the style's tasks and history (panel.ts, tasks.ts), notes and Combine per draw
 * (drawNotes.ts), short songs and Next song, three columns on a wide screen.
 * docs/audio/listening-room.md.
 */
import { FUN_STYLES } from '../lib/styles/fun'
import { STYLES, beatsOf, type StyleId } from '../lib/styles/styles'
import { emptyBar, emptyParts, newSong, withTime, PART_LABELS, type PartId, type Song } from '../lib/song/song'
import type { PickInfo } from '../lib/audio/arrange'
import { controlSet, type ControlSet } from './controls'
import { barNow, isPlaying, lanesOf, onArrange, picksOf, playLoop, rearrange, seedOf, setSeed, setVary, stopLoop, switchAtBar } from './loop'
import { barChords, SONGS, type TestBar } from './songs'
import { candidatesOf, chooseVersion, versionOf, versionsOf } from './versions'
import { combineOf, noteOf, notesOf, showNoteBox } from './drawNotes'
import { showPanel } from './panel'
import { applyMix, mixReport, showMixer } from './mixer'
import { toTest } from './tasks'
import type { Topic } from './topic'
import { TOPICS } from './topics'

type Values = Record<string, number | boolean>

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
const tabs = $('tabs')
const howTo = $('howTo')
const stylesBox = $('styles')
const songsBox = $('songs')
const versionsBox = $('versions')
const formBox = $('form')
const picksBox = $('picks')
const bpmInput = $<HTMLInputElement>('bpm')
const bpmOut = $('bpmOut')
const status = $('status')
const notes = $<HTMLTextAreaElement>('notes')
const out = $('values')
const drawsBox = $('draws')
const abRow = $('abRow')
const panelBox = $('panel')
const drawNoteBox = $('drawNote')

let topic: Topic = TOPICS[0]
let ui: ControlSet
/** The room's selections, kept on the device so a reload keeps them: style, song, each style's version, the draw. */
const STATE_KEY = 'tiluluuta.listen.state'
const saved: { style?: string; song?: string; versions?: Record<string, string>; seed?: number } = JSON.parse(localStorage.getItem(STATE_KEY) ?? '{}')
const chosenVersions: Record<string, string> = saved.versions ?? {}
for (const [id, v] of Object.entries(chosenVersions)) if (versionsOf(id as StyleId).some((x) => x.id === v)) chooseVersion(id as StyleId, v)
let styleId: StyleId = STYLES.some((s) => s.id === saved.style) ? (saved.style as StyleId) : STYLES[0].id
let songName = saved.song && saved.song in SONGS ? saved.song : Object.keys(SONGS)[0]
setSeed(saved.seed ?? 0)
function saveState() {
  localStorage.setItem(STATE_KEY, JSON.stringify({ style: styleId, song: songName, versions: chosenVersions, seed: seedOf() }))
}
/** The values in the code when the page loaded, per topic and key: the JSON's "changed" is measured from them. */
const codeValues: Record<string, Values> = {}
const kept: Record<'A' | 'B', Values | undefined> = { A: undefined, B: undefined }
/** The version kept with A and B (Task 137). */
const keptVersion: Record<'A' | 'B', string | undefined> = { A: undefined, B: undefined }
/** Patterns the user dropped from the per-bar list: "style version lane id" → the entry. */
const dropped = new Map<string, { style: string; version: string; part: string; lane: string; id: string }>()
/** A draw of the variations heard and judged (Roll, Good / Bad), kept on the device. */
interface Draw { style: string; version: string; song: string; seed: number; verdict: 'good' | 'bad'; picks: string[] }
const DRAWS_KEY = 'tiluluuta.listen.draws'
const draws: Draw[] = JSON.parse(localStorage.getItem(DRAWS_KEY) ?? '[]')
/** Which of A and B is heard now, if any. */
let hearing: 'A' | 'B' | null = null
/** The starred version per style, kept on the device. */
const BEST_KEY = 'tiluluuta.listen.best'
const best: Record<string, string> = JSON.parse(localStorage.getItem(BEST_KEY) ?? '{}')
let wait: number | undefined

const notesKey = () => `tiluluuta.listen.notes.${topic.id}`
const bpmOf = (id: StyleId) => FUN_STYLES.find((s) => s.id === id)?.bpm ?? 100

/** A row of pills, one on; tapping one calls `pick`. */
function pills(box: HTMLElement, items: [string, string, string?][], on: string, pick: (value: string) => void) {
  box.replaceChildren(
    ...items.map(([value, text, badge]) => {
      const b = document.createElement('button')
      b.type = 'button'
      b.className = 'pill' + (value === on ? ' on' : '')
      b.textContent = text
      if (text !== value) b.title = value
      if (badge) {
        const span = document.createElement('span')
        span.className = 'badge'
        span.textContent = badge
        b.append(span)
      }
      b.onclick = () => pick(value)
      return b
    }),
  )
}

function song(): Song {
  const time = STYLES.find((s) => s.id === styleId)?.time ?? '4/4'
  const t = SONGS[songName]
  const meter = beatsOf(time)
  const bars = (cs: TestBar[]) => cs.map((b) => {
    const bar = emptyBar(meter)
    for (const { beat, chord: [root, quality, bass] } of barChords(b, meter)) bar[beat] = bass == null ? { root, quality } : { root, quality, bass }
    return bar
  })
  // A demo song plays the whole form; the others loop A B (or A twice).
  const form: PartId[] = t.intro ? ['intro', 'A', 'B', 'A', 'loppu'] : t.B ? ['A', 'B'] : ['A', 'A']
  const parts = { ...emptyParts(), A: bars(t.A), B: t.B ? bars(t.B) : [], intro: t.intro ? bars(t.intro) : [], loppu: t.end ? bars(t.end) : [] }
  const base = withTime({ ...newSong(), form, parts }, time)
  return { ...base, bpm: Number(bpmInput.value), key: { tonic: t.tonic, mode: t.mode }, styles: { frame: styleId, A: styleId, B: styleId } }
}

function changes(): Record<string, [unknown, unknown]> {
  const code = codeValues[topic.id] ?? {}
  const now = ui.snapshot()
  return Object.fromEntries(Object.entries(now).filter(([k, v]) => k in code && code[k] !== v).map(([k, v]) => [k, [code[k], v]]))
}

function showValues() {
  const report = {
    topic: topic.id,
    date: new Date().toISOString().slice(0, 16),
    style: styleId,
    version: versionOf(styleId),
    seed: seedOf(),
    song: songName,
    bpm: Number(bpmInput.value),
    heard: notes.value.trim(),
    best,
    liked: draws.filter((d) => d.style === styleId && d.verdict === 'good'),
    rolled: heard[heardKey()] ?? [],
    mix: mixReport(styleId),
    noted: notesOf(styleId).filter((n) => !n.combine || n.tags.length || n.note.trim()),
    combine: (() => {
      const c = combineOf(styleId)
      return c.draws.length ? { draws: c.draws, how: c.how } : undefined
    })(),
    changed: changes(),
    kept: { A: kept.A && { ...kept.A, version: keptVersion.A }, B: kept.B && { ...kept.B, version: keptVersion.B } },
    dropped: [...dropped.values()],
    values: topic.values?.(),
  }
  out.textContent = JSON.stringify(report, null, 1)
}

/** Every draw rolled, per style, version and song, in the order rolled: so one can go back to it. */
const HEARD_KEY = 'tiluluuta.listen.heard'
const heard: Record<string, number[]> = JSON.parse(localStorage.getItem(HEARD_KEY) ?? '{}')
const heardKey = () => `${styleId}|${versionOf(styleId)}|${songName}`

/**
 * The draws of this style, version and song as numbered pills: #0 is the app's, then each roll in
 * order; a heart on the ones liked. Roll, and a heart for the draw playing.
 */
function showDraws() {
  showDrawPills()
  showNoteBox(drawNoteBox, { style: styleId, version: versionOf(styleId), song: songName, seed: seedOf() }, playedPicks, () => { showDrawPills(); showValues() })
}

/** The draw pills, Roll and the heart (redrawn as notes change, the note box left alone so typing keeps its place). */
function showDrawPills() {
  const version = versionOf(styleId)
  const liked = new Set(draws.filter((d) => d.style === styleId && d.version === version && d.song === songName && d.verdict === 'good').map((d) => d.seed))
  const seeds = [0, ...(heard[heardKey()] ?? [])]
  if (!seeds.includes(seedOf())) seeds.push(seedOf())
  const items = seeds.map((n) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'pill' + (n === seedOf() ? ' on' : '')
    const note = noteOf({ style: styleId, version, song: songName, seed: n })
    const marks = `${liked.has(n) ? ' ♥' : ''}${note && (note.tags.length || note.note.trim()) ? ' ✎' : ''}${note?.combine ? ' ⊕' : ''}`
    b.textContent = `#${n}${n === 0 ? ' the app' : ''}${marks}`
    b.title = n === 0 ? 'The variations the app plays' : `Roll #${n}: tap to hear it again`
    b.onclick = () => useSeed(n)
    return b
  })
  const roll = document.createElement('button')
  roll.type = 'button'
  roll.className = 'btn'
  roll.textContent = 'Roll new variations'
  roll.onclick = () => {
    const list = (heard[heardKey()] ??= [])
    const n = Math.max(0, ...list) + 1
    list.push(n)
    localStorage.setItem(HEARD_KEY, JSON.stringify(heard))
    useSeed(n)
    status.textContent = `Roll #${n}: the same ${version} grooves, other variations in other bars${isPlaying() ? ', from the next bar' : ''}. Tap #0 to go back to the app's.`
  }
  const heart = document.createElement('button')
  heart.type = 'button'
  heart.className = 'verdict good'
  const on = liked.has(seedOf())
  heart.setAttribute('aria-pressed', String(on))
  heart.textContent = on ? `♥ #${seedOf()} liked` : `♡ Like #${seedOf()}`
  heart.onclick = () => judge('good')
  drawsBox.replaceChildren(...items, roll, heart)
}

/** The patterns the draw playing plays, bar by bar, once each. */
const playedPicks = () => [...new Set(picksOf(song()).map((p) => `${p.bar + 1} ${p.part} ${p.lane}:${p.id}`))]

/** Plays another draw of the variations, from the next bar line. */
function useSeed(n: number) {
  setSeed(n)
  saveState()
  if (isPlaying()) rearrange(true)
  else showPicks()
  showDraws()
  showValues()
}

/** Likes the draw playing (tap again to clear), with the patterns it played bar by bar. */
function judge(kind: 'good' | 'bad') {
  const version = versionOf(styleId)
  const at = draws.findIndex((d) => d.style === styleId && d.version === version && d.song === songName && d.seed === seedOf())
  const was = at >= 0 ? draws[at].verdict : null
  if (at >= 0) draws.splice(at, 1)
  if (was !== kind) {
    draws.push({ style: styleId, version, song: songName, seed: seedOf(), verdict: kind, picks: playedPicks() })
  }
  localStorage.setItem(DRAWS_KEY, JSON.stringify(draws))
  showDraws()
  showValues()
}

/** The two settings slots: tap to hear, "save" to store the controls as they are now. */
function showSlots() {
  abRow.replaceChildren(
    ...(['A', 'B'] as const).map((ab) => {
      const slot = document.createElement('span')
      slot.className = 'slot'
      const hear = document.createElement('button')
      hear.type = 'button'
      hear.className = 'pill' + (hearing === ab ? ' on' : '')
      hear.textContent = kept[ab] ? `${ab}${keptVersion[ab] && keptVersion[ab] !== 'code' ? ` (${keptVersion[ab]})` : ''}` : `${ab} · empty`
      hear.disabled = !kept[ab]
      hear.onclick = () => hearSlot(ab)
      const save = document.createElement('button')
      save.type = 'button'
      save.className = 'save'
      save.textContent = 'save'
      save.onclick = () => {
        kept[ab] = ui.snapshot()
        keptVersion[ab] = versionOf(styleId)
        hearing = ab
        showSlots()
        showValues()
      }
      slot.append(hear, save)
      return slot
    }),
    (() => {
      const reset = document.createElement('button')
      reset.type = 'button'
      reset.className = 'btn'
      reset.textContent = 'Reset to code'
      reset.onclick = () => {
        ui.apply(codeValues[topic.id] ?? {})
        hearing = null
        showSlots()
        status.textContent = 'Back to the values in the code.'
      }
      return reset
    })(),
  )
}

function hearSlot(ab: 'A' | 'B') {
  const k = kept[ab]
  if (!k) return
  ui.apply(k)
  const v = keptVersion[ab]
  if (v && v !== versionOf(styleId)) {
    chooseVersion(styleId, v)
    showVersions()
    void switchAtBar()
  }
  hearing = ab
  showSlots()
}

/** A change: shown at once, heard after the input rests for 0.15 s (a dragged slider does not cut every note). */
function changed() {
  showValues()
  clearTimeout(wait)
  wait = window.setTimeout(rearrange, 150)
}

function buildControls() {
  showMixer($('mixer'), styleId, lanesOf(song()), showValues)
  applyMix(styleId)
  const root = $('controls')
  root.replaceChildren()
  ui = controlSet(root, changed)
  topic.controls(ui, lanesOf(song()))
  const code = (codeValues[topic.id] ??= {})
  for (const [k, v] of Object.entries(ui.snapshot())) if (!(k in code)) code[k] = v
  $('tricks').hidden = !ui.hasTricks()
  // A / B compares control settings: no use in a topic without controls.
  $('abBox').hidden = Object.keys(ui.snapshot()).length === 0
  showSlots()
  showValues()
}

function showStyles() {
  const offered = STYLES.filter((s) => !topic.styles || topic.styles.includes(s.id))
  // The styles waiting for the ear first (Task 156).
  const waiting = new Set(offered.filter((s) => toTest(s.id, s.name, s.history)).map((s) => s.id))
  const styles = [...offered.filter((s) => waiting.has(s.id)), ...offered.filter((s) => !waiting.has(s.id))]
  if (!styles.some((s) => s.id === styleId)) styleId = styles[0].id
  pills(stylesBox, styles.map((s) => [s.id, `${s.name}${s.time === '4/4' ? '' : ` ${s.time}`}`, waiting.has(s.id) ? 'test me' : undefined]), styleId, (id) => {
    styleId = id as StyleId
    saveState()
    setBpm(bpmOf(styleId))
    showStyles()
    showStylePanel()
    showVersions()
    buildControls()
    showPicks()
    showDraws()
    if (isPlaying()) void play()
  })
}

/** The panel of the chosen style: its tasks, what to listen for, its history. */
function showStylePanel() {
  const def = STYLES.find((s) => s.id === styleId)
  if (def) showPanel(panelBox, def, candidatesOf(styleId))
}

/** The topic's songs, in order. */
const songsOfTopic = () => Object.keys(SONGS).filter((n) => !topic.songs || topic.songs.includes(n))

function pickSong(n: string) {
  songName = n
  saveState()
  showSongs()
  showValues()
  showPicks()
  showDraws()
  if (isPlaying()) void play()
}

function showSongs() {
  const names = songsOfTopic()
  if (!names.includes(songName)) songName = names[0]
  // Short names on the pills (the user: "just title or something short"): the part before the colon; the whole on hover.
  pills(songsBox, names.map((n) => [n, n.split(':')[0]]), songName, pickSong)
  showForm()
}

/** The version cards: tap plays it from the top; the star marks the style's best. */
function showVersions() {
  const now = versionOf(styleId)
  versionsBox.replaceChildren(
    ...versionsOf(styleId).map((v) => {
      const card = document.createElement('div')
      card.className = 'card' + (v.id === now ? ' on' : '')
      card.role = 'button'
      card.tabIndex = 0
      const name = document.createElement('b')
      name.textContent = v.name
      const about = document.createElement('small')
      about.textContent = v.about
      const star = document.createElement('button')
      star.type = 'button'
      star.className = 'star' + (best[styleId] === v.id ? ' on' : '')
      star.textContent = best[styleId] === v.id ? '★' : '☆'
      star.title = 'The best version of this style'
      star.onclick = (e) => {
        e.stopPropagation()
        if (best[styleId] === v.id) delete best[styleId]
        else best[styleId] = v.id
        localStorage.setItem(BEST_KEY, JSON.stringify(best))
        showVersions()
        showValues()
      }
      card.onclick = () => useVersion(v.id)
      card.append(name, about, star)
      return card
    }),
  )
}

/** The form strip: the song's parts, the one playing lit. */
let formParts: { part: PartId; from: number; to: number; el: HTMLElement }[] = []
function showForm() {
  const s = song()
  let bar = 0
  formParts = s.form.map((part) => {
    const el = document.createElement('span')
    el.className = 'part'
    const len = s.parts[part].length
    el.textContent = `${PART_LABELS[part]} · ${len}`
    const p = { part, from: bar, to: bar + len, el }
    bar += len
    return p
  })
  formBox.replaceChildren(...formParts.map((p) => p.el))
}
function lightForm() {
  const bar = barNow()
  for (const p of formParts) p.el.classList.toggle('now', bar !== null && bar >= p.from && bar < p.to)
  requestAnimationFrame(lightForm)
}

/** Why a pattern was picked, in a few words, and in full when opened (topics with rules). */
function whyLine(p: PickInfo): HTMLElement {
  const HOW = { repeat: 'repeats', only: 'the only one that fits', always: 'always plays here (weight 9)', drawn: 'drawn' }
  const box = document.createElement('details')
  box.className = 'why'
  const line = document.createElement('summary')
  const name = document.createElement('b')
  name.textContent = `${p.lane}: ${p.id}`
  line.append(name, ` ${HOW[p.why.how]}, over ${p.over}`)
  const list = document.createElement('ul')
  const row = (text: string) => list.append(Object.assign(document.createElement('li'), { textContent: text }))
  if (p.why.among.length > 1) row(`Could play: ${p.why.among.map((a) => `${a.id} ${Math.round(a.share * 100)} %`).join(', ')}`)
  for (const o of p.why.out) row(`Left out: ${o.id}, ${o.why}`)
  if (!list.children.length) row('It has no alternatives here.')
  box.append(line, list)
  return box
}

/** The per-bar list: which pattern each lane with alternatives played, with Drop. */
function showPicks(list: PickInfo[] = picksOf(song())) {
  const version = versionOf(styleId)
  const byBar = new Map<number, PickInfo[]>()
  for (const p of list) byBar.set(p.bar, [...(byBar.get(p.bar) ?? []), p])
  const rows: HTMLElement[] = []
  for (const [bar, ps] of byBar) {
    const div = document.createElement('div')
    div.className = 'bar'
    const head = document.createElement('b')
    head.textContent = `Bar ${bar + 1} (${ps[0].part}) `
    div.append(head)
    // A pattern picked for a span crossing bars shows once per bar it was drawn in.
    const seen = new Set<string>()
    for (const p of ps) {
      const key = `${styleId} ${version} ${p.lane} ${p.id}`
      if (seen.has(`${p.lane} ${p.id}`)) continue
      seen.add(`${p.lane} ${p.id}`)
      if (topic.rules) {
        div.append(whyLine(p))
        continue
      }
      const b = document.createElement('button')
      b.className = 'pick' + (dropped.has(key) ? ' dropped' : '')
      b.textContent = `${p.lane}: ${p.id} (${p.weight})`
      b.title = 'Drop: add this pattern to the JSON\'s "dropped"'
      b.onclick = () => {
        if (dropped.has(key)) dropped.delete(key)
        else dropped.set(key, { style: styleId, version, part: p.part, lane: p.lane, id: p.id })
        showPicks(list)
        showValues()
      }
      div.append(b)
    }
    rows.push(div)
  }
  picksBox.replaceChildren(...rows)
}

function setBpm(bpm: number) {
  bpmInput.value = String(bpm)
  bpmOut.textContent = String(bpm)
}

function openTopic(id: string) {
  stopLoop()
  topic = TOPICS.find((t) => t.id === id) ?? TOPICS[0]
  for (const b of tabs.querySelectorAll('button')) b.classList.toggle('on', b.dataset.id === topic.id)
  howTo.textContent = topic.howTo
  $('rules').replaceChildren(...(topic.rules ?? []).map((text) => Object.assign(document.createElement('li'), { textContent: text })))
  $('rulesBox').hidden = !topic.rules
  $<HTMLDetailsElement>('picksList').open = !!topic.rules
  showStyles()
  showStylePanel()
  showSongs()
  setBpm(bpmOf(styleId))
  showVersions()
  notes.value = localStorage.getItem(notesKey()) ?? ''
  kept.A = kept.B = undefined
  hearing = null
  status.textContent = ''
  buildControls()
  showPicks()
  showDraws()
}

/** This version of the chosen style: playing, it takes over at the next bar line and the song goes on; stopped, it starts. */
function useVersion(v: string) {
  chooseVersion(styleId, v)
  chosenVersions[styleId] = v
  saveState()
  showVersions()
  showDraws()
  showValues()
  if (!isPlaying()) return void play()
  void switchAtBar().then(() => (status.textContent = `Playing ${v}: it took over at the next bar line, the song goes on.`))
}

async function play() {
  status.textContent = 'Loading…'
  await playLoop(song(), (lane) => topic.plays?.(lane) ?? true)
  status.textContent = `Playing ${versionOf(styleId)} (loops). A control change is heard within half a second.`
}

for (const t of TOPICS) {
  const b = document.createElement('button')
  b.type = 'button'
  b.className = 'pill'
  b.textContent = t.title
  b.dataset.id = t.id
  b.onclick = () => { location.hash = t.id }
  tabs.append(b)
}
window.onhashchange = () => openTopic(location.hash.slice(1))

onArrange((list) => showPicks(list))
bpmInput.oninput = () => { bpmOut.textContent = bpmInput.value; showValues() }
bpmInput.onchange = () => { if (isPlaying()) void play() }
notes.oninput = () => { localStorage.setItem(notesKey(), notes.value); showValues() }
$('play').onclick = () => void play()
$('stop').onclick = () => { stopLoop(); status.textContent = '' }
$('nextSong').onclick = () => {
  const names = songsOfTopic()
  pickSong(names[(names.indexOf(songName) + 1) % names.length])
  status.textContent = `Song: ${songName}${isPlaying() ? '' : ' (press Play)'}`
}
$('vary').onclick = () => {
  const on = $('vary').getAttribute('aria-pressed') !== 'true'
  $('vary').setAttribute('aria-pressed', String(on))
  setVary(on)
}
$('allOff').onclick = () => ui.allTricks(false)
$('allOn').onclick = () => ui.allTricks(true)
$('copy').onclick = () => {
  void navigator.clipboard?.writeText(out.textContent ?? '').then(() => (status.textContent = 'JSON copied: paste it to Claude.'))
}

openTopic(location.hash.slice(1))
requestAnimationFrame(lightForm)
