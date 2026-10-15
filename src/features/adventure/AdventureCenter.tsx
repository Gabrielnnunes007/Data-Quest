import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Brain, ChevronRight, Compass, DoorOpen, Sparkles, Swords, Target, Timer } from 'lucide-react'
import type { ReactNode } from 'react'
import { useGame } from '@/features/game/GameProvider'
import { useAsync } from '@/hooks/useAsync'
import { nextMission } from '@/lib/game'
import { engine } from '@/services/engine'
import type { AdventureCenter as Center } from '@/types/events'
import { cx } from '@/utils/format'

/** One recommended activity, with the reason it was picked (spec §9). */
interface Step {
  key: string
  to: string
  title: string
  reason: string
  minutes: number
  icon: ReactNode
}

const EXPEDITIONS = [
  { key: 'quick', label: 'Rápida', hint: 'Só o que não pode esperar' },
  { key: 'standard', label: 'Padrão', hint: 'Revisão mais um passo novo' },
  { key: 'deep', label: 'Profunda', hint: 'Tudo o que está pendente' },
] as const

/**
 * Central de Aventuras: what to do now and why, in a fixed order of urgency:
 * overdue reviews, due reviews, a required Memory Gate, the Memory boss, a stage
 * that needs consolidating, the next mission, the daily challenge. The order is
 * the product decision; the numbers come from get_adventure_center. Without
 * migration 0012 it still recommends the next mission and the daily challenge.
 */
export function AdventureCenter() {
  const { content, player } = useGame()
  const center = useAsync<Center | null>(() => engine.getAdventureCenter().catch(() => null), [player.profile.xp_total])
  const [budget, setBudget] = useState<(typeof EXPEDITIONS)[number]['key']>('standard')

  const steps = buildSteps(center.data ?? null, content, player)
  if (center.loading && !center.data) return null
  if (!steps.length) return null
  const minutes = center.data?.expeditions ?? { quick: 10, standard: 25, deep: 45 }
  const plan = pickPlan(steps, minutes[budget])
  const [first, ...later] = steps

  return (
    <section className="panel space-y-4 p-5 animate-rise">
      <div className="flex items-center gap-2">
        <Compass size={18} className="text-arcane-light" />
        <p className="eyebrow">Central de Aventuras</p>
      </div>

      <Link to={first.to} className="panel panel-interactive flex items-center gap-3 p-4 ring-1 ring-arcane/40">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-arcane/20 text-arcane-light">{first.icon}</span>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-arcane-light">Faça agora · ~{first.minutes} min</p>
          <p className="truncate font-semibold">{first.title}</p>
          <p className="text-xs text-mist">{first.reason}</p>
        </div>
        <ChevronRight size={16} className="text-fog" />
      </Link>

      {later.length > 0 && (
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {later.slice(0, 4).map((s) => (
            <li key={s.key}>
              <Link to={s.to} className="flex items-center gap-2 rounded-xl bg-white/[0.03] p-3 text-sm ring-1 ring-white/5 transition hover:bg-white/[0.06]">
                <span className="text-fog">{s.icon}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{s.title}</span>
                  <span className="block truncate text-[11px] text-fog">{s.reason}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <div className="space-y-2">
        <p className="eyebrow flex items-center gap-1.5"><Timer size={12} /> Expedições · quanto tempo você tem?</p>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Expedições">
          {EXPEDITIONS.map((e) => (
            <button key={e.key} role="tab" aria-selected={budget === e.key} onClick={() => setBudget(e.key)}
              className={cx('chip gap-1.5', budget === e.key && 'text-ink ring-1 ring-arcane-light')} title={e.hint}>
              {e.label} · {minutes[e.key]} min
            </button>
          ))}
        </div>
        <ol className="space-y-1.5">
          {plan.steps.map((s, i) => (
            <li key={s.key}>
              <Link to={s.to} className="flex items-center gap-2 text-sm text-mist hover:text-ink">
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-white/10 text-[11px] font-bold tabular-nums">{i + 1}</span>
                <span className="min-w-0 flex-1 truncate">{s.title}</span>
                <span className="text-[11px] text-fog">~{s.minutes} min</span>
              </Link>
            </li>
          ))}
        </ol>
        <p className="text-[11px] text-fog">Total estimado: ~{plan.total} min. Os tempos são estimativas; o app mede o tempo real que você estuda.</p>
      </div>
    </section>
  )
}

/** Steps that fit the time budget, in order; the first always goes in, so there is something to do. */
function pickPlan(steps: Step[], budget: number): { steps: Step[]; total: number } {
  const chosen: Step[] = []
  let total = 0
  for (const s of steps) {
    if (chosen.length > 0 && total + s.minutes > budget) continue
    chosen.push(s)
    total += s.minutes
  }
  return { steps: chosen, total }
}

function buildSteps(center: Center | null, content: ReturnType<typeof useGame>['content'], player: ReturnType<typeof useGame>['player']): Step[] {
  const steps: Step[] = []
  const stageName = (id: string) => content.stages.find((s) => s.id === id)?.name ?? id

  if (center) {
    if (center.reviews_overdue > 0) {
      steps.push({
        key: 'overdue', to: '/grimorio', icon: <BookOpen size={16} />, minutes: Math.min(center.reviews_overdue, 10),
        title: `Revisar ${center.reviews_overdue} ${center.reviews_overdue === 1 ? 'card atrasado' : 'cards atrasados'}`,
        reason: 'Estão há mais de 2 dias esperando: é o que você está mais perto de esquecer.',
      })
    } else if (center.reviews_due > 0) {
      steps.push({
        key: 'due', to: '/grimorio', icon: <BookOpen size={16} />, minutes: Math.min(center.reviews_due, 10),
        title: `Revisar ${center.reviews_due} ${center.reviews_due === 1 ? 'card' : 'cards'} do Grimório`,
        reason: 'Revisar na hora certa fixa mais do que estudar de novo.',
      })
    }
    for (const g of center.gates.filter((x) => x.required)) {
      steps.push({
        key: `gate-${g.stage_id}`, to: `/memoria/portao/${g.stage_id}`, icon: <DoorOpen size={16} />, minutes: 8,
        title: `Portão da Memória: ${stageName(g.stage_id)}`,
        reason: 'Libera as missões da fase. Vale revisar a base antes de subir de nível.',
      })
    }
    if (center.memory.reason && !center.memory.today?.defeated_at) {
      steps.push({ key: 'memory', to: '/memoria', icon: <Brain size={16} />, minutes: 10, title: 'Chefe da Memória', reason: center.memory.reason })
    }
    const weak = center.consolidating[0]
    if (weak) {
      steps.push({
        key: `weak-${weak}`, to: `/fase/${weak}`, icon: <Target size={16} />, minutes: 10,
        title: `Reforçar ${stageName(weak)}`, reason: 'Concluída, mas os últimos acertos ficaram abaixo de 80%.',
      })
    }
  }

  const mission = nextMission(content, player)
  if (mission) {
    const open = steps.some((s) => s.key.startsWith('gate-'))
    steps.push({
      key: 'mission', to: `/missao/${mission.id}`, icon: <Swords size={16} />, minutes: 15,
      title: `Missão: ${mission.title}`, reason: open ? 'Próximo passo da campanha, depois do portão.' : 'Próximo passo da campanha.',
    })
  }
  steps.push({ key: 'daily', to: '/desafio-diario', icon: <Sparkles size={16} />, minutes: 5, title: 'Desafio Diário', reason: 'Um exercício por dia, igual para todo mundo.' })
  return steps
}
