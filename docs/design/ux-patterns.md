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
| Note keys | `soinnut/NoteKeypad.tsx` | Everywhere a note is chosen (the keypad, the key, the bass note): a piano from C, two rows of `h-11`, light keys and dark in-between keys. The chosen one is filled `primary`, as every chosen option. Never a colour per note. Two looks: `piano` (dark and light keys) where notes are entered; `soft` where the note is a setting (the key panel): the same places in SegmentedControl's tinted tray, the in-between keys a shade deeper (the user, 2026-12-22: "a blend between dialog, and piano"). |
| Sheet bar | `ChordSheet.tsx`, `EditSheet.tsx`, shared look in `sheetLook.ts` | 4 bars per row, rows `h-8` with a `gap-2.5` light gap between them. The bars of each row sit on a faint grey band (`bg-ink/[0.018]`), every other band a little darker (`bg-ink/[0.065]`), so the light gaps separate the rows and the eye stays on its row (zebra striping, preferred by most readers, only with low contrast: [style-alistapart-zebra](../web/style-alistapart-zebra.txt)); the part gutter has no band. Bar lines thin and light (`w-0.5`, `ink/50`), exactly the band's height, one more at the row's end (the user's calls 2026-12-08: lines not longer than the row, bands with light gaps between). On Soinnut each beat's tap area reaches 6 px into the gaps: 44 px (B5). The playing / selected bar: a tint. |
| Chord symbol | `ChordSymbol.tsx`, `lib/sheet/fitBar.ts` | The chord font (`font-chord`: Open Sans, semi-bold), the root 18 px, what follows it 0.78 of that: m, dim, aug and a bass note on the line, the rest (7, maj7, sus4, 9) raised (the user, 2026-12-22). A bar too full for that gives its chords the room of its empty beats, then narrower letters, then smaller ones; only a very full bar puts the kind under the root. Chords never overlap. Why, and the sizes: [chord-symbols.md](chord-symbols.md). The "m" is never raised and there are no root colours on the sheet (the user's call 2026-12-08: the raised "m" was hard to read, the colour lines too much). |
| Part badge | `PartBadge.tsx` | A rehearsal mark, as charts box their section letters ([ireal-editor-buttons](../web/ireal-editor-buttons.txt): "rehearsal letters"): a narrow flat pad in PART_COLORS, `w-[18px] h-8` (the row's height), bold; a long name (Intro / Väli / Loppu) reads upwards in the narrow chord font (2026-12-22, so the bars get the width); no shadows, crisp edges (`rounded`, 4 px; no light border: it made the edge look soft, the user's call 2026-12-08). Slightly glassy and still: a gentle gradient on the top half (`from-white/20`), as glass reads on a plain background ([style-nng-glassmorphism](../web/style-nng-glassmorphism.txt): gradients, used sparingly). No animation: glass effects go sparingly on custom controls and their shine follows movement, not a timer ([style-apple-hig-materials](../web/style-apple-hig-materials.txt)); a breathing glow and a timed shine sweep were tried and turned down by the user (2026-12-08). In a `w-5` gutter left of the row where a part starts. |
| Sound status | `SoundStatus.tsx` | Task 54, 2026-12-09 (the user: "note icon in the top navbar that can be clicked and would open a dropdown telling the percent and what's happening, statistics, how many sounds"). In every header, left of the back button: a `h-11 w-11` text-variant icon button, Lucide `AudioLines`, aria-label "Äänitiedostot". While files download, a determinate progress ring around the icon (SVG, 2 px, primary; determinate because the amount is known: [ui-m2-progress-indicators](../web/ui-m2-progress-indicators.txt)); when all sounds are on the device the plain icon; no storage on this connection: the icon at half opacity. A tap opens the status panel, again closes it. The panel drops under the header, full width (Apple's HIG avoids popovers in compact views and uses a sheet: [ui-apple-hig-popovers](../web/ui-apple-hig-popovers.txt)), nonmodal, no scrim; a tap outside or Escape closes it. Inside (`rounded-b-2xl bg-surface shadow-lg p-3`): first the title "Äänitiedostot" (`text-lg font-bold`, always; the user's call 2026-12-12, it replaced the title that showed only while sounds were missing), then the percentage big (`font-display-fun text-2xl`), with a `h-1.5` linear bar under it; one line saying what is happening (downloading which file, up to date, offline, no storage on http); under it, small and muted, one plain sentence on where the sounds are kept (the browser's own storage for this site, seen in the browser's settings under site data; the user's call 2026-12-09: "super simple explanation where they are stored"); then rows of numbers (`text-sm`, label left, value right): "Äänitiedostoja" n / total, "Käytetty levytila" stored / total MB (no "storage used" row: the browser's estimate covers the whole site and old data, it showed 187 MB for 7 MB of sounds; removed by the user, 2026-12-09), "Latauksen kesto" (the band's last load time); last, only while the browser hasn't granted lasting storage, a tonal md button `HardDriveDownload` "Pidä äänet laitteella" that asks the browser (a tap is needed for Firefox's prompt: [store-webdev-persistent-storage](../web/store-webdev-persistent-storage.txt)). Once granted, the button is gone and nothing replaces it: a check row only repeated "all sounds are on the device" and looked clickable (the user, 2026-12-09). Then, always, two tonal md buttons full width: `Bot` "Resetoi äänimoottori" (moved here from under the player's sheet, the user 2026-12-12; it starts the sound engine afresh, what closing the browser did when the sound began to crackle, Task 45; the band loads again on the next play) and `RefreshCw` "Lataa äänet uudelleen" (the user, 2026-12-12: to hear changed samples without clearing site data by hand). It stops playback, empties the store and the band's decoded sounds, and downloads every file again; the ring and the bar show the download as on first start. Disabled while a download runs. Last, small and muted (`text-xs`), two plain sentences on how the sound is made: every note is a recorded sample, played in the browser with the Web Audio interface, the notes timed a moment ahead (the user, 2026-12-12: "few words about the technology"). Header height unchanged. |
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
| Tempo panel: back to the style's tempo | `RotateCcw` | Tyylin tempo 80 |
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
| Sound status: reset the sound engine | `Bot` (the user's call) | Resetoi äänimoottori |
| Header: sound status | `AudioLines` | (icon only, aria-label Äänet) |
| Sound status: keep the sounds | `HardDriveDownload` | Pidä äänet laitteella |
| Sound status: reload the sounds | `RefreshCw` | Lataa äänet uudelleen |
| Song list: the songbook | `LibraryBig` | Sointulappuja netistä |
| Songbook: a collection | `BookOpen` | the collection's title |
| Songbook: copy a chart into the song list | `CopyPlus` | Kopioi omaksi |
| Songbook: listen / stop | `Play` / `Square` | Kuuntele / Lopeta |
| Studio: choose a card / save / edit / delete | `Check` / `Check` / `Pencil` / `Trash2` | Valitse / Tallenna kuvio / (icon only) |
| Studio: roll new candidates | `Dices` | Arvo uudet |
| Studio: export / import picks and edits | `Download` / `Upload` | Vie tiedostoon / Tuo tiedostosta |

## 4. Screens

### Kappaleet (home: the song list)
- Main content: the song list. Each row `h-14`: the name plus the first chords in small text, and
  a `Trash2` icon button at the end (asks once, D1: "Poistetaanko kappale?", Peruuta / Poista).
- Header: "Tiluluuta" in `text-3xl` (1.5 × the header title, the user's call 2026-12-07) with the tagline; at its right end a quiet `Info` link with "Tietoa" in
  `text-xs` under it (44 px hit area). About the software, so it stays out of the bottom bar
  (the user's call, 2026-12-07).
- Bottom bar: Viritin on the left as a tonal button (`Gauge` + "Viritin"), the main action on the
  right (thumb side): filled lg "Uusi kappale" with `Plus`.
- The songbook entry (Task 93): a tonal row at the end of the list, `h-14`, `LibraryBig` + "Sointulappuja
  netistä" (the user's words), so the bottom bar keeps its two buttons and the one filled button stays
  "Uusi kappale" (B1). Shown also when the list is empty, right under the empty text.
- Song files (Task 174, 2026-12-22): the last row of the list, two tonal buttons side by side
  (`grid-cols-2`): `Upload` "Tuo tiedosto" and `Download` "Vie kaikki" (disabled when no
  song has chords). Import opens the phone's file picker, adds the songs at the top as new ones
  (a taken name gets a number; nothing is replaced) and stays on the list. One line under the row
  says what happened, the names of the songs added or why the file could not be read, and which
  chords it did not know (`role="status"`). Export opens the share sheet on a phone that can share
  a text file ([web-share-mdn](../web/web-share-mdn.txt)), else it downloads.
- The dev link (the user, 2026-12-20: "only on localhost … can be technical lists"): on the dev
  server only (`__APP_DEV__`), an icon button `FlaskConical` sits in the header before Tietoa
  (44 px, `text-ink-muted`, label "Kehitys"). It opens the Kehitys screen (`#/kehitys`): a plain
  technical list in sections, rows `h-11`, an icon and the name, a short grey line under it. The
  listening room's topics (links to `/listen.html#<topic>`, from the lab's topic list, so a new
  topic shows up by itself) and the app's own tools (Kuviopaja, Tyylistudio). The published app
  never shows the button and never ships the screen.

### Sointulappuja netistä (the songbook, Task 93)
- Three levels on one screen, each its own address and history step (N7): `#/kokoelmat` the
  collections, `#/kokoelmat/<collection>` its songs, `#/kokoelmat/<collection>/<song>` one chart.
  Back (the gesture or the header button) goes up one level; the header's back button is `House`
  on the first level and `ChevronLeft` below it.
- Level 1: header "Sointulappuja netistä"; one muted `text-sm` line saying the chords are taken
  from public sources on the internet; then a row per collection, `h-14`, like the song list: the
  title (`font-display-fun text-lg font-bold`) and the number of songs under it, `BookOpen` icon left.
- Level 2: header the collection's title; a row per song, `h-14`: the title and its first chords
  in small text, as on the song list.
- Level 3 (the chart): header the song's title. Under it, small and muted (`text-xs`): the
  original title, who wrote the music, and the source line (licence and where the chords come
  from, host names of the pages); a line more when the band plays some chords simpler or a bar
  was fitted. A progression chart (the study collections, Task 94) has no writer: its source line
  says it is a common chord progression, free to play, taken from music theory pages, and a line
  "Esimerkkejä: …" names a few songs that use it (title and artist only), so the child can
  listen to one. Then, on a chart with several verses and `breaks` (the Christmas songs, Task 177),
  one row: "Tahteja säkeistöjen välissä" (`text-sm`, may wrap) and at its right a segmented control
  `0 · 1 · 2 · 4` (B6, `w-52`; plus the length of the song's own interlude). It starts at what the
  chart has, redraws the sheet at once with the break as a Väli part, stops the preview, and
  decides what Kuuntele plays and Kopioi omaksi copies. Then the chord sheet, read-only, the player's own sheet (ChordSheet) with the
  cursor while it plays. Bottom bar: a tonal lg "Kuuntele" (`Play`, becomes "Lopeta" with
  `Square` while playing, "Ladataan…" while samples load, B7) on the left, and the filled lg
  "Kopioi omaksi" (`CopyPlus`) on the right: it adds the song to the song list (a free name:
  "Jouluyö, juhlayö 2" for the second copy) and opens the copy in Soita. Leaving a chart stops
  the preview.

### Song screens: Soinnut, Kappale, Tyyli, Soita
- Header: the song name as the title, the song list icon button on the right. No page name (N6).
  Except Kappale: its header says "Kappale", because the song name is edited right
  under it and would show twice (the user's call 2026-12-08).
- Bottom navigation (N1): Soinnut · Kappale · Tyyli · Soita, always there (N2).

### Kappale: sharing the song (Task 174)
- An icon button `Share2` "Jaa kappale" after the back button in the header: the song as a file, as
  on the song list (share sheet or download). Disabled while the song has no chords.

### Soinnut (chord entry)
- The sheet's card runs almost edge to edge (`mx-1 p-1`), for the widest bars (2026-12-22).
- Main content: the sheet of the chosen part, with full chord symbols in both rounds (round 1
  shows the kinds the guessed key gives, so the child hears and sees them before round 2).
- The key panel shows in both rounds: the key found from the first and last roots, marked
  "(arvattu)" until the child chooses one: a `ChevronDown` icon button (aria-label Vaihda) opens
  the note and duuri/molli choice, `ChevronUp` closes it (the user's call 2026-12-07; Task 21). Choosing fixes the key.
  Under the duuri/molli control, the transpose row (Task 22a, 2026-12-08; the text is the user's): "Transponointi"
  then two tonal `h-11 w-14` buttons `−1` `+1` (a semitone each; the number is the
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
- The keypad (Task 172, 2026-12-22; the user, 2026-12-09: "colours are so random, and also the
  order", "okay yea piano is ok"): a piano from C (from A until the user chose C, 2026-12-22:
  the black keys show as a piano's groups of two and three). Seven light keys `C D E F G A H` in one row, the
  five in-between keys dark and above their gaps, all `h-11`. Always the same place and order. No
  colour per note. The key panel and Lisää's bass notes use the same keys (the user, 2026-12-22, of
  the key panel: "strange rainbow in note names. this is not our ux").
- The step row, right of `Tahti · ½ · Isku` (Task 172), both `h-11`:
  - `Repeat` "Sama uudestaan": writes the bar before the cursor again and moves on, as a chart's
    `%` (iReal Pro and MuseScore have it as one key too).
  - A toggle chip `m 7` "Sointulajit", remembered: a row over the keypad with the chord just placed
    (or the tapped one) and `duuri molli 7 maj7 m7` for it, so G7 is G, then 7, without changing
    round. Off by default: the two rounds stay the normal way. Choosing a kind here fixes the key,
    as round 2 does. dim, sus4 and the rest stay in rounds 2 and 3.
- Choosing an area (Task 172; the user: "choose area copy, then click somewhere paste"). In every
  round, the `SquareDashedMousePointer` button "Valitse tahteja" in the rounds row, or a long press
  on a bar ([ux-material-selection](../web/ux-material-selection.txt): long press or a visible
  shortcut enters selection, then taps extend it).
  - The first tap marks a bar, the second marks everything between (before or
    after the first, so the texts never say first or last), a third starts again; a tap on
    the only marked bar clears it.
  - The action panel is replaced by the area's own while it is on: one line saying what to do or
    what happened, `Undo2` and `X` at its end, then three buttons: Kopioi (`Copy`), Liitä
    (`ClipboardPaste`), Poista (`Trash2`).
  - Kopioi marks the empty bar at the part's end, so Kopioi, Liitä doubles the area. Another bar or
    part can be tapped first. Liitä writes over the bars from the marked one on and adds bars at the
    end, as in MuseScore ([ux-musescore-copy-paste](../web/ux-musescore-copy-paste.txt)); one undo step.
  - The copy keeps every beat's chord, kind and bass. An area that starts on a held chord takes that
    chord along. It works between parts and songs, and is put on the system clipboard as text
    (`| C | Am . F . |`) for a message or the keyboard grid.
- Both rounds stay enabled; a part with no chords in round 2 says so, with a button to round 1.
- Action panel, round 2: previous / next chord, then the quality grid (duuri, molli, 7, maj7, m7,
  dim, sus4).
- Round 3, Lisää (Task 98, 2026-12-20): the chart kinds and the bass note, for the selected chord,
  without touching rounds 1 and 2 (the user: "should not mess up the process of easy chord chart
  making"). The segmented control gets a third option, `Lisää`, after Sävelet and Soinnut; nothing
  leads into it, so a child who never opens it never passes it (principle 5, progressive
  disclosure). It works like round 2: the same sheet and selection, the prev / next row with the
  chord's symbol, every tap plays the chord (principle 1). Under it:
  - The extra kinds of the chord's family, as keys labelled with the whole symbol (`C9`, `C6/9`,
    `Cm7♭5`), `grid-cols-4 h-11`, the chosen one filled: a major-family chord (duuri, 7, maj7,
    sus4 and their extras) shows sus2, 7sus4, 6, 6/9, add9, maj9, 9, 13, 7♭9, 7♯9, aug; a
    minor-family one (molli, m7, dim and their extras) m6, m9, m(maj7), m7♭5, dim7. The family
    is changed in round 2. Like iReal Pro, the common kinds are on the keypad and the rest behind
    one key ([ireal-editor-buttons](../web/ireal-editor-buttons.txt)).
  - The bass note: a small label `Basso`, then the note keys (the piano, as round 1's), labelled
    `/E`, `/G`. The chosen one is filled; the chord's own root means no slash bass.
  - Round 2 with an extra kind: no kind key is filled; tapping one replaces the extra kind (the
    bass note stays). The sheet and the header show the whole symbol (`C9/E`) in every round.
  - The panel is about as tall as round 1's (19 rem padding below the sheet).
  - On a laptop the keyboard grid (Task 95) takes any symbol typed; this round is the phone's way.

### Soinnut on a laptop: the keyboard grid (Task 95)
Sources: MuseScore's chord symbol entry (Space moves to the next beat,
[ux-musescore-chord-symbols](../web/ux-musescore-chord-symbols.txt)), the ARIA grid and combobox
keys ([ux-mdn-grid-role](../web/ux-mdn-grid-role.txt), [ux-mdn-combobox-role](../web/ux-mdn-combobox-role.txt)).
- A mode of Soinnut for a wide window and a keyboard: its own address
  (`#/laulu/<id>/soinnut/nappaimisto`, back returns to Soinnut). Entry: an icon button `Keyboard`
  "Kirjoita näppäimistöllä" in Soinnut's round row, shown only from 768 px (`md:`); the phone never
  sees it. The tap flow stays as it is.
- The help panel (the user, 2026-12-22: "a toolbar on left or right that can be hidden ... easy list"):
  `w-72` on the right of the grid from 1024 px, staying in view while the grid scrolls. On a
  narrower window it is hidden at first and opens over the grid's right side, the grid staying where it
  is; Escape closes it too (the user: "if screen is small hide/show is really only option"). Short groups (Kirjoita, Liiku, Tahdit, Valitse ja kopioi, Korjaa), a row per
  thing to do: what it does on the left, its keys drawn as keys on the right. The icon-only toggle `Keyboard` (label "Näppäimet") at the right
  end of the parts row (the user: "on first line ... with parts should be button") shows and hides it, the row
  staying in view under the header; on a wide window it is shown at first and the choice is remembered. Hidden, the grid takes the width.
  - `?` in an empty cell shows and hides it too, the usual key for this
    ([ux-primer-keyboard-shortcuts](../web/ux-primer-keyboard-shortcuts.txt)).
  - A thing the child has used gets blue keys, kept on the device: the list fills up as it is
    learned, and the typing goes on beside it (Figma's panel,
    [ux-figma-shortcuts-panel](../web/ux-figma-shortcuts-panel.txt)).
  - The most needed group is first ([ux-gnome-help-overlay](../web/ux-gnome-help-overlay.txt)), and
    the bar buttons show their shortcut on hover, where the action is
    ([ux-nng-accelerators](../web/ux-nng-accelerators.txt)).
- Layout `max-w-6xl`: the header (song name, back to Soinnut), then every part as a section in playing order (Intro, A, B, C, D, Väli, Väli 2, Loppu): the part's
  chip (its colour, as on the tabs) and its bars, four bars a row, a bar line (left border) before
  each bar, one cell per beat (`h-12`, `min-w-14`), the chord in `font-display-fun text-lg`, a
  held beat as a faint dot. Each part ends in one empty bar to type into.
- One cell has the cursor: a 2 px primary ring. Typing a chord symbol writes into the cell (the
  text shows as typed); Space, Enter or → takes it and moves to the next beat; `|` takes it and
  jumps to the next bar; ← ↑ ↓ move (↑ ↓ a row of bars); Home / End the row's ends; Backspace
  deletes a typed letter, or clears the cell; `.` makes the beat hold the chord before; Ctrl+Z
  undoes; Ctrl+Backspace removes the bar. A symbol the app cannot read keeps the cell open with a
  red ring, and a status line fixed above the bottom navigation (`aria-live`) says why; it also
  says what the band plays for a simplified kind, and how many bars a paste wrote.
- Areas (Task 173, 2026-12-22), whole bars inside one part: Shift + ← → ↑ ↓ or Shift + click marks,
  Ctrl+A marks the part, Escape clears. Ctrl+C, Ctrl+X, Ctrl+V as everywhere, through the system
  clipboard as text; Delete or Backspace removes the marked bars. Marked bars are tinted.
- Bars (the user, 2026-12-22: "some way to add bars and remove, some shortcut ... to end of part or
  current position"): Ctrl+Enter puts an empty bar at the cursor and pushes the rest on,
  Ctrl+Shift+Enter adds one at the part's end, Ctrl+Backspace removes the cursor's bar. The same as
  three small tonal buttons beside the chip of the part the cursor is in: `Plus` "Tahti tähän", `Plus`
  "Tahti loppuun", `Trash2` "Poista tahti" (the marked bars, when some are). An empty bar holds the
  chord before.
- Parts (the user, same day): Intro, A and Loppu always show; B, C, D, Väli and Väli 2 show when they have
  bars or were added. A row of small chips over the grid, `+B +C +D +Väli +Väli 2`, holds the hidden
  ones; a tap shows the part and puts the cursor in it. The arrows skip hidden parts.
- `%` in an empty cell writes the bar before again and moves to the next bar.
- `1`–`7` in an empty cell write the key's own chord on that step (in C: 1 C, 2 Dm, 5 G), as Hookpad
  does ([ux-hookpad-keyboard](../web/ux-hookpad-keyboard.txt)). Without a key yet they do nothing.
- Tab opens a list under the cell: the seven kinds of the typed root (or the cell's chord),
  ↑ ↓ pick, Enter or Tab takes, Escape closes. Shift+Tab is never caught, so the keyboard can
  always leave the grid.
- Finnish names: H is H, B is B♭ (as the app shows it), `Bb` too. A kind the app plays simpler
  (`Hm7b5`) is taken as the nearest kind, and the cell shows what is stored.
- A chord is heard when it is taken (as a tap is in Soinnut). Pasting a line (`C | G7 | Am F | C`)
  writes bars from the cursor's bar on; two chords in a 4-beat bar take two beats each.
- Typed kinds are kept: the first chord written fixes the song's key (round 2's "guessed" ends),
  so the tap flow never re-colours typed chords.


### Tyyli (style choosing, Task 90): one screen, a picture per style

The user, 2026-12-12: the old page was "impossible to use, too long page, too much extra page",
and the lab buttons did not show the genres at all. Research: [style-picker.md](../research/style-picker.md).
- Top: the time signature (SegmentedControl) and its one-line hint, as before.
- 4/4 (20 styles): the styles come in five groups, one lab each (dancelab, hitstudio, vintage,
  etno, indie). The group's lab banner is the switcher; there are no group chips and no group
  names (the user, 2026-12-12: the tab row "invents Finnish words to the style groups", and it was
  confusing that the banners did not switch). It opens on the chosen style's group. The other time
  signatures (3–7 styles) have no banner and show all their styles. NN/g: an image grid shows
  about 4 items a screen on a phone, so all 20 as pictures would be five screens
  ([ux-nng-image-vs-list-nav](../web/ux-nng-image-vs-list-nav.txt)).
- The banner (`aspect-[3/1]`, `rounded-2xl`): its picture and the lab's name in
  `font-display-fun text-3xl font-extrabold`, coloured from the banner's own palette: a fill
  colour, a 6 px outline drawn under it (`paint-order: stroke fill`) and a hard 3 px drop
  shadow, like retro poster lettering. No icon (the user, 2026-12-12: the flask icons were
  "horrible") and no dark fade over the picture. Per group (fill / outline / shadow): Tanssi
  cyan / deep violet / pink · Pop dark teal / cream / coral · Jazz pale mustard / navy / navy ·
  Folk red / cream / ink · Chill cream / dark brown / orange. The colour schemes: [genre-art.md](genre-art.md). A tap opens the lab as before
  (Tyyli's sub-view).
  - Switching, by NN/g's carousel rules ([ux-nng-carousel-usability](../web/ux-nng-carousel-usability.txt)):
    the controls sit inside the frame; five frames at most; show how many and where you are; no
    dots (people miss them on phones). So: a round 40 px arrow button at each edge, vertically
    centred (white/85 with a backdrop blur, `ChevronLeft` / `ChevronRight` in ink, a soft shadow),
    and a small counter pill "2 / 5" in the bottom right corner (black/40, white `text-xs`
    tabular numbers). The arrows wrap around (after the last comes the first).
  - Swipe: a horizontal drag of 40 px or more on the banner goes to the next or previous group and
    is not a tap. The grid under it shows that group's styles at once.
  - The name sits right of the left arrow (`left-14`), so the arrow never covers it.
- The styles: a 2-column grid of picture tiles (`aspect-[4/3]`, `rounded-2xl`, gap 8 px): the
  picture covers the tile, a dark fade along the bottom, the name in white `text-lg font-bold`
  and the hint under it in `text-xs` white/80, one line. Chosen: a 4 px primary ring and a
  white round `Check` badge in the top right corner. A tap sets one style for the whole song and
  plays it (as before).
- Pictures: `app/public/art/<style id>.webp` and `<lab id>.webp`, all in their family's look
  (art-sources.md). Missing one: the tile shows its family's two-colour gradient, so the page
  works before the pictures exist.
- Under the grid, a quiet text row that opens in place, closed by default: "Osat erikseen" (the
  per-part rows, as before; open by itself when the parts have different styles). The mixer
  ("Soittimien voimakkuus") moved to Soitto's style panel (Task 118).

### Soitto (player): a distraction-free view
- Main content: the sheet, full height, current bar highlighted; the count-in as a big number
  over the sheet. While playing, the sheet is a window of at most 12 rows (the user's call
  2026-12-09: "3 verses, like 20 rows visible at once, that's just too much information"): the
  rows keep the stopped list's spacing, as many as fit, and any height left over stays empty
  below (2026-12-10: rows stretched to fill a tall screen "look awful"); the playing row keeps 6 rows
  below it in view, the rows above it are what was just played; near the end the window stops at
  the last row, so fewer rows lie ahead. When a new row starts, the whole window glides up one row
  (a 500 ms transform, none with Reduce Motion). Stopped, the sheet is the plain scrolling list.
  How it is drawn cheaply: `docs/dev/player-performance.md` (one cursor over the sheet, moved by
  transform; no re-render per beat). The sheet's rows are
  tight (`gap-1`) and part names sit in the left gutter, so more rows fit. The sheet runs almost edge to edge
  (`px-1`) and the gutter is 20 px, so each of the 4 bars is as wide as the phone allows.
- Tap a chord to play from there (Task 116, the user 2026-12-19: "if i click/tap on a chord of the
  song the playing should move there"): while playing, the band moves at once to the start of the
  tapped chord (the beat where it began in that bar) and plays on, no count-in. Stopped, a tap only
  chooses where Play starts (the user: "i should also click the play button" and "should use
  playing cursor to indicate that position"): the playing cursor rests on that chord in the
  child's marker look (bar tint, the chord lit, the ball or light still over it), and Play starts
  there after the count-in; tapping the first chord
  brings it back to the start. The chosen start stays until another tap or another song. The whole
  sheet is the tap area; while loading a tap does nothing. No extra control: the chord itself is
  the target.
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
- Sound repair: moved to the sound panel in the header (ux-patterns §3 Sound status; the user, 2026-12-12).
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
  - The style's tempo (Task 156, the user 2026-12-20: "if i choose a style, the tempo gets
    optimized for that style"): choosing a style for the whole song (here or on Tyyli) sets the
    tempo the style was written for, as long as the child has not set a tempo by hand (the slider,
    a step or tap tempo mark the song's tempo as the child's). Once set by hand, a style change
    keeps it, and a third row appears in this panel, only while the tempo differs from the style's:
    one tonal `h-11` button across the panel, `RotateCcw` and "Tyylin tempo 80". Tapping it puts the
    style's tempo back and hands the tempo to the style again.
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
    rows as the styles need (4/4: 23 styles, 6 rows, since M14's acoustic styles and IndieTrip's
    Christmas styles joined; 3/4: 10, 3 rows; 6/8: 2 rows), `gap-1.5`.
  - Each pad shows its style's art (the same picture as its Tyyli tile, `app/public/art/<id>.webp`;
    the user 2026-12-13: the switcher "should take more impact from the art ... with some
    transparency"). The picture fills the pad (`object-cover`) with a dark overlay over all of it,
    since the name sits in the middle, not at an edge: a whole-image overlay, not a bottom fade,
    keeps centred text readable on any picture ([style-smashing-text-over-images](../web/style-smashing-text-over-images.txt),
    [style-ishadeed-text-over-image](../web/style-ishadeed-text-over-image.txt): aim for 4.5:1,
    test the overlay on a white picture). Task 101 tested it: a mock of the pads at their real size
    (every picture, chosen and not) showed white names lost on the light pictures (Folk, Jenkka,
    Pop) when chosen, under the flat overlay. So the dark layer is a radial gradient under the name
    (Ishadeed's gradient overlay, centred because the name is): black 75 % in the middle, 45 % at
    a quarter out, clear at the edges, over a light flat overlay (`bg-black/10` chosen,
    `bg-black/35` not). The edges of the picture stay bright, which also tells the chosen pad
    apart. Unchosen: the picture at half opacity over the family tint; chosen: at full strength,
    the white ring. The name is white with a soft shadow. A missing picture leaves the family
    gradient of the Tyyli tiles.
  - A pad: `h-12`, `rounded-lg`, the style name centred in small capitals (`text-[11px] font-bold
    uppercase`, CSS `text-transform` so the text itself stays in normal case for screen readers:
    [style-stanford-all-caps](../web/style-stanford-all-caps.txt)); two lines at most, a long
    Finnish word hyphenated (`hyphens-auto`, the page is `lang="fi"`). Capitals suit a word or two
    read at a glance, not longer text ([style-nng-glanceable-fonts](../web/style-nng-glanceable-fonts.txt)).
  - Slight colour by family, as Push colours its pads by their track and shows state by shades of
    that colour ([pad-ableton-push2-colors](../web/pad-ableton-push2-colors.txt)): the dance band's
    styles pink (highlight), the Nordic folk dances green (emerald), the rest of the band blue
    (primary). The tint sits under the picture: an unchosen pad's half-transparent picture shows
    it (`bg-<family>/40`), so families still read as groups; the song's style is the family colour
    at full strength under the full picture, Kappale's white ring and soft glow (PAD_SELECTED): it differs by fill, light and ring, not by colour alone
    ([style-apple-hig-toggles](../web/style-apple-hig-toggles.txt)). When the parts have different
    styles, no pad is lit. No animation. The Dancepop styles come first (Tyyli's list order).
  - A tap sets one style for the whole song, as the main list on Tyyli does: while playing it
    takes over on the next beat; when stopped it plays the 4-bar preview (principle 1).
  - Height: 4 rows of 48 + 3 gaps of 6 + padding 12 + the panel's top line ≈ 230 px with 16
    styles, ≈ 285 px with 18 (5 rows), ≈ 120 px with 8.
  - The mixer on top of the panel (Task 118, the user 2026-12-19: "move the equalizer into same
    menu as the style ... on top have volume control for all instrument groups ... minimal slider
    design ... mixers are usually top down sliders"; then: "this must fit to [the styles' look]
    ... i thought you have more than 3 instruments in a style, why not having controls for all of
    them"): a fader for the kit (Rummut) and one for every instrument the song's styles play (the
    basses first), in the pads' dark panel (`bg-slate-900 rounded-2xl p-1.5`, `gap-1.5`). Each
    channel is a strip like a pad (`rounded-lg bg-white/5`), sharing the row equally. Minimal
    and hardware-like, greys with one accent (the user 2026-12-19: the coloured caps "look like
    toy ... minimalistic modern, then some tech and music hardware style"; a near-monochrome
    palette with one accent, [mixer-te-design-language](../web/mixer-te-design-language.txt)): a
    dark groove (`w-1 bg-black/60`, `h-30`, 1.5 × the first 80 px) filled up to the cap in the
    channel's blue: the app's primary with a small shift per channel (sky, indigo, cyan; the
    user: "blue was great ... just do minor colour change difference per instrument"), as a slider's track fills to its thumb; a tick per step on the left, the normal (5)
    one longer and brighter (tick marks for the scale,
    [mixer-apple-hig-sliders](../web/mixer-apple-hig-sliders.txt)); the cap the three tried caps in one (the user: "merge all those 3 together using all of
    their ideas"): a pad's rounded shape (`h-6 w-9`), crisp: a thin dark edge and a tight shadow, no bevel (the user: the lit shading had "too much 3d"), a desk
    cap's light metal body (`from-slate-100 to-slate-400`), and its indicator line across the
    middle as a thin stripe in the channel's blue, sliding up and down (up is louder); the name under it in the pads' small
    capitals (`text-[10px] font-bold uppercase`, white at 70 %), no numbers. Drag or tap on the strip;
    arrow keys, Home, End. When none of the song's styles plays drums, the Rummut fader is
    shown dimmed (40 %) and does not move (`aria-disabled`; the user 2026-12-19: "if some style
    has no drum the volume slider could be disabled"), so the row keeps its shape from style to
    style. The levels are the device's, by instrument: a fader holds in every
    style and song that plays that instrument; heard at once, also while playing. It left Tyyli
    ("Soittimien voimakkuus" is gone). Height: + about 170 px.
  - Time signature and per-part styles stay on Tyyli; the panel is the quick change.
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
- Tietoa's version line (the user, 2026-12-13: "last commit hash long version there as the version
  number at the bottom of the screen fixed"): fixed to the bottom edge, above the safe area,
  `text-xs text-ink-muted`, centred: "Versio" and the full 40-character commit hash the build was
  made from, in a monospace font that may wrap. The dev server shows "kehitys" (development)
  after the hash. The page gets bottom padding so the last link isn't hidden behind it. Its job:
  to see on the phone which version is running, and compare it with the latest commit.
- New versions (the same day): the app checks for a new version on start and whenever it comes
  back to the front. A new version loads by reloading the page, but never while the band plays:
  it waits until playing stops. The songs are saved on the device, so a reload loses nothing.

### Style worlds (Task 56): listen and choose

The child (or the user) hears a style's options and sets how often the band plays each (the user,
2026-12-10: "listening few options and selecting those that are used by default, and perhaps
offered as variations"). Choosing only; editing is Kuviopaja. Reworked 2026-12-10 on the user's
test: "labels take too much space, more dense layout"; the moves per chord change (I → V,
I → IV) were "totally lacking"; Usein / Joskus / Ei should be "mathematical priority numbers …
numeric percentage … easy to control how often a certain change is used".
- One page for every world; a world is data (its name and styles). A world shows once one of its
  styles has options.
- Task 100 (2026-12-13): every style is a lane style now, so each world lists all of its genre's
  styles (DanceLaboratory: Disko, Dance; HitStudio: Pop, Purkkapop, Rock, Balladi; VintageWorld:
  Swing, Bossa, Dixie, Jazzvalssi, 6/8 swing and blues; EtnoJourney: Folk, Country, the waltzes,
  Polkka, the marches and the Nordic dances; IndieTrip: Kehtolaulu, Tuutulaulu). A style's options
  count its own beats: a bar of 3/4 is 3 beats, of 2/4 and 6/8 two (was 4 for every style).
- Reached from Tyyli: its family's banner over the style grid (§ Tyyli, Task 90; was one tonal
  md button per world). It opens as Tyyli's sub-view (`#/laulu/<id>/tyyli/<world>`), so back (gesture or
  the header's `ChevronLeft`) returns to Tyyli (N7). Same skeleton as the per-part style list:
  header, a scrolling page, SongNav.
- Round 4 (the user, 2026-12-10, on round 3's one-instrument-at-a-time cells: "now there's too
  little visible … why not use sliders to adjust how often some pattern is used?"). How often is an
  approximate value, the case where a slider fits: a coarse range, the value shown beside it, not
  under the thumb ([design-nng-sliders](../web/design-nng-sliders.txt); principle 11 allows a
  slider for a rough setting). The slider is narrower than −/+ steps, so the whole style fits again.
  Then the user: "instruments all visible then harmonizations", and round 5 (2026-12-10: "simply
  have A/B/C/D names … then secondary tab row beneath to choose Soittotyyli, Yleiset vaihdot and
  Harvinaiset vaihdot"). Top to bottom, under the header:
  1. A SegmentedControl A / B / C / D: the song's four parts (Kappale's names). Each has its own
     settings: a lane style keeps a variation per song part (C starts as a copy of A, D of B).
  2. Under it a second SegmentedControl, the secondary tabs ([ui-m3-tabs-usage](../web/ui-m3-tabs-usage.txt)):
     Soittotyyli / Yleiset vaihdot / Harvinaiset vaihdot.
  3. Only when the world has more than one style: a wrapping row of style chips (`h-9`, the Chip
     of §3). One style on the page at a time.
  4. Soittotyyli: every instrument of the style that has options, one after the other: its name
     as a small label (`text-xs` muted), then one row per option (`h-11`, `bg-surface rounded-lg`,
     `gap-0.5` between rows): a play button (`h-10 w-10`, `Play` / `Square`, filled while it
     loops), the name (`w-28`, `text-sm`, truncated), a slider 0–9 in whole steps (`input
     type=range`, `accent-primary`, fills the rest), the share beside it (`w-10`, `text-xs` muted,
     `tabular-nums`, "25 %"). An option at 0 is dimmed (`opacity-50`).
  5. Yleiset vaihdot / Harvinaiset vaihdot: a wrapping row of chord-change chips by degrees in the
     song's key: common I → IV, I → V, IV → V, V → I, IV → I, I → vi, vi → IV, V → vi, ii → V;
     rarer vi → ii, ii → vi, iii → vi, I → iii, IV → vi, V → IV, iii → IV, I → ii, ♭VII → I (the
     user, 2026-12-10: "you do not have IV-V or V-I or II-VI or VI-IV"). A minor key counts from its
     relative major (Am → F is vi → IV). Under the chips every instrument with endings for the
     chosen change, in the same rows. A change in neither list plays only the plain options.
- Weights and shares: Band-in-a-Box's 0–9 (0 never, 9 always where it fits; the slider's steps),
  and the share is the weight over the total of the options that fit the same spot and length
  (the arranger's draw, lib/styles/pick.ts). Names (the theory per role: docs/patterns/theory.md):
  "Perus" (the style's own bars), "Vaihtoehto n" ("· 2" for a 2-beat pattern), "Synkooppi 3" /
  "Synkooppi" (beat 3, or beats 2–4, an 8th early); in the change tabs the plain options that
  compete there, then the bass lines by the note before and the passing note ("3 → asteikko",
  "5 → puoliaskel"), "Perussävel", "Kvintti", "Sidottu etuajassa", and the chords by how the voices
  move ("Lähin", "Yhteiset sävelet", "Vastaliike", "Ylös", "Alas"; "· etuajassa" when the chord
  comes an 8th early, tied over the change).
- Export (the user, 2026-12-11: "super simple way to export the preferred selections … a button
  that copies json to clipboard"): at the bottom of the page a full-width tonal md button,
  `ClipboardCopy` "Kopioi valinnat". A tap copies every choice of this device for every style,
  part and change as the text of `fun-edits.json` (Kuviopaja's export); for 2 s the button reads
  "Kopioitu" with a `Check` icon. On http (the dev server on the phone) the old copy command is
  used, as the Clipboard API needs https.
- A play tap loops the option over chords it fits (for a move, the chosen change), through the
  app's band (the Kuviopaja loop); another tap or another option stops it. A change is heard in
  songs at once.
- No new visual effects: the existing components and colours only.

### Kuviopaja (the pattern workbench, Task 61)

For the adult who works the styles, not for the child (the user's call 2026-12-10: "not demo,
tool to adjust and work the patterns"). Denser than a child's screen, with the same components
and touch sizes (B5: 44 px hit areas).
- Address `#/paja`, a level-1 screen like Tietoa. Entry: a quiet text link at the bottom of
  Tietoa ("Kuviopaja"); not in any navigation bar (the child doesn't meet it). Header: title,
  `House` back to the song list.
- Top to bottom, a settings-like page that scrolls (as Viritin, Tietoa):
  1. Style: a SegmentedControl of the dance styles (B6).
  2. Part: a SegmentedControl Säkeistö / Kertosäe / Intro.
  3. Instrument: a wrapping row of chips (`h-9`, the Chip of §3), one per lane: the drums by
     name, Basso, the chord instruments by name. The chosen one filled.
  4. Patterns of the lane: one card per pattern (`rounded-xl bg-surface p-2`): its name and
     length in beats on the first line, the weight as −/+ steps (0–9, principle 11: no slider),
     a play IconButton (`Play` / `Square`). The selected card has the primary ring. Under the
     selected card, its masks as toggle chips (`h-9`): the move to the next chord (+2 −2 +3 −3
     +4 +5 tritoni sama loppu), the chord kind (duuri molli 7 maj7 m7 dim sus4), the place
     (eka, keski, viimeinen); none chosen = fits everywhere.
  5. The step grid of the selected pattern: one row of 16 cells per bar (8 for a 2-beat
     pattern), cells `h-11`, beats separated by a wider gap, the step's letter in the cell; a tap
     cycles the letter through the lane's letters and the rest ("."). Each change is heard at once
     (principle 1: the loop restarts with the edit).
  6. Listening: a SegmentedControl Kaikki / Soolo / Ilman (all instruments, only this lane,
     all but this lane).
  7. Actions in one row of tonal md buttons: Uusi kuvio (`CopyPlus`, a copy of the selected
     pattern as a new alternative), Palauta (`RotateCcw`, undo every edit of this lane), Vie
     (`Download`, downloads `fun-edits.json` and copies it to the clipboard).
- The loop plays a short test song through the app's own arranger and band: the chord for the
  pattern's length, then the chord its first "next" mask asks for (C, then F for +4), in the
  pattern's first chord kind, looped; only the selected pattern of the lane is switched on.
- Edits are kept on the device and apply to every song on this phone; the exported file, put in
  the repo as `app/src/lib/styles/fun-edits.json`, makes them everyone's.

### Tyylistudio (the style studio, Task 86): build each part's band patterns on a desktop

For the user, building the style library (epic M15; research:
[variation-studio.md](../research/variation-studio.md)). The one screen made for a desktop: a
mouse, a keyboard, a wide window. It still works on a phone, as one stacked column. The model (the
user's call 2026-12-12): a part (Intro, A, B, C, D) gets a few band patterns, each one card per
instrument, with how often each plays; they play on every chord. Patterns made for one chord
change are extra, for someone with time.
- Address `#/studio`, a level-1 screen. Entry: a quiet text link "Tyylistudio" at the bottom of
  Tietoa, next to Kuviopaja; not in any navigation bar. Header: title, `House` back.
- Top row: the style as a SegmentedControl of the eight lane styles.
- Wide window (≥ 1024 px): three columns, `grid-cols-[20rem_1fr_20rem]`, gap 16 px. Narrow: the
  same three blocks stacked.
- **Left: the part and its patterns.**
  - How the page works, three short muted lines (`text-sm`): pick the part; build a pattern by
    choosing one way for every instrument and saving it; set how often each pattern plays.
  - The part as chips (Intro, A, B, C, D: the parts the style has).
  - "Kuviot": the part's band patterns, one row each (`rounded-xl bg-surface p-2`): its name
    ("Kuvio 1"), a play button (`Play` / `Square`, the whole pattern with the band), an edit
    button (`Pencil`: loads it into the middle), a delete button (`Trash2`); under it the lab's
    slider 0–9 with the share "35 %" beside it (a 9 plays always, else weight over the sum).
    The pattern being edited has the primary ring.
  - Under the list, for development: "Vie tiedostoon" (`Download`, `tiluluuta-styles.json`: the
    studio's patterns and the style edits they make, in the fun-edits.json format) and "Tuo
    tiedostosta" (`Upload`, adds a file over this device's: what the file has wins).
- **Middle: the selection.** Its title says what is being built: "Uusi kuvio", "Kuvio 2" (editing)
  or "I → IV" (a chord-change pattern). Then one block per instrument (drums, bass, chords, in
  the lane order): the instrument's name (`text-xs font-bold uppercase`, muted) with a small
  volume and the `Dices` button, in that order with the same `gap-4` between the three (the
  user, 2026-12-12). The dice "Arvo uudet" (`h-7 w-7`; eight new ways to play, the chosen one
  and the style's own stay; hidden when it has eight or fewer). The volume is the instrument's in
  this part (the user, 2026-12-12: "volume control for each part for each instrument"): a range input
  `w-32` from −12 to +12 dB in 2 dB steps, a tick at 0 as in the song mixer, and the value
  (`text-xs tabular-nums`, "0 dB" muted, other values primary). It is the part's, not the
  pattern's: shown only while building band patterns, saved at once, and a playing loop restarts
  so it is heard. 4 px below the row its eight cards in two rows of four. The style's own pattern
  ("Tyylin oma kuvio") is always the first card and never rolled away, so every other card can be
  compared with it (the user, 2026-12-12); it is tinted with the highlight colour
  (`bg-highlight/10`, its letter and name `text-highlight`) where the others are white. Between
  instruments `gap-6` (24 px). Each instrument is one box (common region, a background makes a
  group: [ux-nng-common-region](../web/ux-nng-common-region.txt); the user, 2026-12-12: "clearer
  visual difference between the title of instrument rows and the cards"): `rounded-2xl
  bg-ink/[0.06] p-3`, its name row on top in `text-base font-bold` ink (not the small muted
  caps), 8 px down to its cards, which stay white on the box. Every instrument of the
  part has its row, also one with no cards yet (a pad holding the chord): its volume and one muted
  line "Tälle soittimelle ei ole vielä vaihtoehtoja". A card
  (`rounded-xl bg-surface p-2.5`, the chosen one with the primary ring, the playing one tinted):
  the letter, the name in plain words (`text-sm`, two lines at most), a read-only strip of its 16
  steps, and small equal `h-7 w-7` buttons (3/4 of the earlier `h-9`, icons 12 px; the user,
  2026-12-12): play with the band (`Play`), "S" alone, both filled with a `Square` while playing;
  at the right end "Valitse" (`h-7`, `text-xs`, `Check`, filled when chosen). One
  choice per instrument; an instrument nobody chose plays its own pattern.
  - A drum card's step strip can be edited (the user, 2026-12-12: "click there and just add/remove
    the drum from that beat"): each of the 16 steps is a button (`h-7`, the whole strip a row of
    them); a tap adds or removes the hit. The card then becomes the edited version: its name
    "Oma muokkaus", it is chosen at once, it keeps its place, and a loop playing it restarts with
    the change. An added drum hit takes the loudness the style's own bar has on that step, else
    the card's most common one. Bass and chord cards are edited the same way, for their rhythm
    only (the user, 2026-12-12: "the height or note or voicing would be same, as is in that
    pattern"): an added hit repeats the note or chord sound that sounds at that step (the hit
    before it, else the first after it), and a chord card keeps its voicing (its top note).
  - With the band means the whole selection: this card, and every other instrument on its chosen
    card (else its own pattern). Space stops.
  - Under the blocks: "Tallenna kuvio" (filled md, `Check`): saves the selection as a new pattern,
    or over the one being edited, and clears the middle for the next; "Peruuta" (tonal, while
    editing). For a chord-change pattern: "Tallenna vaihto".
  - The loop: a band pattern holds each chord two bars (C C F F); a chord-change pattern plays
    its change, one bar each (G, C for V → I).
- **Right: chord changes** (secondary). One muted paragraph: a part's patterns play on every
  chord; a change can have its own way to move into the next chord (bass and chords), which
  then always plays there. Then one row per common change (I → IV … ii → V): the label, "oma"
  when it has one, and two text buttons: "Määritä" (`Pencil`: loads the change into the middle)
  and "Tyhjennä" (`Trash2`, only when set).
- Every save, slider and delete goes into the styles on this device at once: a part with band
  patterns plays them (one drawn per 4 bars, the same for every instrument; lib/styles/pick.ts
  drawBand), its instruments' own patterns off; a chord-change pattern plays always on its
  change (weight 9). The world page and every song play them.

## 5. How to change the UI

1. Write the change here: what moves, the sizes, and the rule (§1) it follows.
2. Check the chrome budget (§2) and use the components (§3); no one-off button classes.
3. Then code it. At `review`, say which section the change follows.
