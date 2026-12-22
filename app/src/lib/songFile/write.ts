/**
 * A song as a text file: ChordPro 6 with the app's own `x_tiluluuta_` lines
 * (docs/patterns/song-file-format.md). Other ChordPro apps read the chords and skip those lines.
 * Pure, no React.
 */
import type { Chord } from '../theory/chords'
import { usesFlats } from '../theory/chords'
import type { Key } from '../theory/key'
import { KINDS } from '../theory/kinds'
import type { PartId, Song } from '../song/song'
import { hasChords, keyOf, meterOf, PART_LABELS, timeOf } from '../song/song'
import { MIX_ROLES } from '../audio/mix'

/** Raised only when an older app could no longer read the file rightly; new optional lines don't raise it. */
export const SONG_FILE_VERSION = 1
/** The app's lines start with this: `{x_tiluluuta_form: …}`. */
export const OWN = 'x_tiluluuta_'
/** The parts in the order the file has them. */
export const FILE_PARTS: PartId[] = ['intro', 'A', 'B', 'C', 'D', 'vali', 'vali2', 'loppu']
const ROW = 4

// Files use the English names every ChordPro app knows: B is the note below C, Bb the one below it.
const SHARPS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const FLATS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']

/** A chord as the file has it: "F#m7b5", "Bb/D". */
export function fileSymbol(chord: Chord, key: Key | null): string {
  const names = usesFlats(key) ? FLATS : SHARPS
  const kind = KINDS[chord.quality].suffix.replace(/♭/g, 'b').replace(/♯/g, '#')
  return names[chord.root] + kind + (chord.bass != null && chord.bass !== chord.root ? `/${names[chord.bass]}` : '')
}

/** A value on one line: a brace or a line break in a name would end the line's directive. */
const oneLine = (text: string) => text.replace(/[{}\s]+/g, ' ').trim()

export function writeSong(song: Song): string {
  const key = keyOf(song)
  const lines = [
    `{title: ${oneLine(song.name)}}`,
    ...(key ? [`{key: ${fileSymbol({ root: key.tonic, quality: key.mode === 'minor' ? 'min' : 'maj' }, key)}}`] : []),
    `{time: ${timeOf(song)}}`,
    `{tempo: ${song.bpm}}`,
    `{comment: ${song.form.map((p) => PART_LABELS[p]).join(' - ')}}`,
    `{${OWN}version: ${SONG_FILE_VERSION}}`,
    `{${OWN}form: ${song.form.join(' ')}}`,
    `{${OWN}styles: frame=${song.styles.frame} A=${song.styles.A} B=${song.styles.B}}`,
    // The key was found by the app, not chosen: it is found again after an import.
    ...(key && !song.key ? [`{${OWN}key: guessed}`] : []),
    ...(song.bpmByHand ? [`{${OWN}tempo: by-hand}`] : []),
    ...(song.mix ? [`{${OWN}mix: ${MIX_ROLES.map((r) => `${r}=${song.mix![r]}`).join(' ')}}`] : []),
  ]
  for (const part of FILE_PARTS) {
    const bars = song.parts[part]
    if (!bars.length) continue
    lines.push('', `{${OWN}part: ${part}}`, `{start_of_grid: shape="${ROW}x${meterOf(song)}" label="${PART_LABELS[part]}"}`)
    for (let i = 0; i < bars.length; i += ROW)
      lines.push(`| ${bars.slice(i, i + ROW).map((bar) => bar.map((c) => (c ? fileSymbol(c, key) : '.')).join(' ')).join(' | ')} |`)
    lines.push('{end_of_grid}')
  }
  return lines.join('\n') + '\n'
}

/** Many songs in one file, as ChordPro does it: `{new_song}` between them. */
export const writeSongs = (songs: Song[]): string => songs.map(writeSong).join('\n{new_song}\n')

/** A file name a phone and a laptop both take: "Yöjuna.txt". Plain text, because phones share that (web-share-mdn). */
export const fileName = (name: string): string => `${name.replace(/[^\p{L}\p{N} _-]+/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 60) || 'Tiluluuta'}.txt`

/** Songs with nothing to save are left out of a file of all songs. */
export const worthSaving = (song: Song): boolean => Object.values(song.parts).some(hasChords)
