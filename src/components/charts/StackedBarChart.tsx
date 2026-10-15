import { useState } from 'react'
import { cx } from '@/utils/format'
import { AxisLabels, tooltipSide } from './BarChart'

export interface StackedDatum {
  label: string
  /** Short text for the x axis (defaults to label). */
  axisLabel?: string
  /** One value per series, in the order of `series`. */
  values: number[]
  tooltip?: string
}

/**
 * Column chart with stacked series (e.g. measured + logged minutes). Bars are
 * buttons: tapping one selects it, so the page can list the records behind it.
 */
export function StackedBarChart({
  data, series, height = 180, formatValue = String, selected, onSelect, className,
}: {
  data: StackedDatum[]
  series: { name: string; color: string }[]
  height?: number
  formatValue?: (n: number) => string
  selected?: number | null
  onSelect?: (index: number) => void
  className?: string
}) {
  const [hover, setHover] = useState<number | null>(null)
  const totals = data.map((d) => d.values.reduce((s, v) => s + v, 0))
  const max = Math.max(1, ...totals)
  const ticks = [0, 0.5, 1].map((t) => Math.round(max * t))
  const active = hover ?? selected ?? null

  return (
    <div className={cx('relative', className)}>
      <div className="relative flex gap-2" style={{ height }}>
        <div className="flex w-10 shrink-0 flex-col-reverse justify-between text-right text-[10px] tabular-nums text-fog">
          {ticks.map((t, i) => <span key={i} className="-translate-y-1/2 first:translate-y-0">{formatValue(t)}</span>)}
        </div>
        <div className="relative flex-1">
          {[0, 0.5, 1].map((t) => (
            <div key={t} className="absolute inset-x-0 border-t border-white/[0.06]" style={{ bottom: `${t * 100}%` }} />
          ))}
          <div className="absolute inset-0 flex items-end gap-[2px]">
            {data.map((d, i) => (
              <button
                key={`${d.label}-${i}`}
                type="button"
                aria-label={`${d.label}: ${series.map((s, k) => `${s.name} ${formatValue(d.values[k])}`).join(', ')}`}
                aria-pressed={selected === i}
                className="group relative flex h-full flex-1 flex-col-reverse items-center"
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                onClick={() => onSelect?.(i)}
              >
                {d.values.map((v, k) => (
                  <div key={k} className="w-full max-w-7 first:rounded-b-none last:rounded-t-[4px]"
                    style={{
                      height: `${(v / max) * 100}%`,
                      minHeight: v > 0 ? 2 : 0,
                      background: series[k].color,
                      opacity: active === null || active === i ? 1 : 0.4,
                    }} />
                ))}
                {hover === i && (
                  <div className={cx('pointer-events-none absolute bottom-full z-10 mb-1 w-max max-w-[12rem] whitespace-normal rounded-lg bg-night px-2.5 py-1.5 text-left text-xs text-ink shadow-xl ring-1 ring-white/10 [@media(hover:none)]:hidden', tooltipSide(i, data.length))}
                    style={{ bottom: `${(totals[i] / max) * 100}%` }}>
                    {d.tooltip ?? `${d.label}: ${formatValue(totals[i])}`}
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
      <AxisLabels labels={data.map((d) => d.axisLabel ?? d.label)} offsetClass="ml-12" selected={selected} />
      <ul className="mt-2 flex flex-wrap gap-3 text-[11px] text-mist">
        {series.map((s) => (
          <li key={s.name} className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm" style={{ background: s.color }} />{s.name}</li>
        ))}
      </ul>
    </div>
  )
}
