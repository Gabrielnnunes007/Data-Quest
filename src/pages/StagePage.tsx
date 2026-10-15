import { SceneBackdrop } from '@/components/art/DungeonArt'
import type { TerritoryKey } from '@/components/art/TerritoryArt'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Check, ChevronLeft, ChevronRight, DoorOpen, GraduationCap, Lock, RotateCcw, Swords } from 'lucide-react'
import { useGame } from '@/features/game/GameProvider'
import { StageEmblem } from '@/components/art/Emblems'
import { BossArt } from '@/components/art/BossArt'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { CoinBadge, SectionTitle, XpBadge } from '@/components/ui/Misc'
import { bossStatus, difficultyLabel, examDrawSize, missionStatus, requiredMissions, stageBoss, stageMissions, stageNightmare, stageProgressPct, stageStatus } from '@/lib/game'
import { cx } from '@/utils/format'
import { useAsync } from '@/hooks/useAsync'
import { engine } from '@/services/engine'
import type { MemoryGate } from '@/types/events'

export default function StagePage() {
  const { stageId } = useParams()
  const { content, player } = useGame()
  const stage = content.stages.find((s) => s.id === stageId)
  // Migration 0012: the Portão da Memória of the first intermediate/advanced stage. Older databases have none.
  const center = useAsync(() => engine.getAdventureCenter().catch(() => null), [stageId, player.completedMissions.size])
  const gate = center.data?.gates.find((g) => g.stage_id === stageId)
  if (!stage) return <Navigate to="/campanha" replace />

  const status = stageStatus(player, stage)
  if (status === 'locked') return <Navigate to={`/campanha/${stage.campaign_id}`} replace />

  const missions = stageMissions(content, stage.id)
  const boss = stageBoss(content, stage.id)
  const nightmare = stageNightmare(content, stage.id)
  const pct = stageProgressPct(content, player, stage)
  const required = requiredMissions(content, stage.id)
  const done = required.filter((m) => player.completedMissions.has(m.id)).length
  const hasBonus = required.length < missions.length
  const examBank = content.examQuestions.filter((q) => q.stage_id === stage.id).length
  const examDraw = examDrawSize(content, stage.id)
  const campaign = content.campaigns.find((c) => c.id === stage.campaign_id)
  const examOpen = status !== 'available'
  const examPassed = status === 'boss' || status === 'completed'
  const recovery = player.recoveryQuests.find((q) => q.stage_id === stage.id && q.status === 'open')

  return (
    <div className="space-y-5">
      <Link to={`/campanha/${stage.campaign_id}`} className="inline-flex items-center gap-1 text-sm text-mist hover:text-ink">
        <ChevronLeft size={16} /> {campaign?.name ?? 'Campanha'}
      </Link>

      <section className="panel relative overflow-hidden p-5 sm:p-6 animate-rise">
        <SceneBackdrop territory={stage.campaign_id as TerritoryKey} />
        <div className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-arcane/15 blur-3xl" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
          <StageEmblem artKey={stage.art_key} state={status === 'completed' ? 'completed' : status === 'boss' ? 'boss' : 'active'} size={96} />
          <div className="min-w-0 flex-1">
            <p className="eyebrow">Fase {stage.position} · {stage.subtitle}</p>
            <h1 className="title-display text-2xl font-extrabold sm:text-3xl">{stage.name}</h1>
            <p className="mt-1 text-sm text-mist">{stage.description}</p>
            <div className="mt-3 flex items-center gap-3">
              <ProgressBar value={pct} className="max-w-sm flex-1" tone={status === 'completed' ? 'life' : 'arcane'} />
              <span className="text-sm font-bold tabular-nums">{pct}%</span>
            </div>
          </div>
          <div className="rounded-xl bg-void/50 p-3 ring-1 ring-gold/20 sm:w-44">
            <p className="eyebrow text-gold">Recompensas da fase</p>
            <div className="mt-1.5 flex flex-col gap-1 text-sm">
              <XpBadge amount={stage.xp_reward} />
              <CoinBadge amount={stage.coin_reward} />
            </div>
          </div>
        </div>
        <blockquote className="relative mt-5 border-l-2 border-gold/50 pl-4 text-sm italic text-mist">{stage.narrative}</blockquote>
      </section>

      {recovery && (
        <div className="panel flex flex-col gap-2 p-4 ring-1 ring-arcane/40 sm:flex-row sm:items-center">
          <RotateCcw className="shrink-0 text-arcane-light" size={20} />
          <div className="flex-1">
            <p className="font-semibold">{recovery.title}</p>
            <p className="text-sm text-mist">Resolva novamente missões já concluídas desta fase ({recovery.progress}/{recovery.required}).</p>
          </div>
        </div>
      )}

      {gate && <GateCard gate={gate} />}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.5fr_1fr]">
        <section className="panel p-5">
          <SectionTitle eyebrow={`Missões obrigatórias · ${done}/${required.length}`} title="Caminho da fase" />
          {hasBonus && <p className="-mt-2 mb-3 text-xs text-mist">As missões bônus rendem XP e moedas extras, mas não bloqueiam a prova.</p>}
          <ol className="space-y-2.5">
            {missions.map((m) => {
              const ms = gate?.required ? 'locked' : missionStatus(content, player, m)
              const inner = (
                <div className={cx(
                  'flex items-center gap-3 rounded-xl p-3 ring-1 transition',
                  ms === 'completed' && 'bg-life/5 ring-life/25 hover:bg-life/10',
                  ms === 'available' && 'bg-arcane/10 ring-arcane/50 hover:bg-arcane/15 shadow-[0_0_24px_-12px_#5b6cff]',
                  ms === 'locked' && 'bg-void/40 ring-white/5 opacity-60',
                )}>
                  <span className={cx('grid size-8 shrink-0 place-items-center rounded-lg text-sm font-bold',
                    ms === 'completed' ? 'bg-life text-void' : ms === 'available' ? 'bg-arcane text-white' : 'bg-white/5 text-fog')}>
                    {ms === 'completed' ? <Check size={16} strokeWidth={3} /> : ms === 'locked' ? <Lock size={14} /> : m.position}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">
                      {m.title}
                      {m.is_optional && <span className="chip ml-2 align-middle text-[10px] text-gold">Bônus</span>}
                    </p>
                    <p className="truncate text-xs text-mist">{m.briefing}</p>
                  </div>
                  <span className="hidden text-[11px] text-fog sm:inline">{difficultyLabel(m.difficulty)}</span>
                  {ms !== 'locked' && <ChevronRight size={16} className="text-fog" />}
                </div>
              )
              return <li key={m.id}>{ms === 'locked' ? inner : <Link to={`/missao/${m.id}`}>{inner}</Link>}</li>
            })}
          </ol>
        </section>

        <div className="space-y-5">
          <section className={cx('panel p-5', examOpen && !examPassed && 'ring-1 ring-gold/50')}>
            <div className="flex items-start gap-3">
              <span className={cx('grid size-11 shrink-0 place-items-center rounded-xl ring-1', examPassed ? 'bg-life/15 text-life ring-life/40' : examOpen ? 'bg-gold/15 text-gold ring-gold/40' : 'bg-white/5 text-fog ring-white/10')}>
                {examPassed ? <Check size={20} /> : <GraduationCap size={20} />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="eyebrow">Modo Prova</p>
                <p className="font-semibold">{examDraw} desafios sorteados{examBank > examDraw ? ` de ${examBank}` : ''}</p>
                <p className="text-xs text-mist">Aprovação: {stage.exam_pass_score} de {examDraw} acertos · pode repetir na hora</p>
                <p className="mt-1 text-sm text-mist">
                  {examPassed ? 'Aprovado. O conhecimento desta fase é seu.' : examOpen ? 'Prove que você domina a fase.' : 'Complete as missões obrigatórias para liberar a prova.'}
                </p>
              </div>
            </div>
            {examOpen && (
              <Link to={`/prova/${stage.id}`} className={cx('btn mt-4 w-full', examPassed ? 'btn-ghost' : 'btn-gold')}>
                {examPassed ? 'Refazer prova' : 'Fazer prova'}
              </Link>
            )}
          </section>

          {boss && <BossCard bossId={boss.id} />}
          {nightmare && <BossCard bossId={nightmare.id} />}
        </div>
      </div>
    </div>
  )
}

