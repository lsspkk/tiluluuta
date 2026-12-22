/**
 * Which styles wait for the user's ear (Task 156): the open tasks of docs/todo.md that name a
 * style, and the style's refinements since it was last heard. Dev only: the task list comes from
 * vite.config.ts's lab-todo plugin. Pure functions over the text, so it is easy to follow.
 */
import TODO from 'virtual:lab-todo'
import type { HistoryStep } from '../lib/styles/history'

export interface OpenTask {
  id: string
  title: string
  status: string
  /** The task's *Test* line(s): what to listen for. */
  test: string
  /** The title and the status line, where a style is named. */
  names: string
}

/** Every task in review or pending, with its title, status and test. */
export function openTasks(text: string = TODO): OpenTask[] {
  const out: OpenTask[] = []
  for (const block of text.split(/\n(?=## Task )/)) {
    const head = /^## Task (\d+): (.*)$/m.exec(block)
    const status = /^Status: (.*)$/m.exec(block)?.[1] ?? ''
    if (!head || !/^(review|pending)/.test(status)) continue
    const test = /\*Test[^*]*\*:?\s*([\s\S]*?)(?=\n\*|\n\n|$)/.exec(block)?.[1].replace(/\s+/g, ' ').trim() ?? ''
    out.push({ id: head[1], title: head[2], status: status.split(' ')[0], test, names: `${head[2]} ${status}` })
  }
  return out
}

const TASKS = openTasks()
const word = (s: string) => new RegExp(`(^|[^\\p{L}\\d])${s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}\\d])`, 'iu')

/** The open tasks naming the style, by its id or its name, in the title or the status line. */
export function tasksOf(id: string, name: string): OpenTask[] {
  return TASKS.filter((t) => word(id).test(t.names) || word(name).test(t.names))
}

/** The date of the last time the user listened (a `human-ear` step), if ever. */
export function lastHeard(history: readonly HistoryStep[]): string | undefined {
  return history.filter((s) => s.code === 'human-ear').at(-1)?.date
}

/** The steps since the user last listened: they wait for the ear. */
export function unheard(history: readonly HistoryStep[]): HistoryStep[] {
  const heard = lastHeard(history)
  return history.slice(1).filter((s) => s.code !== 'human-ear' && (!heard || s.date > heard))
}

/**
 * "Test me": a task in review names the style and something was done to it since the user last
 * listened. A pasted report adds a `human-ear` step dated that day, and the badge goes.
 */
export function toTest(id: string, name: string, history: readonly HistoryStep[]): boolean {
  return tasksOf(id, name).some((t) => t.status === 'review') && unheard(history).length > 0
}
