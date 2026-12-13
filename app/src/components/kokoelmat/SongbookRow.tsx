import type { LucideIcon } from 'lucide-react'

interface SongbookRowProps {
  title: string
  /** The small line under the title: a song count or the first chords. */
  detail: string
  icon?: LucideIcon
  onClick: () => void
}

/** One row of the songbook's lists, the song list's look (ux-patterns §4 Sointulappuja netistä). */
export function SongbookRow({ title, detail, icon: Icon, onClick }: SongbookRowProps) {
  return (
    <button type="button" onClick={onClick} className="flex h-14 w-full items-center gap-3 rounded-xl bg-surface px-3 text-left active:translate-y-px">
      {Icon && <Icon size={22} aria-hidden className="shrink-0 text-primary" />}
      <span className="flex min-w-0 flex-1 flex-col justify-center">
        <span className="font-display-fun truncate text-lg leading-tight font-bold">{title}</span>
        <span className="truncate text-sm leading-tight text-ink-muted">{detail}</span>
      </span>
    </button>
  )
}
