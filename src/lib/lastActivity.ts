/** The last study screen the player opened, kept on this device only (spec §6: "salvar última atividade"). */
const KEY = 'dq:last-activity'
const MAX_AGE_MS = 14 * 24 * 60 * 60 * 1000

export interface LastActivity { path: string; at: number }

export function saveLastActivity(path: string): void {
  try { localStorage.setItem(KEY, JSON.stringify({ path, at: Date.now() } satisfies LastActivity)) } catch { /* private mode */ }
}

export function readLastActivity(): LastActivity | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const value = JSON.parse(raw) as LastActivity
    if (typeof value.path !== 'string' || !value.path.startsWith('/') || Date.now() - value.at > MAX_AGE_MS) return null
    return value
  } catch {
    return null
  }
}
