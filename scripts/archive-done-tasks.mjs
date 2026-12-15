/**
 * Moves tasks marked "Status: done" from docs/todo.md into docs/completed-tasks.md.
 * Tasks in completed-tasks.md are kept in ascending numeric order.
 * The header line "tasks 1–N" is updated to reflect the new maximum.
 *
 * Usage: node scripts/archive-done-tasks.mjs
 */
import { readFileSync, writeFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const TODO = resolve(ROOT, 'docs/todo.md')
const COMPLETED = resolve(ROOT, 'docs/completed-tasks.md')

const SEP = '\n---\n'

function splitBlocks(content) {
  return content.split(SEP)
}

function taskNumber(block) {
  const m = block.match(/^##\s+Task\s+(\d+)[:\s]/m)
  return m ? parseInt(m[1], 10) : null
}

function isDone(block) {
  return /^(\*\*)?Status:(\*\*)?\s+done/m.test(block)
}

// ── Read todo.md ─────────────────────────────────────────────────────────────

const todoBlocks = splitBlocks(readFileSync(TODO, 'utf8'))
const [todoHeader, ...todoTasks] = todoBlocks

const keepBlocks = []
const moveBlocks = []

for (const block of todoTasks) {
  if (taskNumber(block) !== null && isDone(block)) {
    moveBlocks.push(block)
  } else {
    keepBlocks.push(block)
  }
}

if (moveBlocks.length === 0) {
  console.log('Nothing to move — no done tasks found in todo.md.')
  process.exit(0)
}

// ── Write updated todo.md ─────────────────────────────────────────────────────

writeFileSync(TODO, [todoHeader, ...keepBlocks].join(SEP))

// ── Read completed-tasks.md ───────────────────────────────────────────────────

const completedBlocks = splitBlocks(readFileSync(COMPLETED, 'utf8'))
const [completedHeader, ...completedTasks] = completedBlocks

// Merge, deduplicate by task number (completed wins over todo on collision), sort ascending
const byNumber = new Map()
for (const b of [...completedTasks, ...moveBlocks]) {
  const n = taskNumber(b)
  if (n !== null) byNumber.set(n, b)
}
const sortedTasks = [...byNumber.entries()]
  .sort(([a], [b]) => a - b)
  .map(([, b]) => b)

// Update "tasks 1–N" range in the header
const maxTask = Math.max(...byNumber.keys())
const newHeader = completedHeader.replace(/tasks 1[–\-]\d+/, `tasks 1–${maxTask}`)

// ── Write updated completed-tasks.md ─────────────────────────────────────────

writeFileSync(COMPLETED, [newHeader, ...sortedTasks].join(SEP))

// ── Report ────────────────────────────────────────────────────────────────────

const moved = moveBlocks
  .map(b => ({ n: taskNumber(b), title: (b.match(/^##\s+Task\s+\d+:\s+(.+)$/m) ?? [])[1] ?? '' }))
  .sort((a, b) => (a.n ?? 0) - (b.n ?? 0))

console.log(`Archived ${moveBlocks.length} task(s) → docs/completed-tasks.md:`)
for (const { n, title } of moved) {
  console.log(`  Task ${n}: ${title.slice(0, 70)}`)
}
console.log(`Header updated to "tasks 1–${maxTask}".`)
