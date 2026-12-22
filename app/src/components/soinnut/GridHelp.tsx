import type { Shortcut } from '../../lib/song/gridShortcuts'
import { useEntryStore } from '../../stores/entryStore'
import { T } from '../../lib/texts/fi'

const H = T.ohje

interface HelpGroup {
  title: string
  /** What it does, and its keys. */
  rows: [Shortcut, string[]][]
  note?: string
}

const GROUPS: HelpGroup[] = [
  {
    title: H.write,
    rows: [
      ['chord', ['Am7']],
      ['nextBeat', [H.keySpace]],
      ['nextBar', ['|']],
      ['hold', ['.']],
      ['repeat', ['%']],
      ['inKey', ['1–7']],
      ['choices', [H.keyTab]],
    ],
    note: H.names,
  },
  {
    title: H.move,
    rows: [
      ['around', [H.keyArrows]],
      ['rowEnds', ['Home', 'End']],
    ],
  },
  {
    title: H.bars,
    rows: [
      ['barHere', ['Ctrl', 'Enter']],
      ['barEnd', ['Ctrl', H.keyShift, 'Enter']],
      ['barRemove', ['Ctrl', H.keyBackspace]],
    ],
  },
  {
    title: H.copying,
    rows: [
      ['mark', [H.keyShift, H.keyArrows]],
      ['markAll', ['Ctrl', 'A']],
      ['copy', ['Ctrl', 'C']],
      ['cut', ['Ctrl', 'X']],
      ['paste', ['Ctrl', 'V']],
    ],
    note: H.pasteText,
  },
  {
    title: H.fix,
    rows: [
      ['clear', [H.keyBackspace]],
      ['undo', ['Ctrl', 'Z']],
      ['help', ['?']],
    ],
  },
]

/** The keyboard grid's keys as a short list, beside it on a wide window, over it on a small one (ux-patterns § the keyboard grid, the help panel);
 * the keys of what has been used are blue. */
export function GridHelp() {
  const used = useEntryStore((s) => s.used)
  return (
    <aside
      aria-label={T.nav.help}
      className="fixed top-25 right-3 z-20 flex max-h-[calc(100dvh-11rem)] w-72 shrink-0 flex-col gap-3 overflow-y-auto rounded-2xl bg-surface p-3 shadow-xl lg:sticky lg:top-14 lg:max-h-[calc(100dvh-8rem)] lg:right-auto lg:z-auto lg:mr-3 lg:shadow-none"
    >
      {GROUPS.map((group) => (
        <section key={group.title}>
          <h2 className="mb-0.5 text-sm font-bold text-primary">{group.title}</h2>
          <dl>
            {group.rows.map(([what, keys]) => (
              <div key={what} className="flex min-h-6.5 items-center justify-between gap-2 text-sm">
                <dt>{H[what]}</dt>
                <dd className="flex shrink-0 gap-1">
                  {keys.map((k) => (
                    <kbd key={k} className={`rounded-md border px-1.5 py-0.5 font-body text-xs font-semibold whitespace-nowrap ${
                        used.includes(what) ? 'border-primary bg-primary text-white' : 'border-ink/15 bg-background'
                      }`}>
                      {k}
                    </kbd>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
          {group.note && <p className="mt-0.5 text-xs leading-snug text-ink-muted">{group.note}</p>}
        </section>
      ))}
    </aside>
  )
}
