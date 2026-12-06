# UX pattern book — how every tiluluuta screen is built

**Status:** plan (2026-12-06), the source of truth for layout. **Spec first, code second:** a UI
change starts by editing this file (or the screen's spec in `docs/screens/`), and the code
follows it. If code and this file disagree, the file wins until the user decides otherwise.

We don't invent UI patterns. We copy well-known systems: Apple HIG (tab bars, toolbars),
Google/Material (touch targets), iReal Pro (chart editor and player). Sources are listed at the end.

## 1. Rules taken from established systems

| Rule | From | What it means here |
| ---- | ---- | ------------------ |
| A **tab bar** moves between areas of the app; a **toolbar** holds actions for the current screen. On iPhone they never stack. | [apple-hig-toolbars](../web/apple-hig-toolbars.txt), [apple-hig-tab-bars](../web/apple-hig-tab-bars.txt) | Song screens have one bottom bar. On a screen with its own toolbar (the player), that toolbar takes the tab bar's place; it doesn't sit above it. |
| Keep the tab bar visible while navigating; don't disable or hide tabs. Explain empty content instead. | apple-hig-tab-bars | The 4 song tabs are always there. An empty part says why; it isn't greyed out. |
| Toolbars may hide for a **distraction-free** view if they come back reliably. | apple-hig-toolbars | While the song plays, everything except the sheet and the transport row may hide. Tapping the sheet or stopping brings it back. |
| Touch targets are at least **44 × 44 pt** (Apple) or **48 dp** (Google). The visible button can be smaller if its tap area isn't. | [android-touch-target](../web/android-touch-target.txt), [bjango-interaction-density](../web/bjango-interaction-density.txt) | Minimum tap target 44 px (`h-11`). Keypads and the main action are larger; nothing is smaller. |
| Edit on the chart you play from: tap a measure, then a keypad. | [ireal-editor-buttons](../web/ireal-editor-buttons.txt) | Soinnut and Soitto show the same sheet (4 bars per row). |
| Leading edge: back button, then the title. | apple-hig-toolbars | **Overridden by the user (2026-12-06):** back sits on the right ("‹ Kappaleet") so the page name stands alone on the left. |

## 2. The skeleton (every screen)

```
┌ header  ≤ 48 px ─────────────────────────┐  page name (left) · ‹ Kappaleet (right)
│                                          │
│  MAIN CONTENT  — takes all the remaining │  the only part that scrolls
│  height; the reason the screen exists    │
│                                          │
├ action panel (only if the screen has one)┤  keypad / transport, fixed above the bar
└ bottom bar  ≤ 48 px ─────────────────────┘  tabs (song screens) or list actions (home)
```

- **Budget:** chrome (header + action panel + bottom bar) takes **at most 40 %** of a
  360 × 640 screen; the main content gets the rest. Check this before adding anything.
- **The page never scrolls as a whole when it has an action panel:** the screen is `h-dvh`, and
  only the main content scrolls.
- **One main action per screen**, the only large, coloured control. Everything else is
  secondary: `h-11`, `text-sm`/`text-base`, neutral colour.
- **No explanation text between controls.** Help sits behind an ⓘ button in the header row.
- **Don't repeat information** the main content already shows (no "now / next" box over a
  sheet that highlights the current bar).
- **Text scaling:** no wrapping in chrome rows (`whitespace-nowrap`), fixed heights; test each
  screen with the phone's largest text size (ux-principles 13).

## 3. Components (sizes are the contract)

| Component | Size | Notes |
| --------- | ---- | ----- |
| Header | `py-2`, title `text-2xl`; compact variant `py-1`, `text-lg` | Compact on the player. A subtitle (song name) is `text-sm`, one line. |
| Back button | `h-10` (compact `h-8`, tap area ≥ 44 px), text "‹ Kappaleet" | Right edge. |
| Bottom tab bar | `h-10` buttons in a `p-1` bar ≈ 48 px; emoji + label on one line, `text-sm` | Soinnut · Kappale · Tyyli · Soita. The selected tab is filled. |
| Secondary button | `h-11`, `text-sm`–`text-base`, `rounded-lg` | Undo, clear, the tempo steps, quality buttons. |
| Keypad key | `h-11`, a 6 × 2 grid of note names | Root colours from `ROOT_COLORS`. |
| Chip | `h-9`, `text-base` | Part tabs (A, B, intro…), quick fills. |
| Sheet bar | `h-11`, 4 bars per row, `border-l-2` bar lines | One component look in Soinnut and Soitto. |
| Zoom row | `h-14` beats, one row | The selected bar, big, above the keypad. |
| ⓘ help | `h-10 w-10` toggle | Opens a short text box above the content; never shown by default. |

## 4. Screens

### Kappaleet (home: the song list)
- **Main content:** the song list. Each row is `h-14`: the name plus the first chords in small
  text, and a 🗑️ at the end (asks once before deleting).
- **Header:** "tiluluuta" with the tagline.
- **Bottom bar:** + Uusi kappale (main action, wide) · Viritysmittari · Tietoa.

### Soinnut (chord entry)
- **Main content:** the sheet of the chosen part.
- **Header row 2:** round buttons (1. Sävelet / 2. Soinnut) and ⓘ; then the part chips.
- **Action panel, round 1:** zoom row, the note keypad, then Peru · Tyhjennä · Poista tahti.
  Tapping a bar selects it and opens the zoom. Tapping a beat in the zoom picks that beat. A note
  fills the whole bar (and moves on) or only the picked beat (then moves to the next beat).
- **Action panel, round 2:** ‹ chord ›, then the quality grid (duuri, molli, 7, maj7, m7, dim,
  sus4). Tapping a chord on the sheet selects it too.

### Soitto (player): a distraction-free view
- **Main content:** the sheet, full height, with the current bar highlighted and scrolled into
  view. The count-in shows as a big number over the sheet.
- **Header:** compact (song name and ‹ Kappaleet).
- **Transport row, the screen's toolbar:** −10 · −1 · [tempo, which is also tap tempo] · +1 ·
  +10 · ▶/■, one row of `h-11`.
- **Bottom tabs:** Apple's rule says the toolbar replaces the tab bar. Plan: while playing, hide
  the tabs and the header, leaving the sheet and the transport. A tap on the sheet shows them
  again (and hides them again); stopping restores them. **Built** (Task 14a).

### Kappale (name and form), Tyyli (time signature and styles), Viritin (tuner), Tietoa (about)
- These are list-like settings screens: short labelled sections with chips or rows, no action
  panel, so the page may scroll. Same header and bottom bar as above.

## 5. How to change the UI

1. Write the change here (or in the screen spec): what moves, the sizes, and why, with the
   pattern it copies.
2. Check the chrome budget (§2) and the component sizes (§3).
3. Then code it. At `review`, say which section of this file the change follows.

## Sources

- [apple-hig-tab-bars](../web/apple-hig-tab-bars.txt) — https://developer.apple.com/design/human-interface-guidelines/tab-bars
- [apple-hig-toolbars](../web/apple-hig-toolbars.txt) — https://developer.apple.com/design/human-interface-guidelines/toolbars
- [android-touch-target](../web/android-touch-target.txt) — https://support.google.com/accessibility/android/answer/7101858
- [bjango-interaction-density](../web/bjango-interaction-density.txt) — https://bjango.com/articles/interactiondensity/
- [ireal-editor-buttons](../web/ireal-editor-buttons.txt) — iReal Pro editor help
- [mdn-text-size-adjust](../web/mdn-text-size-adjust.txt) — text inflation
