import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { House } from 'lucide-react'
import { IconButton } from './IconButton'
import { SoundStatus } from './SoundStatus'
import { T } from '../../lib/texts/fi'

interface ScreenHeaderProps {
  /** A small control at the right end, e.g. the about link on the song list. */
  action?: ReactNode
  /** The song name inside a song (the tab bar says which screen); the screen name elsewhere. */
  title: string
  /** Small line under the title (the home tagline). */
  subtitle?: string
  onBack?: () => void
  /** Screen reader label of the back button. */
  backLabel?: string
  /** The back button's icon: the song list by default. */
  backIcon?: LucideIcon
  /** The app's own title on the home screen: 1.5 × the normal size. */
  large?: boolean
}

/** Top bar (ux-patterns §3): title on the left, the sound status and an icon back button on the right. */
export function ScreenHeader({ title, subtitle, onBack, backLabel = T.common.back, backIcon = House, action = null, large = false }: ScreenHeaderProps) {
  return (
    <header className="sticky top-0 z-10 flex min-h-12 items-center gap-2 bg-background/95 py-1 pr-1 pl-3 backdrop-blur">
      <div className="min-w-0 flex-1">
        <h1 className={`font-display-fun truncate leading-tight font-extrabold text-primary ${large ? 'text-3xl' : 'text-xl'}`}>{title}</h1>
        {subtitle && <p className="truncate text-sm leading-tight text-ink-muted">{subtitle}</p>}
      </div>
      <SoundStatus />
      {onBack && (
        <IconButton icon={backIcon} label={backLabel} onClick={onBack} className="text-primary" />
      )}
      {action}
    </header>
  )
}
