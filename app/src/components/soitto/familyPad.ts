import type { StyleFamily } from '../../lib/styles/styles'

/**
 * Pad colours per family, under the style's art: they show through the dimmed picture of an
 * unchosen pad, and fill in while a picture loads. The chosen pad has the white ring. The mixer's
 * fader caps take the chosen style's `on` colour (Task 118).
 */
export const FAMILY_PAD: Record<StyleFamily, { off: string; on: string }> = {
  dancepop: { off: 'bg-highlight/40', on: 'bg-highlight' },
  nordic: { off: 'bg-emerald-500/40', on: 'bg-emerald-600' },
  band: { off: 'bg-primary/40', on: 'bg-primary' },
}
