import { Component, type ErrorInfo, type ReactNode } from 'react'
import { isStaleChunkError, reloadOnceForNewVersion } from '@/lib/chunkReload'

interface State {
  error: Error | null
}

/**
 * Last line of defence: without it, any error outside a screen unmounts the
 * whole app and leaves only the page background. Shows the real message so a
 * bug report can include it.
 */
export class AppErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (isStaleChunkError(error) && reloadOnceForNewVersion()) return
    console.error('App crashed:', error, info.componentStack)
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children
    return (
      <div className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center gap-4 px-4">
        <div className="panel panel-blood space-y-3 p-5">
          <p className="title-display text-lg font-bold">O portal falhou</p>
          <p className="text-sm text-mist">Recarregue a página. Se acontecer de novo, envie esta mensagem para quem cuida do jogo:</p>
          <pre className="max-h-48 overflow-auto whitespace-pre-wrap rounded-lg bg-void/60 p-3 font-mono text-xs text-ink">
            {`${error.name}: ${error.message}\nversão ${__APP_VERSION__} · ${window.location.pathname}`}
          </pre>
          <button className="btn btn-primary w-full" onClick={() => window.location.reload()}>Recarregar</button>
        </div>
      </div>
    )
  }
}
