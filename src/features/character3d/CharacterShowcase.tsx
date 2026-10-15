import { useMemo } from 'react'
import { Lock } from 'lucide-react'
import { useGame } from '@/features/game/GameProvider'
import { avatarLabel } from '@/components/art/Emblems'
import { cx } from '@/utils/format'
import { HeroView } from './HeroView'
import { bodyFor } from './assets'
import { wornGear } from './gear'
import { POSES, usePose } from './poses'

/** The 3D hero of the Personagem screen, wearing what the player equipped, in the pose they chose. */
export function CharacterShowcase() {
  const { player, content } = useGame()
  // New array only when the equipment really changes, so the scene is not rebuilt on every render.
  const { pieces } = useMemo(() => wornGear(player.equipment, content.items), [player.equipment, content.items])
  const { avatar, level, id } = player.profile
  const [pose, setPose] = usePose(id, level)

  return (
    <section className="panel overflow-hidden p-0">
      <p className="eyebrow px-5 pt-4 text-center">Seu personagem · {avatarLabel(avatar)}</p>
      <HeroView pieces={pieces} body={bodyFor(avatar)} avatar={avatar} pose={pose} />
      <div className="px-5 pt-3">
        <p className="label text-center">Pose</p>
        <div className="flex flex-wrap justify-center gap-2" role="radiogroup" aria-label="Pose do personagem">
          {POSES.map((p) => {
            const locked = level < p.minLevel
            return (
              <button
                key={p.key}
                type="button"
                role="radio"
                aria-checked={pose === p.key}
                disabled={locked}
                onClick={() => setPose(p.key)}
                title={locked ? `Abre no nível ${p.minLevel}` : p.label}
                className={cx('flex items-center gap-1 rounded-full px-3 py-1 text-xs ring-1 transition',
                  pose === p.key ? 'bg-arcane/20 text-ink ring-arcane/60' : 'text-mist ring-white/10 hover:text-ink',
                  locked && 'cursor-not-allowed opacity-50 hover:text-mist')}
              >
                {locked && <Lock size={11} />} {p.label}{locked && <span className="text-fog">· nv. {p.minLevel}</span>}
              </button>
            )
          })}
        </div>
      </div>
      <p className="px-5 pb-4 pt-3 text-center text-xs text-fog">
        Arraste para girar · roda do mouse ou dois dedos para aproximar. A classe (em Personagem, abaixo) muda o corpo; o equipamento aparece por cima.
      </p>
    </section>
  )
}
