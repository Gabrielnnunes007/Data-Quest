import type { ReactNode } from 'react'
import { cx } from '@/utils/format'

/**
 * Main title of a tab, centered: "Conquistas: Salão dos Feitos". Only the
 * title block is centered; the page content keeps its own alignment.
 */
export function PageTitle({
  section, title, description, children, className,
}: {
  /** The tab's name, shown before the colon. */
  section?: ReactNode
  title: ReactNode
  description?: ReactNode
  /** Extra controls (a button, a progress bar), centered under the title. */
  children?: ReactNode
  className?: string
}) {
  return (
    <header className={cx('mx-auto max-w-3xl text-center animate-rise', className)}>
      <h1 className="title-display text-balance text-2xl font-bold sm:text-3xl">
        {section && <span className="text-arcane-light">{section}: </span>}
        {title}
      </h1>
      {description && <p className="mx-auto mt-1.5 max-w-2xl text-pretty text-sm text-mist">{description}</p>}
      {children && <div className="mt-3 flex flex-wrap items-center justify-center gap-3">{children}</div>}
    </header>
  )
}
