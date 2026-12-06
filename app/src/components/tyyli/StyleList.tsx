import { Check } from 'lucide-react'
import type { StyleDef, StyleId } from '../../lib/styles/styles'
import { T } from '../../lib/texts/fi'

interface StyleListProps {
  styles: StyleDef[]
  /** The style with the check mark; null = none (the parts have different styles). */
  chosen: StyleId | null
  onPick: (id: StyleId) => void
}

/** One list of styles, name and hint per row, a check on the chosen one (ux-patterns §4 Tyyli). */
export function StyleList({ styles, chosen, onPick }: StyleListProps) {
  return (
    <ul aria-label={T.tyyli.styles} className="divide-y divide-ink/10 overflow-hidden rounded-xl bg-surface">
      {styles.map((style) => (
        <li key={style.id}>
          <button
            type="button"
            onClick={() => onPick(style.id)}
            aria-pressed={style.id === chosen}
            className="flex min-h-14 w-full items-center gap-3 px-3 py-1.5 text-left active:bg-primary/10"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-lg leading-tight font-bold">{style.name}</span>
              <span className="block truncate text-sm text-ink-muted">{style.hint}</span>
            </span>
            {style.id === chosen && <Check size={24} strokeWidth={2.5} className="shrink-0 text-primary" aria-label={T.tyyli.chosen} />}
          </button>
        </li>
      ))}
    </ul>
  )
}
