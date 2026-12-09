import { Check } from 'lucide-react'
import type { StyleDef, StyleId } from '../../lib/styles/styles'
import { T } from '../../lib/texts/fi'

interface StyleListProps {
  styles: StyleDef[]
  /** The style with the check mark; null = none (the parts have different styles). */
  chosen: StyleId | null
  onPick: (id: StyleId) => void
}

/**
 * One list of styles, name and hint per row, a check on the chosen one (ux-patterns §4 Tyyli).
 * When some styles belong to a group (Dancepop), the list is grouped under small headings.
 */
export function StyleList({ styles, chosen, onPick }: StyleListProps) {
  const grouped = styles.filter((s) => s.group)
  const rows = (list: StyleDef[]) => (
    <ul aria-label={T.tyyli.styles} className="divide-y divide-ink/10 overflow-hidden rounded-xl bg-surface">
      {list.map((style) => (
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
  if (!grouped.length) return rows(styles)
  return (
    <div>
      <h3 className="px-1 pt-2 pb-1 text-sm font-semibold text-ink-muted">{T.tyyli.groupDancepop}</h3>
      {rows(grouped)}
      <h3 className="px-1 pt-3 pb-1 text-sm font-semibold text-ink-muted">{T.tyyli.groupOther}</h3>
      {rows(styles.filter((s) => !s.group))}
    </div>
  )
}

