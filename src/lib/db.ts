import { createClient } from '@neon/neon-js/supabase'

/**
 * Cliente do banco (Neon Data API) + login (Neon Auth / Better Auth).
 * A API é compatível com o supabase-js: `db.from()`, `db.rpc()`, `db.auth.*`.
 * As URLs são públicas por design: a segurança vem do RLS e dos GRANTs no Postgres.
 */
const authUrl = import.meta.env.VITE_NEON_AUTH_URL as string | undefined
const dataApiUrl = import.meta.env.VITE_NEON_DATA_API_URL as string | undefined

/** False when the app was built without the Neon env vars (shows a setup screen). */
export const isDbConfigured = Boolean(authUrl && dataApiUrl)

export const db = createClient({
  auth: { url: authUrl ?? 'http://localhost/auth' },
  dataApi: { url: dataApiUrl ?? 'http://localhost/rest/v1' },
})

/** Unwraps a Data API response, turning API errors into thrown Errors. */
export function unwrap<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message)
  return res.data as T
}

type PageResult<T> = { data: T[] | null; error: { message: string } | null }

/**
 * Reads every row of a query. The Data API (PostgREST) may cap each response,
 * so a plain select can silently truncate: page through with range().
 * The query must have a total order (end it with a unique column) so pages don't overlap.
 */
export async function fetchAll<T>(page: (from: number, to: number) => PromiseLike<PageResult<T>>, pageSize = 1000): Promise<T[]> {
  const rows: T[] = []
  for (let from = 0; ; from += pageSize) {
    const chunk = unwrap(await page(from, from + pageSize - 1)) ?? []
    rows.push(...chunk)
    if (chunk.length < pageSize) return rows
  }
}
