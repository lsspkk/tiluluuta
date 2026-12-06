#!/usr/bin/env node
// Bring an existing open-source project onto disk for study, and remember that we did.
// Clones shallowly into research/repos/<name>/ (git-ignored), records url, commit, licence
// guess and date in research/repos.json (tracked), and prints an inventory of the files
// that matter to an accompaniment app (MIDI, style/groove files, soundfonts, samples, code).
//
// It never runs, builds or installs anything from the cloned project: clones are data.
// Node built-ins + the system `git` only.
//
// Usage:
//   node scripts/repo-study.mjs add <name> <git-url>     clone (once) + record + inventory
//   node scripts/repo-study.mjs inventory <name>          re-print the inventory of a clone
//   node scripts/repo-study.mjs list                      every studied repo, one line each

import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync, readdirSync, statSync, mkdirSync } from 'node:fs'
import { dirname, resolve, relative, extname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const REPOS_DIR = resolve(ROOT, 'research', 'repos')
const REGISTRY = resolve(ROOT, 'research', 'repos.json')

// What we look for, by file extension. Extend freely as research teaches us more.
const KINDS = {
  midi: ['.mid', '.midi', '.kar', '.rmi'],
  style: ['.mma', '.sty', '.prs', '.sst', '.pcs', '.bcs', '.sgu', '.stl', '.jjazz', '.ls', '.style'],
  soundbank: ['.sf2', '.sf3', '.sfz', '.dls', '.gig', '.sfark'],
  sample: ['.wav', '.flac', '.ogg', '.mp3', '.opus', '.aif', '.aiff'],
  chart: ['.musicxml', '.mxl', '.xml', '.abc', '.chordpro', '.cho', '.irealpro', '.leadsheet'],
  code: ['.ts', '.js', '.mjs', '.py', '.java', '.c', '.cc', '.cpp', '.h', '.rs', '.go', '.kt', '.cs'],
}
const LICENCE_FILES = /^(licen[cs]e|copying|copyright|notice)(\.|$)/i

function loadRegistry() {
  return existsSync(REGISTRY) ? JSON.parse(readFileSync(REGISTRY, 'utf8')) : {}
}
function saveRegistry(reg) {
  writeFileSync(REGISTRY, JSON.stringify(reg, null, 2) + '\n')
}

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    if (entry === '.git' || entry === 'node_modules') continue
    const p = resolve(dir, entry)
    const st = statSync(p)
    if (st.isDirectory()) walk(p, out)
    else out.push({ path: p, size: st.size })
  }
  return out
}

function guessLicence(dir) {
  const files = readdirSync(dir).filter((f) => LICENCE_FILES.test(f))
  for (const f of files) {
    const head = readFileSync(resolve(dir, f), 'utf8').slice(0, 2000)
    const m =
      head.match(/GNU (AFFERO |LESSER |LIBRARY )?GENERAL PUBLIC LICENSE[\s\S]{0,80}?Version (\d)/i) ||
      head.match(/\b(MIT|Apache License|BSD|Mozilla Public License|Creative Commons|ISC|Unlicense|CC0)\b[^\n]{0,40}/i)
    if (m) return { file: f, licence: m[0].replace(/\s+/g, ' ').trim() }
  }
  return { file: files[0] ?? null, licence: files.length ? 'unknown - read the file' : 'NO LICENCE FILE - all rights reserved until proven otherwise' }
}

function inventory(name) {
  const dir = resolve(REPOS_DIR, name)
  if (!existsSync(dir)) {
    console.error(`No clone at research/repos/${name}. Run: add ${name} <url>`)
    process.exit(1)
  }
  const files = walk(dir)
  const byKind = Object.fromEntries(Object.keys(KINDS).map((k) => [k, []]))
  for (const f of files) {
    const ext = extname(f.path).toLowerCase()
    for (const [kind, exts] of Object.entries(KINDS)) if (exts.includes(ext)) byKind[kind].push(f)
  }
  console.log(`\nresearch/repos/${name}: ${files.length} files`)
  for (const [kind, list] of Object.entries(byKind)) {
    if (!list.length) continue
    const mb = (list.reduce((s, f) => s + f.size, 0) / 1e6).toFixed(1)
    const dirs = {}
    for (const f of list) {
      const d = dirname(relative(dir, f.path)) || '.'
      dirs[d] = (dirs[d] ?? 0) + 1
    }
    const top = Object.entries(dirs).sort((a, b) => b[1] - a[1]).slice(0, 6)
    console.log(`  ${kind.padEnd(9)} ${String(list.length).padStart(5)} files ${mb.padStart(7)} MB   ` + top.map(([d, n]) => `${d} (${n})`).join(', '))
  }
  return Object.fromEntries(Object.entries(byKind).map(([k, l]) => [k, l.length]))
}

const [cmd, name, url] = process.argv.slice(2)
const reg = loadRegistry()

switch (cmd) {
  case 'add': {
    if (!name || !url || !/^[a-z0-9-]+$/.test(name)) {
      console.error('Usage: node scripts/repo-study.mjs add <kebab-name> <git-url>')
      process.exit(1)
    }
    mkdirSync(REPOS_DIR, { recursive: true })
    const dir = resolve(REPOS_DIR, name)
    if (existsSync(dir)) console.log(`research/repos/${name} already cloned - not cloning again.`)
    else execFileSync('git', ['clone', '--depth', '1', '--no-tags', url, dir], { stdio: 'inherit' })
    const commit = execFileSync('git', ['-C', dir, 'rev-parse', 'HEAD']).toString().trim()
    const counts = inventory(name)
    const lic = guessLicence(dir)
    reg[name] = { url, commit, cloned: reg[name]?.cloned ?? new Date().toISOString().slice(0, 10), licence: lic.licence, licenceFile: lic.file, counts, notes: reg[name]?.notes ?? `docs/research/repos/${name}.md` }
    saveRegistry(reg)
    console.log(`\nlicence: ${lic.licence}${lic.file ? ` (${lic.file})` : ''}`)
    console.log(`recorded in research/repos.json; write findings to docs/research/repos/${name}.md`)
    break
  }
  case 'inventory':
    inventory(name)
    break
  case 'list':
    for (const [n, r] of Object.entries(reg)) console.log(`${n.padEnd(22)} ${r.cloned}  ${r.licence.slice(0, 40).padEnd(40)}  ${r.url}`)
    if (!Object.keys(reg).length) console.log('Nothing studied yet.')
    break
  default:
    console.error('Usage: node scripts/repo-study.mjs add <name> <git-url> | inventory <name> | list')
    process.exit(1)
}
