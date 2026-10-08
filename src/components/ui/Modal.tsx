import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { cx } from '@/utils/format'

export function Modal({
  open, onClose, children, title, className, dismissible = true,
}: {
  open: boolean
  onClose: () => void
  children: ReactNode
  title?: string
  className?: string
  dismissible?: boolean
}) {
  useEffect(() => {
    if (!open || !dismissible) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose, dismissible])

  if (!open) return null
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-void/75 backdrop-blur-sm animate-[rise_0.25s_ease-out]" onClick={dismissible ? onClose : undefined} />
      <div className={cx('panel relative max-h-[92dvh] w-full overflow-y-auto rounded-b-none p-5 animate-rise sm:max-w-lg sm:rounded-2xl sm:p-6', className)}>
        {title && (
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="title-display text-lg font-bold">{title}</h2>
            {dismissible && (
              <button className="rounded-lg p-1.5 text-mist hover:bg-white/5 hover:text-ink" onClick={onClose} aria-label="Fechar">
                <X size={18} />
              </button>
            )}
          </div>
        )}
        {children}
      </div>
    </div>,
    document.body,
  )
}
