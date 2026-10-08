import { Link } from 'react-router-dom'
import { Check, Crown, Lock } from 'lucide-react'
import { useGame } from '@/features/game/GameProvider'
import { TerritoryArt } from '@/components/art/TerritoryArt'
import { FINAL_GAUNTLET } from '@/data/realm'
import { campaignProgressPct } from '@/lib/game'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { cx } from '@/utils/format'

/** The end of the campaign: the gauntlet that leads to FIRST DATA JOB. */
export default function FinalDestinationPage() {
  const { player, content } = useGame()
  const defeated = new Set(player.bosses.filter((b) => b.defeated_at).map((b) => b.boss_id))
  const steps = FINAL_GAUNTLET.map((g) => {
    const campaign = content.campaigns.find((c) => c.id === g.territory)
    const bosses = g.bossIds.map((id) => content.bosses.find((b) => b.id === id)).filter((b) => b !== undefined)
    return {
      ...g,
      territoryName: campaign?.name ?? g.territory,
      bossNames: bosses.map((b) => b.name).join(', '),
      done: g.bossIds.length > 0 && g.bossIds.every((id) => defeated.has(id)),
      available: (campaign?.is_published ?? false) && bosses.length > 0,
      pct: campaign?.is_published ? campaignProgressPct(content, player, g.territory) : 0,
    }
  })
  const final = content.campaigns.find((c) => c.id === 'first-data-job')
  const doneCount = steps.filter((s) => s.done).length
  const conquered = doneCount === steps.length

  return (
    <div className="space-y-6">
      <section className="panel panel-gold relative overflow-hidden">
        <div className="relative h-72 sm:h-96">
          <TerritoryArt territory="first-data-job" />
          <div className="absolute inset-0 bg-gradient-to-t from-abyss via-abyss/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-6 text-center sm:p-10">
            <p className="eyebrow text-gold">Destino final</p>
            <h1 className="title-display mt-1 flex items-center justify-center gap-3 text-3xl font-extrabold text-gradient-gold sm:text-5xl">
              <Crown className="text-gold" size={36} /> FIRST DATA JOB
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-sm text-mist">{final?.narrative}</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-xl">
        <p className="eyebrow mb-3 text-center">A última sequência de desafios</p>
        <ol className="relative space-y-3">
          <div className="absolute bottom-4 left-6 top-4 w-px bg-gradient-to-b from-arcane/50 to-gold/60" />
          {steps.map((s) => (
            <li key={s.label} className={cx('panel relative flex items-center gap-4 p-4', !s.available && 'opacity-60')}>
              <span className={cx('relative z-10 grid size-10 shrink-0 place-items-center rounded-full ring-2',
                s.done ? 'bg-life text-void ring-life/50' : s.available ? 'bg-blood/20 text-blood ring-blood/50' : 'bg-night text-fog ring-white/10')}>
                {s.done ? <Check size={18} strokeWidth={3} /> : s.available ? '⚔' : <Lock size={15} />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{s.label}</p>
                <p className="text-xs text-mist">
                  {s.done ? `${s.bossNames} derrotado` : s.available ? `${s.bossNames} aguarda no fim de ${s.territoryName}` : 'Território ainda não revelado'}
                </p>
                {s.available && !s.done && (
                  <div className="mt-2 flex items-center gap-2">
                    <ProgressBar value={s.pct} className="flex-1" />
                    <span className="text-[11px] tabular-nums text-fog">{s.pct}%</span>
                  </div>
                )}
              </div>
              {s.available && !s.done && <Link to={`/campanha/${s.territory}`} className="btn btn-ghost btn-sm">Ir</Link>}
            </li>
          ))}
          <li className="panel panel-gold relative flex items-center gap-4 p-5">
            <span className="relative z-10 grid size-10 shrink-0 place-items-center rounded-full bg-gold/20 text-gold ring-2 ring-gold/60"><Crown size={18} /></span>
            <div>
              <p className="title-display font-bold text-gradient-gold">FIRST DATA JOB</p>
              <p className="text-xs text-mist">
                {conquered
                  ? 'Todos os guardiões caíram. Você está pronto para o mercado.'
                  : `${doneCount}/${steps.length} guardiões finais derrotados. A cidadela abre quando todos caírem.`}
              </p>
            </div>
          </li>
        </ol>
      </section>
    </div>
  )
}