function GateCard({ gate }: { gate: MemoryGate }) {
  const defeated = !!gate.battle?.defeated_at
  if (defeated && !gate.required) {
    return (
      <div className="panel flex items-center gap-3 p-4 ring-1 ring-life/30">
        <DoorOpen className="shrink-0 text-life" size={20} />
        <p className="text-sm text-mist">Portão da Memória vencido. A base do nível anterior está firme.</p>
      </div>
    )
  }
  return (
    <section className={cx('panel flex flex-col gap-3 p-5 sm:flex-row sm:items-center', gate.required ? 'panel-gold ring-1 ring-gold/50' : '')}>
      <DoorOpen className="shrink-0 text-gold" size={28} />
      <div className="min-w-0 flex-1">
        <p className="eyebrow text-gold">Portão da Memória{gate.required ? '' : ' · opcional'}</p>
        <p className="font-semibold">{gate.required ? 'Vença o portão para abrir as missões desta fase' : 'Revise a base do nível anterior quando quiser'}</p>
        <p className="text-sm text-mist">
          4 exercícios do nível anterior deste território.
          {gate.battle ? ` HP restante: ${gate.battle.hp}/100.` : ' Tentativas ilimitadas, dicas liberadas.'}
        </p>
      </div>
      <Link to={`/memoria/portao/${gate.stage_id}`} className={cx('btn', gate.required ? 'btn-gold' : 'btn-ghost')}>
        <DoorOpen size={15} /> {gate.battle ? 'Continuar' : 'Enfrentar'}
      </Link>
    </section>
  )
}

