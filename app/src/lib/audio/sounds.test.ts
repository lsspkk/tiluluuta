import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { bassPreset } from './doubleBass'
import { SOUNDS, noteRange } from './sounds'

const PUBLIC = join(__dirname, '../../../public/sounds')

describe('sounds on our own site (Task 5)', () => {
  it('noteRange lists every note from low to high', () => {
    expect(noteRange({ low: 3, high: 6 })).toEqual([3, 4, 5, 6])
  })

  it('has every drum file', () => {
    for (const file of Object.values(SOUNDS.drums)) expect(existsSync(join(PUBLIC, 'drums', file)), file).toBe(true)
  })

  it('has every bass sample the app loads (regions in the bass range)', () => {
    const sfz = readFileSync(join(PUBLIC, 'bass', SOUNDS.bass.sfz), 'utf8')
    const { low, high } = SOUNDS.bass
    const regions = bassPreset(sfz).groups.flatMap((g) => g.regions)
    const used = regions.filter((r) => r.keyRange && r.keyRange[0] <= high && r.keyRange[1] >= low)
    expect(used.length).toBeGreaterThan(50)
    for (const r of used) expect(existsSync(join(PUBLIC, 'bass', `${r.sample}.m4a`)), r.sample).toBe(true)
  })

})
