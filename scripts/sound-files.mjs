#!/usr/bin/env node
/**
 * Writes app/public/sounds/files.json: every sound file the app may load, one row per file with
 * its path under sounds/, size and sha1 (Task 54). The app compares it with what the device has
 * stored and downloads only new or changed files, and deletes files no longer listed.
 *
 *   node scripts/sound-files.mjs
 *
 * Run after any change in app/public/sounds/ (render-fun-sounds.py runs it).
 * Order: the tap sounds first (the lane band's piano and upright: a chord tap needs them; the kit:
 * the count-in), then the rest of the lane band (Task 105).
 * Docs, licences and the folder's own lists are left out.
 */
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(fileURLToPath(import.meta.url), '..', '..')
const DIR = join(ROOT, 'app/public/sounds')
const SKIP = /(^|\/)(README|LICENSE|FILES)[^/]*$|\.md$|^files\.json$/
const ORDER = ['fun/piano', 'fun/upright', 'fun/drums']

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name)
    return statSync(full).isDirectory() ? walk(full) : [full]
  })
}

const rank = (path) => {
  const i = ORDER.findIndex((folder) => path.startsWith(folder + '/'))
  return i < 0 ? ORDER.length : i
}

const files = walk(DIR)
  .map((full) => relative(DIR, full).split(sep).join('/'))
  .filter((path) => !SKIP.test(path))
  .sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))
  .map((path) => {
    const data = readFileSync(join(DIR, path))
    return { path, bytes: data.length, sha1: createHash('sha1').update(data).digest('hex') }
  })

const bytes = files.reduce((sum, f) => sum + f.bytes, 0)
writeFileSync(join(DIR, 'files.json'), JSON.stringify({ count: files.length, bytes, files }, null, 1) + '\n')
console.log(`files.json: ${files.length} files, ${(bytes / 1e6).toFixed(2)} MB`)
