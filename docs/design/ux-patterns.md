# UX pattern book: how every tiluluuta screen is built

Status: built (rewritten 2026-12-07, Task 18). The source of truth for layout, navigation,
buttons and icons. Spec first, code second: a UI change starts by editing this file, and the code
follows it. If code and this file disagree, the file wins until the user decides otherwise.

We don't invent UI patterns. Every rule below is taken from a saved source (Apple HIG, Material 3,
NN/g, iReal Pro); the source is named in the rule. Our own choices are marked "the user's call".

## 1. Rules from established systems

### Navigation

- N1. Navigation between the main areas is a bottom bar of 3–5 destinations. Each item is an icon
  with a short label under it; exactly one item is active, shown with an active indicator (a pill
  behind the icon), a filled or heavier icon and a bold label
  ([m3-navigation-bar](../web/m3-navigation-bar.txt), [apple-hig-tab-bars](../web/apple-hig-tab-bars.txt)).
- N2. The bar is persistent and is the main chrome of the screen; little extra space goes to other
  navigation ([nng-mobile-nav-patterns](../web/nng-mobile-nav-patterns.txt)). Tabs are never
  disabled or hidden; an empty screen explains itself (apple-hig-tab-bars).
- N3. Navigation and actions don't mix: the tab bar moves between areas, a toolbar holds actions,
  and on a phone they never stack. A screen with its own toolbar (the player) shows it in the tab
  bar's place ([apple-hig-toolbars](../web/apple-hig-toolbars.txt)).
- N4. A toolbar may hide for a distraction-free view if it comes back reliably (apple-hig-toolbars).
- N5. No hamburger menu ([nng-hamburger-menus](../web/nng-hamburger-menus.txt)).
- N6. The same information is not shown twice: the active tab already says which screen you are
  on, so the header doesn't repeat it (the user's call, 2026-12-07, Task 16).

### Buttons

