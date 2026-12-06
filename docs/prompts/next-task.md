# Implementation Prompt

Use this prompt to instruct Claude Code to implement one task from `docs/todo.md`.

Two prompts make one round trip:

- **`next-task.md`** (this file) — build one task, stop at `review`, say what to test.
- **`finish-task.md`** — after the manual test: apply the fixes, then document, mark `done`, log.

---

## Prompt

Read `docs/todo.md` and find the first task whose **Status** is `pending` and whose **Blocked by** dependencies (if any) are all `done`. Say which task you picked, in one line.

### 1. Before writing any code

- **Read the task entry in full — it is the spec.** *Decisions (locked)* are settled; do not reopen them. *Watch out* lists known traps. *Out of scope* is a hard boundary. *Done when* is the acceptance test.
- **Read before you edit.** Start with the files the task names under *Files (likely)*, plus the docs `CLAUDE.md` marks as read-first for the area you are touching — `docs/dev/react-instructions.md` for anything in `app/src/`, `docs/design/ux-principles.md` for a screen or UI change, `docs/audio/README.md` for anything audio, `docs/research/README.md` (licence policy) before copying any pattern, sound or code into `app/`. Never modify a file you have not read.
- **Ask everything now, in one batch** — and only about what the task entry leaves genuinely open. Anything under *Decide during the task* is yours to decide: choose, and report the choice in the handoff. If nothing is unclear, do not ask; start.

### 2. While building

- Minimum viable code that satisfies the requirements. Nothing beyond what is listed.
- Stay quiet — short phrases as you go ("Reading the chord grid." "Writing the scheduler."). No restating file contents, no running commentary. The report comes at the end.

### 2b. How to talk

The reader is a busy software engineer. Write only what an engineer needs:

- **Only engineering essentials.** Technical points, decisions taken and why, problems hit, difficulties, gotchas, trade-offs, anything that changes how the code behaves or how to test it.
- **One word for everything else.** Progress narration is a single word: "Searching." "Analyzing." "Reading." "Writing." Nothing more.
- **Nothing else at all.** No preamble, no restating the task back, no summarising what was just read, no explaining what you are about to do, no praise, no apologies, no filler, no offers of extra work.
- **After the technical data, "done" or "ready" is enough** as a closing line — optional.
- **No emojis, no headings for one-line answers, no bullet lists where one sentence works.**

### 3. Verification is the human's job

The dev server runs with hot reload and **the human tests in the browser**. So:

- **Never run `npm run build`** — it rewrites the tracked `dist/` folder.
- Do not run `tsc`, lint or the tests repeatedly for reassurance. One type check at the end is fine if you touched a lot of types.
- Do not curl or probe dev routes.
- Write tests only when the task asks for them.

### 4. Stop at `review`, then hand off

Set the task's **Status** to `review` in `docs/todo.md` — **not `done`**. Do **not** update the docs and do **not** log: both happen in `finish-task.md`, so that they describe what actually shipped rather than the first attempt.

Then end with this block and nothing else:

- **Test** — 2–5 bullets: the exact route, what to press, what should happen.
- **Couldn't verify** — what only eyes, ears or a microphone can confirm.
- **Decided myself** — the calls made under *Decide during the task*, plus any assumption taken.
- **Next** — one line: the next unblocked task, number and title.

Do not start on the next task.
