import { rootNames } from '../../lib/theory/chords'
import type { Key } from '../../lib/theory/key'

const LOOKS = {
  piano: { tray: '', dark: 'bg-slate-700 text-white', light: 'border border-ink/20 bg-surface text-ink' },
  soft: { tray: 'rounded-xl bg-primary/10 p-1', dark: 'bg-primary/20 text-ink', light: 'bg-surface/80 text-ink' },
}

interface NoteKeypadProps {
  /** The song's key: sharps or flats in the names. */
  songKey: Key | null
  onNote: (root: number) => void
  /** The chosen note, filled, where the keys choose one (the key, a bass note). */
  chosen?: number
  /** `piano` for entering notes; `soft` for a setting: the same places in the look of SegmentedControl. */
  look?: keyof typeof LOOKS
  /** A key's text; its note name by default. */
  label?: (name: string, root: number) => string
}

/** Pitch class and place on 14 narrow columns: a light key is two wide, a dark one sits over a gap. */
const DARK: [number, string][] = [
  [1, 'col-start-2'],
  [3, 'col-start-4'],
  [6, 'col-start-8'],
  [8, 'col-start-10'],
  [10, 'col-start-12'],
]
const LIGHT: [number, string][] = [
  [0, 'col-start-1'],
  [2, 'col-start-3'],
  [4, 'col-start-5'],
  [5, 'col-start-7'],
  [7, 'col-start-9'],
  [9, 'col-start-11'],
  [11, 'col-start-13'],
]

/** The note keys as a piano from C, wherever a note is chosen (ux-patterns §3, Note keys). */
export function NoteKeypad({ songKey, onNote, chosen, look = 'piano', label = (name) => name }: NoteKeypadProps) {
  const names = rootNames(songKey)
  const { tray, dark, light } = LOOKS[look]
  const key = (root: number, place: string, colour: string) => (
    <button
      key={root}
      type="button"
      aria-pressed={chosen === undefined ? undefined : root === chosen}
      onClick={() => onNote(root)}
      className={`font-chord col-span-2 row-span-1 h-11 rounded-lg text-xl font-bold active:translate-y-px ${place} ${root === chosen ? 'bg-primary text-white' : colour}`}
    >
      {label(names[root], root)}
    </button>
  )
  return (
    <div className={`flex flex-col gap-1 ${tray}`}>
      <div className="grid grid-cols-14 gap-x-0.5">{DARK.map(([root, place]) => key(root, place, dark))}</div>
      <div className="grid grid-cols-14 gap-x-0.5">{LIGHT.map(([root, place]) => key(root, place, light))}</div>
    </div>
  )
}
