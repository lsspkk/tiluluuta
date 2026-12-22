import { it, vi } from 'vitest'
import { writeFileSync, readFileSync } from 'node:fs'
// @ts-ignore
import { JSDOM } from '/tmp/claude-1000/s/686635684409/scratchpad/jd/node_modules/jsdom/lib/api.js'
import { compile } from '@tailwindcss/node'
import { Scanner } from '@tailwindcss/oxide'
vi.mock('./lib/audio/tapSounds', () => ({ previewChord: () => {} }))
const S = '/tmp/claude-1000/s/686635684409/scratchpad'
const dom = new JSDOM('<!doctype html><body><div id="r"></div>', { url: 'http://localhost/', pretendToBeVisual: true })
const g: any = globalThis, w: any = dom.window
for (const k of ['window', 'document', 'localStorage', 'history', 'location', 'HTMLElement', 'Element', 'Node', 'Event', 'MouseEvent', 'KeyboardEvent', 'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame', 'HTMLInputElement']) Object.defineProperty(g, k, { value: k === 'window' ? w : w[k], configurable: true, writable: true })
const clip: string[] = []
Object.defineProperty(g, 'navigator', { value: { clipboard: { writeText: async (t: string) => void clip.push(t) }, userAgent: 'x' }, configurable: true })
w.matchMedia = g.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} })
g.ResizeObserver = w.ResizeObserver = class { cb; constructor(cb: any) { this.cb = cb } observe(el: any) { this.cb([{ contentRect: { width: 344 }, target: el }]) } disconnect() {} unobserve() {} }
Object.defineProperty(w.HTMLElement.prototype, 'clientWidth', { get: () => 344 }); w.HTMLElement.prototype.getBoundingClientRect = () => ({ width: 344, height: 40, left: 0, right: 344, top: 0, bottom: 40, x: 0, y: 0 })
w.HTMLElement.prototype.scrollIntoView = () => {}
g.IS_REACT_ACT_ENVIRONMENT = true
it('ui', async () => {
  try { await run() } catch (e) { writeFileSync(S + "/ui.log", outAll.join("\n") + "\n" + (e as Error).stack); throw e }
}, 30000)
const outAll: string[] = []
async function run() {
  const { act, createElement } = await import('react'); const { createRoot } = await import('react-dom/client')
  const { useSongStore: songs } = await import('./stores/songStore'); const { useNavStore: nav } = await import('./stores/navStore')
  const { barsText } = await import('./lib/song/area')
  const { Soinnut } = await import('./screens/Soinnut'); const { Laulut } = await import('./screens/Laulut'); const { Kappale } = await import('./screens/Kappale')
  const css = await compile(readFileSync('src/index.css', 'utf8'), { base: process.cwd() + '/src', onDependency() {} })
  const style = css.build(new Scanner({ sources: [{ base: process.cwd() + '/src', pattern: '**/*', negated: false }] }).scan()).replaceAll('./assets/fonts', 'file://' + process.cwd() + '/src/assets/fonts')
  const shot = (n: string) => writeFileSync(`${S}/ui-${n}.html`, `<!doctype html><meta charset=utf8><style>${style}</style><body>${document.getElementById('r')!.innerHTML}`)
  const out = outAll; const A = (p: any = 'A') => { const s = songs.getState(); const x = s.songs.find((q) => q.id === s.currentId)!; return barsText(x.parts[p as 'A'], null) }
  const log = (t: string) => out.push(`${t}: A ${A()} B ${A('B')}`)
  const btn = (t: string) => { const b = [...document.querySelectorAll('button')].filter((x) => (x.getAttribute('aria-label') ?? x.textContent) === t); if (!b.length) throw new Error('no button ' + t); return /^[A-H]$/.test(t) ? b.at(-1)! : b[0] }
  const click = async (el: Element) => act(async () => { el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true })) })
  const tap = async (...ts: string[]) => { for (const t of ts) { const b = btn(t); if (b.disabled) out.push('DISABLED ' + t); await click(b) } }
  const bar = (i: number) => document.querySelectorAll('.select-none.grid')[i].querySelector('button')!
  const root = createRoot(document.getElementById('r')!)
  await act(async () => { songs.getState().createSong(); root.render(createElement(Soinnut)) })
  await tap('C', 'A', 'F', 'G'); log('roots'); shot('roots')
  await tap('Sointulajit', '7'); log('G then 7'); await tap('C'); log('then C'); shot('kinds')
  await tap('Sama uudestaan'); log('repeat')
  await tap('Valitse tahteja'); await click(bar(1)); await click(bar(3)); shot('area'); await tap('Kopioi'); out.push('clip ' + clip.at(-1)); await tap('Liitä'); log('copy 2-4, paste at end')
  shot('pasted'); await tap('Peru'); log('undo')
  await click([...document.querySelectorAll('button')].find((b) => b.textContent === 'B')!); await tap('Liitä'); log('paste in B')
  await click(bar(0)); await tap('Poista'); log('remove B1'); await tap('Lopeta valitseminen')
  // long press
  await act(async () => { bar(0).dispatchEvent(Object.assign(new w.MouseEvent('pointerdown', { bubbles: true }), { isPrimary: true })); await new Promise((r) => setTimeout(r, 500)) })
  await click(bar(0)); out.push('long press: ' + document.querySelector('[role=status]')?.textContent + ' | still marked ' + bar(0).getAttribute('aria-pressed')); await tap('Lopeta valitseminen')
  await tap('Vaihda sävellaji'); shot('key'); await tap('Vaihda sävellaji'); await tap('Lisää', '/E'); log('bass E'); shot('more'); await tap('Soinnut'); await tap('Sävelet')
  // keyboard grid
  await act(async () => nav.setState({ sub: 'nappaimisto', screen: 'soinnut' }))
  const grid = document.querySelector('[role=grid]')!
  const key = async (k: string, o: any = {}) => act(async () => { grid.dispatchEvent(new w.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...o })) })
  const data: any = { t: '' }; const board = async (type: string) => act(async () => { grid.dispatchEvent(Object.assign(new w.Event(type, { bubbles: true, cancelable: true }), { clipboardData: { setData: (_: string, t: string) => (data.t = t), getData: () => data.t } })) })
  const cell = async (part: string, b: number, shift = false) => act(async () => { document.getElementById(`kg-${part}-${b}-0`)!.dispatchEvent(new w.MouseEvent('mousedown', { bubbles: true, shiftKey: shift })) })
  await cell('B', 0); await key('2'); await key('|'); await key('%'); log('kb: 2, |, %')
  await cell('A', 0); await key('ArrowRight', { shiftKey: true }); await key('ArrowRight', { shiftKey: true }); shot('grid'); await board('copy'); out.push('kb clip ' + data.t)
  await cell('B', 2); await board('paste'); log('kb paste B5')
  await cell('A', 1); await cell('A', 2, true); await board('cut'); log('kb cut A2-3'); await key('z', { ctrlKey: true }); log('kb undo')
  await key('a', { ctrlKey: true }); await key('Delete'); log('kb all, delete')
  await key('z', { ctrlKey: true })
  await act(async () => nav.setState({ sub: null })); await act(async () => root.render(createElement(Kappale))); shot('kappale')
  await act(async () => root.render(createElement(Laulut)))
  const { writeSongs } = await import('./lib/songFile/write'); const text = writeSongs(songs.getState().songs)
  const input: any = document.querySelector('input[type=file]')
  for (const t of [text, 'hello', text.replace('version: 1', 'version: 3')]) { Object.defineProperty(input, 'files', { value: [{ size: t.length, text: async () => t }], configurable: true }); await act(async () => { input.dispatchEvent(new w.Event('change', { bubbles: true })); await new Promise((r) => setTimeout(r, 20)) }); out.push('import: ' + document.querySelector('section [role=status]')?.textContent + ' songs ' + songs.getState().songs.length); if (t === text) shot('list') }
  writeFileSync(S + '/ui.log', out.join('\n') + '\n\n' + text)
}
