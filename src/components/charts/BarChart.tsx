import { useState } from 'react'
import { cx } from '@/utils/format'

export interface BarDatum {
  label: string
  /** Short text for the x axis (defaults to label). */
  axisLabel?: string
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
                  <div className={cx('pointer-events-none absolute bottom-full z-10 mb-2 w-max max-w-[12rem] whitespace-normal rounded-lg bg-night px-2.5 py-1.5 text-xs text-ink shadow-xl ring-1 ring-white/10', tooltipSide(i, data.length))}
                    style={{ bottom: `${(d.value / max) * 100}%` }}>
                    {d.tooltip ?? `${d.label}: ${formatValue(d.value)}`}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
      <AxisLabels labels={data.map((d) => d.axisLabel ?? d.label)} offsetClass="ml-11" />
    </div>
  )
}

/** X-axis labels: short text, alternate labels hidden on phones when there are many bars, edge labels kept inside. */
export function AxisLabels({ labels, offsetClass, selected }: { labels: string[]; offsetClass: string; selected?: number | null }) {
  const n = labels.length
  return (
    <div className={cx(offsetClass, 'mt-1.5 flex gap-[2px]')} aria-hidden>
      {labels.map((label, i) => (
        <span key={`${label}-${i}`} className={cx('relative h-3.5 flex-1', n > 8 && (n - 1 - i) % 2 === 1 && 'max-sm:invisible')}>
          <span className={cx('absolute whitespace-nowrap text-[10px]', selected === i ? 'text-ink' : 'text-fog',
            i === 0 ? 'left-0' : i === n - 1 ? 'right-0' : 'left-1/2 -translate-x-1/2')}>{label}</span>
        </span>
      ))}
    </div>
  )
}

/** Tooltip anchored on the side of the bar that keeps it on screen; wraps instead of widening the page. */
export function tooltipSide(i: number, n: number): string {
  return i < n / 2 ? 'left-0' : 'right-0'
}
