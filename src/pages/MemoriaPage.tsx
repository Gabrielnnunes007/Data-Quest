import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight, BookOpen, Check, ChevronLeft, DoorOpen, Skull, Swords, X } from 'lucide-react'
import { useGame } from '@/features/game/GameProvider'
import { ExplanationText } from '@/features/exercise/Hints'
import { ExerciseSolver, type Feedback } from '@/features/exercise/ExerciseSolver'
import { KIND_LABEL, clearDraft } from '@/features/exercise/exerciseKinds'
import { useAsync } from '@/hooks/useAsync'
import { engine } from '@/services/engine'
import { CoinBadge, EmptyState, ErrorNote, FullScreenLoader, Spinner, XpBadge } from '@/components/ui/Misc'
import { ProgressBar } from '@/components/ui/ProgressBar'
import type { AdventureCenter, MemoryBattle } from '@/types/events'
import { cx } from '@/utils/format'

/**
 * Chefe da Memória (/memoria) and Portão da Memória (/memoria/portao/:stageId),
 * spec §8. Both are battles of already-taught exercises: each right answer
 * takes its share of the 100 HP, mistakes cost nothing, hints are allowed.
 * The server draws the exercises and pays the reward once.
 */
export default function MemoriaPage() {
  const { stageId } = useParams<{ stageId: string }>()
  const center = useAsync(() => engine.getAdventureCenter(), [])
  if (center.loading && !center.data) return <FullScreenLoader inline label="Despertando a memória..." />
  if (center.error) return <ErrorNote message={center.error} onRetry={center.reload} />
  return stageId ? <GateIntro key={stageId} stageId={stageId} center={center.data!} /> : <DailyIntro center={center.data!} />
}

function useStart(start: () => Promise<MemoryBattle>) {
  const [battle, setBattle] = useState<MemoryBattle | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  async function run() {
    setBusy(true)
    setError(null)
    try {
      setBattle(await start())
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }
  return { battle, busy, error, run }
}

function DailyIntro({ center }: { center: AdventureCenter }) {
  const { content } = useGame()
  const start = useStart(() => engine.startMemoryBattle())
  const battle = start.battle ?? center.memory.today
  if (battle) return <BattleView initial={battle} />
  const xp = content.config.memory_daily_xp ?? 60
  const coins = content.config.memory_daily_coins ?? 20

  if (!center.memory.reason) {
    return (
      <div className="space-y-5">
        <BackLink />
        <EmptyState icon={<Skull size={24} />} title="Nenhum Chefe da Memória hoje"
          text="Ele só aparece quando algo está escapando: uma fase concluída em consolidação ou cards do Grimório muito atrasados. Hoje está tudo em dia."
          action={<Link to="/grimorio" className="btn btn-primary"><BookOpen size={15} /> Abrir o Grimório</Link>} />
      </div>
    )
  }
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <BackLink />
      <section className="panel panel-blood space-y-4 p-6 animate-rise">
        <Skull size={32} className="text-blood" />
        <div>
          <p className="eyebrow text-blood">Chefe da Memória · opcional</p>
          <h1 className="title-display text-2xl font-bold">Algo que você aprendeu está escapando</h1>
          <p className="mt-2 text-sm text-mist">{center.memory.reason}. O chefe traz 3 exercícios que você já resolveu, das fases mais frágeis primeiro.</p>
        </div>
        <ul className="list-disc space-y-1 pl-5 text-sm text-mist">
          <li>Cada acerto tira um terço do HP. Errar não custa nada: tente quantas vezes precisar.</li>
          <li>As dicas continuam valendo. Os acertos contam para o domínio das fases e para o mínimo diário.</li>
          <li>Um chefe por dia. Vencer vale {xp} XP e {coins} moedas.</li>
        </ul>
        <div className="flex flex-wrap items-center gap-3">
          <button className="btn btn-primary" onClick={() => void start.run()} disabled={start.busy}>
            {start.busy ? <Spinner /> : <Swords size={16} />} Enfrentar
          </button>
          {start.error && <p className="text-sm text-ember">{start.error}</p>}
        </div>
      </section>
    </div>
  )
}

