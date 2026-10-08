import { useCallback, useEffect, useState } from 'react'
import { describeDataset, preloadDataset, runQuery, type QueryResult, type TableSchema } from '@/lib/sql/sandbox'
import { describePythonDataset, preloadPython, runPython } from '@/lib/python/sandbox'

export type CodeLanguage = 'sql' | 'python'

export interface RunResult extends QueryResult {
  stdout?: string
}

const engines = {
  sql: { preload: preloadDataset, describe: describeDataset, run: runQuery },
  python: { preload: preloadPython, describe: describePythonDataset, run: runPython },
}

/** Shared state for code screens: dataset schema, code text, run + result. */
export function useCodeWorkbench(language: CodeLanguage, datasetId: string | null | undefined, draftKey: string, starter = '') {
  const engine = engines[language]
  const [schema, setSchema] = useState<TableSchema[]>()
  const [engineError, setEngineError] = useState<string | null>(null)
  const [query, setQueryState] = useState(() => readDraft(draftKey) ?? starter)
  const [result, setResult] = useState<RunResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [stdout, setStdout] = useState('')
  const [running, setRunning] = useState(false)
  /** Bumped whenever the code is replaced from outside the editor. */
  const [docVersion, setDocVersion] = useState(0)

  useEffect(() => {
    setQueryState(readDraft(draftKey) ?? starter)
    setDocVersion((v) => v + 1)
    setResult(null)
    setError(null)
    setStdout('')
    // starter only matters when the draft key changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftKey])

  useEffect(() => {
    if (!datasetId) return
    setSchema(undefined)
    setEngineError(null)
    engine.preload(datasetId)
    engine.describe(datasetId).then(setSchema).catch((err) => setEngineError(String(err?.message ?? err)))
  }, [datasetId, engine])

  const setQuery = useCallback((value: string) => {
    setQueryState(value)
    try { localStorage.setItem(`dq-draft:${draftKey}`, value) } catch { /* storage unavailable */ }
  }, [draftKey])

  /** Replaces the editor content (e.g. loading a previous attempt). */
  const loadQuery = useCallback((value: string) => {
    setQuery(value)
    setDocVersion((v) => v + 1)
  }, [setQuery])

  const run = useCallback(async (): Promise<RunResult | null> => {
    if (!datasetId) return null
    setRunning(true)
    setError(null)
    setStdout('')
    try {
      const res: RunResult = await engine.run(datasetId, query)
      setResult(res)
      setStdout(res.stdout ?? '')
      return res
    } catch (err) {
      setResult(null)
      setError(err instanceof Error ? err.message : String(err))
      const out = (err as { stdout?: unknown })?.stdout
      if (typeof out === 'string') setStdout(out)
      return null
    } finally {
      setRunning(false)
    }
  }, [datasetId, query, engine])

  return { language, schema, engineError, query, setQuery, loadQuery, docVersion, result, error, stdout, running, run }
}

function readDraft(key: string): string | null {
  try { return localStorage.getItem(`dq-draft:${key}`) } catch { return null }
}
