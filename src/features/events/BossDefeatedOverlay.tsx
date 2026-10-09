import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { Trophy, Unlock } from 'lucide-react'
import type { GameEvent } from '@/types/events'
import { BossArt } from '@/components/art/BossArt'
import { CoinBadge, XpBadge } from '@/components/ui/Misc'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { Rays } from './LevelUpOverlay'

export function BossDefeatedOverlay({
  event, related, onClose,
}: { event: Extract<GameEvent, { type: 'boss_defeated' }>; related: GameEvent[]; onClose: () => void }) {
  const navigate = useNavigate()
  const achievements = related.filter((e): e is Extract<GameEvent, { type: 'achievement' }> => e.type === 'achievement')
  const unlocked = related.find((e): e is Extract<GameEvent, { type: 'stage_unlocked' }> => e.type === 'stage_unlocked')

  return createPortal(
    <div className="fixed inset-0 z-[70] grid place-items-center overflow-y-auto p-4" role="dialog" aria-modal="true" aria-label="Boss derrotado">
      <div className="absolute inset-0 bg-void/85 backdrop-blur-[3px]" />
      <Rays color="#ff4d5e" />
      <div className="panel panel-blood relative my-6 w-full max-w-sm overflow-hidden text-center animate-pop">
        <div className="relative h-44">
          <BossArt artKey={event.art_key ?? event.boss_id.replace(/^the-/, '')} defeated />
          <div className="absolute inset-x-0 bottom-3">
            <p className="title-display text-2xl font-extrabold tracking-[0.14em] text-blood drop-shadow-[0_0_16px_rgba(255,77,94,0.8)]">
              BOSS DERROTADO
            </p>
            <p className="title-display text-lg font-bold text-ink">{event.name.toUpperCase()}</p>
          </div>
        </div>
        <div className="space-y-4 px-6 pb-6 pt-3">
          <div>
            <div className="mb-1 flex justify-between text-xs text-mist"><span>HP</span><span>0 / 100</span></div>
            <ProgressBar value={0} tone="blood" />
          </div>
          <p className="title-display text-xl font-bold text-gradient-gold">🎉 Vitória</p>
          <div className="flex justify-center gap-5">
            <XpBadge amount={event.xp} />
            <CoinBadge amount={event.coins} />
          </div>
          {achievements.map((a) => (
            <div key={a.id} className="flex items-center gap-3 rounded-xl bg-gold/10 p-3 text-left ring-1 ring-gold/40">
              <Trophy className="shrink-0 text-gold" size={22} />
              <div>
                <p className="eyebrow text-gold">Conquista desbloqueada</p>
                <p className="font-semibold">{a.name}</p>
              </div>
            </div>
          ))}
          {unlocked && (
            <div className="flex items-center gap-3 rounded-xl bg-arcane/10 p-3 text-left ring-1 ring-arcane/40">
              <Unlock className="shrink-0 animate-pop text-arcane-light" size={22} />
              <div>
                <p className="eyebrow text-arcane-light">Próxima fase desbloqueada</p>
                <p className="font-semibold">{unlocked.name}</p>
              </div>
            </div>
          )}
          <button
            className="btn btn-blood w-full"
            onClick={() => {
              onClose()
              // Go straight to the stage this victory opened; the final boss of a
              // territory opens nothing, so fall back to the realm map.
              navigate(unlocked ? `/fase/${unlocked.stage_id}` : '/campanha')
            }}
            autoFocus
          >
            Continuar campanha
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
