/**
 * The keyboard grid's shortcuts by name (Task 173): what a key press is, so the help panel can light
 * up what has been used. The keys themselves act in KeyboardGrid.tsx. Pure, no React.
 */
export type Shortcut =
  | 'chord' | 'nextBeat' | 'nextBar' | 'hold' | 'repeat' | 'inKey' | 'choices'
  | 'around' | 'rowEnds' | 'barHere' | 'barEnd' | 'barRemove'
  | 'mark' | 'markAll' | 'copy' | 'cut' | 'paste' | 'clear' | 'undo' | 'help'

interface Press {
  key: string
  ctrl: boolean
  shift: boolean
  /** Something is typed in the cell already. */
  typing: boolean
}

const WITH_CTRL: Record<string, Shortcut> = { a: 'markAll', c: 'copy', x: 'cut', v: 'paste', z: 'undo', backspace: 'barRemove' }
const ALONE: Record<string, Shortcut> = {
  ' ': 'nextBeat', Enter: 'nextBeat', '|': 'nextBar', Tab: 'choices', Home: 'rowEnds', End: 'rowEnds', Backspace: 'clear', Delete: 'clear',
}
const EMPTY_CELL: Record<string, Shortcut> = { '.': 'hold', '%': 'repeat', '?': 'help' }

/** The shortcut a key press is, or null. */
export function shortcutOf({ key, ctrl, shift, typing }: Press): Shortcut | null {
  if (ctrl) return key === 'Enter' ? (shift ? 'barEnd' : 'barHere') : (WITH_CTRL[key.toLowerCase()] ?? null)
  if (key.startsWith('Arrow')) return shift ? 'mark' : 'around'
  if (ALONE[key]) return key === 'Tab' && shift ? null : ALONE[key]
  if (typing) return null
  if (/^[1-7]$/.test(key)) return 'inKey'
  return EMPTY_CELL[key] ?? (/^[a-h]$/i.test(key) ? 'chord' : null)
}
