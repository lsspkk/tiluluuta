import type { ReactNode } from 'react'
import { ScreenHeader } from '../components/ui/ScreenHeader'
import { useNavStore } from '../stores/navStore'
import { T } from '../lib/texts/fi'

const REPO = 'https://github.com/lsspkk/tiluluuta'

interface InfoBlockProps {
  head: string
  children: ReactNode
}

/** One short section: a small heading and a few lines. */
function InfoBlock({ head, children }: InfoBlockProps) {
  return (
    <section className="rounded-xl bg-surface p-3">
      <h2 className="text-sm font-bold text-ink-muted">{head}</h2>
      <div className="mt-0.5 text-sm leading-snug">{children}</div>
    </section>
  )
}

/** About: licence, source code, privacy, sound credits. Minimal text, all of it. */
export function Tietoa() {
  const go = useNavStore((s) => s.go)
  return (
    <div className="mx-auto min-h-dvh max-w-md pb-20">
      <ScreenHeader title={T.tietoa.title} onBack={() => go('laulut')} />
      <div className="flex flex-col gap-2 px-3">
        <InfoBlock head={T.tietoa.licenceHead}>
          <p>{T.tietoa.licence}</p>
          <a className="text-primary underline" href={`${REPO}/blob/main/LICENSE`}>
            {T.tietoa.licenceLink}
          </a>
        </InfoBlock>
        <InfoBlock head={T.tietoa.sourceHead}>
          <a className="text-primary underline" href={REPO}>
            github.com/lsspkk/tiluluuta
          </a>
        </InfoBlock>
        <InfoBlock head={T.tietoa.privacyHead}>
          <p>{T.tietoa.privacy}</p>
        </InfoBlock>
        <InfoBlock head={T.tietoa.soundsHead}>
          <p>{T.tietoa.sounds}</p>
          <a className="text-primary underline" href={`${REPO}/blob/main/docs/audio/sound-library.md`}>
            {T.tietoa.soundsLink}
          </a>
        </InfoBlock>
        <InfoBlock head={T.tietoa.stylesHead}>
          <p>{T.tietoa.styles}</p>
          <a className="text-primary underline" href={`${REPO}/blob/main/docs/patterns/sources.md`}>
            {T.tietoa.stylesLink}
          </a>
        </InfoBlock>
        {/* The workbench is for the adult who works the styles: a quiet link (ux-patterns §4 Kuviopaja). */}
        <button type="button" onClick={() => go('paja')} className="mt-2 h-11 self-start px-3 text-sm text-ink-muted underline">
          {T.tietoa.workbench}
        </button>
        <button type="button" onClick={() => go('studio')} className="h-11 self-start px-3 text-sm text-ink-muted underline">
          {T.tietoa.studio}
        </button>
      </div>
      {/* Which version runs on this phone: the commit it was built from (ux-patterns § Viritin, Tietoa). */}
      <p className="fixed inset-x-0 bottom-0 bg-background/90 px-3 pt-1 pb-[max(0.5rem,env(safe-area-inset-bottom))] text-center text-xs text-ink-muted">
        {T.tietoa.version} <span className="font-mono break-all">{__APP_VERSION__}</span>
        {__APP_DEV__ ? ` ${T.tietoa.devVersion}` : null}
      </p>
    </div>
  )
}
