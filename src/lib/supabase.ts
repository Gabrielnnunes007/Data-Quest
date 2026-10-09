import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/** False when the app was built without Supabase env vars (shows a setup screen). */
export const isSupabaseConfigured = Boolean(url && anonKey)

export const supabase = createClient(url ?? 'http://localhost:54321', anonKey ?? 'missing-anon-key', {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
})

/** Unwraps a Supabase response, turning API errors into thrown Errors. */
export function unwrap<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message)
  return res.data as T
}

type PageResult<T> = { data: T[] | null; error: { message: string } | null }

/**
 * Reads every row of a query. PostgREST caps each response (1000 rows on
 * Supabase), so a plain select silently truncates: page through with range().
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
