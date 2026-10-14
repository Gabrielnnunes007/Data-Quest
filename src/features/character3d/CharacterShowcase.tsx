import { Component, lazy, Suspense, useMemo, type ReactNode } from 'react'
import { useGame } from '@/features/game/GameProvider'
import { Avatar } from '@/components/art/Emblems'
import { Spinner } from '@/components/ui/Misc'
import { wornGear } from './gear'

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

/** The 3D hero of the Personagem screen, wearing what the player equipped. */
export function CharacterShowcase() {
  const { player, content } = useGame()
  // New array only when the equipment really changes, so the scene is not rebuilt on every render.
  const { pieces } = useMemo(() => wornGear(player.equipment, content.items), [player.equipment, content.items])

  const fallback = (
    <div className="grid h-[340px] place-items-center gap-3 p-6 text-center sm:h-[420px]">
      <Avatar avatar={player.profile.avatar} size={140} />
      <p className="max-w-xs text-sm text-mist">A visualização em 3D não está disponível neste aparelho. Seu equipamento continua salvo.</p>
    </div>
  )
  const loading = (
    <div className="grid h-[340px] place-items-center text-sm text-mist sm:h-[420px]">
      <span className="flex items-center gap-2"><Spinner /> Invocando o personagem...</span>
    </div>
  )

  return (
    <section className="panel overflow-hidden p-0">
      <p className="eyebrow px-5 pt-4 text-center">Seu personagem</p>
      <ViewerBoundary fallback={fallback}>
        <Suspense fallback={loading}>
          <CharacterViewer pieces={pieces} fallback={fallback} />
        </Suspense>
      </ViewerBoundary>
      <p className="px-5 pb-4 pt-2 text-center text-xs text-fog">
        Arraste para girar · roda do mouse ou dois dedos para aproximar. Tudo o que você equipa aparece no personagem.
      </p>
    </section>
  )
}
