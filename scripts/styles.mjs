#!/usr/bin/env node
// The style report: how many styles we have, how each has been refined, and what is open on it,
// so a developer can pick the next style to refine. Reads the real style data
// (app/src/lib/styles/report.ts) through the app's own Vite, so the app's node_modules must be
// installed; nothing is built or served.
//
//   node scripts/styles.mjs                    every style, the longest unrefined first
//   node scripts/styles.mjs --newest           the most recently refined first
//   node scripts/styles.mjs --sort=name        or: date (default), steps, family, time
//   node scripts/styles.mjs --family=folk      only a family (tanssi, pop, jazz, folk, chill, none)
//   node scripts/styles.mjs --world=etno       only a style world (dancelab, hitstudio, vintage, etno, indie)
//   node scripts/styles.mjs --time=3/4         only a time signature
//   node scripts/styles.mjs --has=real-playing     only styles with this work code
//   node scripts/styles.mjs --without=human-ear    only styles never given this work code
//   node scripts/styles.mjs --brief            one line per style
//   node scripts/styles.mjs --codes            the history codes and what they mean
//   node scripts/styles.mjs polska pop         only these styles (by id)
//
// Set NO_COLOR=1 for plain text.

import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, join } from 'node:path'
import { createRequire } from 'node:module'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const APP = join(ROOT, 'app')
const STYLES_DIR = join(APP, 'src', 'lib', 'styles')

// ---------- arguments ----------

const flags = {}
const ids = []
for (const arg of process.argv.slice(2)) {
  const m = /^--([\w-]+)(?:=(.*))?$/.exec(arg)
  if (m) flags[m[1]] = m[2] ?? true
  else ids.push(arg)
}
if (flags.help || flags.h) {
  const head = readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1).filter((l) => l.startsWith('//'))
  console.log(head.map((l) => l.slice(3)).join('\n'))
  process.exit(0)
}

// ---------- colours ----------

const colour = process.stdout.isTTY && !process.env.NO_COLOR
const paint = (code) => (s) => (colour ? `\x1b[${code}m${s}\x1b[0m` : String(s))
const bold = paint('1')
const dim = paint('2')
const red = paint('31')
const green = paint('32')
const yellow = paint('33')
const cyan = paint('36')

// ---------- data ----------

const requireApp = createRequire(join(APP, 'package.json'))
const vite = await import(pathToFileURL(requireApp.resolve('vite')).href)
const { module: report } = await vite.runnerImport(join(STYLES_DIR, 'report.ts'), { root: APP, configFile: false, logLevel: 'silent' })
const rows = report.styleReport()
const CODES = report.historyCodes()

/** The file that defines each style: the one with `id: '<id>'` in lib/styles. */
const fileOf = {}
for (const f of readdirSync(STYLES_DIR).filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts') && !f.endsWith('.gen.ts'))) {
  const text = readFileSync(join(STYLES_DIR, f), 'utf8')
  for (const m of text.matchAll(/\bid: '([\w-]+)'/g)) fileOf[m[1]] ??= `app/src/lib/styles/${f}`
}

/**
 * Open tasks in docs/todo.md (not done or superseded) that name the style in their title (its id
 * or its shown name, as a word). Titles only: style names like Pop or Folk are in most task texts.
 */
const tasks = readFileSync(join(ROOT, 'docs', 'todo.md'), 'utf8')
  .split(/^---$/m)
  .map((block) => {
    const head = /^## Task (\d+): (.*)$/m.exec(block)
    const status = /^\**Status:\** (\w+)/m.exec(block)
    return head && { n: head[1], title: head[2].trim(), status: status?.[1] ?? '?' }
  })
  .filter((t) => t && t.status !== 'done' && t.status !== 'superseded')
const word = (s) => new RegExp(`(^|[^\\p{L}])${s.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}])`, 'u')
const tasksOf = (row) => tasks.filter((t) => word(row.id).test(t.title) || word(row.name).test(t.title))

// ---------- the codes legend ----------

if (flags.codes) {
  for (const [code, { kind, say }] of Object.entries(CODES)) console.log(`${bold(code)} ${dim(`(${kind})`)}\n  ${say}\n`)
  process.exit(0)
}

// ---------- filter and sort ----------

const today = new Date().toISOString().slice(0, 10)
const daysAgo = (date) => (date ? Math.round((Date.parse(today) - Date.parse(date)) / 86400000) : Infinity)

let list = rows
if (ids.length) list = list.filter((r) => ids.includes(r.id))
if (flags.family) list = list.filter((r) => (r.family ?? 'none') === flags.family)
if (flags.world) list = list.filter((r) => r.world === flags.world)
if (flags.time) list = list.filter((r) => r.time === flags.time)
if (flags.has) list = list.filter((r) => r.work[flags.has])
if (flags.without) list = list.filter((r) => !r.work[flags.without])

const SORTS = {
  date: (a, b) => a.lastDate.localeCompare(b.lastDate),
  name: (a, b) => a.name.localeCompare(b.name, 'fi'),
  steps: (a, b) => a.history.length - b.history.length,
  family: (a, b) => (a.family ?? '~').localeCompare(b.family ?? '~') || a.lastDate.localeCompare(b.lastDate),
  time: (a, b) => a.time.localeCompare(b.time) || a.lastDate.localeCompare(b.lastDate),
}
const sortBy = SORTS[flags.sort ?? 'date']
if (!sortBy) {
  console.error(`Unknown --sort=${flags.sort}; one of: ${Object.keys(SORTS).join(', ')}`)
  process.exit(1)
}
list = [...list].sort((a, b) => sortBy(a, b) || a.id.localeCompare(b.id))
if (flags.newest || flags.desc) list.reverse()

