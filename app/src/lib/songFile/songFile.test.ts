import { describe, expect, it } from 'vitest'
import type { Chord } from '../theory/chords'
import { chordSymbol } from '../theory/chords'
import { KINDS, type Kind } from '../theory/kinds'
import { emptyBar, emptyParts, newSong, type Song } from '../song/song'
import { STYLES, beatsOf } from '../styles/styles'
import { fileName, writeSong, writeSongs } from './write'
import { readSongFile } from './read'

const whole = (chord: Chord, beats = 4) => [chord, ...emptyBar(4).slice(1)].slice(0, beats)
const C: Chord = { root: 0, quality: 'maj' }
const read = (text: string) => {
  const r = readSongFile(text)
  if (!r.ok) throw new Error(r.problem)
  return r
}
/** What a file keeps: everything but the id and the date. */
const kept = ({ id: _, updatedAt: __, ...song }: Song) => JSON.parse(JSON.stringify(song))
const symbols = (song: Song, part: 'A' | 'B' | 'intro' = 'A') => song.parts[part].map((b) => b.map((c) => (c ? chordSymbol(c) : '.')).join(' ')).join(' | ')

/** Version 1 as first written, 2026-12-22. Never edit it: files like this are on people's phones. */
const V1 = `{title: Yöjuna}
{key: Gm}
{time: 4/4}
{tempo: 112}
{comment: Intro - A - B - A}
{x_tiluluuta_version: 1}
{x_tiluluuta_form: intro A B A}
{x_tiluluuta_styles: frame=pop A=pop B=pop}
{x_tiluluuta_tempo: by-hand}

{x_tiluluuta_part: intro}
{start_of_grid: shape="4x4" label="Intro"}
| Gm . . . | . . . . |
{end_of_grid}

{x_tiluluuta_part: A}
{start_of_grid: shape="4x4" label="A"}
| Gm . . . | Eb . F . | Bbmaj7 . . . | F/A . . D7b9 |
| Gm . . . |
{end_of_grid}

{x_tiluluuta_part: B}
{start_of_grid: shape="4x4" label="B"}
| Cm7 . F13 . | B . . . |
{end_of_grid}
`

describe('song file', () => {
  it('a version 1 file still reads', () => {
    const { songs: [s], unknownChords } = read(V1)
    expect(unknownChords).toEqual([])
    expect(s).toMatchObject({ name: 'Yöjuna', bpm: 112, bpmByHand: true, time: '4/4', key: { tonic: 7, mode: 'minor' }, form: ['intro', 'A', 'B', 'A'], styles: { A: 'pop' } })
    // The file's English B is the app's H.
    expect(symbols(s, 'B')).toBe('Cm7 . F13 . | H . . .')
    expect(symbols(s)).toBe('Gm . . . | D♯ . F . | Bmaj7 . . . | F/A . . D7♭9 | Gm . . .'.replace('Bmaj7', 'A♯maj7'))
    expect(writeSong(s)).toBe(V1)
  })
  it('every chord the app has comes back the same, on every root, with a bass note', () => {
    const chords = (Object.keys(KINDS) as Kind[]).flatMap((quality) => Array.from({ length: 12 }, (_, root): Chord[] => [{ root, quality }, { root, quality, bass: (root + 4) % 12 }]).flat())
    for (const tonic of [0, 5]) {
      const song: Song = { ...newSong(), key: { tonic, mode: 'major' }, form: ['A'], parts: { ...emptyParts(), A: chords.map((c) => whole(c)) } }
      expect(read(writeSong(song)).songs[0].parts.A).toEqual(song.parts.A)
    }
  })
  it('a song in every style and time signature comes back whole', () => {
    for (const st of STYLES) {
      const beats = beatsOf(st.time)
      const song: Song = {
        ...newSong(), time: st.time, meter: beats, bpm: 77, styles: { frame: st.id, A: st.id, B: st.id }, mix: { drums: 0, bass: 7, piano: 10 },
        form: ['A', 'vali2', 'A', 'loppu'], parts: { ...emptyParts(), A: [whole(C, beats), emptyBar(beats)], vali2: [whole({ root: 10, quality: '7' }, beats)], loppu: [whole(C, beats)] },
      }
      expect(kept(read(writeSong(song)).songs[0])).toEqual(kept(song))
    }
  })
  it('many songs in one file', () => {
    const songs = ['Eka', 'Toka {x}'].map((name): Song => ({ ...newSong(), name, form: ['A'], parts: { ...emptyParts(), A: [whole(C)] } }))
    expect(read(writeSongs(songs)).songs.map((s) => s.name)).toEqual(['Eka', 'Toka x'])
  })
  it('refuses a later version and a file without bars', () => {
    expect(readSongFile(V1.replace('version: 1', 'version: 2'))).toEqual({ ok: false, problem: 'newer' })
    expect(readSongFile('{title: Laulu}\n[C]Tuiki tuiki [G]tähtönen')).toEqual({ ok: false, problem: 'noGrid' })
    expect(readSongFile('')).toEqual({ ok: false, problem: 'noGrid' })
  })
  it('an unknown line or style from a later app does no harm', () => {
    const s = read(V1.replace('A=pop', 'A=futurestyle').replace('{tempo', '{x_tiluluuta_sparkle: 9}\n{tempo')).songs[0]
    expect(STYLES.some((x) => x.id === s.styles.A)).toBe(true)
  })
})

describe("another program's ChordPro grid", () => {
  it('names sections, repeats and spreads the cells', () => {
    const { songs: [s], unknownChords } = read(`{t: House}
{time: 3/4}
{start_of_grid label="Verse"}
|| Am . . | C . . | % . . | Bb/D . Xyz ||
{end_of_grid}
{sog: 4x3 Chorus}
|: F . . |1 G . . :|2 E7 . . |. twice
{eog}
{start_of_grid label="Verse 2"}
| Am . . | C . . | C . . | Bb/D . . |
{end_of_grid}`)
    expect(symbols(s)).toBe('Am . . | C . . | C . . | A♯/D . .')
    expect(symbols(s, 'B')).toBe('F . . | G . . | F . . | E7 . .')
    expect(s.form).toEqual(['A', 'B', 'A'])
    expect(unknownChords).toEqual(['Xyz'])
  })
  it('two bars again, one chord a bar, bars across rows', () => {
    expect(symbols(read('{sog}\n| C | F~G |\n| %% . | . . |\n{eog}').songs[0])).toBe('C . . . | F . G . | C . . . | F . G .')
  })
})

describe('fileName', () => {
  it('keeps letters, drops what file systems refuse', () => {
    expect(fileName('Yö/juna: 2?')).toBe('Yö juna 2.txt')
    expect(fileName('???')).toBe('Tiluluuta.txt')
  })
})
