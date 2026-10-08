import { Link, Navigate, useParams } from 'react-router-dom'
import { Check, ChevronLeft, Lock, Skull } from 'lucide-react'
import { useGame } from '@/features/game/GameProvider'
import { TerritoryArt, type TerritoryKey } from '@/components/art/TerritoryArt'
import { StageEmblem } from '@/components/art/Emblems'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { campaignProgressPct, campaignStages, currentStage, stageBoss, stageProgressPct, stageStatus } from '@/lib/game'
import type { Stage } from '@/types/database'
import { cx } from '@/utils/format'

export default function TerritoryPage() {
  const { campaignId } = useParams()
  const { content, player } = useGame()
  const campaign = content.campaigns.find((c) => c.id === campaignId)
  if (!campaign || !campaign.is_published) return <Navigate to="/campanha" replace />

  const stages = campaignStages(content, campaign.id)
  const current = currentStage(content, player, campaign.id)
  const pct = campaignProgressPct(content, player, campaign.id)

  return (
    <div className="space-y-6">
      <Link to="/campanha" className="inline-flex items-center gap-1 text-sm text-mist hover:text-ink"><ChevronLeft size={16} /> Data Realm</Link>

      <section className="panel relative overflow-hidden">
        <div className="relative h-52 sm:h-64">
          <TerritoryArt territory={campaign.id as TerritoryKey} />
          <div className="absolute inset-0 bg-gradient-to-t from-abyss via-abyss/30 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-abyss/90 via-abyss/50 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
            <p className="eyebrow text-arcane-light">Território</p>
            <h1 className="title-display text-3xl font-extrabold sm:text-4xl">{campaign.name}</h1>
            <p className="mt-2 max-w-2xl text-sm text-mist">{campaign.narrative}</p>
            <div className="mt-3 flex max-w-md items-center gap-3">
              <ProgressBar value={pct} className="flex-1" />
              <span className="text-sm font-bold tabular-nums">{pct}%</span>
            </div>
          </div>
        </div>
      </section>

      <section className="relative mx-auto max-w-3xl">
        <JourneyPath count={stages.length} />
        <ol className="relative space-y-6 sm:space-y-2">
          {stages.map((stage, i) => (
            <li key={stage.id} className={cx('flex sm:w-1/2', i % 2 ? 'sm:ml-auto sm:justify-start sm:pl-10' : 'sm:justify-end sm:pr-10')}>
              <StageNode stage={stage} isCurrent={current?.id === stage.id} align={i % 2 ? 'left' : 'right'} />
            </li>
          ))}
        </ol>
        <div className="mt-8 text-center">
          <p className="eyebrow">Ao derrotar o último guardião</p>
          <p className="title-display text-lg font-bold text-gradient-gold">👑 O reino recupera sua memória</p>
        </div>
      </section>
    </div>
  )
}

function JourneyPath({ count }: { count: number }) {
  return (
    <div className="pointer-events-none absolute inset-y-4 left-8 w-px bg-gradient-to-b from-arcane/70 via-violet/50 to-blood/60 sm:left-1/2"
      style={{ maskImage: `repeating-linear-gradient(to bottom, black 0 10px, transparent 10px 16px)` }}
      data-count={count} />
  )
}

function StageNode({ stage, isCurrent, align }: { stage: Stage; isCurrent: boolean; align: 'left' | 'right' }) {
  const { content, player } = useGame()
  const status = stage.is_published ? stageStatus(player, stage) : 'locked'
  const boss = stageBoss(content, stage.id)
  const pct = stageProgressPct(content, player, stage)
  const locked = status === 'locked'
  const emblemState = locked ? 'locked' : status === 'completed' ? 'completed' : status === 'boss' ? 'boss' : 'active'

  const card = (
    <div className={cx('flex items-center gap-3', align === 'right' && 'sm:flex-row-reverse sm:text-right')}>
      <div className={cx('relative rounded-full', isCurrent && 'shadow-[0_0_30px_-4px_#8b98ff] animate-float')}>
        <StageEmblem artKey={stage.art_key} state={emblemState} size={64} />
        {status === 'completed' && (
          <span className="absolute -bottom-1 -right-1 grid size-6 place-items-center rounded-full bg-life text-void ring-2 ring-abyss"><Check size={14} strokeWidth={3} /></span>
        )}
        {locked && (
          <span className="absolute -bottom-1 -right-1 grid size-6 place-items-center rounded-full bg-night text-fog ring-2 ring-abyss"><Lock size={12} /></span>
        )}
      </div>
      <div className={cx('panel min-w-0 flex-1 px-4 py-3 sm:max-w-64', !locked && 'panel-interactive', isCurrent && 'ring-1 ring-arcane/60')}>
        <p className="text-[10px] font-bold uppercase tracking-widest text-fog">Fase {stage.position}</p>
        <p className={cx('title-display font-bold', locked && 'text-mist')}>{stage.name}</p>
        <p className="truncate text-xs text-mist">{stage.subtitle}</p>
        {!stage.is_published ? (
          <p className="mt-1 text-[11px] font-semibold text-gold">Em breve</p>
        ) : !locked ? (
          <ProgressBar value={pct} tone={status === 'completed' ? 'life' : 'arcane'} height={4} className="mt-2" />
        ) : null}
        {boss && (
          <p className={cx('mt-2 inline-flex items-center gap-1 text-[11px] font-semibold', locked ? 'text-fog' : 'text-blood')}>
            <Skull size={12} /> {boss.name}
          </p>
        )}
      </div>
    </div>
  )

  return locked ? <div className="w-full opacity-70">{card}</div> : <Link to={`/fase/${stage.id}`} className="block w-full">{card}</Link>
}
