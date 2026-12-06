#!/usr/bin/env node
// Finnish UI text review for app/src/lib/texts/fi.ts. Built-ins only.
//
//   node scripts/texts.mjs              list unchecked (`new`) texts, numbered
//   node scripts/texts.mjs all          list every text
//   node scripts/texts.mjs set 12 'Valmis?'   replace text 12 and mark it checked
//   node scripts/texts.mjs set soitto.ready 'Valmis?'   same, by key (safe: keys never move)
//   node scripts/texts.mjs ok 1-5,8     mark texts checked as they are
//   node scripts/texts.mjs ok new       mark every unchecked text checked
//
// Numbers count every text in file order, so adding a text shifts the numbers after it.
// Claude applies fixes by key, after looking the number up in the list the human saw.

import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const FILE = join(dirname(fileURLToPath(import.meta.url)), '..', 'app', 'src', 'lib', 'texts', 'fi.ts')
const SECTION = /^ {2}(\w+): \{\s*$/
const ENTRY = /^(\s*)(\w+): '((?:\\.|[^'\\])*)', \/\/ (new · )?EN: (.*)$/

function parse(lines) {
  const entries = []
  let section = ''
  lines.forEach((line, index) => {
    const s = SECTION.exec(line)
    if (s) section = s[1]
    const m = ENTRY.exec(line)
    if (m) {
      entries.push({
        n: entries.length + 1,
        index,
        indent: m[1],
        key: `${section}.${m[2]}`,
        name: m[2],
        fi: m[3].replace(/\\'/g, "'"),
        isNew: Boolean(m[4]),
        en: m[5],
      })
    }
  })
  return entries
}

function render(e) {
  const fi = e.fi.replace(/\\/g, '\\\\').replace(/'/g, "\\'")
  return `${e.indent}${e.name}: '${fi}', // ${e.isNew ? 'new · ' : ''}EN: ${e.en}`
}

function pickNumbers(spec, entries) {
  if (spec === 'new') return entries.filter((e) => e.isNew).map((e) => e.n)
  return spec.split(',').flatMap((part) => {
    const [a, b] = part.split('-').map(Number)
    if (!Number.isInteger(a)) throw new Error(`bad number: ${part}`)
    return b ? Array.from({ length: b - a + 1 }, (_, i) => a + i) : [a]
  })
}

const lines = readFileSync(FILE, 'utf8').split('\n')
const entries = parse(lines)
const [cmd, arg, ...rest] = process.argv.slice(2)

if (!cmd || cmd === 'all') {
  const shown = cmd === 'all' ? entries : entries.filter((e) => e.isNew)
  for (const e of shown) console.log(`${String(e.n).padStart(3)}  ${e.fi.padEnd(42)} ← ${e.en}   [${e.key}]`)
  console.log(`\n${entries.filter((e) => e.isNew).length} unchecked of ${entries.length}`)
} else if (cmd === 'set') {
  const e = entries.find((x) => x.n === Number(arg) || x.key === arg)
  if (!e || !rest.length) throw new Error('usage: set <n> <text>')
  e.fi = rest.join(' ')
  e.isNew = false
  lines[e.index] = render(e)
  writeFileSync(FILE, lines.join('\n'))
  console.log(`${e.n}  ${e.fi}   [${e.key}]`)
} else if (cmd === 'ok') {
  const numbers = new Set(pickNumbers(arg ?? '', entries))
  for (const e of entries) {
    if (numbers.has(e.n) && e.isNew) {
      e.isNew = false
      lines[e.index] = render(e)
    }
  }
  writeFileSync(FILE, lines.join('\n'))
  console.log(`checked ${numbers.size}; ${parse(lines).filter((e) => e.isNew).length} still unchecked`)
} else {
  console.error('usage: texts.mjs [all | set <n> <text> | ok <1-5,8|new>]')
  process.exit(1)
}
