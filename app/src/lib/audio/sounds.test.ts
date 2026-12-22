import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const PUBLIC = join(__dirname, '../../../public/sounds')

describe('sounds on our own site (Task 105: only the lane band)', () => {
  const manifest = JSON.parse(readFileSync(join(PUBLIC, 'fun/manifest.json'), 'utf8')) as {
    instruments: Record<string, number[]>
    drums: Record<string, string>
  }

  it('has every file the lane band loads', () => {
    for (const [name, notes] of Object.entries(manifest.instruments)) {
      for (const n of notes) expect(existsSync(join(PUBLIC, 'fun', name, `${n}.m4a`)), `${name}/${n}`).toBe(true)
    }
    for (const path of Object.values(manifest.drums)) expect(existsSync(join(PUBLIC, 'fun', path)), path).toBe(true)
  })

  it('has the tap sounds and the count-in click (piano, upright, the kit rim)', () => {
    expect(manifest.instruments.piano.length).toBeGreaterThan(10)
    expect(manifest.instruments.upright.length).toBeGreaterThan(5)
    expect(manifest.drums.rim).toBeDefined()
  })

  it('lists only the lane band in files.json, its tap sounds first', () => {
    const { files } = JSON.parse(readFileSync(join(PUBLIC, 'files.json'), 'utf8')) as { files: { path: string }[] }
    expect(files.every((f) => /^(fun|studio)\//.test(f.path))).toBe(true)
    // What the studio bank replaces is not downloaded twice (scripts/sound-files.mjs).
    expect(files.some((f) => f.path.startsWith('fun/piano/'))).toBe(false)
    const firstOther = files.findIndex((f) => !/^(fun|studio)\/(piano|upright|drums)\//.test(f.path))
    expect(files.slice(firstOther).some((f) => /^(fun|studio)\/(piano|upright|drums)\//.test(f.path))).toBe(false)
  })
})
