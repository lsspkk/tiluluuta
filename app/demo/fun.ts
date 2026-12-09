/**
 * Fun band listening bench (dev server only: /demo/fun.html; not in the app build).
 * The engine is in ./engine.ts, the styles in ./families/ (one file per family): add a family by
 * writing a file there and listing it in FAMILIES. Long texts sit behind the info buttons.
 * "Keep" marks are stored in this browser (localStorage) so the human can pick favourites.
 */
import { check, FORMS, isPlaying, mix, PROGRESSIONS, setTempo, setup, start, stop, type Family, type Variant } from './engine'
import { DISKO } from './families/disko'
import { EURO } from './families/euro'
import { KPOP } from './families/kpop'

const FAMILIES: Family[] = [KPOP, DISKO, EURO]
check(FAMILIES)

const KEEP_KEY = 'tiluluuta-demo-keep'
const LAST_KEY = 'tiluluuta-demo-last'

/** The last selection, so a reload opens where the human left off. */
interface Last { family: string; variant: string; form: string; progression: string; bpm: number; muted: string[]; pumpOn: boolean; longKick: boolean }
const last: Partial<Last> = JSON.parse(localStorage.getItem(LAST_KEY) ?? '{}')
const lastFamily = FAMILIES.find((f) => f.id === last.family) ?? FAMILIES[0]
const lastVariant = lastFamily.variants.find((v) => v.id === last.variant) ?? lastFamily.variants[0]
mix.muted = new Set(last.muted ?? [])
mix.pumpOn = last.pumpOn ?? true
mix.longKick = last.longKick ?? !!lastVariant.longKick

const state = {
  family: lastFamily,
  variant: lastVariant,
  form: last.form && last.form in FORMS ? last.form : 'chorus',
  progression: PROGRESSIONS.find((p) => p.id === last.progression) ?? PROGRESSIONS[0],
  bpm: last.bpm ?? lastVariant.bpm,
  info: null as string | null, // id of the open info text
  keep: new Set<string>(JSON.parse(localStorage.getItem(KEEP_KEY) ?? '[]') as string[]),
  where: '',
}

// Lucide icons (ISC licence), inlined: info, star, play, square, minus, plus.
const icon = (paths: string, fill = 'none') =>
  `<svg width="20" height="20" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`
const I = {
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  star: '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/>',
  play: '<polygon points="6 3 20 12 6 21 6 3"/>',
  stop: '<rect width="14" height="14" x="5" y="5" rx="2"/>',
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
}

