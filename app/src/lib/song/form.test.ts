import { describe, expect, it } from 'vitest'
import type { PartId } from './song'
import { emptyParts, newSong, wholeBar } from './song'
import { copyBlock, insertBlock, insertBlockAt, minutes, moveBlockTo, removeBlock, songLength } from './form'

const form: PartId[] = ['intro', 'A', 'B']

describe('form edits', () => {
  it('inserts after the selected block, or at the end', () => {
    expect(insertBlock(form, 0, 'vali')).toEqual({ form: ['intro', 'vali', 'A', 'B'], selected: 1 })
    expect(insertBlock(form, null, 'loppu')).toEqual({ form: ['intro', 'A', 'B', 'loppu'], selected: 3 })
  })
  it('moves a block to a gap and keeps it selected', () => {
    expect(moveBlockTo(form, 2, 1)).toEqual({ form: ['intro', 'B', 'A'], selected: 1 })
    expect(moveBlockTo(form, 0, 3)).toEqual({ form: ['A', 'B', 'intro'], selected: 2 })
    expect(moveBlockTo(form, 1, 1)).toEqual({ form, selected: 1 })
    expect(moveBlockTo(form, 1, 2)).toEqual({ form, selected: 1 })
  })
  it('inserts a dragged part into a gap', () => {
    expect(insertBlockAt(form, 0, 'vali')).toEqual({ form: ['vali', 'intro', 'A', 'B'], selected: 0 })
  })
  it('copies a block right after it', () => {
    expect(copyBlock(form, 1)).toEqual({ form: ['intro', 'A', 'A', 'B'], selected: 2 })
  })
  it('removes a block and selects the one before', () => {
    expect(removeBlock(form, 1)).toEqual({ form: ['intro', 'B'], selected: 0 })
    expect(removeBlock(['A'], 0)).toEqual({ form: [], selected: null })
  })
  it('measures the song', () => {
    const bar = wholeBar({ root: 0, quality: 'maj' }, 4)
    const song = { ...newSong(), bpm: 120, form: ['A', 'A'] as PartId[], parts: { ...emptyParts(), A: [bar, bar, bar, bar] } }
    expect(songLength(song)).toEqual({ bars: 8, seconds: 16 })
    expect(minutes(95)).toBe('1:35')
  })
})
