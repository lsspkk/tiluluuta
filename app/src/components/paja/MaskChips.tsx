import type { Quality } from '../../lib/theory/chords'
import { QUALITIES } from '../../lib/theory/chords'
import type { Mask, Move, Phrase } from '../../lib/styles/pick'
import { T } from '../../lib/texts/fi'
import { Chip } from './Chip'

interface MaskChipsProps {
  mask: Mask | undefined
  onChange: (mask: Mask | undefined) => void
}

const MOVES: { value: Move; label: string }[] = [
  { value: 'up2', label: '+2' },
  { value: 'down2', label: '−2' },
  { value: 'up3', label: '+3' },
  { value: 'down3', label: '−3' },
  { value: 'up4', label: '+4' },
  { value: 'up5', label: '+5' },
  { value: 'tritone', label: T.paja.tritone },
  { value: 'same', label: T.paja.same },
  { value: 'end', label: T.paja.end },
]
const PLACES: { value: Phrase; label: string }[] = [
  { value: 'first', label: T.paja.first },
  { value: 'middle', label: T.paja.middle },
  { value: 'last', label: T.paja.last },
]

/** Toggles a value in a mask field; an emptied field (and an emptied mask) is removed: fits everywhere. */
type ListField = 'next' | 'steps' | 'kinds' | 'phrase'
function toggle<K extends ListField>(mask: Mask | undefined, field: K, value: NonNullable<Mask[K]>[number]): Mask | undefined {
  const list = (mask?.[field] ?? []) as (typeof value)[]
  const nextList = list.includes(value) ? list.filter((v) => v !== value) : [...list, value]
  const next: Mask = { ...mask, [field]: nextList.length ? nextList : undefined }
  for (const k of Object.keys(next) as (keyof Mask)[]) if (!next[k]) delete next[k]
  return Object.keys(next).length ? next : undefined
}

interface GroupProps<V extends string> {
  title: string
  options: { value: V; label: string }[]
  chosen: V[] | undefined
  onToggle: (value: V) => void
}

function Group<V extends string>({ title, options, chosen, onToggle }: GroupProps<V>) {
  return (
    <div>
      <h3 className="text-xs font-bold text-ink-muted">{title}</h3>
      <div className="mt-1 flex flex-wrap gap-1.5">
        {options.map((o) => (
          <Chip key={o.value} active={chosen?.includes(o.value) ?? false} onClick={() => onToggle(o.value)}>
            {o.label}
          </Chip>
        ))}
      </div>
    </div>
  )
}

/** Where an alternative may be picked: the move to the next chord, the chord kind, the place in the part. */
export function MaskChips({ mask, onChange }: MaskChipsProps) {
  const kinds: { value: Quality; label: string }[] = QUALITIES.map((q) => ({ value: q.id, label: q.label }))
  return (
    <div className="flex flex-col gap-2">
      <Group title={T.paja.next} options={MOVES} chosen={mask?.next} onToggle={(v) => onChange(toggle(mask, 'next', v))} />
      <Group title={T.paja.kind} options={kinds} chosen={mask?.kinds} onToggle={(v) => onChange(toggle(mask, 'kinds', v))} />
      <Group title={T.paja.place} options={PLACES} chosen={mask?.phrase} onToggle={(v) => onChange(toggle(mask, 'phrase', v))} />
    </div>
  )
}
