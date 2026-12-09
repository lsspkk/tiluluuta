import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { bassPreset } from './doubleBass'
import { pianoPreset } from './piano'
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
    expect(used.length).toBeGreaterThan(20)
    // One take per dynamic (Task 47): no round-robin position past the shipped takes.
    expect(used.every((r) => (r.seqPosition ?? 1) <= SOUNDS.bass.takes)).toBe(true)
    for (const r of used) expect(existsSync(join(PUBLIC, 'bass', `${r.sample}.m4a`)), r.sample).toBe(true)
  })

  it('has every piano sample, and plays every note within maxShift of its sample (Task 47)', () => {
    const { low, high, maxShift } = SOUNDS.piano
    const preset = pianoPreset(0.4)
    expect(preset.groups.map((g) => g.velRange)).toEqual([[1, 40], [41, 84], [85, 127]])
    for (const group of preset.groups) {
      for (const r of group.regions) expect(existsSync(join(PUBLIC, 'piano', `${r.sample}.m4a`)), r.sample).toBe(true)
      for (let note = low; note <= high; note++) {
        const region = group.regions.find((r) => r.keyRange && note >= r.keyRange[0] && note <= r.keyRange[1])
        expect(region, `note ${note}`).toBeDefined()
        expect(Math.abs(note - (region?.pitch ?? 0)), `note ${note}`).toBeLessThanOrEqual(maxShift)
      }
    }
  })
})
