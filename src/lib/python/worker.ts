/// <reference lib="webworker" />
/**
 * Web Worker that hosts Pyodide (CPython + pandas compiled to WebAssembly).
 * Running in a worker keeps the UI responsive and lets the page kill a
 * runaway script (infinite loop) by terminating the worker.
 */
import { PYTHON_PRELUDE } from './prelude'

type Request =
  | { id: number; type: 'load'; indexURL: string; datasetId: string; tables: string }
  | { id: number; type: 'run'; datasetId: string; code: string }

interface Pyodide {
  loadPackage(name: string, opts?: { messageCallback?: (msg: string) => void }): Promise<void>
  runPython(code: string): unknown
  setStdout(opts: { batched: (text: string) => void }): void
  globals: { get(name: string): (...args: unknown[]) => unknown }
}

let boot: Promise<Pyodide> | null = null
const frames = new Map<string, unknown>()

function ensure(indexURL: string): Promise<Pyodide> {
  boot ??= (async () => {
    const mod = await import(/* @vite-ignore */ `${indexURL}pyodide.mjs`)
    const py: Pyodide = await mod.loadPyodide({ indexURL })
    await py.loadPackage('pandas', { messageCallback: () => undefined })
    py.runPython(PYTHON_PRELUDE)
    return py
  })()
  boot.catch(() => { boot = null })
  return boot
}

function cleanError(err: unknown): string {
  const text = err instanceof Error ? err.message : String(err)
  const lines = text.trim().split('\n')
  const tb = lines.findIndex((l) => l.includes('File "<exec>"'))
  const where = tb >= 0 ? lines[tb].match(/line (\d+)/)?.[1] : undefined
  const last = lines[lines.length - 1]
  return where ? `${last} (linha ${where})` : last
}

self.onmessage = async (event: MessageEvent<Request>) => {
  const msg = event.data
  try {
    if (msg.type === 'load') {
      const py = await ensure(msg.indexURL)
      if (!frames.has(msg.datasetId)) frames.set(msg.datasetId, py.globals.get('__dq_frames')(msg.tables))
      self.postMessage({ id: msg.id, ok: true })
      return
    }
    if (!boot) throw new Error('Python ainda não foi carregado.')
    const py = await boot
    const out: string[] = []
    py.setStdout({ batched: (text) => out.push(text) })
    const started = performance.now()
    try {
      const json = py.globals.get('__dq_run')(msg.code, frames.get(msg.datasetId)) as string
      self.postMessage({ id: msg.id, ok: true, result: JSON.parse(json), stdout: out.join('\n'), durationMs: Math.round(performance.now() - started) })
    } catch (err) {
      self.postMessage({ id: msg.id, ok: false, error: cleanError(err), stdout: out.join('\n') })
    }
  } catch (err) {
    self.postMessage({ id: msg.id, ok: false, error: err instanceof Error ? err.message : String(err) })
  }
}
