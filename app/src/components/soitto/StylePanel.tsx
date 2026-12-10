import type { Song } from '../../lib/song/song'
import { timeOf } from '../../lib/song/song'
import type { StyleFamily, StyleId } from '../../lib/styles/styles'
import { familyOf, getStyle, stylesFor } from '../../lib/styles/styles'
import { T } from '../../lib/texts/fi'
import { PAD_SELECTED } from '../ui/sheetLook'

interface StylePanelProps {
  song: Song
  /** Sets one style for the whole song (A, B and the frame). */
  onPick: (id: StyleId) => void
}

/**
 * Pad colours per family (Push-style: a family colour, state by its strength). Unchosen pads are
 * dim tints on the dark panel; the chosen one is the full colour with the white ring.
 */
const FAMILY_PAD: Record<StyleFamily, { off: string; on: string }> = {
  dancepop: { off: 'bg-highlight/20 text-pink-100', on: 'bg-highlight text-white' },
  nordic: { off: 'bg-emerald-400/20 text-emerald-100', on: 'bg-emerald-600 text-white' },
  band: { off: 'bg-primary/25 text-sky-100', on: 'bg-primary text-white' },
}

/**
 * The player's style panel: every style of the time signature at once as small, almost square
 * pads in four columns, the names in small capitals, coloured by family; no scroll, no hint line
 * (ux-patterns §4 Soitto, style panel; Task 63).
 */
export function StylePanel({ song, onPick }: StylePanelProps) {
  const time = timeOf(song)
  const { A, B, frame } = song.styles
  const chosen = A === B && B === frame ? getStyle(A, time) : null

  return (
    <div className="border-t border-ink/10 pt-1.5">
      <div role="radiogroup" aria-label={T.tyyli.styles} className="mx-2 mb-1.5 grid grid-cols-4 gap-1.5 rounded-2xl bg-slate-900 p-1.5">
        {stylesFor(time).map((style) => {
          const on = style.id === chosen?.id
          const look = FAMILY_PAD[familyOf(style)]
          return (
            <button
              key={style.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onPick(style.id)}
              className={`flex h-12 min-w-0 items-center justify-center rounded-lg px-1 text-center text-[11px] leading-tight font-bold tracking-wide uppercase hyphens-auto wrap-break-word active:translate-y-px ${
                on ? `${look.on} ${PAD_SELECTED}` : look.off
              }`}
            >
              {style.name}
            </button>
          )
        })}
      </div>
    </div>
  )
}
