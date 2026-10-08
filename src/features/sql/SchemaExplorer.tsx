import { useState } from 'react'
import { ChevronDown, Table2 } from 'lucide-react'
import type { TableSchema } from '@/lib/sql/sandbox'
import { cx } from '@/utils/format'

export function SchemaExplorer({ schema, loading }: { schema?: TableSchema[]; loading?: boolean }) {
  const [open, setOpen] = useState<string | null>(null)
  if (loading || !schema) {
    return <div className="space-y-2">{Array.from({ length: 4 }, (_, i) => <div key={i} className="h-8 animate-pulse rounded-lg bg-white/5" />)}</div>
  }
  return (
    <ul className="space-y-1.5">
      {schema.map((t) => (
        <li key={t.name} className="rounded-lg bg-void/50 ring-1 ring-white/5">
          <button className="flex w-full items-center gap-2 px-3 py-2 text-left font-mono text-xs font-semibold text-ink" onClick={() => setOpen(open === t.name ? null : t.name)}>
            <Table2 size={14} className="text-arcane-light" />
            <span className="flex-1">{t.name}</span>
            <ChevronDown size={14} className={cx('text-fog transition', open === t.name && 'rotate-180')} />
          </button>
          {open === t.name && (
            <ul className="border-t border-white/5 px-3 py-2">
              {t.columns.map((c) => (
                <li key={c.name} className="flex justify-between gap-3 py-0.5 font-mono text-[11px]">
                  <span className="text-ink/90">{c.name}</span>
                  <span className="text-fog">{c.type}</span>
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  )
}