function GateIntro({ stageId, center }: { stageId: string; center: AdventureCenter }) {
  const { content } = useGame()
  const start = useStart(() => engine.startMemoryGate(stageId))
  const gate = center.gates.find((g) => g.stage_id === stageId)
  const stage = content.stages.find((s) => s.id === stageId)
  const battle = start.battle ?? gate?.battle ?? null
  if (battle) return <BattleView initial={battle} />
  if (!gate || !stage) {
    return (
      <div className="space-y-5">
        <BackLink to={stage ? `/fase/${stageId}` : '/campanha'} />
        <ErrorNote message="Esta fase não tem Portão da Memória, ou ainda não está liberada para você." />
      </div>
    )
  }
  const xp = content.config.memory_gate_xp ?? 100
  const coins = content.config.memory_gate_coins ?? 40
  const tier = gate.tier === 'avancado' ? 'avançado' : 'intermediário'
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <BackLink to={`/fase/${stageId}`} label={stage.name} />
      <section className="panel panel-gold space-y-4 p-6 animate-rise">
        <DoorOpen size={32} className="text-gold" />
        <div>
          <p className="eyebrow text-gold">Portão da Memória · {stage.name}</p>
          <h1 className="title-display text-2xl font-bold">Antes do nível {tier}, prove que a base ficou</h1>
          <p className="mt-2 text-sm text-mist">
            4 exercícios do nível anterior deste território, de fases diferentes, começando pelos que você ainda não resolveu.
            {gate.required ? ' As missões da fase abrem quando o portão cair.' : ' Para você ele é opcional: as missões já estão abertas.'}
          </p>
        </div>
        <ul className="list-disc space-y-1 pl-5 text-sm text-mist">
          <li>Cada acerto tira um quarto do HP. Tentativas são ilimitadas e as dicas valem.</li>
          <li>Vencer vale {xp} XP e {coins} moedas, uma única vez.</li>
        </ul>
        <div className="flex flex-wrap items-center gap-3">
          <button className="btn btn-gold" onClick={() => void start.run()} disabled={start.busy}>
            {start.busy ? <Spinner /> : <DoorOpen size={16} />} Abrir o portão
          </button>
          {start.error && <p className="text-sm text-ember">{start.error}</p>}
        </div>
      </section>
    </div>
  )
}

function BackLink({ to = '/', label = 'Início' }: { to?: string; label?: string }) {
  return <Link to={to} className="inline-flex items-center gap-1 text-sm text-mist hover:text-ink"><ChevronLeft size={16} /> {label}</Link>
}

