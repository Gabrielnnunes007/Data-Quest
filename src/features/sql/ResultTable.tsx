import { normalizeValue } from '@/lib/sql/fingerprint'
import type { QueryResult } from '@/lib/sql/sandbox'

const PREVIEW_ROWS = 100

export function ResultTable({ result }: { result: QueryResult }) {
  const rows = result.rows.slice(0, PREVIEW_ROWS)
  return (
    <div className="overflow-hidden rounded-xl ring-1 ring-white/10">
      <div className="max-h-80 overflow-auto">
        <table className="w-full border-collapse font-mono text-xs">
          <thead className="sticky top-0 bg-night">
            <tr>
              {result.fields.map((f, i) => (
                <th key={`${f}-${i}`} className="border-b border-white/10 px-3 py-2 text-left font-semibold text-arcane-light">{f}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={r} className="odd:bg-white/[0.02] hover:bg-arcane/5">
                {row.map((cell, c) => (
                  <td key={c} className="whitespace-nowrap border-b border-white/5 px-3 py-1.5 text-ink/90">
                    {cell === null ? <span className="text-fog">NULL</span> : display(cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="border-t border-white/5 bg-void/60 px-3 py-1.5 text-[11px] text-fog">
        {result.rows.length} {result.rows.length === 1 ? 'linha' : 'linhas'}
        {result.rows.length > PREVIEW_ROWS && ` (mostrando ${PREVIEW_ROWS})`} · {result.durationMs} ms
      </p>
    </div>
  )
}

function display(cell: unknown): string {
  if (cell instanceof Date) return normalizeValue(cell)
  if (typeof cell === 'object') return JSON.stringify(cell)
  return String(cell)
}
