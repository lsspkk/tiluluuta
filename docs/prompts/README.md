# docs/prompts

Copied from scales. `next-task.md` builds the first unblocked `pending` task and stops at `review`
with a *Test / Couldn't verify / Decided myself / Next* handoff. `finish-task.md` takes the human's
test findings, fixes them, documents, flips `done` and runs `log-task.mjs`.
`long-session.md` is for a long unattended session: it builds every unblocked `pending` task in
order, leaves each at `review`, adds at most 10 new tasks, searches the web only where it says,
and stops with about 10% of the tokens left.
