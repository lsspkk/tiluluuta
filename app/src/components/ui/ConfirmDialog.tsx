interface ConfirmDialogProps {
  title: string
  detail?: string
  cancelLabel: string
  confirmLabel: string
  onCancel: () => void
  onConfirm: () => void
}

/**
 * A phone-style alert for a destructive action that can't be undone (ux-patterns §3, after Apple's
 * alerts): title, optional detail, Cancel on the left, the red action on the right. A tap on the
 * dimmed background cancels.
 */
export function ConfirmDialog({ title, detail, cancelLabel, confirmLabel, onCancel, onConfirm }: ConfirmDialogProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6" onClick={onCancel}>
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xs rounded-2xl bg-surface p-4 text-center shadow-xl"
      >
        <h2 id="confirm-title" className="text-lg leading-tight font-bold">
          {title}
        </h2>
        {detail && <p className="mt-1 truncate text-base text-ink-muted">{detail}</p>}
        <div className="mt-4 grid grid-cols-2 gap-4">
          <button type="button" onClick={onCancel} className="h-12 rounded-xl bg-background text-base font-bold whitespace-nowrap">
            {cancelLabel}
          </button>
          <button type="button" onClick={onConfirm} className="h-12 rounded-xl bg-red-600 text-base font-bold whitespace-nowrap text-white">
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
