import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { fetchContent, type GameContent } from '@/services/content'
import { fetchPlayer, type PlayerState } from '@/services/player'
import { useGameEvents } from '@/features/events/EventsProvider'
import { FullScreenLoader, ErrorNote } from '@/components/ui/Misc'
import type { EngineResult } from '@/types/events'

interface GameContextValue {
  content: GameContent
  player: PlayerState
  /** Reloads player state from the database. */
  refresh: () => Promise<void>
  /**
   * Runs a game action (RPC), plays its events (toasts, level up...) and
   * refreshes the player. Errors are re-thrown for the caller to display.
   */
  act: <T extends EngineResult>(action: () => Promise<T>, options?: { deferEvents?: boolean }) => Promise<T>
}

const GameContext = createContext<GameContextValue | null>(null)

export function GameProvider({ userId, children }: { userId: string; children: ReactNode }) {
  const [content, setContent] = useState<GameContent | null>(null)
  const [player, setPlayer] = useState<PlayerState | null>(null)
  const [error, setError] = useState<string | null>(null)
  const { emit } = useGameEvents()

  const load = useCallback(async () => {
    setError(null)
    try {
      const [c, p] = await Promise.all([fetchContent(), fetchPlayer(userId)])
      setContent(c)
      setPlayer(p)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    }
  }, [userId])

  useEffect(() => {
    void load()
  }, [load])

  const refresh = useCallback(async () => {
    setPlayer(await fetchPlayer(userId))
  }, [userId])

  const act = useCallback<GameContextValue['act']>(async (action, options) => {
    const result = await action()
    // The action already succeeded on the server: a failed refresh must not turn it into an error.
    try {
      await refresh()
    } catch (err) {
      console.warn('Falha ao atualizar o jogador depois da ação', err)
    }
    if (!options?.deferEvents) emit(result.events ?? [])
    return result
  }, [emit, refresh])

  if (error) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-md items-center px-4">
        <ErrorNote message={`Não foi possível carregar o reino: ${error}`} onRetry={load} />
      </div>
    )
  }
  if (!content || !player) return <FullScreenLoader />

  return <GameContext.Provider value={{ content, player, refresh, act }}>{children}</GameContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useGame(): GameContextValue {
  const ctx = useContext(GameContext)
  if (!ctx) throw new Error('useGame must be used inside <GameProvider>')
  return ctx
}
