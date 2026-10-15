import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Minus, Plus, RotateCcw, RotateCw, Undo2 } from 'lucide-react'
import { createCharacterStage, type BodyKey, type CharacterStage, type GearPiece, type PoseKey } from './scene'
import { STAGE_ASSETS } from './assets'
import { cx } from '@/utils/format'

export type ViewerSize = 'full' | 'compact' | 'mini'
export const VIEWER_HEIGHT: Record<ViewerSize, string> = { full: 'h-[340px] sm:h-[420px]', compact: 'h-[300px]', mini: 'h-[230px]' }

/**
 * The WebGL canvas of the hero. Loaded on demand (React.lazy) so Three.js and
 * the models only download where a hero is shown. If WebGL cannot start, a
 * model fails to load or the context is lost, it shows `fallback` (the 2D portrait).
 */
export default function CharacterViewer({ pieces, body, pose = 'idle', fallback, size = 'full', cheerOnReady = false }: {
  pieces: GearPiece[]
  body: BodyKey
  pose?: PoseKey
  fallback: ReactNode
  size?: ViewerSize
  /** Celebrate once as soon as the hero appears (progress since the last visit, a new drop). */
  cheerOnReady?: boolean
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<CharacterStage | null>(null)
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading')
  const cheerRef = useRef(cheerOnReady)

  // A new class means a new body: the stage is rebuilt.
  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    setState('loading')
    const fail = () => {
      stageRef.current?.dispose()
      stageRef.current = null
      setState('failed')
    }
    let stage: CharacterStage | null = null
    try {
      stage = createCharacterStage(host, STAGE_ASSETS, {
        body,
        interactive: size !== 'mini',
        halfWidth: size === 'mini' ? 0.85 : undefined,
        reducedMotion: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
        onReady: () => {
          setState('ready')
          if (cheerRef.current) stage?.cheer()
        },
        onError: fail,
        onContextLost: fail,
      })
    } catch {
      setState('failed')
      return
    }
    stageRef.current = stage
    return () => {
      stage?.dispose()
      stageRef.current = null
    }
  }, [body, size])

  // Run after the stage exists (effects run in order), and again on each change.
  useEffect(() => {
    stageRef.current?.setGear(pieces)
  }, [pieces, body])
  useEffect(() => {
    stageRef.current?.setPose(pose)
  }, [pose, body])

  if (state === 'failed') return <>{fallback}</>

  const control = (label: string, icon: ReactNode, action: (s: CharacterStage) => void) => (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={state !== 'ready'}
      onClick={() => stageRef.current && action(stageRef.current)}
      className="grid size-10 place-items-center rounded-full bg-void/75 text-mist ring-1 ring-white/15 transition hover:text-ink hover:ring-electric/60 focus-visible:text-ink focus-visible:ring-2 focus-visible:ring-electric disabled:opacity-40"
    >
      {icon}
    </button>
  )

  return (
    <div>
      <div className="relative">
        <div ref={hostRef} className={cx('w-full', size !== 'mini' && 'cursor-grab active:cursor-grabbing', VIEWER_HEIGHT[size])} />
        {state === 'loading' && (
          <p className="pointer-events-none absolute inset-0 grid place-items-center text-sm text-mist" role="status">
            Invocando o personagem...
          </p>
        )}
      </div>
      {size !== 'mini' && (
        <div className="flex justify-center gap-2 pt-3">
          {control('Girar para a esquerda', <RotateCcw size={16} />, (s) => s.rotateBy(-Math.PI / 4))}
          {control('Afastar', <Minus size={16} />, (s) => s.zoomBy(1.15))}
          {control('Restaurar a visão', <Undo2 size={16} />, (s) => s.resetView())}
          {control('Aproximar', <Plus size={16} />, (s) => s.zoomBy(0.87))}
          {control('Girar para a direita', <RotateCw size={16} />, (s) => s.rotateBy(Math.PI / 4))}
        </div>
      )}
    </div>
  )
}
