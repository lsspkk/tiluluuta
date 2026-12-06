import type { Screen } from '../../stores/navStore'
import { useNavStore } from '../../stores/navStore'
import { T } from '../../lib/texts/fi'

const STEPS: { screen: Screen; label: string; emoji: string }[] = [
  { screen: 'soinnut', label: T.nav.chords, emoji: '🎹' },
  { screen: 'kappale', label: T.nav.song, emoji: '🧩' },
  { screen: 'tyyli', label: T.nav.style, emoji: '🥁' },
  { screen: 'soitto', label: T.nav.play, emoji: '▶️' },
]

/** Bottom bar inside a song: the four steps as big labelled buttons, in thumb reach. */
export function SongNav() {
  const screen = useNavStore((s) => s.screen)
  const go = useNavStore((s) => s.go)
  return (
    <nav className="fixed inset-x-0 bottom-0 z-10 border-t-2 border-control/10 bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <div className="mx-auto flex max-w-md gap-1 p-1">
        {STEPS.map((step) => (
          <button
            key={step.screen}
            type="button"
            onClick={() => go(step.screen)}
            className={`flex h-10 flex-1 items-center justify-center gap-1 rounded-lg text-sm font-bold whitespace-nowrap ${
              screen === step.screen ? 'bg-primary text-white' : 'bg-background text-ink'
            }`}
          >
            <span className="text-base leading-none" aria-hidden>
              {step.emoji}
            </span>
            {step.label}
          </button>
        ))}
      </div>
    </nav>
  )
}
