# Finish Prompt

Use this after manually testing a task that `next-task.md` left at **Status: review**.

---

## Prompt

Task N has been tested in the browser and the findings are in the message above. Work through these in order:

1. **Fix what was found.** Same rules as implementation: read before editing, smallest change that works, no scope creep, no build or lint loops, stay quiet. If a finding needs more than a tweak, or conflicts with a *Decisions (locked)* item, say so and ask before writing code.
2. **If the fixes need another look**, stop here: leave **Status: review**, and list what to re-test. Only carry on once the human confirms it works.
3. **Document it.** Update the doc the task names under *Files (likely)* — prefer updating an existing doc over adding another. Create a new file only for a genuinely new topic, and open it with a few lines saying what it decides and its status (plan / built / superseded). Touch the `CLAUDE.md` reference table only when a doc was added, or when an existing one-line description has become wrong.
4. **Status.** Change the task's **Status** from `review` to `done` in `docs/todo.md`.
5. **Log it** by running this — never open or edit `docs/log.md`:
   ```
   node scripts/log-task.mjs "Task N" "<one line: what shipped + key file>"
   ```
   One sentence, describing what shipped **after** the fixes, not the first attempt. The detail belongs in the doc from step 3.
6. Say in one line which task is unblocked next. Do not start it.

Archiving `done` tasks into `docs/completed-tasks.md` is a separate, human-triggered step: `node scripts/archive-done-tasks.mjs`.
