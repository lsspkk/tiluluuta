import { Check } from 'lucide-react'
import { lookOf } from '../../lib/styles/families'
import { Art } from './Art'
import type { StyleDef, StyleId } from '../../lib/styles/styles'
import { T } from '../../lib/texts/fi'

interface TilesProps {
  styles: StyleDef[]
  /** The style with the ring; null = none (the parts have different styles). */
  chosen: StyleId | null
  onPick: (id: StyleId) => void
}

/** The styles as picture tiles, two a row (ux-patterns § Tyyli). */
export function StyleTiles({ styles, chosen, onPick }: TilesProps) {
  return (
    <ul aria-label={T.tyyli.styles} className="grid grid-cols-2 gap-2">
      {styles.map((style) => {
        const on = style.id === chosen
        return (
          <li key={style.id}>
            <button
              type="button"
              onClick={() => onPick(style.id)}
              aria-pressed={on}
              className={`relative block aspect-[4/3] w-full overflow-hidden rounded-2xl text-left active:scale-[0.98] ${on ? 'ring-4 ring-primary' : ''}`}
            >
              <Art id={style.id} family={lookOf(style.id)} />
              <span aria-hidden className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-black/80 to-transparent" />
              <span className="absolute inset-x-2.5 bottom-2">
                <span className="block text-lg leading-tight font-bold text-white">{style.name}</span>
                <span className="block truncate text-xs text-white/80">{style.hint}</span>
              </span>
              {on && (
                <span className="absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-white text-primary">
                  <Check size={20} strokeWidth={3} aria-label={T.tyyli.chosen} />
                </span>
              )}
            </button>
          </li>
        )
      })}
    </ul>
  )
}
