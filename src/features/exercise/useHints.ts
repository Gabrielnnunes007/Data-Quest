import { useEffect, useState } from 'react'
import { engine } from '@/services/engine'
import type { ExerciseCore, ExerciseHint } from '@/types/database'

/**
 * Progressive hints of one exercise (spec §6): level 1 points where to look,
 * level 2 names the concept, level 3 gives a concrete direction. They open in
 * order, are free and stay open after a reload (the server remembers them).
 */
export function useHints(exercise: ExerciseCore, enabled: boolean) {
  const total = enabled ? exercise.hint_count ?? 0 : 0
  const [hints, setHints] = useState<ExerciseHint[]>([])
  const [opening, setOpening] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!total) return
    let alive = true
    engine.getOpenedHints(exercise.id)
      .then((list) => { if (alive) setHints(list) })
      .catch(() => { /* nothing opened yet, or an older database: start closed */ })
    return () => { alive = false }
  }, [exercise.id, total])

  async function openNext() {
    if (opening || hints.length >= total) return
    setOpening(true)
    setError(null)
    try {
      const hint = await engine.getExerciseHint(exercise.id, hints.length + 1)
      setHints((prev) => (prev.some((h) => h.level === hint.level) ? prev : [...prev, hint]))
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setOpening(false)
    }
  }

  return { total, hints, opening, error, openNext, allOpen: total > 0 && hints.length >= total }
}

export type HintState = ReturnType<typeof useHints>
