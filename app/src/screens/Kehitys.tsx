import type { LucideIcon } from 'lucide-react'
import { Ear, Hammer, SlidersHorizontal } from 'lucide-react'
import { ScreenHeader } from '../components/ui/ScreenHeader'
import { TOPICS } from '../lab/topics'
import { useNavStore } from '../stores/navStore'
import { T } from '../lib/texts/fi'

interface RowProps {
  icon: LucideIcon
  name: string
  detail: string
  href?: string
  onClick?: () => void
}

/** One plain list row: icon, name, a grey line under it. A link or a button. */
function Row({ icon: Icon, name, detail, href, onClick }: RowProps) {
  const body = (
    <>
      <Icon size={18} aria-hidden className="shrink-0 text-ink-muted" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold">{name}</span>
        <span className="block truncate text-xs text-ink-muted">{detail}</span>
      </span>
    </>
  )
  const cls = 'flex min-h-11 items-center gap-3 rounded-lg bg-surface px-3 py-1 text-left'
  return href ? (
    <a href={href} className={cls}>
      {body}
    </a>
  ) : (
    <button type="button" onClick={onClick} className={cls}>
      {body}
    </button>
  )
}

/** Dev server only (ux-patterns § Kappaleet, the dev link): the listening tests and tools in one list. */
export function Kehitys() {
  const go = useNavStore((s) => s.go)
  const base = import.meta.env.BASE_URL
  return (
    <div className="mx-auto min-h-dvh max-w-md pb-8">
      <ScreenHeader title={T.kehitys.title} onBack={() => go('laulut')} />
      <div className="flex flex-col gap-1 px-3">
        <h2 className="mt-2 px-1 text-sm font-bold text-ink-muted">{T.kehitys.listenHead}</h2>
        {TOPICS.map((t) => (
          <Row key={t.id} icon={Ear} name={t.title} detail={`listen.html#${t.id} · ${t.howTo}`} href={`${base}listen.html#${t.id}`} />
        ))}
        <h2 className="mt-3 px-1 text-sm font-bold text-ink-muted">{T.kehitys.toolsHead}</h2>
        <Row icon={Hammer} name={T.tietoa.workbench} detail="#/paja" onClick={() => go('paja')} />
        <Row icon={SlidersHorizontal} name={T.tietoa.studio} detail="#/studio" onClick={() => go('studio')} />
      </div>
    </div>
  )
}
