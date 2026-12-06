# UX review 1 — the app measured against `ux-patterns.md`

Status: superseded (2026-12-07). The rules now live in ux-patterns.md (rewritten from research, Task 18); the findings below were fixed by Tasks 14a–c and 15–19.


**Status:** plan (2026-12-06). Review only: no app code was changed. Each finding names the
pattern-book rule it breaks (§ = section of `ux-patterns.md`), and the planned change. The work is
split into tasks in `docs/todo.md` (Task 14 and the tasks after it).

Method: read every screen and shared component, compare sizes and structure with §2–§4, and
add the user's phone-test reports from 2026-12-06.

## Findings

| # | Where | Finding | Rule | Planned change | Prio |
| - | ----- | ------- | ---- | -------------- | ---- |
| 1 | Soitto | The tab bar and the transport toolbar stack (two bars at the bottom). | §1 tab bar vs toolbar | While playing, hide the tabs and the header; the transport row takes the tab bar's place. Stopping, or tapping the sheet, brings them back. | 1 |
| 2 | Soitto | There's no visible "not ready yet" state: the first ▶ shows a % inside a small button. | §2 one main action | Keep the % in ▶. Before the first play, show a small "loading sounds" line over the sheet (text in `fi.ts`). | 2 |
| 3 | Soitto, Soinnut | Two sheet components look different: `ChordSheet` uses `h-12 text-xl`, `EditSheet` `h-11 text-lg`. | §3 "one component look" | Merge them into one `ChordSheet` with an optional `onTapSlot` / selection; one size: `h-11`, `text-lg`. | 1 |
| 4 | Soinnut | The round 2 button and empty part chips are **disabled**. | §1 never disable tabs; explain empty content | Keep them enabled; an empty part in round 2 shows one line, "No chords yet: enter notes in round 1", with a button to round 1. | 2 |
| 5 | Soinnut | Peru / Tyhjennä / Poista tahti are `h-9` (36 px) and the part chips `h-9`: below the 44 px tap minimum. | §1 touch targets, §3 | Secondary buttons `h-11`; chips keep `h-9` visually but get a 44 px tap area (padding / negative margin). | 2 |
| 6 | Soinnut | The action panel (zoom, 12 keys, a row of 3 buttons) plus the header rows (rounds, parts) is close to the 40 % chrome budget on a 640 px screen. | §2 budget | Measure at 360 × 640. If over: move Tyhjennä / Poista tahti into the zoom row's end (one row less), and put the round buttons in the header line. | 2 |
| 7 | Soinnut round 2 | The key panel sits above the sheet and pushes it down; changing the key resets custom kinds silently. | §2 main content first | Put the key in the round 2 action panel's first line ("Sävellaji: F-duuri · Vaihda"). Before a reset, ask once (or keep custom kinds). | 3 |
| 8 | Kappale, Tyyli | Old sizes: `min-h-16`, `mt-6`, `px-4`, `rounded-3xl`, i.e. large paddings from before the pattern book. | §3 sizes | Restyle as settings screens (§4): labelled sections, `h-11` rows and chips, `px-3`, `gap-2`. | 2 |
| 9 | Viritin | Large display (`text-8xl`, `min-h-20`, `p-4`). The tuner dial **is** the main content, so big is right, but the controls around it are oversized. | §2 main action, §3 | Keep the dial big; string buttons `h-11`; header and paddings per §3. | 3 |
| 10 | Kappaleet | Already follows §4 (h-14 rows, bottom actions). | — | Check with large text only. | 3 |
| 11 | All | Help texts exist only in Soinnut (ⓘ). Other screens have none, which is fine, but there's no rule for when ⓘ appears. | §2 help | Rule: ⓘ only on screens with a non-obvious gesture (Soinnut, Soitto tap tempo). | 3 |
| 12 | All | Not yet tested with the phone's largest text size. | §2 text scaling | One test pass per screen; fix rows that wrap or clip. | 2 |
| 13 | Soinnut, Kappale | No way to enter **repeats** (the user's test). | §4 Soinnut | Spec first in §4 (Task 12): a "×2" toggle per part in Kappale's form, or a repeat sign around bars in Soinnut, with \|: :\| on the sheet. | 2 |

## Order of work

1. **Player (#1, #3, #2):** the core promise. Write §4 Soitto's final behaviour, then build it.
2. **Soinnut fit (#5, #6, #4):** after measuring at 360 × 640.
3. **Settings screens (#8, #9):** a mechanical restyle per §3.
4. **Repeats (#13):** spec, then build.
5. **Large-text pass (#12) and the leftovers (#7, #10, #11).**
