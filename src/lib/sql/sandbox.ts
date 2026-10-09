import type { PGlite } from '@electric-sql/pglite'
import { fetchDataset } from '@/services/content'

/**
 * Runs the player's SQL in a real PostgreSQL compiled to WebAssembly (PGlite),
 * entirely in the browser. Nothing the player types ever reaches the backend
 * database; only result fingerprints are sent for verification.
 */

export interface QueryResult {
  fields: string[]
  rows: unknown[][]
  durationMs: number
}

export interface TableSchema {
  name: string
  columns: { name: string; type: string }[]
}

const MAX_ROWS = 2000
const TIMESTAMP_OID = 1114
const instances = new Map<string, Promise<PGlite>>()

async function getDb(datasetId: string): Promise<PGlite> {
  let pending = instances.get(datasetId)
  if (!pending) {
    pending = (async () => {
      const [{ PGlite }, dataset] = await Promise.all([import('@electric-sql/pglite'), fetchDataset(datasetId)])
      // timestamp (without time zone) is read as UTC, the way the content build reads it.
      // The default parser uses the browser's time zone, which shifts dates near midnight
      // and makes correct answers fingerprint differently outside UTC.
      const db = new PGlite({ parsers: { [TIMESTAMP_OID]: (v: string) => new Date(`${v.replace(' ', 'T')}Z`) } })
      await db.exec(dataset.setup_sql)
      return db
    })()
    instances.set(datasetId, pending)
    pending.catch(() => instances.delete(datasetId))
  }
  return pending
}

/** Drops a dataset instance that may have been changed; the next query rebuilds it from the setup SQL. */
function discard(datasetId: string): void {
  const pending = instances.get(datasetId)
  instances.delete(datasetId)
  void pending?.then((db) => db.close()).catch(() => undefined)
}

/** Warm up the engine while the player reads the briefing. */
export function preloadDataset(datasetId: string): void {
  void getDb(datasetId).catch(() => undefined)
}

/**
 * Executes the query inside a transaction that is always rolled back, so a
 * DROP/UPDATE typed by the player never corrupts the practice dataset.
 */
export async function runQuery(datasetId: string, sql: string): Promise<QueryResult> {
  const trimmed = sql.trim().replace(/;+\s*$/, '')
  if (!trimmed) throw new Error('Escreva uma consulta antes de executar.')
  if (/\b(commit|rollback|abort|begin|start\s+transaction)\b/i.test(trimmed)) {
    throw new Error('Controle de transação não é permitido aqui. Envie apenas a consulta.')
  }
  const db = await getDb(datasetId)
  const started = performance.now()
  let result: QueryResult | undefined
  let escaped = false
  try {
    await db.transaction(async (tx) => {
      const txid = async () => (await tx.query<{ id: string }>('select txid_current()::text as id')).rows[0].id
      const before = await txid()
      try {
        const results = await tx.exec(trimmed, { rowMode: 'array' })
        const last = [...results].reverse().find((r) => r.fields.length > 0)
        if (!last) throw new Error('A consulta não retornou nenhuma tabela. Use SELECT.')
        result = {
          fields: last.fields.map((f) => f.name),
          rows: (last.rows as unknown[][]).slice(0, MAX_ROWS),
          durationMs: 0,
        }
      } finally {
        // `END` is a synonym of COMMIT that the filter above can't block (CASE ... END).
        // If the query left the sandbox transaction, anything after it was committed.
        escaped = (await txid().catch(() => null)) !== before
      }
      await tx.rollback()
    })
  } catch (err) {
    if (!result) {
      if (escaped || /\bend\b/i.test(trimmed)) discard(datasetId)
      throw new Error(cleanError(err))
    }
  }
  if (escaped) discard(datasetId)
  return { ...result!, durationMs: Math.round(performance.now() - started) }
}

export async function describeDataset(datasetId: string): Promise<TableSchema[]> {
  const db = await getDb(datasetId)
  const res = await db.query<{ table_name: string; column_name: string; data_type: string }>(
    `select table_name, column_name, data_type from information_schema.columns
     where table_schema = 'public' order by table_name, ordinal_position`,
  )
  const tables = new Map<string, TableSchema>()
  for (const row of res.rows) {
    const t = tables.get(row.table_name) ?? { name: row.table_name, columns: [] }
    t.columns.push({ name: row.column_name, type: row.data_type })
    tables.set(row.table_name, t)
  }
  return [...tables.values()]
}

function cleanError(err: unknown): string {
  const message = err instanceof Error ? err.message : String(err)
  return message.replace(/^error:\s*/i, '')
}
