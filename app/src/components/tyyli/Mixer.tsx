import { setFunMix } from '../../lib/audio/funBand'
import type { MixRole } from '../../lib/audio/mix'
import { levelOf, MIX_MAX, MIX_NORMAL, MIX_ROLES } from '../../lib/audio/mix'
import { useCurrentSong, useSongStore } from '../../stores/songStore'
import { T } from '../../lib/texts/fi'

const ROLE_LABELS: Record<MixRole, string> = { drums: T.mixer.drums, bass: T.mixer.bass, piano: T.mixer.piano }

/** One slider per instrument, 0 (off) … 5 (normal, a tick mark) … 10, with the number. Works while playing. */
export function Mixer() {
  const song = useCurrentSong()
  const updateSong = useSongStore((s) => s.updateSong)
  if (!song) return null
  const mix = { drums: levelOf(song.mix, 'drums'), bass: levelOf(song.mix, 'bass'), piano: levelOf(song.mix, 'piano') }

  const setLevel = (role: MixRole, level: number) => {
    const next = { ...mix, [role]: level }
    updateSong((s) => ({ ...s, mix: next }), false)
    setFunMix(next)
  }

  return (
    <section className="px-3">
      <div aria-label={T.mixer.title} role="group" className="flex flex-col gap-1 rounded-xl bg-surface px-3 py-2">
        {MIX_ROLES.map((role) => (
          <div key={role} className="flex items-center gap-3">
            <label htmlFor={`mix-${role}`} className="w-16 shrink-0 text-base font-semibold whitespace-nowrap">
              {ROLE_LABELS[role]}
            </label>
            <div className="relative flex-1">
              <input
                id={`mix-${role}`}
                type="range"
                min={0}
                max={MIX_MAX}
                step={1}
                value={mix[role]}
                onChange={(e) => setLevel(role, Number(e.target.value))}
                className="h-11 w-full accent-primary"
              />
              {/* A tick under the middle of the track marks the normal level. */}
              <span aria-hidden className="pointer-events-none absolute bottom-1 left-1/2 h-2 w-0.5 -translate-x-1/2 rounded-full bg-ink-muted" />
            </div>
            <span className={`w-6 shrink-0 text-right text-lg font-bold tabular-nums ${mix[role] === MIX_NORMAL ? 'text-ink-muted' : 'text-primary'}`}>
              {mix[role]}
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}
