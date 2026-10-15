import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Minus, Plus, RotateCcw, RotateCw, Undo2 } from 'lucide-react'
import { createCharacterStage, type CharacterStage, type GearPiece } from './scene'
import { STAGE_ASSETS } from './assets'

/**
 * The WebGL canvas of the hero. Loaded on demand (React.lazy) so Three.js and
 * the Knight only download on the Personagem screen. If WebGL cannot start,
 * the model fails to load or the context is lost, it shows `fallback` (the 2D portrait).
 */
export default function CharacterViewer({ pieces, fallback }: { pieces: GearPiece[]; fallback: ReactNode }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<CharacterStage | null>(null)
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading')

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    const fail = () => {
      stageRef.current?.dispose()
      stageRef.current = null
      setState('failed')
    }
    let stage: CharacterStage
    try {
      stage = createCharacterStage(host, STAGE_ASSETS, {
        reducedMotion: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
        onReady: () => setState('ready'),
        onError: fail,
        onContextLost: fail,
      })
    } catch {
      setState('failed')
      return
    }
    stageRef.current = stage
    return () => {
      stage.dispose()
      stageRef.current = null
    }
  }, [])

  // Runs after the stage exists (effects run in order), and again when the equipment changes.
  useEffect(() => {
    stageRef.current?.setGear(pieces)
  }, [pieces])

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
        <div ref={hostRef} className="h-[340px] w-full cursor-grab active:cursor-grabbing sm:h-[420px]" />
        {state === 'loading' && (
          <p className="pointer-events-none absolute inset-0 grid place-items-center text-sm text-mist" role="status">
            Invocando o cavaleiro...
          </p>
        )}
      </div>
      <div className="flex justify-center gap-2 pt-3">
        {control('Girar para a esquerda', <RotateCcw size={16} />, (s) => s.rotateBy(-Math.PI / 4))}
        {control('Afastar', <Minus size={16} />, (s) => s.zoomBy(1.15))}
        {control('Restaurar a visão', <Undo2 size={16} />, (s) => s.resetView())}
        {control('Aproximar', <Plus size={16} />, (s) => s.zoomBy(0.87))}
        {control('Girar para a direita', <RotateCw size={16} />, (s) => s.rotateBy(Math.PI / 4))}
      </div>
    </div>
  )
}
