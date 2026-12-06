import { T } from '../../lib/texts/fi'

interface ScreenHeaderProps {
  title: string
  onBack?: () => void
  backLabel?: string
}

/** Top bar: a big labelled back button and the screen title. */
export function ScreenHeader({ title, onBack, backLabel = T.common.back }: ScreenHeaderProps) {
  return (
    <header className="sticky top-0 z-10 flex items-center gap-3 bg-background/95 px-4 py-3 backdrop-blur">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="min-h-12 rounded-2xl border-2 border-control bg-surface px-4 text-lg font-bold active:translate-y-0.5"
        >
          ‹ {backLabel}
        </button>
      )}
      <h1 className="font-display-fun truncate text-3xl font-extrabold text-primary">{title}</h1>
    </header>
  )
}
