# UX principles

Status: built (2026-12-06, bold removed 2026-12-07). Layout, navigation, buttons and icons: ux-patterns.md. Every UI task follows these and the checklist at the end. The user
is a 9-year-old with a phone; the principles come from the saved articles in `docs/web/` and from
the two sibling apps. A task that learns a new principle adds it here, with its source.

## The user

A child of about 9, reading Finnish but not fast, holding a phone in one hand or putting it on a
music stand, often with an instrument (violin, recorder, ukulele) nearby. Knows what a chord
*sounds* like before knowing its name. An adult may set things up once; after that the child
works alone.

## Principles

1. Hear it on every tap. Choosing a root or a chord kind plays it at once. Sound is the
   feedback, labels are secondary.
2. One decision per screen step. Root first, then kind — never a 12×8 table of every chord
   ([govuk-one-thing-per-page](../web/govuk-one-thing-per-page.txt)).
3. Big targets, thumb reach. Buttons at least 56 px; the main actions in the lower half of the
   screen; nothing important in the top corners.
4. Pictures and colour first, words second, but never icons alone. Each chord root has its own
   colour, used everywhere that root appears. Icons get a short visible word
   ([nng-icon-usability](../web/nng-icon-usability.txt)).
5. The common first, the rest one tap away. duuri and molli up front; 7, maj7, m7, sus, dim
   behind "Lisää" ([nng-progressive-disclosure](../web/nng-progressive-disclosure.txt)).
6. State is always visible. Which part is playing, which bar, which chord now and next, the
   tempo, which style ([design-nng-heuristics](../web/design-nng-heuristics.txt) #1).
7. Nothing is lost by a wrong tap. Undo is one big button; delete asks once; the song saves
   itself ([design-nng-heuristics](../web/design-nng-heuristics.txt) #3, #5).
8. No modals for browsing. Style and instrument choice are full screens with a clear way back
   ([nng-modal-dialogs](../web/nng-modal-dialogs.txt)).
9. Empty states lead on. An empty song shows a big "Lisää ensimmäinen sointu" button, not a
   blank grid ([nng-empty-states](../web/nng-empty-states.txt)).
10. No hamburger menu. The few screens are visible as big labelled buttons
    ([nng-hamburger-menus](../web/nng-hamburger-menus.txt)).
11. Exact values don't come from sliders. Tempo uses −/+ steps, a few named presets
    (hidas / keski / nopea) and tap tempo; a slider at most for rough setting
    ([design-nng-sliders](../web/design-nng-sliders.txt)).
12. Downloads explain themselves. A soundbank download shows what it is, how big, progress,
    and works offline afterwards; a child never sees a raw error.

13. Text scaling must not break a screen. Browser text inflation and pinch zoom are off
    (`text-size-adjust: 100%`, viewport `user-scalable=no`;
    [mdn-text-size-adjust](../web/mdn-text-size-adjust.txt)). A phone's own zoom setting can still
    enlarge everything, so key rows don't wrap (`whitespace-nowrap`, fixed heights) and are tried
    with the phone's largest text size. (The user's call, 2026-12-06.)

14. Space is scarce: edit on the chart you play from. The chord editor shows the same sheet
    as the player (4 bars per row), with one compact keypad at the bottom, like iReal Pro's editor
    ([ireal-editor-buttons](../web/ireal-editor-buttons.txt)). Help text sits behind an Info icon button,
    not between controls. Secondary buttons are small (h-9…h-11, text-sm…text-lg); only the main
    action is big. Don't repeat on screen what the sheet already shows. (The user's call, 2026-12-06.)

## Checklist for a UI task

- Which principle does it rely on; does it break one?
- Tried on a real phone in portrait, one-handed.
- Every tap that picks something musical makes a sound.
- Finnish text short enough for a slow reader; no English in the UI except agreed musical terms.
