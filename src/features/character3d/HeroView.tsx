import { Component, lazy, Suspense, type ReactNode } from 'react'
import { Avatar } from '@/components/art/Emblems'
import { Spinner } from '@/components/ui/Misc'
import { cx } from '@/utils/format'
import type { BodyKey, GearPiece } from './scene'

const CharacterViewer = lazy(() => import('./CharacterViewer'))

/** Keeps the page usable if the 3D chunk fails to load: the 2D portrait stays. */
class ViewerBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

/** The 3D hero with its loading state and 2D fallback, ready to drop anywhere. */
export function HeroView({ pieces, body, avatar, compact = false }: { pieces: GearPiece[]; body: BodyKey; avatar: string; compact?: boolean }) {
  const height = compact ? 'h-[300px]' : 'h-[340px] sm:h-[420px]'
  const fallback = (
    <div className={cx('grid place-items-center gap-3 p-6 text-center', height)}>
      <Avatar avatar={avatar} size={140} />
      <p className="max-w-xs text-sm text-mist">A visualização em 3D não está disponível neste aparelho. Seu equipamento continua salvo.</p>
    </div>
  )
  const loading = (
    <div className={cx('grid place-items-center text-sm text-mist', height)}>
      <span className="flex items-center gap-2"><Spinner /> Invocando o personagem...</span>
    </div>
  )
  return (
    <ViewerBoundary fallback={fallback}>
      <Suspense fallback={loading}>
        <CharacterViewer pieces={pieces} body={body} fallback={fallback} compact={compact} />
      </Suspense>
    </ViewerBoundary>
  )
}
