import { T } from '../../lib/texts/fi'

interface ScreenHeaderProps {
  /** The page's name, big on the left, so it is clear where you are. */
  title: string
  /** Small line under the title, e.g. the song's name. */
  subtitle?: string
  onBack?: () => void
  backLabel?: string
}

/** Top bar: page name on the left, a big labelled back button on the right. */
export function ScreenHeader({ title, subtitle, onBack, backLabel = T.common.back }: ScreenHeaderProps) {
  return (
    <header className="sticky top-0 z-10 flex items-center gap-2 bg-background/95 px-3 py-2 backdrop-blur">
      <div className="min-w-0 flex-1">
        <h1 className="font-display-fun truncate text-2xl leading-tight font-extrabold text-primary">{title}</h1>
        {subtitle && <p className="truncate text-sm leading-tight text-ink-muted">{subtitle}</p>}
      </div>
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="h-10 shrink-0 rounded-xl border-2 border-control bg-surface px-3 text-base font-bold whitespace-nowrap active:translate-y-0.5"
        >
          ‹ {backLabel}
        </button>
      )}
    </header>
  )
}
