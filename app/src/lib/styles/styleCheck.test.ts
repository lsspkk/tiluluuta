// The pop family's drums against the drummers' rules (Task 106; style-method.md § 5): a fixed test
// song (8-bar verse I–V–vi–IV, 8-bar chorus IV–I–V–I, form A B A B, with the ending) is arranged in
// each style and its drums measured by lib/styles/styleCheck.ts.
import { describe, expect, it } from 'vitest'
import { arrange, PPQ } from '../audio/arrange'
import { emptyParts, newSong, wholeBar } from '../song/song'
import { pieceOf } from './kits'
import type { StyleId } from './styles'
import { checkBass, checkComping, checkDrums, type BarInfo, type Hit } from './styleCheck'

const ch = (root: number, quality: 'maj' | 'min' = 'maj') => wholeBar({ root, quality }, 4)
const VERSE = [ch(0), ch(7), ch(9, 'min'), ch(5), ch(0), ch(7), ch(9, 'min'), ch(5)]
const CHORUS = [ch(5), ch(0), ch(7), ch(0), ch(5), ch(0), ch(7), ch(0)]
/** Each bar's chord root in the test song (A B A B). */
const ROOTS = [0, 1, 2, 3].flatMap((k) => (k % 2 ? [5, 0, 7, 0, 5, 0, 7, 0] : [0, 7, 9, 5, 0, 7, 9, 5]))

function measure(id: StyleId) {
  const song = { ...newSong(), form: ['A', 'B', 'A', 'B'] as ('A' | 'B')[], parts: { ...emptyParts(), A: VERSE, B: CHORUS }, styles: { frame: id, A: id, B: id } }
  const a = arrange(song, { countIn: false })
  const hits: Hit[] = a.fun.drums.map((n) => {
    const step = Math.round((Number(n.at) / PPQ) * 4)
    return { piece: pieceOf(String(n.note)), bar: Math.floor(step / 16), step: step % 16, vel: Number(n.velocity) }
  })
  // 32 bars of verse and chorus; the song's last bar is the ending, the bar before it leads there.
  const info: BarInfo[] = Array.from({ length: 32 }, (_, b) => ({ slot: Math.floor(b / 8) % 2 ? 'chorus' : 'verse', first: b % 8 === 0, last: b % 8 === 7 }))
  info[31] = { slot: 'other', first: false, last: true }
  info[30].last = true
  const bass = (a.fun.bass ?? []).map((n) => {
    const step = Math.round((Number(n.at) / PPQ) * 4)
    return { bar: Math.floor(step / 16), step: step % 16, pc: Number(n.note) % 12, len: Number(n.duration ?? 0) / PPQ }
  })
  const onsets = new Map<number, number[]>()
  for (const n of a.fun.piano ?? []) {
    const step = Math.round((Number(n.at) / PPQ) * 4)
    ;(onsets.get(Math.floor(step / 16)) ?? onsets.set(Math.floor(step / 16), []).get(Math.floor(step / 16))!).push(step % 16)
  }
  return [
    ...checkDrums(hits, info, { keeper: id === 'balladi' ? 4 : 6, fourOnFloor: id === 'purkkapop' || id === 'rock' }),
    // Rock's piano is Task 100's (only the drums changed); Balladi's verse has no piano.
    ...(id === 'rock' || id === 'balladi' ? [] : checkComping(onsets, info)),
    // Rock's bass is Task 100's (heavy 8ths); the others play the pianist's left hand. Pop's verse
    // plays rolled riffs since Task 113 (the user: no snare cut, the kick lock as accents, not as
    // added notes), so only its root on every change is checked.
    ...(id === 'rock' ? [] : checkBass(bass, hits, info, ROOTS, id !== 'balladi').filter((r) => id !== 'pop' || r.rule === 'bass.root-on-change')),
  ]
}

describe("the pop family's drums and piano pass the players' rules (drumming.yaml, style-method.md § 5)", () => {
  // Pop left the list on 2026-12-21 (Task 160): it is synth-pop on the electronic kit now, not a
  // drummer's groove on the acoustic kit these rules measure.
  for (const id of ['purkkapop', 'rock', 'balladi'] as StyleId[]) {
    it(id, () => {
      const failed = measure(id).filter((r) => !r.pass)
      expect(failed, JSON.stringify(failed)).toEqual([])
    })
  }
})

export { measure }
