import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Minus, Plus, RotateCcw, RotateCw, Undo2 } from 'lucide-react'
import { createCharacterStage, type CharacterStage, type GearPiece } from './scene'

/**
 * The WebGL canvas of the hero. Loaded on demand (React.lazy) so Three.js only
 * downloads on the Personagem screen. If WebGL cannot start, or the context is
 * lost, it shows `fallback` (the 2D portrait) instead.
 */
export default function CharacterViewer({ pieces, fallback }: { pieces: GearPiece[]; fallback: ReactNode }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<CharacterStage | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    let stage: CharacterStage
    try {
      stage = createCharacterStage(host, {
        reducedMotion: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
        onContextLost: () => {
          stageRef.current?.dispose()
          stageRef.current = null
          setFailed(true)
        },
      })
    } catch {
      setFailed(true)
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

  if (failed) return <>{fallback}</>

  const control = (label: string, icon: ReactNode, action: (s: CharacterStage) => void) => (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => stageRef.current && action(stageRef.current)}
      className="grid size-10 place-items-center rounded-full bg-void/75 text-mist ring-1 ring-white/15 transition hover:text-ink hover:ring-electric/60 focus-visible:text-ink focus-visible:ring-2 focus-visible:ring-electric"
    >
      {icon}
    </button>
  )

  return (
    <div>
      <div ref={hostRef} className="h-[340px] w-full cursor-grab active:cursor-grabbing sm:h-[420px]" />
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
