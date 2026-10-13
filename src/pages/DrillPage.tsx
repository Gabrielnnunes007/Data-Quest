import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight, Check, ChevronLeft, Lock, MessageSquareQuote, SearchCode, Trophy, X } from 'lucide-react'
import { useGame } from '@/features/game/GameProvider'
import { ContextBlock, RichText } from '@/features/content/ContextBlock'
import { ExplanationText } from '@/features/exercise/Hints'
import { ExerciseSolver, type Feedback } from '@/features/exercise/ExerciseSolver'
import { KIND_LABEL, clearDraft } from '@/features/exercise/exerciseKinds'
import { useAsync } from '@/hooks/useAsync'
import { difficultyLabel } from '@/lib/game'
import { drillUnlocked, reachableStepIndex, startStepIndex } from '@/lib/practice'
import { engine } from '@/services/engine'
import { CoinBadge, EmptyState, ErrorNote, FullScreenLoader, XpBadge } from '@/components/ui/Misc'
import type { Drill, DrillStep } from '@/types/database'
import { cx } from '@/utils/format'

const MODE_LABEL: Record<Drill['mode'], string> = {
  review: 'Code Review de SQL',
  stakeholder: 'Caso do Stakeholder',
}

export default function DrillPage() {
  const { drillId = '' } = useParams()
  const { content, player } = useGame()
  const drill = content.drills.find((d) => d.id === drillId)
  const progress = useAsync(() => engine.getDrillProgress(), [drillId])

  if (!drill) {
    return <EmptyState icon={<SearchCode size={24} />} title="Treino não encontrado" text="Esse treino não existe ou saiu do jogo."
      action={<Link to="/pratica" className="btn btn-primary">Voltar à Prática</Link>} />
  }
  if (!drillUnlocked(drill, player)) {
    const stage = content.stages.find((s) => s.id === drill.requires_stage_id)
    return <EmptyState icon={<Lock size={24} />} title={drill.title} text={`Conclua a fase ${stage?.name ?? ''} para liberar este treino.`}
      action={<Link to="/pratica" className="btn btn-primary">Voltar à Prática</Link>} />
  }
  if (progress.loading && !progress.data) return <FullScreenLoader inline label="Preparando o treino..." />
  if (progress.error) return <ErrorNote message={progress.error} onRetry={progress.reload} />

  const steps = content.drillSteps.filter((s) => s.drill_id === drill.id)
  return <DrillRunner key={drill.id} drill={drill} steps={steps}
    initialSolved={progress.data!.solvedSteps} initiallyCompleted={progress.data!.completed.has(drill.id)} />
}

