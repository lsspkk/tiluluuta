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
- N4. A toolbar may hide for a distraction-free view if it comes back reliably (apple-hig-toolbars). Soitto no longer does (Task 64, the user's call 2026-12-10).
- N5. No hamburger menu ([nng-hamburger-menus](../web/nng-hamburger-menus.txt)).
- N6. The same information is not shown twice: the active tab already says which screen you are
  on, so the header doesn't repeat it (the user's call, 2026-12-07, Task 16).
- N7. The phone's back gesture goes back one step inside the app (the user's call 2026-12-08,
  Task 36). Every screen has an address (`#/`, `#/viritin`, `#/tietoa`, `#/laulu/<id>/soinnut`
  … `/soita`, Tyyli's part list `#/laulu/<id>/tyyli/A`). Opening a song, the tuner or About adds
  a history step; switching tabs inside a song does not, so back from any tab goes straight to
  the song list ("up one level"); the part list on Tyyli is its own step, so back closes it.
  The House button and the part list's ChevronLeft do the same as back. Reloading opens the same
  screen; an address with an unknown song opens the song list. The band keeps playing on tab
  changes; leaving the song stops it, as before.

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
| Sheet bar | `ChordSheet.tsx`, `EditSheet.tsx`, shared look in `sheetLook.ts` | 4 bars per row, rows `h-8` with a `gap-2.5` light gap between them. The bars of each row sit on a faint grey band (`bg-ink/[0.018]`), every other band a little darker (`bg-ink/[0.065]`), so the light gaps separate the rows and the eye stays on its row (zebra striping, preferred by most readers, only with low contrast: [style-alistapart-zebra](../web/style-alistapart-zebra.txt)); the part gutter has no band. Bar lines thin and light (`w-0.5`, `ink/50`), exactly the band's height, one more at the row's end (the user's calls 2026-12-08: lines not longer than the row, bands with light gaps between). On Soinnut each beat's tap area reaches 6 px into the gaps: 44 px (B5). The playing / selected bar: a tint. |
| Chord symbol | `ChordSymbol.tsx` | Root and kind on one line, one size: `font-display-fun text-lg font-extrabold` ("Am", "G7"). No raised kinds and no root colours on the sheet (the user's call 2026-12-08: the raised "m" was hard to read, the colour lines too much). |
| Part badge | `PartBadge.tsx` | A rehearsal mark, as charts box their section letters ([ireal-editor-buttons](../web/ireal-editor-buttons.txt): "rehearsal letters"): a small flat pad in PART_COLORS, `h-7 min-w-7 px-1`, bold, `text-base` for one letter, 11 px for Intro / Väli / Loppu; no shadows, crisp edges (`rounded`, 4 px; no light border: it made the edge look soft, the user's call 2026-12-08). Slightly glassy and still: a gentle gradient on the top half (`from-white/20`), as glass reads on a plain background ([style-nng-glassmorphism](../web/style-nng-glassmorphism.txt): gradients, used sparingly). No animation: glass effects go sparingly on custom controls and their shine follows movement, not a timer ([style-apple-hig-materials](../web/style-apple-hig-materials.txt)); a breathing glow and a timed shine sweep were tried and turned down by the user (2026-12-08). In a `w-11` gutter left of the row where a part starts. |
| Sound status | `SoundStatus.tsx` | Task 54, 2026-12-09 (the user: "note icon in the top navbar that can be clicked and would open a dropdown telling the percent and what's happening, statistics, how many sounds"). In every header, left of the back button: a `h-11 w-11` text-variant icon button, Lucide `AudioLines`, aria-label "Äänet". While files download, a determinate progress ring around the icon (SVG, 2 px, primary; determinate because the amount is known: [ui-m2-progress-indicators](../web/ui-m2-progress-indicators.txt)); when all sounds are on the device the plain icon; no storage on this connection: the icon at half opacity. A tap opens the status panel, again closes it. The panel drops under the header, full width (Apple's HIG avoids popovers in compact views and uses a sheet: [ui-apple-hig-popovers](../web/ui-apple-hig-popovers.txt)), nonmodal, no scrim; a tap outside or Escape closes it. Inside (`rounded-b-2xl bg-surface shadow-lg p-3`): the percentage big (`font-display-fun text-2xl`), the title "Äänet" on its right only while sounds are missing (gone once all are loaded: the user, 2026-12-09), with a `h-1.5` linear bar under it; one line saying what is happening (downloading which file, up to date, offline, no storage on http); under it, small and muted, one plain sentence on where the sounds are kept (the browser's own storage for this site, seen in the browser's settings under site data; the user's call 2026-12-09: "super simple explanation where they are stored"); then rows of numbers (`text-sm`, label left, value right): "Äänitiedostoja" n / total, "Käytetty levytila" stored / total MB (no "storage used" row: the browser's estimate covers the whole site and old data, it showed 187 MB for 7 MB of sounds; removed by the user, 2026-12-09), "Latauksen kesto" (the band's last load time); last, only while the browser hasn't granted lasting storage, a tonal md button `HardDriveDownload` "Pidä äänet laitteella" that asks the browser (a tap is needed for Firefox's prompt: [store-webdev-persistent-storage](../web/store-webdev-persistent-storage.txt)). Once granted, the button is gone and nothing replaces it: a check row only repeated "all sounds are on the device" and looked clickable (the user, 2026-12-09). Header height unchanged. |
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
| Player: open / close the style panel | `Drum` | Tyyli |
| Player: where-are-we marker look | `Sparkles` | Pallo / Valot / Väri |
| Play / stop | `Play` / `Square`, filled | (icon only, aria-label Soita / Lopeta) |
| New random name | `Dices` | (icon only, aria-label) |
| Quick fill | `Wand2` | the fill's name |
| Kappale: copy a block | `Copy` | Tuplaa |
| Kappale: remove a block | `Trash2` | Poista |
| Kappale: play from a block | `Play` | Soita |
| Open / close the key choice | `ChevronDown` / `ChevronUp` | (icon only, aria-label Vaihda) |
| Microphone on / off | `Mic` / `MicOff` | the action |
| Soita: reset the sound engine | `Bot` (the user's call) | Resetoi äänimoottori |
| Header: sound status | `AudioLines` | (icon only, aria-label Äänet) |
| Sound status: keep the sounds | `HardDriveDownload` | Pidä äänet laitteella |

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
  Except Kappale: its header says "Kappale", because the song name is edited right
  under it and would show twice (the user's call 2026-12-08).
- Bottom navigation (N1): Soinnut · Kappale · Tyyli · Soita, always there (N2).

### Soinnut (chord entry)
- Main content: the sheet of the chosen part, with full chord symbols in both rounds (round 1
  shows the kinds the guessed key gives, so the child hears and sees them before round 2).
- The key panel shows in both rounds: the key found from the first and last roots, marked
  "(arvattu)" until the child chooses one: a `ChevronDown` icon button (aria-label Vaihda) opens
  the note and duuri/molli choice, `ChevronUp` closes it (the user's call 2026-12-07; Task 21). Choosing fixes the key.
  Under the duuri/molli control, the transpose row (Task 22a, 2026-12-08): "Siirrä koko
  kappaletta" then two tonal `h-11 w-14` buttons `−1` `+1` (a semitone each; the number is the
  word, as the tempo steps). Every chord and the key move together, the kinds stay; the key name
  in the panel's title changes and the new home chord sounds on each tap (principle 1). Kept
  apart from the note grid, which keeps its one meaning: "the song is in this key" (kinds follow).
- Row under the header: the rounds as a segmented control (Sävelet / Soinnut; switching keeps the same bar and chord selected) and the
  `Info` help toggle; then the part chips.
- Action panel, round 1: zoom row with Undo · Clear · Delete bar as icon buttons at its end, then
  the note keypad. A bar tap selects it and opens the zoom; a beat tap in the zoom picks that
  beat. A note fills the whole bar (and moves on) or only the picked beat.
- Step control (Task 44, 2026-12-08): the first row of the round-1 action panel is a segmented
  control (B6) `Tahti · ½ · Isku`: how much one note fills and how far the cursor then moves (a
  bar, half a bar, a beat). The user asked for a choice of where the cursor stops, perhaps a
  turnable knob; a knob was weighed and not taken: three exclusive choices are what a segmented
  control is for ([apple-hig-segmented](../web/apple-hig-segmented.txt)), and music apps set
  their snap or step length from a short fixed list (GarageBand's Time Snap of beats or bars,
  [pad-garageband-live-loops-cells](../web/pad-garageband-live-loops-cells.txt); Logic's step
  rate, [step-logic-ipad-step-sequencer](../web/step-logic-ipad-step-sequencer.txt)). `½` shows
  only in 4/4: in 3/4 half a bar is not whole beats, and in 2/4 and 6/8 it is the beat itself.
  - Tahti (the default): as before, a note fills the bar and moves to the next bar; with a beat
    picked in the zoom it fills that beat and moves one beat.
  - ½ and Isku: a note goes on the cursor's beat (beat 1 when the whole bar is selected), clears
    the beats it covers, and the cursor moves to the next half bar or beat, on into the next bar.
    So two chords a bar are two taps.
  - The row is `h-11` (the control's h-9 track); the panel grows by 48 px.
- Both rounds stay enabled; a part with no chords in round 2 says so, with a button to round 1.
- Action panel, round 2: previous / next chord, then the quality grid (duuri, molli, 7, maj7, m7,
  dim, sus4).

### Soitto (player): a distraction-free view
- Main content: the sheet, full height, current bar highlighted; the count-in as a big number
  over the sheet. While playing, the sheet is a window of at most 12 rows (the user's call
  2026-12-09: "3 verses, like 20 rows visible at once, that's just too much information"): the
  rows share the sheet's height evenly, at least a normal row each; the playing row keeps 6 rows
  below it in view, the rows above it are what was just played; near the end the window stops at
  the last row, so fewer rows lie ahead. When a new row starts, the whole window glides up one row
  (a 500 ms transform, none with Reduce Motion). Stopped, the sheet is the plain scrolling list.
  How it is drawn cheaply: `docs/dev/player-performance.md` (one cursor over the sheet, moved by
  transform; no re-render per beat). The sheet's rows are
  tight (`gap-1`) and part names sit in the left gutter, so more rows fit.
- Transport row, the screen's toolbar (Task 25, 2026-12-07): one line, one height (h-14):
  Tyyli · tempo · play/stop. Configuration stays apart from the transport, and the tempo controls
  sit together around the one value they change
  ([ux-metronome-tempo-countin](../web/ux-metronome-tempo-countin.txt)).
  - Tyyli: a tonal `h-14 w-14` button, `Drum` icon over the word "Tyyli" (`text-xs`), as the tab
    shows it (principle 4); it opens and closes the style panel (`aria-expanded`; Task 30), and is
    shown pressed (bg-primary/25) while the panel is open.
  - Tempo: a tonal `h-14` button that takes the rest of the row: the BPM big (`text-2xl`) over the
    word "Tempo" (`text-xs`), a `ChevronUp` / `ChevronDown` at its right end. It opens and closes
    the tempo panel (`aria-expanded`). The number is always on screen (principle 6).
  - Play/stop: a round 56 px filled button with a filled `Play` / `Square` icon only, the screen's
    one main action; a universal media symbol, so it needs no word (nng-icon-usability).
  - Loading (Task 40, 2026-12-08): only on a play before the band has loaded (Task 39: a loaded
    band starts at once). The loading state sits where the thumb is, not over the sheet (B7:
    progress in the button): the tempo button shows "Ladataan soittimia" and the percentage in place
    of the number, with a thin progress bar (`h-1`, primary) along its bottom edge; the play button
    shows a spinning `LoaderCircle` and still stops. No line over the sheet.
- Where-are-we marker (Task 31, 2026-12-09, the user's wish: "kids like fancy indicators of where
  the song is"): three looks, the child picks one, remembered on the device:
  - Pallo (the default): a ball in the highlight colour hops from beat to beat over the chord
    row, landing on each beat. The film sing-along's bouncing ball over the words, "to visually
    indicate the rhythm of a song, helping audiences to sing along"
    ([marker-wiki-bouncing-ball](../web/marker-wiki-bouncing-ball.txt)). It lands on the beat
    the player reports (the beat callback, delayed to the moment the beat is heard), then arcs to
    the next beat's place in exactly one beat, so it is never ahead of or behind the band.
  - Valot: a row of beat lights under the playing bar, the current beat lit (a groovebox's step
    lights): no movement, only a change of light.
  - Väri: the bar tint and the chord in the highlight colour, as before.
  Every look keeps the bar tint and the coloured chord, so the chord symbols stay readable.
  Motion has a purpose here (it shows the beat) and is optional: with the phone's Reduce Motion
  on, the ball sits still over the current beat (Apple HIG: "make motion optional", "add motion
  purposefully", [marker-apple-hig-motion](../web/marker-apple-hig-motion.txt);
  [anim-webdev-reduced-motion](../web/anim-webdev-reduced-motion.txt)). The ball is small and sits
  in the reading line, not at the screen's edge (the HIG: avoid motion in peripheral vision).
  Picking: a third square button in the transport row, left of the tempo (`h-14 w-14` tonal,
  `Sparkles` icon over the look's name, `text-xs`); a tap cycles Pallo → Valot → Väri and the
  sheet shows the new look at once (state on screen, principle 6). The tempo button shrinks; at
  360 px it is still ≈ 170 px wide.
- Sound repair (Task 45, 2026-12-08): under the sheet's last row, only while stopped, a quiet text
  button `Bot` "Resetoi äänimoottori" (Button text md; a robot for the machine, the user's call 2026-12-08). It starts the sound engine afresh (what
  closing the browser did when the sound began to crackle). Out of the way at the end of the song,
  so it is not tapped by accident; the band loads again on the next play (the loading state above).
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
- Style panel (Task 30, 2026-12-08; the pads rebuilt by Task 63, 2026-12-10): the same kind of
  nonmodal panel in the same place, so the sheet stays in view while the child changes the style
  (the user: "the kid won't want to click away from the song notes"). Only one panel is open at a
  time: opening one closes the other.
  - One block: the time signature's styles as a grid of small, almost square pads, every one in
    view at once, no scroll and no hint line (the user's call 2026-12-10: Task 41's two or three
    sideways-scrolling rows of h-14 w-24 pads "wasted lot of space and can not fit to the screen",
    the hint in the handwriting font was "useless confusing extra"). The pad family of Kappale: a
    dark panel (`bg-slate-900 rounded-2xl p-1.5`), 4 columns (≈ 77 px wide at 360 px), as many
    rows as the styles need (4/4: 16 styles, 4 rows; 3/4 and 6/8: 2 rows), `gap-1.5`.
  - A pad: `h-12`, `rounded-lg`, the style name centred in small capitals (`text-[11px] font-bold
    uppercase`, CSS `text-transform` so the text itself stays in normal case for screen readers:
    [style-stanford-all-caps](../web/style-stanford-all-caps.txt)); two lines at most, a long
    Finnish word hyphenated (`hyphens-auto`, the page is `lang="fi"`). Capitals suit a word or two
    read at a glance, not longer text ([style-nng-glanceable-fonts](../web/style-nng-glanceable-fonts.txt)).
  - Slight colour by family, as Push colours its pads by their track and shows state by shades of
    that colour ([pad-ableton-push2-colors](../web/pad-ableton-push2-colors.txt)): the dance band's
    styles pink (highlight), the Nordic folk dances green (emerald), the rest of the band blue
    (primary). Unchosen pads are dim tints on the dark panel (`bg-<family>/20`, text in a pale
    shade of the family), so neighbours differ little and families read as groups. The song's
    style is the family colour at full strength, white bold text, Kappale's white ring and soft
    glow (PAD_SELECTED): it differs by fill, light and ring, not by colour alone
    ([style-apple-hig-toggles](../web/style-apple-hig-toggles.txt)). When the parts have different
    styles, no pad is lit. No animation. The Dancepop styles come first (Tyyli's list order).
  - A tap sets one style for the whole song, as the main list on Tyyli does: while playing it
    takes over on the next beat; when stopped it plays the 4-bar preview (principle 1).
  - Height: 4 rows of 48 + 3 gaps of 6 + padding 12 + the panel's top line ≈ 230 px with 16
    styles, ≈ 120 px with 8.
  - Time signature, per-part styles and the mixer stay on Tyyli; the panel is the quick change.
- Header and tabs stay on screen while playing (Task 64, the user's call 2026-12-10: "hiding main
  nav or bottom nav also is not worth it"); no tap-to-reveal. The sheet window measures the height
  left between them. The band keeps playing across the song tabs; a new style takes effect on the
  next beat.
- Chrome, panel closed: 48 + 64 + 56 = 168 px (26 % of 640), playing or stopped. Tempo panel open:
  + 124 = 292 px (46 %); style panel open in 4/4: + 230 = 398 px (62 %), leaving ≈ 240 px, five or
  six rows of the sheet. Over the 40 % budget only while the child is changing the tempo or the
  style, both short tasks closed by the button that opened them.

### Viritin, Tietoa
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
