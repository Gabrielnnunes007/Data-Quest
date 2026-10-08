import { useEffect, useRef, useState } from 'react'

/** Smoothly counts from the previous value to the new one (XP, coins...). */
export function useAnimatedNumber(value: number, durationMs = 900): number {
  const [display, setDisplay] = useState(value)
  const from = useRef(value)

  useEffect(() => {
    const start = performance.now()
    const initial = from.current
    if (initial === value) return
    let frame = 0
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs)
      const eased = 1 - Math.pow(1 - t, 3)
      setDisplay(Math.round(initial + (value - initial) * eased))
      if (t < 1) frame = requestAnimationFrame(tick)
      else from.current = value
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      from.current = value
    }
  }, [value, durationMs])

  return display
}
