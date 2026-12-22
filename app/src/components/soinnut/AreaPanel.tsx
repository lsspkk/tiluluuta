import { ClipboardPaste, Copy, Trash2, Undo2, X } from 'lucide-react'
import { Button } from '../ui/Button'
import { IconButton } from '../ui/IconButton'
import { T } from '../../lib/texts/fi'

interface AreaPanelProps {
  /** What to do next, or what just happened. */
  message: string
  canCopy: boolean
  canPaste: boolean
  canUndo: boolean
  onCopy: () => void
  onPaste: () => void
  onRemove: () => void
  onUndo: () => void
  onClose: () => void
}

/** The action panel while bars are being chosen: copy, paste, delete (ux-patterns § Soinnut, an area). */
export function AreaPanel({ message, canCopy, canPaste, canUndo, onCopy, onPaste, onRemove, onUndo, onClose }: AreaPanelProps) {
  return (
    <section className="fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-10 border-t border-ink/10 bg-background/95 backdrop-blur">
      <div className="mx-auto flex max-w-md flex-col gap-1.5 p-2">
        <div className="flex items-center gap-1">
          <p role="status" className="min-w-0 flex-1 px-1 text-sm leading-snug">
            {message}
          </p>
          <IconButton icon={Undo2} label={T.soinnut.undo} disabled={!canUndo} onClick={onUndo} />
          <IconButton icon={X} label={T.alue.close} onClick={onClose} />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <Button icon={Copy} disabled={!canCopy} onClick={onCopy} className="px-2">
            {T.alue.copy}
          </Button>
          <Button icon={ClipboardPaste} disabled={!canPaste} onClick={onPaste} className="px-2">
            {T.alue.paste}
          </Button>
          <Button icon={Trash2} disabled={!canCopy} onClick={onRemove} className="px-2">
            {T.alue.remove}
          </Button>
        </div>
      </div>
    </section>
  )
}
