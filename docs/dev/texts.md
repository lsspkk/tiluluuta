# Finnish UI texts

**Status: built** (2026-12-06). How the app's Finnish texts are written and checked. Claude's
Finnish is not good enough to ship unchecked, so the human checks every new text.

## Rules

- Every text the app shows lives in `app/src/lib/texts/fi.ts`, one per line, never inline in a
  component: `key: 'Finnish', // new · EN: what it should say`.
- A new or changed text gets `new · `. Only the human removes it (through the script below).
- The `EN:` part says what the text must mean, plus context in brackets (where it shows, who reads
  it). The human translates from that.
- Placeholders are `{name}`, filled with `fill(T.x.y, { name })`.
- Code, comments and docs stay in English.

## The review loop in chat

1. Claude runs `node scripts/texts.mjs` and pastes the numbered list of unchecked texts.
2. The human replies in short lines, for example:
   ```
   3 = Valmis?
   12 = Napauta tästä
   ok 1-40
   ```
   `n = text` replaces text n; `ok …` accepts texts as they are (`ok new` accepts all unchecked).
3. Claude applies each line **by key** (`node scripts/texts.mjs set <key> '<text>'`), taking the
   key from the list the human answered, and `node scripts/texts.mjs ok <list>` right after that
   list was printed. Then it shows the list again if anything is left.

Numbers count every text in file order, so adding a text shifts the numbers after it: an old
number may point at a different text now. That is why fixes go in by key.
`node scripts/texts.mjs all` lists every text, checked or not.
