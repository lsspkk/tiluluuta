import { expect, it } from 'vitest'
import { MAX_BPM, MIN_BPM } from '../../lib/song/song'
import { TICK_LEFT } from './TempoSlider'

it('places a tick every 25 BPM at the right offset', () => {
  expect(Object.keys(TICK_LEFT).map(Number)).toEqual([50, 75, 100, 125, 150, 175, 200])
  for (const [bpm, left] of Object.entries(TICK_LEFT)) {
    const pct = ((Number(bpm) - MIN_BPM) / (MAX_BPM - MIN_BPM)) * 100
    expect(left, bpm).toBe(`left-[${pct}%]`)
  }
})
