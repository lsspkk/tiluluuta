import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { AudioLines, Bot, HardDriveDownload, RefreshCw } from 'lucide-react'
import type { SoundStatus as Status } from '../../lib/audio/sampleCache'
import { getSoundStatus, requestPersist, subscribeSoundStatus } from '../../lib/audio/sampleCache'
import { reloadSounds, resetSound } from '../../lib/audio/player'
import { Button } from './Button'
import { T } from '../../lib/texts/fi'

const mb = (bytes: number) => (bytes / 1e6).toLocaleString('fi-FI', { maximumFractionDigits: 1 })

/** One line saying what is happening now. */
function activity(s: Status): string {
  switch (s.phase) {
    case 'idle':
    case 'checking':
      return T.sounds.checking
    case 'downloading':
      return s.current ? `${T.sounds.downloading} ${s.current}` : T.sounds.downloading
    case 'ready':
      return T.sounds.ready
    case 'offline':
      return T.sounds.offline
    case 'unsupported':
      return T.sounds.unsupported
    case 'error':
      return T.sounds.error
  }
}

/**
 * The sound status in the header (Task 54, ux-patterns §3 Sound status): a note icon with a
 * progress ring while sounds download; a tap opens a panel with the numbers and the button that
 * asks the browser to keep the sounds.
 */
export function SoundStatus() {
  const s = useSyncExternalStore(subscribeSoundStatus, getSoundStatus)
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const fraction = s.bytesTotal ? s.bytesStored / s.bytesTotal : s.phase === 'ready' ? 1 : 0
  const percent = Math.floor(fraction * 100)
  const busy = s.phase === 'downloading' || s.phase === 'checking'

  // A tap outside or Escape closes the panel.
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const rows: [string, string][] = [
    [T.sounds.count, `${s.stored} / ${s.total}`],
    [T.sounds.size, `${mb(s.bytesStored)} / ${mb(s.bytesTotal)} Mt`],
    ...(s.decodeMs != null ? [[T.sounds.decode, `${(s.decodeMs / 1000).toLocaleString('fi-FI', { maximumFractionDigits: 1 })} s`] as [string, string]] : []),
  ]

  return (
    <div ref={root}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={T.sounds.title}
        aria-expanded={open}
        className={`relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-primary active:translate-y-px ${
          s.phase === 'unsupported' ? 'opacity-50' : ''
        } ${open ? 'bg-primary/15' : ''}`}
      >
        <AudioLines size={20} aria-hidden />
        {busy && (
          <svg viewBox="0 0 36 36" className="absolute inset-1 -rotate-90" aria-hidden>
            <circle cx="18" cy="18" r="16" fill="none" strokeWidth="2" className="stroke-ink/10" />
            <circle
              cx="18"
              cy="18"
              r="16"
              fill="none"
              strokeWidth="2"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray={`${percent} 100`}
              className="stroke-primary transition-[stroke-dasharray]"
            />
          </svg>
        )}
      </button>

      {open && (
        <div role="dialog" aria-label={T.sounds.title} className="absolute inset-x-0 top-full z-20 mx-auto max-w-md rounded-b-2xl bg-surface p-3 shadow-lg">
          <h2 className="text-lg font-bold">{T.sounds.title}</h2>
          <span className="font-display-fun text-2xl font-extrabold text-primary">{percent} %</span>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-ink/10">
            <div className={`h-full rounded-full bg-primary transition-[width] ${PERCENT_WIDTH[Math.round(percent / 5)]}`} />
          </div>
          <p className="mt-2 truncate text-sm">{activity(s)}</p>
          <p className="mt-1 text-xs text-ink-muted">{T.sounds.where}</p>
          <dl className="mt-2 divide-y divide-ink/10 text-sm">
            {rows.map(([label, value]) => (
              <div key={label} className="flex justify-between py-1">
                <dt className="text-ink-muted">{label}</dt>
                <dd className="font-semibold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          {!s.persisted && s.phase !== 'unsupported' && (
            <Button variant="tonal" icon={HardDriveDownload} onClick={() => void requestPersist()} className="mt-2 w-full">
              {T.sounds.keep}
            </Button>
          )}
          <Button variant="tonal" icon={Bot} onClick={resetSound} className="mt-2 w-full">
            {T.sounds.repair}
          </Button>
          <Button variant="tonal" icon={RefreshCw} onClick={() => void reloadSounds()} disabled={busy || s.phase === 'unsupported'} className="mt-2 w-full">
            {T.sounds.reload}
          </Button>
          <p className="mt-2 text-xs text-ink-muted">{T.sounds.engine}</p>
        </div>
      )}
    </div>
  )
}

/** The bar's width in 5 % steps, as literal classes (no inline styles: react-instructions §1). */
const PERCENT_WIDTH = [
  'w-0', 'w-[5%]', 'w-[10%]', 'w-[15%]', 'w-[20%]', 'w-[25%]', 'w-[30%]', 'w-[35%]', 'w-[40%]', 'w-[45%]', 'w-[50%]',
  'w-[55%]', 'w-[60%]', 'w-[65%]', 'w-[70%]', 'w-[75%]', 'w-[80%]', 'w-[85%]', 'w-[90%]', 'w-[95%]', 'w-full',
]
