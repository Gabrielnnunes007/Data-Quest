import { useMemo } from 'react'
import { useGame } from '@/features/game/GameProvider'
import { avatarLabel } from '@/components/art/Emblems'
import { HeroView } from './HeroView'
import { bodyFor } from './assets'
import { wornGear } from './gear'

/** The 3D hero of the Personagem screen, wearing what the player equipped. */
export function CharacterShowcase() {
  const { player, content } = useGame()
  // New array only when the equipment really changes, so the scene is not rebuilt on every render.
  const { pieces } = useMemo(() => wornGear(player.equipment, content.items), [player.equipment, content.items])
  const avatar = player.profile.avatar

  return (
    <section className="panel overflow-hidden p-0">
      <p className="eyebrow px-5 pt-4 text-center">Seu personagem · {avatarLabel(avatar)}</p>
      <HeroView pieces={pieces} body={bodyFor(avatar)} avatar={avatar} />
      <p className="px-5 pb-4 pt-2 text-center text-xs text-fog">
        Arraste para girar · roda do mouse ou dois dedos para aproximar. A classe (em Personagem, abaixo) muda o corpo; o equipamento aparece por cima.
      </p>
    </section>
  )
}
