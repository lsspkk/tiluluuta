import { Pencil, Trash2 } from 'lucide-react'
import type { Step } from '../../lib/styles/pick'
import { STEP_VIEWS } from '../../lib/styles/moves'
import { T } from '../../lib/texts/fi'

interface Props {
  steps: Step[]
  set: (step: Step) => boolean
  editing: Step | null
  onDefine: (step: Step) => void
  onClear: (step: Step) => void
}

/** The chord changes that may have their own pattern (ux-patterns §4 Tyylistudio, right). */
export function ChangeList({ steps, set, editing, onDefine, onClear }: Props) {
  return (
    <ul className="flex flex-col">
      {steps.map((step) => (
        <li key={step} className={`flex h-11 items-center gap-1 rounded-lg px-2 ${editing === step ? 'bg-primary/15' : ''}`}>
          <span className="w-20 font-bold">{STEP_VIEWS.find((v) => v.step === step)?.label ?? step}</span>
          <span className="flex-1 text-xs text-ink-muted">{set(step) ? T.studio.changeSet : ''}</span>
          <button type="button" onClick={() => onDefine(step)} className="inline-flex h-11 items-center gap-1 px-2 text-sm font-bold text-primary">
            <Pencil size={16} aria-hidden />
            {T.studio.define}
          </button>
          {set(step) && (
            <button type="button" onClick={() => onClear(step)} aria-label={T.studio.clear} className="inline-flex h-11 w-9 items-center justify-center text-ink-muted">
              <Trash2 size={16} aria-hidden />
            </button>
          )}
        </li>
      ))}
    </ul>
  )
}
