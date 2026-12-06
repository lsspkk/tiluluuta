#!/usr/bin/env node
// Save web pages to docs/web/ (raw .html + clean markdown .txt) and record them in docs/web/INDEX.md.
// The point: every page an agent relies on stays on disk, read once, never fetched again, and the
// saved copy holds only the article (no menus, banners, footers), so reading it is cheap.
//
// Extraction is done by scripts/webextract.py (trafilatura; headless Chromium via Playwright for
// JavaScript-only pages), run with `uv run`, which installs its Python deps on first use.
//
// Usage:
//   node scripts/webfetch.mjs <kebab-name> '<url>' "<one-line summary>" [--js]
//   node scripts/webfetch.mjs --batch <file>     # one page per line: name<TAB>url<TAB>summary
//   node scripts/webfetch.mjs --text-only        # rebuild every .txt from its saved .html
//
// --js forces the Chromium render (normally only tried when the plain fetch yields too little).
// The .txt is markdown with a YAML header (title, author, date, url). Read it, not the .html.

import { readFileSync, writeFileSync, appendFileSync, existsSync, readdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const WEB_DIR = resolve(ROOT, 'docs', 'web')
const INDEX = resolve(WEB_DIR, 'INDEX.md')
const EXTRACT = resolve(ROOT, 'scripts', 'webextract.py')

function extract(args) {
  const r = spawnSync('uv', ['run', '--quiet', EXTRACT, ...args], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, PYTHONWARNINGS: 'ignore' },
  })
  if (r.error) throw new Error(`could not run uv (${r.error.message}) - install uv: https://docs.astral.sh/uv/`)
  return { ok: r.status === 0, out: r.stdout, err: (r.stderr || '').trim() }
}

function save(name, url, summary, js) {
  if (!/^[a-z0-9-]+$/.test(name)) return console.error(`${name}: name must be kebab-case`), false
  if (existsSync(resolve(WEB_DIR, `${name}.txt`))) {
    console.log(`${name}: already saved - read docs/web/${name}.txt`)
    return true
  }
  const html = resolve(WEB_DIR, `${name}.html`)
  const r = extract([url, '--html-out', html, ...(js ? ['--js'] : [])])
  if (!r.ok) return console.error(`${name}: FAILED ${url}\n  ${r.err}`), false
  writeFileSync(resolve(WEB_DIR, `${name}.txt`), r.out)
  const date = new Date().toISOString().slice(0, 10)
  appendFileSync(INDEX, `| ${name} | ${date} | ${url} | ${summary.replace(/\s+/g, ' ').replace(/\|/g, '/')} |\n`)
  const how = r.err.match(/fetched via (\w+)/)?.[1] ?? 'raw'
  console.log(`${name}: saved docs/web/${name}.txt (${r.out.length} chars, ${how})`)
  return true
}

const args = process.argv.slice(2)

if (args[0] === '--text-only') {
  for (const f of readdirSync(WEB_DIR).filter((f) => f.endsWith('.html'))) {
    const r = extract(['--file', resolve(WEB_DIR, f)])
    if (r.ok) {
      writeFileSync(resolve(WEB_DIR, f.replace(/\.html$/, '.txt')), r.out)
      console.log(`rebuilt ${f.replace(/\.html$/, '.txt')}`)
    } else console.log(`kept ${f.replace(/\.html$/, '.txt')} (nothing extracted)`)
  }
  process.exit(0)
}

if (args[0] === '--batch') {
  const lines = readFileSync(args[1], 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'))
  let failed = 0
  for (const line of lines) {
    const [name, url, summary, flag] = line.split('\t')
    if (!name || !url || !summary) { console.error(`bad line: ${line}`); failed++; continue }
    if (!save(name, url, summary, flag === 'js')) failed++
  }
  process.exit(failed ? 1 : 0)
}

const js = args.includes('--js')
const [name, url, summary] = args.filter((a) => a !== '--js')
if (!name || !url || !summary) {
  console.error('Usage: node scripts/webfetch.mjs <kebab-name> \'<url>\' "<one-line summary>" [--js]\n       node scripts/webfetch.mjs --batch <file>')
  process.exit(1)
}
process.exit(save(name, url, summary, js) ? 0 : 1)