function DrillRunner({ drill, steps, initialSolved, initiallyCompleted }: {
  drill: Drill; steps: DrillStep[]; initialSolved: Set<string>; initiallyCompleted: boolean
}) {
  const { act } = useGame()
  const [solved, setSolved] = useState(() => new Set(steps.filter((s) => initialSolved.has(s.id)).map((s) => s.id)))
  const [index, setIndex] = useState(() => startStepIndex(steps, initialSolved))
  const [justCompleted, setJustCompleted] = useState(false)
  const reachable = reachableStepIndex(steps, solved)
  const step = steps[index]
  const done = initiallyCompleted || justCompleted

  useEffect(() => {
    if (justCompleted) window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [justCompleted])

  if (!step) return <ErrorNote message="Este treino não tem etapas." />
  const draftKey = `drill:${step.id}`
  const isLast = index + 1 >= steps.length

  return (
    <div className="space-y-5">
      <Link to="/pratica" className="inline-flex items-center gap-1 text-sm text-mist hover:text-ink"><ChevronLeft size={16} /> Prática</Link>

      <header className="panel space-y-4 p-5 animate-rise">
        <div>
          <p className="eyebrow">{MODE_LABEL[drill.mode]} · {drill.skill_tag} · {difficultyLabel(drill.difficulty)}</p>
          <h1 className="title-display text-2xl font-bold">{drill.title}</h1>
        </div>
        <div className={cx('flex gap-3 rounded-xl p-4 ring-1', drill.mode === 'stakeholder' ? 'bg-gold/5 ring-gold/25' : 'bg-arcane/5 ring-arcane/25')}>
          {drill.mode === 'stakeholder'
            ? <MessageSquareQuote size={20} className="mt-0.5 shrink-0 text-gold" />
            : <SearchCode size={20} className="mt-0.5 shrink-0 text-arcane-light" />}
          <RichText text={drill.briefing} className="text-sm text-mist" />
        </div>
        {drill.context && <ContextBlock context={drill.context} />}
        <nav className="flex flex-wrap items-center gap-2" aria-label="Etapas">
          {steps.map((s, i) => {
            const isSolved = solved.has(s.id)
            const open = i <= reachable
            return (
              <button key={s.id} type="button" disabled={!open} onClick={() => setIndex(i)} aria-current={i === index}
                className={cx('flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold ring-1 transition',
                  i === index ? 'bg-arcane text-white ring-arcane'
                    : isSolved ? 'bg-life/15 text-life ring-life/40 hover:bg-life/25'
                      : open ? 'bg-void/50 text-ink ring-white/20 hover:bg-white/5' : 'cursor-not-allowed bg-void/30 text-fog ring-white/5')}>
                {isSolved ? <Check size={12} strokeWidth={3} /> : !open && <Lock size={11} />}
                Etapa {i + 1}
              </button>
            )
          })}
        </nav>
      </header>

      {done && <CompletionBanner drill={drill} fresh={justCompleted} />}

      <ExerciseSolver
        key={step.id}
        exercise={step}
        draftKey={draftKey}
        note={<p className="text-xs text-fog">Etapa {index + 1} de {steps.length} · {KIND_LABEL[step.kind]}</p>}
        submit={async (fingerprint, evidence) => {
          const res = await act(() => engine.submitDrillStep(step.id, fingerprint, evidence))
          if (res.correct) {
            clearDraft(draftKey)
            setSolved((prev) => new Set(prev).add(step.id))
            if (res.drill_completed) setJustCompleted(true)
          }
          return { correct: res.correct, review: res.review, explanation: res.explanation }
        }}
        renderFeedback={(feedback) => (
          <StepFeedback feedback={feedback} isLast={isLast} completed={done}
            onNext={() => setIndex(index + 1)} />
        )}
      />
    </div>
  )
}

function StepFeedback({ feedback, isLast, completed, onNext }: {
  feedback: Feedback | null; isLast: boolean; completed: boolean; onNext: () => void
}) {
  if (!feedback || feedback.kind === 'saved') return null
  if (feedback.kind === 'wrong') {
    return (
      <section className="panel p-5 ring-1 ring-ember/40 animate-rise">
        <p className="flex items-center gap-2 font-semibold text-ember"><X size={18} /> Ainda não.</p>
        {feedback.reasons.length > 0 && (
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-mist">
            {feedback.reasons.map((r) => <li key={r}>{r}</li>)}
          </ul>
        )}
        <p className="mt-2 text-xs text-fog">Releia o enunciado e o contexto com calma. Tente quantas vezes precisar.</p>
      </section>
    )
  }
  return (
    <section className="panel space-y-3 p-5 ring-1 ring-life/50 animate-pop">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-life/20 text-life"><Check size={26} /></span>
        <div className="flex-1">
          <p className="title-display text-lg font-bold text-life">{feedback.review ? 'Certo de novo' : 'Etapa concluída!'}</p>
          <p className="text-sm text-mist">{isLast ? (completed ? 'Treino completo.' : 'Era a última etapa.') : 'Siga para a próxima etapa.'}</p>
        </div>
        {isLast
          ? <Link to="/pratica" className="btn btn-gold">Voltar à Prática <ArrowRight size={15} /></Link>
          : <button className="btn btn-primary" onClick={onNext}>Próxima etapa <ArrowRight size={15} /></button>}
      </div>
      {feedback.explanation && (
        <div className="rounded-xl bg-life/5 p-3 text-sm text-mist ring-1 ring-life/20">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-life">Por quê</p>
          <ExplanationText text={feedback.explanation} />
        </div>
      )}
    </section>
  )
}

function CompletionBanner({ drill, fresh }: { drill: Drill; fresh: boolean }) {
  return (
    <section className={cx('panel flex flex-col gap-3 p-5 sm:flex-row sm:items-center', fresh ? 'panel-gold animate-pop' : 'ring-1 ring-life/30')}>
      <Trophy size={28} className={fresh ? 'text-gold' : 'text-life'} />
      <div className="flex-1">
        <p className="font-semibold">{fresh ? 'Treino concluído!' : 'Você já concluiu este treino.'}</p>
        <p className="text-sm text-mist">
          {fresh ? 'Esse é o raciocínio que entrevistas técnicas cobram. Guarde a lição do "Por quê" de cada etapa.'
            : 'Refazer as etapas é uma boa revisão, mas a recompensa é paga uma vez só.'}
        </p>
      </div>
      {fresh && <div className="flex gap-2"><XpBadge amount={drill.xp_reward} /><CoinBadge amount={drill.coin_reward} /></div>}
    </section>
  )
}
