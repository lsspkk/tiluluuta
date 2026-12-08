import { useEffect, useRef } from 'react'
import type { Song } from '../../lib/song/song'
import { timeOf } from '../../lib/song/song'
import type { StyleId } from '../../lib/styles/styles'
import { getStyle, stylesFor } from '../../lib/styles/styles'
import { T } from '../../lib/texts/fi'
import { PAD_SELECTED } from '../ui/sheetLook'

interface StylePanelProps {
  song: Song
  /** Sets one style for the whole song (A, B and the frame). */
  onPick: (id: StyleId) => void
}

/**
 * The player's style panel: the chosen style's hint in handwriting, then the time signature's
 * styles as a grid of pads, two or three rows, scrolling sideways (ux-patterns §4 Soitto, style panel).
 */
export function StylePanel({ song, onPick }: StylePanelProps) {
  const time = timeOf(song)
  const { A, B, frame } = song.styles
  const same = A === B && B === frame
  const chosen = same ? getStyle(A, time) : null
  const chosenRef = useRef<HTMLButtonElement>(null)
  const styles = stylesFor(time)
  const rows = styles.length > 8 ? 'grid-rows-3' : 'grid-rows-2'

  // Bring the song's style into view when the panel opens.
  useEffect(() => {
    chosenRef.current?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [])

  return (
    <div className="flex flex-col gap-1 border-t border-ink/10 pt-2 whitespace-nowrap">
      <p className="font-hand truncate px-2 text-center text-lg leading-6 font-semibold text-primary">
        {chosen ? chosen.hint : T.soitto.mixedStyles}
      </p>
      <div
        role="radiogroup"
        aria-label={T.tyyli.styles}
        className={`mx-2 mb-1 grid ${rows} auto-cols-[6rem] grid-flow-col gap-2 overflow-x-auto rounded-2xl bg-slate-900 p-2`}
      >
        {styles.map((style) => {
          const on = style.id === chosen?.id
          return (
            <button
              key={style.id}
              ref={on ? chosenRef : undefined}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onPick(style.id)}
              className={`flex h-14 items-center justify-center rounded-lg px-1 text-center text-base leading-tight font-bold whitespace-normal active:translate-y-px ${
                on ? `bg-primary text-white ${PAD_SELECTED}` : 'bg-white/10 text-white/80'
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
