/**
 * Notes per draw (Task 156, the user 2026-12-20: "comment what i liked in them. i wish i can
 * choose or describe ideas from multiple variations"): what is playing (a style's version, its
 * draw #n, on a song) gets tag chips and a short note; "Combine" marks draws to merge, and one
 * field per style says what to take from each. Kept on the device; the report carries them with
 * the patterns each draw played, so Claude can build the merged version.
 */

export const TAGS = ['groove', 'bass', 'drums', 'fill', 'chords', 'too busy', 'too thin', 'keep'] as const

export interface Where { style: string; version: string; song: string; seed: number }
export interface DrawNote extends Where {
  tags: string[]
  note: string
  combine: boolean
  /** The patterns it played, bar by bar ("3 A bass:riff1"), taken when the note was written. */
  picks: string[]
}

const NOTES_KEY = 'tiluluuta.listen.drawNotes'
const COMBINE_KEY = 'tiluluuta.listen.combine'
const notes: Record<string, DrawNote> = JSON.parse(localStorage.getItem(NOTES_KEY) ?? '{}')
const combineHow: Record<string, string> = JSON.parse(localStorage.getItem(COMBINE_KEY) ?? '{}')

const keyOf = (w: Where) => `${w.style}|${w.version}|${w.song}|${w.seed}`
const isEmpty = (n: DrawNote) => n.tags.length === 0 && !n.note.trim() && !n.combine

export const noteOf = (w: Where): DrawNote | undefined => notes[keyOf(w)]
/** The style's notes, every version and song. */
export const notesOf = (style: string): DrawNote[] => Object.values(notes).filter((n) => n.style === style)
export const combineOf = (style: string) => ({ draws: notesOf(style).filter((n) => n.combine), how: combineHow[style] ?? '' })

function save(w: Where, change: (n: DrawNote) => void, picks: () => string[]) {
  const n: DrawNote = { ...(notes[keyOf(w)] ?? { ...w, tags: [], note: '', combine: false, picks: [] }) }
  change(n)
  n.picks = picks()
  if (isEmpty(n)) delete notes[keyOf(w)]
  else notes[keyOf(w)] = n
  localStorage.setItem(NOTES_KEY, JSON.stringify(notes))
}

/** A short label of a draw: "#3 (code, on I–V–vi–IV)". */
export const labelOf = (n: Where, song = true) => `#${n.seed} (${n.version}${song ? `, ${n.song.split(':')[0]}` : ''})`

const chip = (text: string, on: boolean, click: () => void) => {
  const b = document.createElement('button')
  b.type = 'button'
  b.className = 'chip'
  b.setAttribute('aria-pressed', String(on))
  b.textContent = text
  b.onclick = click
  return b
}

/**
 * The note box of the draw playing: its tags, a note, Combine; and below, while draws are marked,
 * the style's combine field. `changed` redraws what shows the marks (the draw pills, the report).
 */
export function showNoteBox(box: HTMLElement, w: Where, picks: () => string[], changed: () => void) {
  const n = noteOf(w)
  const redraw = () => { showNoteBox(box, w, picks, changed); changed() }
  const head = document.createElement('p')
  head.className = 'hint'
  head.textContent = `About ${labelOf(w, false)}: tag what you hear, write a word or two. Mark Combine on the draws to merge.`
  const tags = document.createElement('div')
  tags.className = 'wrap'
  tags.append(
    ...TAGS.map((t) => chip(t, n?.tags.includes(t) ?? false, () => {
      save(w, (x) => { x.tags = x.tags.includes(t) ? x.tags.filter((y) => y !== t) : [...x.tags, t] }, picks)
      redraw()
    })),
    chip('Combine', n?.combine ?? false, () => { save(w, (x) => { x.combine = !x.combine }, picks); redraw() }),
  )
  const note = document.createElement('input')
  note.type = 'text'
  note.className = 'note'
  note.placeholder = 'e.g. the bass in bar 4, the fill at the end of B'
  note.value = n?.note ?? ''
  note.oninput = () => { save(w, (x) => { x.note = note.value }, picks); changed() }
  box.replaceChildren(head, tags, note)

  const { draws } = combineOf(w.style)
  if (draws.length === 0) return
  const list = document.createElement('p')
  list.className = 'hint'
  list.textContent = `Combining: ${draws.map((d) => labelOf(d)).join(', ')}`
  const how = document.createElement('textarea')
  how.placeholder = 'What to take from each: "the groove of #2, the fills of #5, the bass of code #0"'
  how.value = combineHow[w.style] ?? ''
  how.oninput = () => {
    combineHow[w.style] = how.value
    localStorage.setItem(COMBINE_KEY, JSON.stringify(combineHow))
    changed()
  }
  box.append(list, how)
}
