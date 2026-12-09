import { describe, expect, it } from 'vitest'
import { pathOf, planSync } from './sampleCache'

const file = (path: string, sha1: string) => ({ path, bytes: 1, sha1 })

describe('the sound store downloads only what changed (Task 54)', () => {
  it('new and changed files download, unchanged ones stay, removed ones go', () => {
    const files = [file('piano/A.m4a', 'a1'), file('piano/B.m4a', 'b2'), file('fun/drums/kick.m4a', 'k1')]
    const held = new Map([
      ['piano/A.m4a', 'a1'], // unchanged
      ['piano/B.m4a', 'b1'], // changed
      ['bass/old.m4a', 'o1'], // no longer listed
    ])
    const plan = planSync(files, held)
    expect(plan.download.map((f) => f.path)).toEqual(['piano/B.m4a', 'fun/drums/kick.m4a'])
    expect(plan.remove).toEqual(['bass/old.m4a'])
  })

  it('labels files by their path under sounds/, spaces and all', () => {
    expect(pathOf('/sounds/piano/Mp%20C4.m4a')).toBe('piano/Mp C4.m4a')
    expect(pathOf('https://example.org/sounds/fun/drums/kick.m4a')).toBe('fun/drums/kick.m4a')
    expect(pathOf('/elsewhere/x.m4a')).toBeNull()
  })
})