function BossCard({ bossId }: { bossId: string }) {
  const { content, player } = useGame()
  const boss = content.bosses.find((b) => b.id === bossId)!
  const status = bossStatus(content, player, boss)
  const state = player.bosses.find((b) => b.boss_id === boss.id)
  const isNightmare = !!boss.requires_boss_id

  return (
    <section className={cx('panel panel-blood overflow-hidden', isNightmare && 'ring-1 ring-blood/60')}>
      <div className="relative h-40">
        <BossArt artKey={boss.art_key} locked={status === 'locked'} defeated={status === 'defeated'} />
        <div className="absolute inset-x-0 bottom-0 p-4">
          <p className="eyebrow text-blood">{isNightmare ? 'Modo Pesadelo · opcional' : `Boss · ${boss.theme}`}</p>
          <p className="title-display text-xl font-bold">{boss.name}</p>
        </div>
      </div>
      <div className="space-y-3 p-4 pt-2">
        <p className="text-sm text-mist">{boss.description}</p>
        {status === 'locked' && <p className="flex items-center gap-1.5 text-xs text-fog"><Lock size={12} /> {isNightmare ? 'Derrote o boss desta fase para despertar o Pesadelo.' : 'Passe no Modo Prova para desbloquear.'}</p>}
        {isNightmare && status !== 'locked' && <p className="text-xs text-fog">Sem dicas. Mais HP. Não altera a conclusão da fase.</p>}
        {status !== 'locked' && (
          <>
            <div>
              <div className="mb-1 flex justify-between text-xs text-mist">
                <span>HP</span><span className="tabular-nums">{state?.hp ?? boss.max_hp} / {boss.max_hp}</span>
              </div>
              <ProgressBar value={((state?.hp ?? boss.max_hp) / boss.max_hp) * 100} tone="blood" />
            </div>
            <Link to={`/boss/${boss.id}`} className={cx('btn w-full', status === 'defeated' ? 'btn-ghost' : 'btn-blood')}>
              <Swords size={16} /> {status === 'defeated' ? 'Revisitar batalha' : 'Enfrentar'}
            </Link>
          </>
        )}
      </div>
    </section>
  )
}
