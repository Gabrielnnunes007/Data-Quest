import { Fragment, type ReactNode } from 'react'
import type { ContentContext } from '@/types/database'
import { cx } from '@/utils/format'

/**
 * Tiny inline formatter for authored text: **bold**, `code` and line breaks.
 * Content is authored by us (not users), but we still never inject HTML.
 */
export function RichText({ text, className }: { text: string; className?: string }) {
  const paragraphs = text.split(/\n{2,}/)
  return (
    <div className={cx('space-y-2', className)}>
      {paragraphs.map((p, i) => (
        <p key={i} className="whitespace-pre-line">{inline(p)}</p>
      ))}
    </div>
  )
}

/** One line with the same **bold** and `code` marks as RichText, for short labels like choice options. */
export function InlineText({ text }: { text: string }) {
  return <>{inline(text)}</>
}

function inline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={i} className="font-semibold text-ink">{part.slice(2, -2)}</strong>
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={i} className="rounded bg-void/70 px-1.5 py-0.5 font-mono text-[0.85em] text-arcane-light ring-1 ring-white/10">{part.slice(1, -1)}</code>
    }
    return <Fragment key={i}>{part}</Fragment>
  })
}

const LANG_LABEL = { sql: 'SQL', python: 'Python', dax: 'DAX', text: 'Texto' } as const

/** Renders the extra material of an exercise or boss case. */
export function ContextBlock({ context, className }: { context: ContentContext | null | undefined; className?: string }) {
  if (!context || (!context.text && !context.table && !context.code)) return null
  return (
    <div className={cx('space-y-3', className)}>
      {context.text && <RichText text={context.text} className="text-sm leading-relaxed text-mist" />}
      {context.table && (
        <figure className="overflow-hidden rounded-xl ring-1 ring-white/10">
          {context.table.caption && (
            <figcaption className="border-b border-white/5 bg-void/60 px-3 py-1.5 font-mono text-[11px] font-semibold text-arcane-light">
              {context.table.caption}
            </figcaption>
          )}
          <div className="max-h-72 overflow-auto">
            <table className="w-full border-collapse font-mono text-xs">
              <thead className="sticky top-0 bg-night">
                <tr>
                  {context.table.columns.map((c) => (
                    <th key={c} className="border-b border-white/10 px-3 py-2 text-left font-semibold text-arcane-light">{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {context.table.rows.map((row, r) => (
                  <tr key={r} className="odd:bg-white/[0.02]">
                    {row.map((cell, c) => (
                      <td key={c} className="whitespace-nowrap border-b border-white/5 px-3 py-1.5 text-ink/90">
                        {cell === null ? <span className="text-fog">(vazio)</span> : String(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </figure>
      )}
      {context.code && (
        <figure className="overflow-hidden rounded-xl ring-1 ring-white/10">
          <figcaption className="border-b border-white/5 bg-void/60 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-fog">
            {LANG_LABEL[context.code.language]}
          </figcaption>
          <pre className="overflow-auto bg-void/80 p-3 font-mono text-xs leading-relaxed text-ink/90">{context.code.source}</pre>
        </figure>
      )}
    </div>
  )
}