const $ = (id: string) => document.getElementById(id)!
const keyOf = (f: Family, v: Variant) => `${f.id}/${v.id}`
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&${{ '&': 'amp', '<': 'lt', '>': 'gt', '"': 'quot' }[c]};`)

async function play() {
  if (!isPlaying()) $('where').textContent = 'loading sounds…'
  await setup((s) => ($('where').textContent = s))
  await start(state.variant, state.form, state.progression, state.bpm, (bar, section) => {
    state.where = `${bar + 1}/${FORMS[state.form].length} ${section}`
    $('where').textContent = state.where
  })
  render()
}
const restart = () => (isPlaying() ? void play() : render())

function chooseVariant(f: Family, v: Variant) {
  state.family = f
  state.variant = v
  state.bpm = v.bpm
  mix.longKick = !!v.longKick
  restart()
}

function save() {
  const l: Last = {
    family: state.family.id, variant: state.variant.id, form: state.form, progression: state.progression.id,
    bpm: state.bpm, muted: [...mix.muted], pumpOn: mix.pumpOn, longKick: mix.longKick,
  }
  localStorage.setItem(LAST_KEY, JSON.stringify(l))
}

function render() {
  save()
  const playing = isPlaying()
  $('play').innerHTML = icon(playing ? I.stop : I.play, 'currentColor')
  $('play').setAttribute('aria-label', playing ? 'Stop' : 'Play')
  $('now').textContent = `${state.family.name} · ${state.variant.name}`
  $('bpm').textContent = String(state.bpm)
  if (!playing) $('where').textContent = ''

  $('families').innerHTML = FAMILIES.map(
    (f) => `<button class="chip ${f === state.family ? 'on' : ''}" data-family="${f.id}">${esc(f.name)} <small>${f.variants.length}</small></button>`,
  ).join('') + `<button class="icon ${state.info === 'family' ? 'on' : ''}" data-info="family" aria-label="About this family">${icon(I.info)}</button>`
  $('family-info').hidden = state.info !== 'family'
  $('family-info').textContent = state.family.info

  $('variants').innerHTML = state.family.variants
    .map((v) => {
      const k = keyOf(state.family, v)
      return `<li class="${v === state.variant ? 'on' : ''}">
        <button class="pick" data-variant="${v.id}">${esc(v.name)} <small>${v.bpm}</small></button>
        <button class="icon ${state.info === k ? 'on' : ''}" data-info="${k}" aria-label="About ${esc(v.name)}">${icon(I.info)}</button>
        <button class="icon keep ${state.keep.has(k) ? 'kept' : ''}" data-keep="${k}" aria-label="Keep ${esc(v.name)}">${icon(I.star, state.keep.has(k) ? 'currentColor' : 'none')}</button>
        ${state.info === k ? `<p class="info">${esc(v.info)}</p>` : ''}
      </li>`
    })
    .join('')

  const seg = (attr: string, items: [string, string][], on: string) =>
    items.map(([id, label]) => `<button class="${id === on ? 'on' : ''}" data-${attr}="${id}">${label}</button>`).join('')
  $('forms').innerHTML = seg('form', [['verse', 'Verse'], ['chorus', 'Chorus'], ['song', 'Song']], state.form)
  $('progs').innerHTML = seg('prog', PROGRESSIONS.map((p) => [p.id, p.name]), state.progression.id)
  $('toggles').innerHTML =
    ['drums', 'bass', 'chords'].map((g) => `<button class="${mix.muted.has(g) ? 'off' : 'on'}" data-mute="${g}">${g}</button>`).join('') +
    `<button class="${mix.pumpOn ? 'on' : 'off'}" data-toggle="pump">pump</button>` +
    `<button class="${mix.longKick ? 'on' : 'off'}" data-toggle="kick">long kick</button>`
  $('kept').textContent = state.keep.size ? [...state.keep].join(', ') : 'none yet: tap the star'
}

document.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest('button')
  if (!b) return
  const d = b.dataset
  if (b.id === 'play') return void (isPlaying() ? (stop(), render()) : play())
  if (b.id === 'slower' || b.id === 'faster') {
    state.bpm = Math.min(190, Math.max(70, state.bpm + (b.id === 'faster' ? 2 : -2)))
    setTempo(state.bpm)
    return render()
  }
  if (b.id === 'page-info') return void ($('page-help').hidden = !$('page-help').hidden)
  if (d.family) {
    const f = FAMILIES.find((x) => x.id === d.family)!
    if (f !== state.family) chooseVariant(f, f.variants[0])
    return
  }
  if (d.variant) return chooseVariant(state.family, state.family.variants.find((x) => x.id === d.variant)!)
  if (d.info) { state.info = state.info === d.info ? null : d.info; return render() }
  if (d.keep) {
    if (state.keep.has(d.keep)) state.keep.delete(d.keep)
    else state.keep.add(d.keep)
    localStorage.setItem(KEEP_KEY, JSON.stringify([...state.keep]))
    return render()
  }
  if (d.form) { state.form = d.form; return restart() }
  if (d.prog) { state.progression = PROGRESSIONS.find((p) => p.id === d.prog)!; return restart() }
  if (d.mute) {
    if (mix.muted.has(d.mute)) mix.muted.delete(d.mute)
    else mix.muted.add(d.mute)
    return render()
  }
  if (d.toggle === 'pump') { mix.pumpOn = !mix.pumpOn; return render() }
  if (d.toggle === 'kick') { mix.longKick = !mix.longKick; return render() }
})

$('page-info').innerHTML = icon(I.info)
$('slower').innerHTML = icon(I.minus)
$('faster').innerHTML = icon(I.plus)
render()
