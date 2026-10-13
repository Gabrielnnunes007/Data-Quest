import { useMemo, useState, type ReactNode } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowRight, Check, ChevronLeft, X } from 'lucide-react'
import { useGame } from '@/features/game/GameProvider'
import { ExplanationText } from '@/features/exercise/Hints'
import { ExerciseSolver, type Feedback } from '@/features/exercise/ExerciseSolver'
import { KIND_LABEL } from '@/features/exercise/exerciseKinds'
import { difficultyLabel, missionStatus, stageMissions } from '@/lib/game'
import { engine } from '@/services/engine'
import { CoinBadge, XpBadge } from '@/components/ui/Misc'
import type { Exercise } from '@/types/database'
import { cx } from '@/utils/format'

export default function MissionPage() {
  const { missionId } = useParams()
  const { content, player } = useGame()
  const mission = content.missions.find((m) => m.id === missionId)
  const exercises = useMemo(() => content.exercises.filter((e) => e.mission_id === missionId), [content.exercises, missionId])
  const [index, setIndex] = useState(() => {
    const firstOpen = exercises.findIndex((e) => !player.solvedExercises.has(e.id))
    return firstOpen < 0 ? 0 : firstOpen
  })

  if (!mission) return <Navigate to="/missoes" replace />
  const status = missionStatus(content, player, mission)
  if (status === 'locked') return <Navigate to={`/fase/${mission.stage_id}`} replace />
  const stage = content.stages.find((s) => s.id === mission.stage_id)!
  const exercise = exercises[index]
  const nextExercise = index + 1 < exercises.length ? () => setIndex(index + 1) : undefined

  return (
    <div className="space-y-5">
      <Link to={`/fase/${stage.id}`} className="inline-flex items-center gap-1 text-sm text-mist hover:text-ink">
        <ChevronLeft size={16} /> {stage.name}
      </Link>

      <header className="panel p-5 animate-rise">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="eyebrow">{stage.name} · Missão {mission.position} · {difficultyLabel(mission.difficulty)}</p>
            <h1 className="title-display text-2xl font-bold">{mission.title}</h1>
            <p className="mt-1 max-w-2xl text-sm text-mist">{mission.briefing}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm sm:flex-col sm:items-end sm:gap-1">
            {status === 'completed' ? (
              <span className="chip border-life/40 bg-life/10 text-life"><Check size={12} /> Concluída · modo revisão</span>
            ) : (
              <>
                <XpBadge amount={(content.config.xp_mission ?? 50) + (content.config.xp_exercise ?? 10) * exercises.length} />
                <CoinBadge amount={(content.config.coins_mission ?? 20) + (content.config.coins_exercise ?? 3) * exercises.length} />
              </>
            )}
          </div>
        </div>
        {exercises.length > 1 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {exercises.map((e, i) => (
              <button key={e.id} onClick={() => setIndex(i)}
                className={cx('btn btn-sm', i === index ? 'btn-primary' : 'btn-ghost')}>
                {player.solvedExercises.has(e.id) && <Check size={12} />} Exercício {i + 1}
                <span className="text-[10px] font-normal opacity-70">{KIND_LABEL[e.kind]}</span>
              </button>
            ))}
          </div>
        )}
      </header>

      {exercise && <MissionExercise key={exercise.id} exercise={exercise} missionId={mission.id} onNextExercise={nextExercise} />}
    </div>
  )
}

function MissionExercise({ exercise, missionId, onNextExercise }: { exercise: Exercise; missionId: string; onNextExercise?: () => void }) {
  const { player, act } = useGame()
  return (
    <ExerciseSolver
      exercise={exercise}
      draftKey={exercise.id}
      submit={async (fingerprint, evidence) => {
        const res = await act(() => engine.submitExercise(exercise.id, fingerprint, evidence))
        return { correct: res.correct, review: res.review, explanation: res.explanation, missionDone: res.events.some((e) => e.type === 'mission_completed') }
      }}
      renderFeedback={(feedback) => <FeedbackPanel feedback={feedback} exercise={exercise} missionId={missionId} onNextExercise={onNextExercise} />}
      note={<SolvedNote solved={player.solvedExercises.has(exercise.id)} />}
    />
  )
}

function FeedbackPanel({ feedback, exercise, missionId, onNextExercise }: {
  feedback: Feedback | null; exercise: Exercise; missionId: string; onNextExercise?: () => void
}) {
  const { content } = useGame()
  if (!feedback || feedback.kind === 'saved') return null
  if (feedback.kind === 'wrong') {
    return (
      <section className="panel p-5 ring-1 ring-ember/40 animate-rise">
        <p className="flex items-center gap-2 font-semibold text-ember"><X size={18} /> Ainda não. A resposta não confere.</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-mist">
          {feedback.reasons.map((r) => <li key={r}>{r}</li>)}
        </ul>
        <p className="mt-2 text-xs text-fog">Errar faz parte. Nenhum progresso foi perdido.</p>
      </section>
    )
  }
  const mission = content.missions.find((m) => m.id === missionId)!
  const next = stageMissions(content, mission.stage_id).find((m) => m.position === mission.position + 1)
  let action: ReactNode
  if (onNextExercise) {
    action = <button className="btn btn-primary" onClick={onNextExercise}>Próximo exercício <ArrowRight size={15} /></button>
  } else if (next && (mission.is_optional || !next.is_optional)) {
    action = <Link to={`/missao/${next.id}`} className="btn btn-primary">Próxima missão <ArrowRight size={15} /></Link>
  } else {
    action = <Link to={`/fase/${mission.stage_id}`} className="btn btn-gold">Voltar à fase <ArrowRight size={15} /></Link>
  }
  return (
    <section className="panel space-y-3 p-5 ring-1 ring-life/50 animate-pop">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-life/20 text-life"><Check size={26} /></span>
        <div className="flex-1">
          <p className="title-display text-lg font-bold text-life">
            {exercise.kind === 'deliverable' ? (feedback.review ? 'Entrega registrada de novo' : 'Entrega registrada!') : feedback.review ? 'Revisão correta' : 'Resposta correta!'}
          </p>
          <p className="text-sm text-mist">
            {feedback.review ? 'Sem XP repetido, mas conta para Recovery Quests e para o mínimo diário.'
              : feedback.missionDone ? 'Missão concluída. O caminho adiante se abre.'
                : onNextExercise ? 'Continue para o próximo exercício da missão.' : 'Muito bem.'}
          </p>
        </div>
        {action}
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

function SolvedNote({ solved }: { solved: boolean }) {
  if (!solved) return null
  return <p className="rounded-xl bg-life/10 p-3 text-xs text-life ring-1 ring-life/30">Você já resolveu este exercício. Resolver de novo é uma ótima revisão.</p>
}
