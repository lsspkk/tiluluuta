import { useEffect, useRef } from 'react'
import type { Song } from '../../lib/song/song'
import { meterOf } from '../../lib/song/song'
import type { StyleId } from '../../lib/styles/styles'
import { getStyle, stylesFor } from '../../lib/styles/styles'
import { T } from '../../lib/texts/fi'

interface StylePanelProps {
  song: Song
  /** Sets one style for the whole song (A, B and the frame). */
  onPick: (id: StyleId) => void
}

/**
 * The player's style panel: the chosen style's hint in handwriting, then the time signature's
 * styles as a sideways-scrolling row of chips (ux-patterns §4 Soitto, style panel).
 */
export function StylePanel({ song, onPick }: StylePanelProps) {
  const meter = meterOf(song)
  const { A, B, frame } = song.styles
  const same = A === B && B === frame
  const chosen = same ? getStyle(A, meter) : null
  const chosenRef = useRef<HTMLButtonElement>(null)

  // Bring the song's style into view when the panel opens.
  useEffect(() => {
    chosenRef.current?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [])

  return (
    <div className="flex flex-col gap-1 border-t border-ink/10 pt-2 whitespace-nowrap">
      <p className="font-hand truncate px-2 text-center text-lg leading-6 font-semibold text-primary">
        {chosen ? chosen.hint : T.soitto.mixedStyles}
      </p>
      <div role="radiogroup" aria-label={T.tyyli.styles} className="flex gap-2 overflow-x-auto px-2 pb-1">
        {stylesFor(meter).map((style) => {
          const on = style.id === chosen?.id
          return (
            <button
              key={style.id}
              ref={on ? chosenRef : undefined}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onPick(style.id)}
              className={`h-11 shrink-0 rounded-xl px-4 text-base font-bold active:translate-y-px ${
                on ? 'bg-primary text-white shadow-sm' : 'bg-primary/10 text-ink'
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
