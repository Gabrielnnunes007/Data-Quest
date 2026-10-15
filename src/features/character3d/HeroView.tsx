import { Component, lazy, Suspense, type ReactNode } from 'react'
import { Avatar } from '@/components/art/Emblems'
import { Spinner } from '@/components/ui/Misc'
import { cx } from '@/utils/format'
import type { BodyKey, GearPiece, PoseKey } from './scene'

const CharacterViewer = lazy(() => import('./CharacterViewer'))

// Same heights as CharacterViewer, kept here so this file never pulls Three.js.
const HEIGHT = { full: 'h-[340px] sm:h-[420px]', compact: 'h-[300px]', mini: 'h-[230px]' } as const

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
export function HeroView({ pieces, body, avatar, pose, size = 'full', cheerOnReady = false }: {
  pieces: GearPiece[]
  body: BodyKey
  avatar: string
  pose?: PoseKey
  size?: keyof typeof HEIGHT
  cheerOnReady?: boolean
}) {
  const fallback = (
    <div className={cx('grid place-items-center gap-3 p-6 text-center', HEIGHT[size])}>
      <Avatar avatar={avatar} size={size === 'mini' ? 96 : 140} />
      {size !== 'mini' && <p className="max-w-xs text-sm text-mist">A visualização em 3D não está disponível neste aparelho. Seu equipamento continua salvo.</p>}
    </div>
  )
  const loading = (
    <div className={cx('grid place-items-center text-sm text-mist', HEIGHT[size])}>
      <span className="flex items-center gap-2"><Spinner /> Invocando o personagem...</span>
    </div>
  )
  return (
    <ViewerBoundary fallback={fallback}>
      <Suspense fallback={loading}>
        <CharacterViewer pieces={pieces} body={body} pose={pose} fallback={fallback} size={size} cheerOnReady={cheerOnReady} />
      </Suspense>
    </ViewerBoundary>
  )
}
