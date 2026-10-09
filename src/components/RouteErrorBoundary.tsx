import { Component, Suspense, type ErrorInfo, type ReactNode } from 'react'
import { ErrorNote, FullScreenLoader } from '@/components/ui/Misc'
import { isStaleChunkError, reloadOnceForNewVersion } from '@/lib/chunkReload'

interface State {
  error: Error | null
}

/**
 * Keeps a crash in one screen from blanking the whole app. A failed lazy
 * import usually means a new version was deployed while the tab was open, so
 * that case reloads the page instead of showing an error.
 */
export class RouteErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (isStaleChunkError(error) && reloadOnceForNewVersion()) return
    console.error('Screen crashed:', error, info.componentStack)
  }

  render() {
    const { error } = this.state
    if (!error) {
      return <Suspense fallback={<FullScreenLoader inline label="Carregando..." />}>{this.props.children}</Suspense>
    }
    return (
      <ErrorNote
        message={isStaleChunkError(error)
          ? 'Uma nova versão do jogo foi publicada. Recarregue para continuar.'
          : `Algo deu errado nesta tela: ${error.message}`}
        onRetry={() => window.location.reload()}
      />
    )
  }
}
