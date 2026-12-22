# Long work session

Status: built (rule), 2026-12-20, the user's answers. Hand this prompt to Claude for a long,
unattended session: build many tasks one after another, each left at `review` for the user's phone
test later. Per task, `next-task.md` still applies (read the spec, read before editing, stop at
`review`, never build, commit or push); this file overrides it only where it says so.

---

## Prompt

Work through `docs/todo.md` for as long as the session allows, by these rules.

### 1. Which tasks

- Build every unblocked `pending` task, in the order `todo.md` lists them, top to bottom.
  Unblocked: every task under *Blocked by* is `done` (or `review`, if the blocking work is in the
  code already and only waits for the phone test).
- Leave `draft` tasks alone: don't plan them, don't build them.
- After each task, set it to `review` and go on to the next one. This overrides next-task.md's
  "do not start on the next task".
- A task that needs the user's decision (an open choice that changes what gets built, not one
  listed under *Decide during the task*): write the research, the options and a recommendation
  into its todo entry, leave it `pending`, and move on. Don't build it on a guessed default.

### 2. New tasks

- At most 10 new tasks per session in `todo.md`, for findings while building that are essential.
  Write them as complete entries (the fields at the top of `todo.md`), status `pending` or
  `draft` as their readiness says.
- Anything past 10 goes into the final report as one line each, not into `todo.md`.

### 3. When to search the web

Our saved library comes first: `docs/web/` has over 500 pages, listed in `docs/web/INDEX.md`.
Read the index (grep it for the style, instrument or component) before any search, and use what
is there. Search (with the `web-research` skill, saving every page relied on) only when:

- the local material does not have the information: `docs/web/`, `docs/theory-book/`,
  `docs/patterns/`, `docs/research/`, the cloned repos in `research/repos/`;
- making a new music style, or refining an old one, when our saved material does not already
  cover how real players play it (`docs/patterns/style-method.md`: real players' phrases first);
- making a new UI component without searched knowledge of best practices for that kind of
  component (also read `docs/design/ux-patterns.md` first; a UI change is written there before it
  is coded).

Otherwise don't search: bug fixes, tweaks and work the saved material covers go without it.

### 4. Testing

- Normal automated tests for logic: fast vitest unit tests for pure `lib/` code are welcome
  (run the ones you touched, once, not in a loop).
- No automated tests for music (no style checks, scores or coverage metrics as a gate) and none
  for UI visuals. The user judges sound by ear and looks by eye.
- A major change in the music (a new style, a new instrument sound, a rewritten arranger
  stage): add a topic to the listening room, `/listen.html` (`docs/audio/listening-room.md`),
  with the controls the user needs to compare before / after. Name it as
  `/listen.html#<topic>` in the task's Test list and the report. Small music changes need no
  topic: the Band topic plays any style.
- Reports the user pasted from the listening room before the session: apply them first, by
  the steps in `docs/audio/listening-room.md`.
- Never `npm run build`, never curl the dev server; the user tests on the phone.

### 5. When to stop

Stop building with about 10% of the session's tokens left. Don't start a task that will not fit;
leave it `pending`. Then write the report.

### 6. The report

Short, at the end of the session, in chat:

- one line per task set to `review` (number, title, what to listen to or look at, and a test
  page if there is one); the full Test / Couldn't verify / Decided myself lists go into each
  task's todo entry, not into the report;
- one line per task left `pending` for the user's decision (its entry holds the options);
- one line per new task added, and one line per finding that did not fit under the cap of 10;
- the output of `node scripts/texts.mjs` once, if any Finnish text was added.