function BattleView({ initial }: { initial: MemoryBattle }) {
  const { content, act } = useGame()
  const [battle, setBattle] = useState(initial)
  const firstOpen = () => battle.exercise_ids.findIndex((id) => !battle.solved_ids.includes(id))
  const [index, setIndex] = useState(() => Math.max(0, firstOpen()))
  const [last, setLast] = useState<{ correct: boolean; explanation?: string | null } | null>(null)

  const isGate = battle.kind === 'gate'
  const stage = battle.gate_stage_id ? content.stages.find((s) => s.id === battle.gate_stage_id) : undefined
  const exerciseId = battle.exercise_ids[index]
  const exercise = content.exercises.find((e) => e.id === exerciseId)
  const mission = exercise && content.missions.find((m) => m.id === exercise.mission_id)
  const origin = mission && content.stages.find((s) => s.id === mission.stage_id)
  const solved = battle.solved_ids.includes(exerciseId)
  const draftKey = `memory:${battle.id}:${exerciseId}`
  const title = isGate ? `Portão da Memória${stage ? ` · ${stage.name}` : ''}` : 'Chefe da Memória'

  if (battle.defeated_at) {
    return (
      <div className="mx-auto max-w-lg space-y-4 text-center">
        <section className="panel panel-gold space-y-3 p-8 animate-pop">
          {isGate ? <DoorOpen className="mx-auto text-gold" size={36} /> : <Skull className="mx-auto text-gold" size={36} />}
          <h1 className="title-display text-2xl font-bold">{isGate ? 'O portão caiu' : 'Chefe da Memória derrotado'}</h1>
          <p className="text-mist">
            {isGate ? 'A base do nível anterior está firme. As missões desta fase estão abertas.' : 'Você trouxe de volta o que estava escapando. Amanhã ele só volta se precisar.'}
          </p>
          <div className="flex justify-center gap-2">
            <XpBadge amount={content.config[isGate ? 'memory_gate_xp' : 'memory_daily_xp'] ?? 0} />
            <CoinBadge amount={content.config[isGate ? 'memory_gate_coins' : 'memory_daily_coins'] ?? 0} />
          </div>
          <Link to={isGate && stage ? `/fase/${stage.id}` : '/'} className="btn btn-gold">
            {isGate && stage ? `Ir para ${stage.name}` : 'Voltar ao início'} <ArrowRight size={15} />
          </Link>
        </section>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <BackLink to={isGate && stage ? `/fase/${stage.id}` : '/'} label={isGate && stage ? stage.name : 'Início'} />
      <header className={cx('panel space-y-4 p-5 animate-rise', isGate ? 'panel-gold' : 'panel-blood')}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className={cx('eyebrow', isGate ? 'text-gold' : 'text-blood')}>{title}</p>
            <h1 className="title-display text-xl font-bold">Desafio {index + 1} de {battle.exercise_ids.length}</h1>
            {origin && exercise && <p className="text-sm text-mist">De {origin.name} · {KIND_LABEL[exercise.kind]}</p>}
          </div>
          <p className="text-xs text-fog">{battle.attempts} {battle.attempts === 1 ? 'tentativa' : 'tentativas'}</p>
        </div>
        <div className="flex items-center gap-3">
          <ProgressBar value={battle.hp} tone="blood" height={14} className="flex-1" />
          <span className="w-16 text-right font-mono text-sm font-bold tabular-nums">{battle.hp} / 100</span>
        </div>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Desafios">
          {battle.exercise_ids.map((id, i) => {
            const done = battle.solved_ids.includes(id)
            return (
              <button key={id} role="tab" aria-selected={i === index} onClick={() => { setIndex(i); setLast(null) }}
                className={cx('chip gap-1.5', i === index && 'ring-1 ring-arcane-light text-ink', done && 'text-life')}>
                {done ? <Check size={12} /> : <span className="tabular-nums">{i + 1}</span>} Desafio {i + 1}
              </button>
            )
          })}
        </div>
      </header>

      {!exercise ? (
        <ErrorNote message="Este desafio não está no conteúdo carregado. Recarregue a página." />
      ) : solved ? (
        <section className="panel space-y-3 p-5 ring-1 ring-life/40">
          <p className="flex items-center gap-2 font-semibold text-life"><Check size={18} /> Desafio vencido</p>
          {last?.explanation && <ExplanationText text={last.explanation} className="text-sm text-mist" />}
          <NextButton battle={battle} onPick={(i) => { setIndex(i); setLast(null) }} />
        </section>
      ) : (
        <ExerciseSolver
          key={`${battle.id}:${exerciseId}`}
          exercise={exercise}
          draftKey={draftKey}
          note={<p className="text-xs text-fog">Errar não custa HP nem moedas. Use as dicas se travar.</p>}
          submit={async (fingerprint, evidence) => {
            const res = await act(() => engine.submitMemoryAnswer(battle.id, exercise.id, fingerprint, evidence))
            setBattle(res.battle)
            setLast({ correct: res.correct, explanation: res.explanation })
            if (res.correct) clearDraft(draftKey)
            return { correct: res.correct, review: true, explanation: res.explanation }
          }}
          renderFeedback={(feedback) => <MemoryFeedback feedback={feedback} />}
        />
      )}
    </div>
  )
}

function NextButton({ battle, onPick }: { battle: MemoryBattle; onPick: (i: number) => void }) {
  const next = battle.exercise_ids.findIndex((id) => !battle.solved_ids.includes(id))
  if (next < 0) return null
  return <button className="btn btn-primary w-fit" onClick={() => onPick(next)}>Próximo desafio <ArrowRight size={15} /></button>
}

function MemoryFeedback({ feedback }: { feedback: Feedback | null }) {
  if (!feedback || feedback.kind !== 'wrong') return null
  return (
    <section className="panel space-y-2 p-5 ring-1 ring-ember/40 animate-rise">
      <p className="flex items-center gap-2 font-semibold text-ember"><X size={18} /> O golpe não entrou.</p>
      {feedback.reasons.length > 0 && (
        <ul className="list-disc space-y-1 pl-5 text-sm text-mist">{feedback.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
      )}
    </section>
  )
}