// ---------- the summary ----------

const count = (xs) => Object.entries(xs.reduce((m, x) => ((m[x] = (m[x] ?? 0) + 1), m), {})).sort((a, b) => b[1] - a[1])
const line = (pairs) => pairs.map(([k, n]) => `${k} ${bold(n)}`).join(dim(' · '))
/** The refinement approaches worth having; a style that lacks one shows it under "never". */
const KEY_WORK = ['real-playing', 'measured', 'compared', 'variations', 'human-ear', 'mix']

console.log()
console.log(bold(`STYLES: ${rows.length}`) + (list.length !== rows.length ? dim(`  (showing ${list.length})`) : ''))
console.log(`  time       ${line(count(rows.map((r) => r.time)))}`)
console.log(`  family     ${line(count(rows.map((r) => r.family ?? 'none')))}`)
console.log(`  origin     ${line(count(rows.map((r) => r.history[0]?.code ?? 'none')))}`)
console.log(`  has work   ${line(Object.keys(CODES).filter((c) => CODES[c].kind === 'work').map((c) => [c, rows.filter((r) => r.work[c]).length]).filter(([, n]) => n))}`)
const ages = [['this week', (d) => d <= 7], ['8–30 days', (d) => d > 7 && d <= 30], ['older', (d) => d > 30 && d < Infinity], ['no history', (d) => d === Infinity]]
console.log(`  last work  ${line(ages.map(([k, f]) => [k, rows.filter((r) => f(daysAgo(r.lastDate))).length]).filter(([, n]) => n))}`)
console.log(`  only origin, never refined: ${bold(rows.filter((r) => r.history.length <= 1).length)}`)
console.log(dim(`  sorted by ${flags.sort ?? 'date'}${flags.newest || flags.desc ? ', newest first' : ', oldest first'}. --help for options, --codes for the codes.`))
console.log()

// ---------- one style ----------

const age = (date) => {
  const d = daysAgo(date)
  if (d === Infinity) return red('never')
  const text = `${date} (${d === 0 ? 'today' : d === 1 ? '1 day ago' : `${d} days ago`})`
  return d <= 7 ? green(text) : d <= 30 ? yellow(text) : red(text)
}
const label = (s) => dim(s.padEnd(11))
/** Work codes in order of first use, repeats counted: "real-playing ×3". */
const workLine = (r) => {
  const seen = []
  for (const s of r.history.slice(1)) if (!seen.includes(s.code)) seen.push(s.code)
  return seen.map((c) => (r.work[c] > 1 ? `${c} ×${r.work[c]}` : c)).join(' ')
}

if (flags.brief) {
  const nameOf = (r) => `${r.name} (${r.id})`
  const w = Math.max(...list.map((r) => nameOf(r).length))
  for (const r of list) {
    const open = tasksOf(r).map((t) => `${t.n}${t.status === 'review' ? 'r' : t.status === 'draft' ? 'd' : ''}`)
    console.log(`${bold(nameOf(r).padEnd(w))}  ${r.time.padEnd(4)} ${age(r.lastDate)}  ${String(r.history.length).padStart(2)} steps  ${dim(workLine(r) || '—')}${open.length ? cyan(`  tasks ${open.join(' ')}`) : ''}`)
  }
  console.log()
  process.exit(0)
}

for (const r of list) {
  const where = [r.time, `${r.bpm} bpm`, r.world, r.family && `family ${r.family}`, r.dancepop && 'Dancepop list'].filter(Boolean).join(' · ')
  console.log(`${bold(r.name)}  ${dim(r.id)}   ${where}`)
  console.log(`  ${label('file')}${fileOf[r.id] ?? dim('?')}`)
  const steps = r.history.length
  console.log(`  ${label('last work')}${age(r.lastDate)} · ${steps} step${steps === 1 ? '' : 's'} · began ${r.history[0] ? `${r.history[0].code} ${r.history[0].date}` : red('no history')}`)
  const band = [r.drums.length && `drums ${r.drums.join(' ')}`, r.bass.length && `bass ${r.bass.join(' ')}`, r.chords.length && `chords ${r.chords.join(' ')}`].filter(Boolean)
  console.log(`  ${label('band')}${band.join(dim(' · ')) || dim('—')}`)
  console.log(`  ${label('parts')}${r.parts.join(' ')} · ${r.alternatives} alternatives${r.editedLanes ? ` · ${r.editedLanes} lanes edited in the workbench` : ''}`)
  console.log(`  ${label('refined')}${workLine(r) || red('not yet: only its origin')}`)
  const never = KEY_WORK.filter((c) => !r.work[c])
  console.log(`  ${label('never')}${never.length ? yellow(never.join(' ')) : green('every key refinement done')}`)
  const open = tasksOf(r)
  if (open.length) {
    console.log(`  ${label('open tasks')}${open.map((t) => `Task ${t.n} ${dim(t.status)} ${t.title}`).join(`\n  ${' '.repeat(11)}`)}`)
  }
  console.log(`  ${label('history')}`)
  for (const s of r.history) {
    const kind = CODES[s.code]?.kind === 'origin' ? cyan(s.code) : s.code
    console.log(`    ${dim(s.date)}  ${kind.padEnd(colour ? 26 : 17)} ${dim(s.task.padEnd(9))} ${s.note ?? ''}`)
  }
  console.log()
}
