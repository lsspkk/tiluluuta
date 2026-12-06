#!/usr/bin/env node
// Save one web page to docs/web/ (raw .html + readable .txt) and record it in docs/web/INDEX.md.
// The point: every page an agent relies on stays on disk, so it is read once and never fetched again.
// Node built-ins only.
//
// Usage:
//   node scripts/webfetch.mjs <kebab-name> '<url>' "<one-line summary>"
//   node scripts/webfetch.mjs --text-only        # rebuild every .txt from its saved .html

import { readFileSync, writeFileSync, appendFileSync, existsSync, readdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const WEB_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'docs', 'web')
const INDEX = resolve(WEB_DIR, 'INDEX.md')
// WEBFETCH_UA overrides the browser-like default, e.g. for Wikimedia, which wants scripts to say what they are.
const USER_AGENT = process.env.WEBFETCH_UA || 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36'

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }

function htmlToText(source) {
  let text = source.replace(/<(script|style|nav|header|footer|svg)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
  text = text.replace(/<(br|\/p|\/div|\/li|\/h\d|\/tr|\/pre)[^>]*>/gi, '\n')
  text = text.replace(/<[^>]+>/g, ' ')
  text = text.replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => {
    if (e[0] === '#') return String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10))
    return ENTITIES[e.toLowerCase()] ?? m
  })
  text = text.replace(/[ \t]+/g, ' ')
  return text
    .split('\n')
    .map((l) => l.trim())
    .filter((l, i, a) => l || (a[i - 1] ?? '') !== '')
    .join('\n')
    .trim() + '\n'
}

const args = process.argv.slice(2)

if (args[0] === '--text-only') {
  for (const f of readdirSync(WEB_DIR).filter((f) => f.endsWith('.html'))) {
    writeFileSync(resolve(WEB_DIR, f.replace(/\.html$/, '.txt')), htmlToText(readFileSync(resolve(WEB_DIR, f), 'utf8')))
    console.log(`rebuilt ${f.replace(/\.html$/, '.txt')}`)
  }
  process.exit(0)
}

const [name, url, summary] = args
if (!name || !url || !summary || !/^[a-z0-9-]+$/.test(name)) {
  console.error('Usage: node scripts/webfetch.mjs <kebab-name> \'<url>\' "<one-line summary>"')
  process.exit(1)
}
if (existsSync(resolve(WEB_DIR, `${name}.txt`))) {
  console.error(`docs/web/${name}.txt already exists - read it instead of fetching again.`)
  process.exit(1)
}

const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT }, redirect: 'follow' })
if (!res.ok) {
  console.error(`HTTP ${res.status} for ${url}`)
  process.exit(1)
}
const body = await res.text()
const text = /<html|<body|<div/i.test(body) ? htmlToText(body) : body
if (text.trim().length < 200) {
  console.error(`Fetched only ${text.trim().length} characters of text - probably a JS-only page. Not saved.`)
  process.exit(1)
}

writeFileSync(resolve(WEB_DIR, `${name}.html`), body)
writeFileSync(resolve(WEB_DIR, `${name}.txt`), text)
const date = new Date().toISOString().slice(0, 10)
appendFileSync(INDEX, `| ${name} | ${date} | ${url} | ${summary.replace(/\s+/g, ' ').replace(/\|/g, '/')} |\n`)
console.log(`saved docs/web/${name}.txt (${text.length} chars) and indexed it`)
