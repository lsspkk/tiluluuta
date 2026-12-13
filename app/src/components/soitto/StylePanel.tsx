import type { Song } from '../../lib/song/song'
import { timeOf } from '../../lib/song/song'
import type { StyleFamily, StyleId } from '../../lib/styles/styles'
import { familyOf, getStyle, stylesFor } from '../../lib/styles/styles'
import { lookOf } from '../../lib/styles/families'
import { T } from '../../lib/texts/fi'
import { PAD_SELECTED } from '../ui/sheetLook'
import { Art } from '../tyyli/Art'

interface StylePanelProps {
  song: Song
  /** Sets one style for the whole song (A, B and the frame). */
  onPick: (id: StyleId) => void
}

/**
 * Pad colours per family, under the style's art: they show through the dimmed picture of an
 * unchosen pad, and fill in while a picture loads. The chosen pad has the white ring.
 */
const FAMILY_PAD: Record<StyleFamily, { off: string; on: string }> = {
  dancepop: { off: 'bg-highlight/40', on: 'bg-highlight' },
  nordic: { off: 'bg-emerald-500/40', on: 'bg-emerald-600' },
  band: { off: 'bg-primary/40', on: 'bg-primary' },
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
              className={`relative flex h-12 min-w-0 items-center justify-center overflow-hidden rounded-lg px-1 text-center text-[11px] leading-tight font-bold tracking-wide text-white uppercase hyphens-auto wrap-break-word active:translate-y-px ${
                on ? `${look.on} ${PAD_SELECTED}` : look.off
              }`}
            >
              {/* The style's art under a whole-pad overlay: dimmed when not chosen (ux-patterns § Soitto, style panel). */}
              <span aria-hidden className={`absolute inset-0 ${on ? '' : 'opacity-50'}`}>
                <Art id={style.id} family={lookOf(style.id)} />
              </span>
              <span aria-hidden className={`absolute inset-0 ${on ? 'bg-black/10' : 'bg-black/35'}`} />
              {/* A dark radial layer under the centred name: the light pictures need it (Task 101's mock), the edges stay bright. */}
              <span aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgb(0_0_0/0.75)_0%,rgb(0_0_0/0.45)_45%,transparent_75%)]" />
              <span className="relative [text-shadow:0_1px_3px_rgb(0_0_0/0.8)]">{style.name}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
