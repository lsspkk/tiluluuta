# docs/prompts

Copied from scales. `next-task.md` builds the first unblocked `pending` task and stops at `review`
with a *Test / Couldn't verify / Decided myself / Next* handoff. `finish-task.md` takes the human's
test findings, fixes them, documents, flips `done` and runs `log-task.mjs`.
