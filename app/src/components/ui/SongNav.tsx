import type { LucideIcon } from 'lucide-react'
import { Drum, Music, Play, Puzzle } from 'lucide-react'
import type { Screen } from '../../stores/navStore'
import { useNavStore } from '../../stores/navStore'
import { T } from '../../lib/texts/fi'

const STEPS: { screen: Screen; label: string; icon: LucideIcon }[] = [
  { screen: 'soinnut', label: T.nav.chords, icon: Music },
  { screen: 'kappale', label: T.nav.song, icon: Puzzle },
  { screen: 'tyyli', label: T.nav.style, icon: Drum },
  { screen: 'soitto', label: T.nav.play, icon: Play },
]

/** Bottom navigation inside a song (ux-patterns N1): icon over label, a pill behind the active icon. */
export function SongNav() {
  const screen = useNavStore((s) => s.screen)
  const go = useNavStore((s) => s.go)
  return (
    <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-ink/10 bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <div className="mx-auto flex h-14 max-w-md">
        {STEPS.map(({ screen: target, label, icon: Icon }) => {
          const active = screen === target
          return (
            <button
              key={target}
              type="button"
              onClick={() => go(target)}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-1 flex-col items-center justify-center gap-0.5 whitespace-nowrap ${active ? 'text-primary' : 'text-ink-muted'}`}
            >
              <span className={`flex h-7 w-14 items-center justify-center rounded-full ${active ? 'bg-primary/15' : ''}`}>
                <Icon size={22} strokeWidth={active ? 2.5 : 2} aria-hidden />
              </span>
              <span className={`text-xs leading-none ${active ? 'font-bold' : 'font-semibold'}`}>{label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
