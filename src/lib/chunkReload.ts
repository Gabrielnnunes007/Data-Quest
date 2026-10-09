const RELOAD_KEY = 'dq:chunk-reload-at'
const RELOAD_COOLDOWN_MS = 10_000

/** True for the errors browsers throw when a code-split chunk is gone (e.g. after a redeploy). */
export function isStaleChunkError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error)
  return /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|is not a valid JavaScript MIME type/i.test(message)
}

/**
 * Reloads the page so it picks up the newly deployed index.html. The cooldown
 * stops a reload loop when the chunk is missing for some other reason.
 * Returns false when it decided not to reload.
 */
export function reloadOnceForNewVersion(): boolean {
  try {
    const last = Number(sessionStorage.getItem(RELOAD_KEY) ?? 0)
    if (Date.now() - last < RELOAD_COOLDOWN_MS) return false
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()))
  } catch {
    // Storage blocked: reload anyway, the browser will stop a tight loop.
  }
  window.location.reload()
  return true
}

/** Vite fires this when preloading a chunk fails; reload before the import even throws. */
export function installChunkReloadHandler() {
  window.addEventListener('vite:preloadError', (event) => {
    if (reloadOnceForNewVersion()) event.preventDefault()
  })
}
