import { Link } from 'react-router-dom'
import { ArrowRight, Briefcase, Check, Flame, Lock, SearchCode, Sparkles } from 'lucide-react'
import { useGame } from '@/features/game/GameProvider'
import { useAsync } from '@/hooks/useAsync'
import { difficultyLabel } from '@/lib/game'
import { drillUnlocked } from '@/lib/practice'
import { engine } from '@/services/engine'
import { EmptyState, ErrorNote, FullScreenLoader } from '@/components/ui/Misc'
import type { Drill } from '@/types/database'
import type { DrillProgress } from '@/types/events'
import { cx } from '@/utils/format'

const MODES = [
  {
    mode: 'review' as const,
    icon: SearchCode,
    eyebrow: 'Code Review de SQL',
    title: 'A query roda. O número está errado.',
    text: 'Um colega mandou a query para você revisar. Encontre o defeito, corrija e meça o estrago. É o que um analista faz toda semana e quase nenhum curso treina.',
  },
  {
    mode: 'stakeholder' as const,
    icon: Briefcase,
    eyebrow: 'Caso do Stakeholder',
    title: 'O pedido chega vago. A resposta não pode ser.',
    text: 'Escolha a pergunta certa antes de abrir o editor, responda com dados e decida como contar o resultado para quem pediu. É isso que a entrevista de caso avalia.',
  },
]

export default function PraticaPage() {
  const { content, player } = useGame()
  // Refetch when XP changes, so finishing a drill updates the cards on return.
  const progress = useAsync(() => engine.getDrillProgress(), [player.profile.xp_total])

  if (progress.loading && !progress.data) return <FullScreenLoader inline label="Abrindo a sala de treino..." />

  return (
    <div className="space-y-5">
      <header className="animate-rise">
        <p className="eyebrow">Prática</p>
        <h1 className="title-display text-2xl font-bold sm:text-3xl">Treino de analista de verdade</h1>
        <p className="mt-1 max-w-2xl text-sm text-mist">
          Situações do dia a dia de um time de dados, em etapas. Cada treino abre quando você conclui a fase que ensina o assunto.
        </p>
      </header>

      <DailyBanner />

      {progress.error && content.drills.length > 0 && <ErrorNote message={progress.error} onRetry={progress.reload} />}
      {content.drills.length === 0 ? (
        <EmptyState icon={<Sparkles size={24} />} title="Os treinos ainda não chegaram"
          text="O conteúdo de prática ainda não foi carregado no banco do jogo. Assim que a atualização rodar, os treinos aparecem aqui." />
      ) : MODES.map((m) => (
        <section key={m.mode} className="space-y-3">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-arcane/15 text-arcane-light ring-1 ring-arcane/30"><m.icon size={20} /></span>
            <div>
              <p className="eyebrow">{m.eyebrow}</p>
              <h2 className="title-display text-lg font-bold">{m.title}</h2>
              <p className="max-w-2xl text-sm text-mist">{m.text}</p>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {content.drills.filter((d) => d.mode === m.mode).map((d) => (
              <DrillCard key={d.id} drill={d} progress={progress.data} />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

function DrillCard({ drill, progress }: { drill: Drill; progress?: DrillProgress }) {
  const { content, player } = useGame()
  const steps = content.drillSteps.filter((s) => s.drill_id === drill.id)
  const solved = steps.filter((s) => progress?.solvedSteps.has(s.id)).length
  const done = progress?.completed.has(drill.id) ?? false
  const unlocked = drillUnlocked(drill, player)
  const stage = content.stages.find((s) => s.id === drill.requires_stage_id)

  const body = (
    <>
      <div className="flex items-start justify-between gap-2">
        <p className="font-semibold leading-snug">{drill.title}</p>
        {done ? <span className="grid size-6 shrink-0 place-items-center rounded-full bg-life text-void"><Check size={14} strokeWidth={3} /></span>
          : !unlocked && <Lock size={16} className="shrink-0 text-fog" />}
      </div>
      <div className="flex flex-wrap gap-1.5 text-[11px]">
        <span className="chip">{drill.skill_tag}</span>
        <span className="chip">{difficultyLabel(drill.difficulty)}</span>
        <span className="chip">{steps.length} etapas</span>
      </div>
      {unlocked ? (
        <div className="mt-auto flex items-center justify-between gap-2 text-xs">
          <span className={done ? 'text-life' : solved > 0 ? 'text-gold' : 'text-mist'}>
            {done ? 'Concluído' : solved > 0 ? `${solved} de ${steps.length} etapas` : `+${drill.xp_reward} XP · +${drill.coin_reward} moedas`}
          </span>
          <ArrowRight size={14} className="text-arcane-light" />
        </div>
      ) : (
        <p className="mt-auto text-xs text-fog">Conclua a fase {stage?.name ?? drill.requires_stage_id} para liberar.</p>
      )}
    </>
  )
  const base = 'panel flex min-h-36 flex-col gap-2.5 p-4'
  if (!unlocked) return <div className={cx(base, 'opacity-60')}>{body}</div>
  return <Link to={`/pratica/${drill.id}`} className={cx(base, 'transition hover:-translate-y-0.5 hover:ring-1 hover:ring-arcane/40', done && 'ring-1 ring-life/30')}>{body}</Link>
}

function DailyBanner() {
  const { player } = useGame()
  const daily = useAsync(() => engine.getDailyChallenge(), [player.profile.xp_total])
  // Before the database update the RPC does not exist: just leave the banner out.
  if (!daily.data) return null
  const d = daily.data
  return (
    <Link to="/desafio-diario"
      className={cx('panel flex flex-col gap-3 p-5 transition hover:brightness-110 sm:flex-row sm:items-center sm:justify-between', d.solved ? 'ring-1 ring-life/30' : 'panel-gold')}>
      <div className="flex items-center gap-3">
        <span className={cx('grid size-11 place-items-center rounded-xl ring-1', d.solved ? 'bg-life/15 text-life ring-life/30' : 'bg-ember/15 text-ember ring-ember/40')}>
          {d.solved ? <Check size={22} /> : <Flame size={22} />}
        </span>
        <div>
          <p className="eyebrow text-gold">Desafio Diário</p>
          <p className="font-semibold">{d.solved ? 'Resolvido hoje. Volte amanhã para manter a sequência.' : 'Um exercício por dia, o mesmo para todo mundo.'}</p>
          <p className="text-xs text-mist">
            Sequência do desafio: {d.streak} {d.streak === 1 ? 'dia' : 'dias'} · {d.solvers_today} {d.solvers_today === 1 ? 'aventureiro resolveu' : 'aventureiros resolveram'} hoje
          </p>
        </div>
      </div>
      <span className="btn btn-gold btn-sm self-start sm:self-auto">{d.solved ? 'Ver o desafio' : 'Resolver agora'} <ArrowRight size={14} /></span>
    </Link>
  )
}