- B1. One prominent (filled) button per screen, for the most likely action; one or two at most
  ([apple-hig-buttons](../web/apple-hig-buttons.txt); Material: "the filled style should be used
  sparingly, ideally for only one action on a page", [m3-buttons](../web/m3-buttons.txt)).
- B2. Emphasis comes from style, not size: buttons in one set have the same size, the preferred one
  has the stronger style (apple-hig-buttons).
- B3. Three styles, from strong to quiet: filled (primary colour), tonal (surface colour, for
  secondary actions), text (no background, for minor actions). Destructive actions use red and
  are never the filled primary (apple-hig-buttons, m3-buttons).
- B4. The label is the most important part: 1–3 words, starting with a verb where it can
  (m3-buttons, apple-hig-buttons). Prefer a word when it says more than an icon.
- B5. Hit area at least 44 × 44 px (Apple 44 pt, Google 48 dp); the visible shape may be smaller
  ([apple-hig-buttons](../web/apple-hig-buttons.txt), [android-touch-target](../web/android-touch-target.txt)).
  Children tap gross-motor: bigger is better, small close buttons fail
  ([nng-kids-physical](../web/nng-kids-physical.txt)). Our main actions are 56 px.
- B6. A few mutually exclusive options are a segmented control: segments of equal width in one
  track, the chosen one filled ([apple-hig-segmented](../web/apple-hig-segmented.txt)).
- B7. A button whose action takes time shows its progress in the button ("Ladataan…")
  (apple-hig-buttons).

### Icons

- I1. One icon family with one size grid, stroke weight and perspective: Lucide (24 px grid, 2 px
  stroke). No emoji, no text symbols as icons, no hand-drawn icons
  ([apple-hig-sf-symbols-icons](../web/apple-hig-sf-symbols-icons.txt); the user's call 2026-12-07).
- I2. Icons take the text colour and match the weight of the text next to them
  (apple-hig-sf-symbols-icons). Root note colours stay on keys and the sheet, never on icons.
- I3. An icon gets a short visible word wherever there is room; an icon-only button always has an
  `aria-label` ([nng-icon-usability](../web/nng-icon-usability.txt), apple-hig-sf-symbols-icons).
- I4. Active state: filled or heavier (stroke 2.5) icon; inactive: outline, stroke 2 (m3-navigation-bar).

### Dialogs

- D1. A confirmation only for a delete that can't be undone. The title says what happens, the
  buttons are verbs (Peruuta, Poista), Peruuta left and neutral, the destructive button red on
  the right, neither pre-selected ([apple-hig-alerts](../web/apple-hig-alerts.txt)).

### Charts

- C1. Edit on the chart you play from: tap a bar, then a keypad
  ([ireal-editor-buttons](../web/ireal-editor-buttons.txt)). Soinnut and Soitto show the same
  sheet, 4 bars per row.

## 2. The skeleton (every screen)

```
┌ header  ≤ 48 px ─────────────────────────┐  song name (left) · song list icon (right)
│                                          │
│  MAIN CONTENT: takes all the remaining   │  the only part that scrolls
│  height; the reason the screen exists    │
│                                          │
├ action panel (only if the screen has one)┤  keypad / transport, fixed above the bar
└ bottom bar  56 px + safe area ───────────┘  tabs (song screens) or list actions (home)
```

- Chrome (header + action panel + bottom bar) takes at most 40 % of a 360 × 640 screen.
- With an action panel, the screen is `h-dvh` and only the main content scrolls.
- One filled button per screen (B1). No explanation text between controls: help sits behind an
  `Info` icon button.
- Text scaling: chrome rows don't wrap (`whitespace-nowrap`), heights are fixed; try each screen
  with the phone's largest text size (ux-principles 13).

## 3. Components (`app/src/components/ui/`, sizes are the contract)

| Component | File | Size and look |
| --------- | ---- | ------------- |
| Button | `Button.tsx` | `variant`: filled (bg-primary, white), tonal (bg-surface, ink), text (no background, primary text), danger (red). `size`: md `h-11 text-base`, lg `h-14 text-lg`. Optional Lucide `icon` before the label (20 px md, 24 px lg). `rounded-xl`, `font-bold`, `whitespace-nowrap`, pressed state `active:translate-y-px`. |
| IconButton | `IconButton.tsx` | `h-11 w-11` tonal square with a 20 px Lucide icon and a required `label` (aria-label). `variant` tonal or text. |
| SegmentedControl | `SegmentedControl.tsx` | A track `bg-surface p-1 rounded-lg`, equal segments `h-9`; the chosen one bg-primary, white, bold (B6). `role="radiogroup"`. Used for the time signature and the chord rounds. |
| Header | `ScreenHeader.tsx` | `h-12`; title `text-xl` (the song name in a song), one line, truncated; back button on the right as an icon button: `House` (to the song list), aria-label "Kappaleet" (the user's calls: back on the right 2026-12-06, icon only 2026-12-07). A sub-list (the style picker) uses `ChevronLeft`. |
| Bottom navigation | `SongNav.tsx` | N1: 4 items, each a 24 px Lucide icon over a `text-xs` label; active: a `h-7 w-14` pill bg-primary/15 behind the icon, icon stroke 2.5, label bold, primary colour; inactive ink-muted. Height 56 px plus the safe area. |
| Chip | (in screens) | `h-9`, `text-base`, hit area 44 px (`before:-inset-y-1`). Part tabs (A, B, intro…), quick fills. |
| Keypad key | (Soinnut) | `h-11`, a 6 × 2 grid of note names; root colours from `ROOT_COLORS`. |
| Sheet bar | `ChordSheet.tsx` | `h-11`, 4 bars per row, `border-l-2` bar lines. |
| Confirm dialog | `ConfirmDialog.tsx` | D1. Box `max-w-xs`, two `h-12` buttons half width each. |

### Icon table (Lucide)

| Place | Icon | Visible word |
| ----- | ---- | ------------ |
| Tab Soinnut | `Music` | Soinnut |
| Tab Kappale | `Puzzle` (the song put together from parts; the user's call 2026-12-07) | Kappale |
| Tab Tyyli | `Drum` | Tyyli |
| Tab Soita | `Play` | Soita |
| Back to the song list | `House` (home: one of the few icons recognised without a word, [nng-icon-usability](../web/nng-icon-usability.txt); the user's call 2026-12-07, was `ListMusic`) | (icon only, aria-label Kappaleet) |
| New song | `Plus` | Uusi kappale |
| Tuner | `Gauge` | Viritin |
| About | `Info` | Tietoa |
| Help toggle | `Info` | (icon only, aria-label) |
| Delete song / bar | `Trash2` | (icon only, aria-label) |
| Undo | `Undo2` | (icon only, aria-label) |
| Clear | `Delete` | (icon only, aria-label) |
| Previous / next chord | `ChevronLeft` / `ChevronRight` | (icon only) |
| Player: open / close the tempo panel | `ChevronUp` / `ChevronDown` | the tempo number and "Tempo" |
| Tempo panel: tap tempo | `Hand` | Napauta |
| Tempo panel: steps | (no icon) | −10, −1, +1, +10 |
| Player: to the style screen | `Drum` | Tyyli |
| Play / stop | `Play` / `Square`, filled | (icon only, aria-label Soita / Lopeta) |
| New random name | `Dices` | Uusi |
| Quick fill | `Wand2` | the fill's name |
| Open / close the key choice | `ChevronDown` / `ChevronUp` | (icon only, aria-label Vaihda) |
| Microphone on / off | `Mic` / `MicOff` | the action |

## 4. Screens

### Kappaleet (home: the song list)
- Main content: the song list. Each row `h-14`: the name plus the first chords in small text, and
  a `Trash2` icon button at the end (asks once, D1: "Poistetaanko kappale?", Peruuta / Poista).
- Header: "Tiluluuta" in `text-3xl` (1.5 × the header title, the user's call 2026-12-07) with the tagline; at its right end a quiet `Info` link with "Tietoa" in
  `text-xs` under it (44 px hit area). About the software, so it stays out of the bottom bar
  (the user's call, 2026-12-07).
- Bottom bar: Viritin on the left as a tonal button (`Gauge` + "Viritin"), the main action on the
  right (thumb side): filled lg "Uusi kappale" with `Plus`.

### Song screens: Soinnut, Kappale, Tyyli, Soita
- Header: the song name as the title, the song list icon button on the right. No page name (N6).
- Bottom navigation (N1): Soinnut · Kappale · Tyyli · Soita, always there (N2).

### Soinnut (chord entry)
- Main content: the sheet of the chosen part, with full chord symbols in both rounds (round 1
  shows the kinds the guessed key gives, so the child hears and sees them before round 2).
- The key panel shows in both rounds: the key found from the first and last roots, marked
  "(arvattu)" until the child chooses one: a `ChevronDown` icon button (aria-label Vaihda) opens
  the note and duuri/molli choice, `ChevronUp` closes it (the user's call 2026-12-07; Task 21). Choosing fixes the key.
- Row under the header: the rounds as a segmented control (Sävelet / Soinnut; switching keeps the same bar and chord selected) and the
  `Info` help toggle; then the part chips.
- Action panel, round 1: zoom row with Undo · Clear · Delete bar as icon buttons at its end, then
  the note keypad. A bar tap selects it and opens the zoom; a beat tap in the zoom picks that
  beat. A note fills the whole bar (and moves on) or only the picked beat.
- Both rounds stay enabled; a part with no chords in round 2 says so, with a button to round 1.
- Action panel, round 2: previous / next chord, then the quality grid (duuri, molli, 7, maj7, m7,
  dim, sus4).

### Soitto (player): a distraction-free view
- Main content: the sheet, full height, current bar highlighted and scrolled into view; the
  count-in as a big number over the sheet.
- Transport row, the screen's toolbar (Task 25, 2026-12-07): one line, one height (h-14):
  Tyyli · tempo · play/stop. Configuration stays apart from the transport, and the tempo controls
  sit together around the one value they change
  ([ux-metronome-tempo-countin](../web/ux-metronome-tempo-countin.txt)).
  - Tyyli: a tonal `h-14 w-14` button, `Drum` icon over the word "Tyyli" (`text-xs`), as the tab
    shows it (principle 4); it opens Tyyli and the band keeps playing (while playing the tabs
    hide, so this is the child's way to the style).
  - Tempo: a tonal `h-14` button that takes the rest of the row: the BPM big (`text-2xl`) over the
    word "Tempo" (`text-xs`), a `ChevronUp` / `ChevronDown` at its right end. It opens and closes
    the tempo panel (`aria-expanded`). The number is always on screen (principle 6).
  - Play/stop: a round 56 px filled button with a filled `Play` / `Square` icon only, the screen's
    one main action; a universal media symbol, so it needs no word (nng-icon-usability).
- Tempo panel: opens in place above the transport row and pushes the sheet up; not a modal and no
  scrim, so the band keeps playing and every change is heard at once (a nonmodal bottom sheet for
  a short task, closed by the same button that opened it: [nng-bottom-sheet](../web/nng-bottom-sheet.txt)).
  Two rows, both h-11:
  - A tempo slider 40–200 for a rough setting, the exact value by the stepper under it
    (ux-principles 11, [design-nng-sliders](../web/design-nng-sliders.txt); the user's call
    2026-12-07, replacing Hidas / Keski / Nopea). The band follows while the finger drags. Over
    the slider, centred: only the Italian tempo word of the current tempo (twelve words from Largo
    to Prestissimo, ranges in `lib/song/tempoTerms.ts`; more words on the user's call 2026-12-07), big in a handwriting font (Dancing Script,
    `text-lg`, primary colour; a small touch, not a heading: the user's call); it changes as the finger drags (ux-principles 6). Under the
    track a small tick every 25 (50 … 200), no numbers (the exact number is on the tempo button);
    our own drawing, as the browser's tick marks don't show on iPhone. (The user's calls
    2026-12-07: no numbers, only the current word, centred.)
  - A stepper around the tap button: `−10` `−1` [Napauta] `+1` `+10`. The steps are tonal `h-11`
    buttons with the number as their word (B4: "−10" says more than a chevron); small steps
    by stepper, big jumps by the slider or tap ([apple-hig-steppers](../web/apple-hig-steppers.txt)).
    The middle is tap tempo: a `Hand` icon and "Napauta", showing "2/4" while the taps are counted.
  - The panel stays open until closed, also across play and stop.
- Chrome when stopped, panel closed: 48 + 64 + 56 = 168 px (26 % of 640). Panel open: + 124 =
  292 px (46 %), over the 40 % budget only while the child is changing the tempo when stopped; while
  playing, header and tabs hide: 64 + 124 = 188 px (29 %) with the panel open (§2).
- While playing, header and tabs hide (N3, N4); a tap on the sheet shows them; stopping restores
  them. The band keeps playing across the song tabs; a new style takes effect on the next beat.

### Tyyli (time signature, styles, mixer)
- Settings list, the page scrolls. Time signature as a segmented control (4/4 · 3/4 · 2/4) with
  its hint under it. No section titles on the time signature, the styles or the mixer: the controls say what
  they are (the user's call 2026-12-07); the titles stay as screen reader labels.
- Styles (Task 23): the list of the time signature's styles is on the screen, rows `min-h-14`
  with name and hint, a `Check` on the song's style. One tap sets the style for the whole song
  and plays it (ux-principles 1): A plays its verse, B its chorus, the frame its intro and ending,
  as Band-in-a-Box's substyles do ([style-biab-substyles](../web/style-biab-substyles.txt)).
- Under the list a text button "Osat erikseen" (`ChevronRight`) opens three rows (A-osa, B-osa,
  Intro/väli/loppu) with the style of each; a row opens the same list for that part (Task 15).
  The rows stay open while the parts have different styles, and the main list then has no check.
- Mixer (Task 20, the user's call 2026-12-07: sliders): one row per instrument (Rummut, Basso,
  Piano): label, a slider 0–10 (44 px tall hit area), a small tick mark under its middle (normal), and
  the number at the right end. 0 is off, 5 normal. A slider suits a rough setting where the exact
  value doesn't matter ([design-nng-sliders](../web/design-nng-sliders.txt)); the number and the
  mark show the state (ux-principles 6). It changes the sound at once, also while playing.

### Kappale, Viritin, Tietoa
- Settings-like screens: short labelled sections, no action panel, the page may scroll. Section
  titles `text-sm`, `px-3`, `gap-2`; rows and buttons `h-11`.
- Viritin's dial (2026-12-07, the user's call): our colours (grey track, green in-tune zone, pink
  needle) with the scales tuner's craft: tick marks across the track, minor every 5 cents, major
  every 10, the longest and darkest at 0 and ±50; a tapered needle; a shaded hub. The string rows
  have only their instrument names (Viulu, Kitara) above them, no "Kuuntele" line.
- Viritin listens as soon as it opens: the tap on the song list's Viritin button starts the mic,
  so there is nothing to press first (the user's call 2026-12-07). The advice line shows only
  while listening. The filled lg button "Mikrofoni päälle" (`Mic`) appears only when the mic is
  off: back from the background (the mic is turned off then), permission refused, or a phone
  that wants a tap of its own to start audio (iPhone). Leaving the page turns the mic off.

## 5. How to change the UI

1. Write the change here: what moves, the sizes, and the rule (§1) it follows.
2. Check the chrome budget (§2) and use the components (§3); no one-off button classes.
3. Then code it. At `review`, say which section the change follows.
