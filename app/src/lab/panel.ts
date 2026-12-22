/**
 * The style's panel (Task 156): why it waits for the ear, its open tasks with what to listen for,
 * and its history of refinements, newest first, the steps since it was last heard marked.
 */
import { HISTORY_CODES, type HistoryStep } from '../lib/styles/history'
import { lastHeard, tasksOf, toTest, unheard } from './tasks'
import type { Candidate } from './versions'

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text = '') => {
  const e = document.createElement(tag)
  if (cls) e.className = cls
  e.textContent = text
  return e
}

const stepLine = (s: HistoryStep, fresh: boolean) => {
  const li = el('li', fresh ? 'fresh' : '')
  li.title = HISTORY_CODES[s.code].say
  li.append(el('b', '', `${s.date} ${s.code}`), document.createTextNode(` · ${s.task}${s.note ? `: ${s.note}` : ''}`))
  return li
}

export function showPanel(box: HTMLElement, style: { id: string; name: string; history: readonly HistoryStep[] }, candidates: Candidate[]) {
  const fresh = new Set(unheard(style.history))
  const heard = lastHeard(style.history)
  const parts: HTMLElement[] = [el('h3', '', style.name)]
  parts.push(el('p', 'hint', toTest(style.id, style.name, style.history)
    ? `Test me: refined since you last listened${heard ? ` (${heard})` : ' (never heard)'}, and a task waits for your ear.`
    : heard ? `Last heard ${heard}.` : 'Not heard yet by the history; no task waits for it.'))
  const tasks = tasksOf(style.id, style.name)
  if (tasks.length) {
    parts.push(el('h4', '', 'Open tasks'))
    for (const t of tasks) {
      const d = el('div', 'task')
      d.append(el('b', '', `Task ${t.id} (${t.status})`), el('div', '', t.title))
      if (t.test) d.append(el('div', 'test', `Listen for: ${t.test}`))
      parts.push(d)
    }
  }
  if (candidates.length) {
    parts.push(el('h4', '', 'Candidates'))
    const ul = el('ul', 'steps')
    for (const c of candidates) ul.append(stepLine(c.step, true))
    parts.push(ul)
  }
  parts.push(el('h4', '', 'History (newest first; pink: since you last listened)'))
  const ul = el('ul', 'steps')
  for (const s of [...style.history].reverse()) ul.append(stepLine(s, fresh.has(s)))
  parts.push(ul)
  box.replaceChildren(...parts)
}
