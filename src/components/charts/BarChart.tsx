import { useState } from 'react'
import { cx } from '@/utils/format'

export interface BarDatum {
  label: string
  value: number
  /** Full text for the tooltip (defaults to label: value). */
  tooltip?: string
}

/**
 * Single-series column chart: thin rounded bars on a recessive grid, a hover
 * tooltip per bar and a direct label only on the maximum value.
 */
export function BarChart({
  data, color = '#8b98ff', height = 180, formatValue = String, className,
}: {
  data: BarDatum[]
  color?: string
  height?: number
  formatValue?: (n: number) => string
  className?: string
}) {
  const [hover, setHover] = useState<number | null>(null)
  const max = Math.max(1, ...data.map((d) => d.value))
  const maxIndex = data.findIndex((d) => d.value === max && max > 0)
  const ticks = [0, 0.5, 1].map((t) => Math.round(max * t))

  return (
    <div className={cx('relative', className)} role="img" aria-label={data.map((d) => `${d.label}: ${formatValue(d.value)}`).join(', ')}>
      <div className="relative flex gap-2" style={{ height }}>
        {/* Y axis */}
        <div className="flex w-9 shrink-0 flex-col-reverse justify-between text-right text-[10px] tabular-nums text-fog">
          {ticks.map((t, i) => <span key={i} className="-translate-y-1/2 first:translate-y-0">{formatValue(t)}</span>)}
        </div>
        <div className="relative flex-1">
          {[0, 0.5, 1].map((t) => (
            <div key={t} className="absolute inset-x-0 border-t border-white/[0.06]" style={{ bottom: `${t * 100}%` }} />
          ))}
          <div className="absolute inset-0 flex items-end gap-[2px]">
            {data.map((d, i) => (
              <div
                key={`${d.label}-${i}`}
                className="group relative flex h-full flex-1 items-end justify-center"
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                onTouchStart={() => setHover(i)}
              >
                {i === maxIndex && hover === null && (
                  <span className="absolute text-[10px] font-semibold tabular-nums text-mist" style={{ bottom: `calc(${(d.value / max) * 100}% + 4px)` }}>
                    {formatValue(d.value)}
                  </span>
                )}
                <div
                  className="w-full max-w-7 rounded-t-[4px] transition-[height,opacity] duration-700"
                  style={{
                    height: `${(d.value / max) * 100}%`,
                    minHeight: d.value > 0 ? 3 : 0,
                    background: color,
                    opacity: hover === null || hover === i ? 1 : 0.45,
                  }}
                />
                {hover === i && (
                  <div className="pointer-events-none absolute bottom-full z-10 mb-2 whitespace-nowrap rounded-lg bg-night px-2.5 py-1.5 text-xs text-ink shadow-xl ring-1 ring-white/10"
                    style={{ bottom: `${(d.value / max) * 100}%` }}>
                    {d.tooltip ?? `${d.label}: ${formatValue(d.value)}`}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="ml-11 mt-1.5 flex gap-[2px]">
        {data.map((d, i) => (
          <span key={`${d.label}-${i}`} className="flex-1 truncate text-center text-[10px] text-fog">{d.label}</span>
        ))}
      </div>
    </div>
  )
}
