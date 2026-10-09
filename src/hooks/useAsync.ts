import { useCallback, useEffect, useRef, useState } from 'react'

/** Minimal data-loading hook: { data, error, loading, reload }. */
export function useAsync<T>(loader: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | undefined>(undefined)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  // Only the latest request may write state: an older, slower response is dropped.
  const requestId = useRef(0)

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(loader, deps)

  const reload = useCallback(async () => {
    const id = ++requestId.current
    setLoading(true)
    setError(null)
    try {
      const value = await run()
      if (id === requestId.current) setData(value)
    } catch (err) {
      if (id === requestId.current) setError(err instanceof Error ? err.message : String(err))
    } finally {
      if (id === requestId.current) setLoading(false)
    }
  }, [run])

  useEffect(() => {
    void reload()
    // Unmount or new deps: invalidate whatever is still in flight.
    const latest = requestId
    return () => { latest.current++ }
  }, [reload])

  return { data, error, loading, reload, setData }
}
