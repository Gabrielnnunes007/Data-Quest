import { Link } from 'react-router-dom'
import { Check, ChevronRight, GraduationCap, Lock, RotateCcw, Shuffle, Swords, Zap } from 'lucide-react'
import { useGame } from '@/features/game/GameProvider'
import { useStudyLog } from '@/features/study/StudyLogProvider'
import { BossArt } from '@/components/art/BossArt'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { SectionTitle } from '@/components/ui/Misc'
import { bossStatus, difficultyLabel, missionStatus, nextMission, stageStatus } from '@/lib/game'
import { cx } from '@/utils/format'

/** Quest log: everything the player can do right now, in one place. */
export default function QuestsPage() {
  const { content, player } = useGame()
  const study = useStudyLog()
  const today = nextMission(content, player)
  const available = content.missions.filter((m) => missionStatus(content, player, m) === 'available')
  const exams = content.stages.filter((s) => stageStatus(player, s) === 'exam')
  const bosses = content.bosses.filter((b) => bossStatus(content, player, b) === 'available')
  const recovery = player.recoveryQuests.filter((q) => q.status === 'open')
  const completedStages = content.stages.filter((s) => stageStatus(player, s) === 'completed')
  const reviewMission = completedStages.length
    ? content.missions.filter((m) => completedStages.some((s) => s.id === m.stage_id))[
        new Date().getDate() % content.missions.filter((m) => completedStages.some((s) => s.id === m.stage_id)).length]
    : undefined
  const met = player.today?.minimum_met
  const territoryOf = (stageId: string) => {
    const stage = content.stages.find((s) => s.id === stageId)
    return content.campaigns.find((c) => c.id === stage?.campaign_id)?.name ?? ''
  }

  return (
    <div className="space-y-5">
      <header>
        <p className="eyebrow">Missões</p>
        <h1 className="title-display text-2xl font-bold sm:text-3xl">Diário de missões</h1>
      </header>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="panel p-5">
          <SectionTitle eyebrow="🎯 Missão de hoje" title={today?.title ?? 'Nenhuma missão pendente'} />
          {today ? (
            <>
              <p className="text-sm text-mist">{today.briefing}</p>
              <Link to={`/missao/${today.id}`} className="btn btn-primary mt-4"><Swords size={15} /> Começar missão</Link>
            </>
          ) : <p className="text-sm text-mist">Você está diante de uma prova ou de um boss. Avance para revelar novas missões.</p>}
        </section>

        <section className={cx('panel p-5', met && 'ring-1 ring-life/30')}>
          <SectionTitle eyebrow="⚡ Daily Minimum" title={met ? 'Cumprido hoje' : `${content.config.daily_minimum_minutes ?? 15} min ou ${content.config.daily_minimum_exercises ?? 1} exercício`} />
          <p className="text-sm text-mist">Uma atividade mínima mantém sua sequência. Ideal para dias difíceis.</p>
          {met ? (
            <p className="mt-4 flex items-center gap-2 text-sm font-semibold text-life"><Check size={16} /> Sequência garantida hoje</p>
          ) : (
            <button className="btn btn-life mt-4" onClick={() => study.open({ minimum: true })}><Zap size={15} /> Registrar mínimo</button>
          )}
        </section>
      </div>

      {recovery.length > 0 && (
        <section className="panel p-5 ring-1 ring-arcane/40">
          <SectionTitle eyebrow="🛡️ Recovery Quests" title="Reforço antes da revanche" />
          <div className="space-y-3">
            {recovery.map((q) => (
              <Link key={q.id} to={`/fase/${q.stage_id}`} className="flex items-center gap-3 rounded-xl bg-void/40 p-3 ring-1 ring-white/5 hover:ring-arcane/40">
                <RotateCcw size={18} className="shrink-0 text-arcane-light" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{q.title}</p>
                  <p className="text-xs text-mist">{q.description}</p>
                  <ProgressBar value={(q.progress / q.required) * 100} height={5} className="mt-2 max-w-xs" />
                </div>
                <ChevronRight size={16} className="text-fog" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {bosses.length > 0 && (
        <section>
          <SectionTitle eyebrow="👹 Bosses" title="Guardiões à sua espera" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {bosses.map((b) => {
              const st = player.bosses.find((x) => x.boss_id === b.id)
              return (
                <Link key={b.id} to={`/boss/${b.id}`} className="panel panel-blood panel-interactive overflow-hidden">
                  <div className="h-36"><BossArt artKey={b.art_key} /></div>
                  <div className="p-4">
                    <p className="title-display font-bold">{b.name}</p>
                    <p className="text-xs text-mist">{b.theme}</p>
                    <ProgressBar value={((st?.hp ?? b.max_hp) / b.max_hp) * 100} tone="blood" height={6} className="mt-2" />
                  </div>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      {exams.length > 0 && (
        <section className="panel p-5">
          <SectionTitle eyebrow="🎓 Modo Prova" title="Provas liberadas" />
          {exams.map((s) => (
            <Link key={s.id} to={`/prova/${s.id}`} className="flex items-center gap-3 rounded-xl bg-gold/5 p-3 ring-1 ring-gold/30 hover:bg-gold/10">
              <GraduationCap size={18} className="text-gold" />
              <span className="flex-1 font-semibold">{s.name} <span className="text-xs font-normal text-fog">· {territoryOf(s.id)}</span></span>
              <ChevronRight size={16} className="text-fog" />
            </Link>
          ))}
        </section>
      )}

      <section className="panel p-5">
        <SectionTitle eyebrow="⚔️ Disponíveis" title="Missões abertas" />
        {available.length === 0 && <p className="text-sm text-fog">Nenhuma missão aberta no momento.</p>}
        <div className="space-y-2">
          {available.map((m) => {
            const stage = content.stages.find((s) => s.id === m.stage_id)!
            return (
              <Link key={m.id} to={`/missao/${m.id}`} className="flex items-center gap-3 rounded-xl bg-arcane/10 p-3 ring-1 ring-arcane/40 hover:bg-arcane/15">
                <Swords size={16} className="text-arcane-light" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{m.title}</p>
                  <p className="text-xs text-mist">{territoryOf(stage.id)} · {stage.name} · {difficultyLabel(m.difficulty)}</p>
                </div>
                <ChevronRight size={16} className="text-fog" />
              </Link>
            )
          })}
        </div>
      </section>

      <section className="panel p-5">
        <SectionTitle eyebrow="🧪 Random Challenge" title="Desafio surpresa de retenção" />
        {reviewMission ? (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Shuffle size={20} className="shrink-0 text-magenta" />
            <p className="flex-1 text-sm text-mist">
              Você já dominou <span className="font-semibold text-ink">{content.stages.find((s) => s.id === reviewMission.stage_id)?.name}</span>.
              Está preparado para resolver “{reviewMission.title}” de novo, sem olhar a resposta?
            </p>
            <Link to={`/missao/${reviewMission.id}`} className="btn btn-ghost btn-sm">Aceitar desafio</Link>
          </div>
        ) : (
          <p className="flex items-center gap-2 text-sm text-fog"><Lock size={14} /> Conclua uma fase para liberar desafios de retenção.</p>
        )}
      </section>
    </div>
  )
}
