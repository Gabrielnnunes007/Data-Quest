import { fetchDataset } from '@/services/content'
import type { QueryResult, TableSchema } from '@/lib/sql/sandbox'

/**
 * Runs the player's Python (pandas) in the browser with Pyodide, inside a Web
 * Worker. Like the SQL sandbox, the code never reaches the backend: only the
 * fingerprint of the result is sent for verification.
 *
 * Pyodide (~25 MB with pandas, cached by the browser after the first visit)
 * comes from its CDN by default. Set VITE_PYODIDE_URL to self-host it.
 */
const PYODIDE_URL = (import.meta.env.VITE_PYODIDE_URL as string | undefined) || 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/'
const RUN_TIMEOUT_MS = 15_000

export interface PythonResult extends QueryResult {
  stdout: string
}

type Pending = { resolve: (v: Record<string, unknown>) => void; reject: (e: Error) => void }

let worker: Worker | null = null
let nextId = 1
const pending = new Map<number, Pending>()
const loaded = new Map<string, Promise<void>>()

function getWorker(): Worker {
  if (worker) return worker
  worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
  worker.onmessage = (event: MessageEvent<{ id: number; ok: boolean; error?: string } & Record<string, unknown>>) => {
    const p = pending.get(event.data.id)
    if (!p) return
    pending.delete(event.data.id)
    if (event.data.ok) {
      p.resolve(event.data)
    } else {
      const err = new Error(event.data.error ?? 'Erro desconhecido') as Error & { stdout?: unknown }
      err.stdout = event.data.stdout
      p.reject(err)
    }
  }
  worker.onerror = (event) => {
    for (const p of pending.values()) p.reject(new Error(event.message || 'O Python parou de responder.'))
    pending.clear()
  }
  return worker
}

function reset() {
  worker?.terminate()
  worker = null
  loaded.clear()
  for (const p of pending.values()) p.reject(new Error('Execução interrompida.'))
  pending.clear()
}

function call(message: Record<string, unknown>, timeoutMs?: number): Promise<Record<string, unknown>> {
  const id = nextId++
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject })
    getWorker().postMessage({ ...message, id })
    if (timeoutMs) {
      setTimeout(() => {
        if (!pending.has(id)) return
        pending.delete(id)
        reset()
        reject(new Error(`Tempo esgotado (${timeoutMs / 1000}s). Algum loop infinito? O Python foi reiniciado.`))
      }, timeoutMs)
    }
  })
}

function ensureDataset(datasetId: string): Promise<void> {
  let p = loaded.get(datasetId)
  if (!p) {
    p = (async () => {
      const dataset = await fetchDataset(datasetId)
      await call({ type: 'load', indexURL: PYODIDE_URL, datasetId, tables: JSON.stringify(dataset.tables) })
    })()
    loaded.set(datasetId, p)
    p.catch(() => loaded.delete(datasetId))
  }
  return p
}

export function preloadPython(datasetId: string): void {
  void ensureDataset(datasetId).catch(() => undefined)
}

export async function runPython(datasetId: string, code: string): Promise<PythonResult> {
  if (!code.trim()) throw new Error('Escreva o código antes de executar.')
  await ensureDataset(datasetId)
  const res = await call({ type: 'run', datasetId, code }, RUN_TIMEOUT_MS)
  const result = res.result as { columns: string[]; rows: unknown[][] }
  return {
    fields: result.columns,
    rows: result.rows.slice(0, 2000),
    durationMs: Number(res.durationMs ?? 0),
    stdout: String(res.stdout ?? ''),
  }
}

const TYPE_LABEL = { number: 'número', date: 'datetime', text: 'texto' } as const

/** DataFrames available to the player, with column types. Waits for Pyodide too. */
export async function describePythonDataset(datasetId: string): Promise<TableSchema[]> {
  const dataset = await fetchDataset(datasetId)
  await ensureDataset(datasetId)
  return Object.entries(dataset.tables).map(([name, t]) => ({
    name,
    columns: t.columns.map((c, i) => ({ name: c, type: TYPE_LABEL[t.types[i]] ?? 'texto' })),
  }))
}
