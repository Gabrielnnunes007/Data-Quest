import { useEffect, useState } from 'react'
import { cx } from '@/utils/format'

type Tone = 'arcane' | 'gold' | 'blood' | 'life' | 'custom'

const TONES: Record<Exclude<Tone, 'custom'>, string> = {
  arcane: 'linear-gradient(90deg, #4f63ff, #8b5cf6 70%, #c06bff)',
  gold: 'linear-gradient(90deg, #c8901c, #f5c542 60%, #ffe08a)',
  blood: 'linear-gradient(90deg, #8f1027, #e11d48 50%, #ff4d5e)',
  life: 'linear-gradient(90deg, #10a874, #34d399)',
}

/** Animated bar that fills from 0 on mount and eases between values. */
export function ProgressBar({
  value, tone = 'arcane', color, height = 8, className, glow = true, shimmer = false,
}: {
  value: number
  tone?: Tone
  color?: string
  height?: number
  className?: string
  glow?: boolean
  shimmer?: boolean
}) {
  const [shown, setShown] = useState(0)
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(Math.max(0, Math.min(100, value))))
    return () => cancelAnimationFrame(id)
  }, [value])

  const background = tone === 'custom' ? color : TONES[tone]
  return (
    <div
      className={cx('relative w-full overflow-hidden rounded-full bg-white/[0.06] ring-1 ring-white/[0.04]', className)}
      style={{ height }}
      role="progressbar"
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cx('h-full rounded-full transition-[width] duration-[1100ms] ease-out', shimmer && 'shimmer')}
        style={{
          width: `${shown}%`,
          background,
          boxShadow: glow && shown > 0 ? `0 0 12px ${tone === 'gold' ? '#f5c54288' : tone === 'blood' ? '#ff4d5e88' : tone === 'life' ? '#34d39988' : color ? `${color}88` : '#6b6dff88'}` : undefined,
        }}
      />
    </div>
  )
}
