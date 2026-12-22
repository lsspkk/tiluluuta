/**
 * Shared look of the pads (Kappale) and the chord sheets (Soinnut, Soitto), as literal Tailwind
 * classes (ux-patterns §3).
 */

/** A lit pad: a soft top highlight, a darker bottom edge and a drop shadow. */
/** A chosen / selected pad: a white ring and a soft white glow (Kappale, the player's style grid). */
export const PAD_SELECTED = 'ring-2 ring-white shadow-[0_0_16px_rgba(255,255,255,0.7)]'

export const PAD_LIT = 'shadow-[inset_0_2px_0_rgba(255,255,255,0.35),inset_0_-3px_0_rgba(0,0,0,0.25),0_2px_6px_rgba(0,0,0,0.6)]'

/** A row of bars is this tall; the bar lines and the row's grey band are the same height. */
export const BAR_HEIGHT = 'h-8'

/** The bar line at a bar's start: thin and light, as tall as the row's band. */
export const BAR_LINE = "relative before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-ink/50 before:content-['']"

/** The closing bar line at the end of a row. */
export const BAR_LINE_END = "after:absolute after:inset-y-0 after:right-0 after:w-0.5 after:bg-ink/50 after:content-['']"

/** A beat's tap area reaches into the gap above and below: 32 + 2 × 6 = 44 px (ux-patterns B5). */
export const BEAT_HIT = "relative before:absolute before:-inset-y-1.5 before:inset-x-0 before:content-['']"

/**
 * The bars of every row sit on a faint grey band, every other band a little darker, with a light
 * gap between rows, so the eye stays on its row (zebra striping: most people prefer it, and the
 * contrast must stay low; docs/web/style-alistapart-zebra.txt). Not under the part gutter.
 */
export function rowBand(row: number): string {
  return row % 2 === 1 ? 'rounded-sm bg-ink/[0.065]' : 'rounded-sm bg-ink/[0.018]'
}

/** A bar's grid columns when its chords share the room (lib/sheet/fitBar.ts). */
export const beatColumns = (beats: number[]): string => beats.map((b) => `${b}fr`).join(' ')

/** Beats per bar → even grid columns. */
export const BEAT_COLS: Record<number, string> = { 4: 'grid-cols-4', 3: 'grid-cols-3', 2: 'grid-cols-2' }
