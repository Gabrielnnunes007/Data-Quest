import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, ChevronLeft, Flame, Users, X } from 'lucide-react'
import { useGame } from '@/features/game/GameProvider'
import { ExplanationText } from '@/features/exercise/Hints'
import { ExerciseSolver, type Feedback } from '@/features/exercise/ExerciseSolver'
import { KIND_LABEL, clearDraft } from '@/features/exercise/exerciseKinds'
import { useAsync } from '@/hooks/useAsync'
import { difficultyLabel } from '@/lib/game'
import { engine } from '@/services/engine'
import { ErrorNote, FullScreenLoader, XpBadge } from '@/components/ui/Misc'
import type { DailyChallenge, GameEvent } from '@/types/events'
import { cx, fmtDate } from '@/utils/format'

/** Matches the cap in submit_daily_challenge: the streak bonus stops growing after 10 extra days. */
const MAX_BONUS_DAYS = 10
const STRIP_DAYS = 14

/** XP the server actually granted for the challenge (an XP Boost may have raised it). */
function dailyXp(events: GameEvent[]): number {
  return events.reduce((sum, e) => sum + (e.type === 'xp' && e.reason === 'Desafio Diário' ? e.amount : 0), 0)
}

/** YYYY-MM-DD in local time (toISOString would shift the day near midnight). */
function isoDay(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export default function DesafioDiarioPage() {
  const daily = useAsync(() => engine.getDailyChallenge(), [])
  if (daily.loading && !daily.data) return <FullScreenLoader inline label="Sorteando o desafio do dia..." />
  if (daily.error) return <ErrorNote message={daily.error} onRetry={daily.reload} />
  return <DailyChallengeView key={daily.data!.day} initial={daily.data!} />
}

function DailyChallengeView({ initial }: { initial: DailyChallenge }) {
  const { content, act } = useGame()
  const [state, setState] = useState(initial)
  const history = useAsync(() => engine.listDailyResults(STRIP_DAYS), [state.solved])
  const exercise = content.exercises.find((e) => e.id === state.exercise_id)
  const mission = exercise && content.missions.find((m) => m.id === exercise.mission_id)
  const stage = mission && content.stages.find((s) => s.id === mission.stage_id)
  const campaign = stage && content.campaigns.find((c) => c.id === stage.campaign_id)
  const step = content.config.xp_daily_streak_step ?? 5
  // What solving today pays: the streak counts today once it is solved.
  const nextStreak = state.solved ? state.streak : state.streak + 1
  const xpToday = state.xp_base + Math.min(Math.max(nextStreak - 1, 0), MAX_BONUS_DAYS) * step
  const draftKey = `daily:${state.day}`

  return (
    <div className="space-y-5">
      <Link to="/pratica" className="inline-flex items-center gap-1 text-sm text-mist hover:text-ink"><ChevronLeft size={16} /> Prática</Link>

      <header className="grid grid-cols-1 gap-4 lg:grid-cols-[1.5fr_1fr]">
        <section className="panel space-y-2 p-5 animate-rise">
          <p className="eyebrow">Desafio Diário · {fmtDate(state.day, { weekday: 'long', day: '2-digit', month: 'long' })}</p>
          <h1 className="title-display text-2xl font-bold">Um exercício, o mesmo para todo mundo</h1>
          <p className="text-sm text-mist">
            Sorteado entre os exercícios médios e difíceis de todos os territórios. Pode cair um assunto que você ainda não estudou: vale como uma espiada no que vem pela frente.
          </p>
          <div className="flex flex-wrap gap-2 pt-1 text-xs">
            {campaign && <span className="chip">{campaign.name} · {stage!.name}</span>}
            {exercise && <span className="chip">{KIND_LABEL[exercise.kind]} · {difficultyLabel(exercise.difficulty)}</span>}
            <span className="chip gap-1"><Users size={12} /> {state.solvers_today} {state.solvers_today === 1 ? 'resolveu' : 'resolveram'} hoje</span>
          </div>
        </section>
        <StreakCard state={state} xpToday={xpToday} step={step} days={history.data} />
      </header>

      {!exercise ? (
        <ErrorNote message="O exercício de hoje não está no conteúdo carregado. Recarregue a página." />
      ) : (
        <ExerciseSolver
          key={exercise.id}
          exercise={exercise}
          draftKey={draftKey}
          note={state.solved
            ? <p className="rounded-xl bg-life/10 p-3 text-xs text-life ring-1 ring-life/30">Você já resolveu o desafio de hoje. Pode refazer para treinar, sem XP repetido.</p>
            : <p className="text-xs text-fog">{state.attempts > 0 ? `${state.attempts} ${state.attempts === 1 ? 'tentativa' : 'tentativas'} até agora. ` : ''}Errar não custa nada.</p>}
          submit={async (fingerprint, evidence) => {
            const res = await act(() => engine.submitDailyChallenge(fingerprint, evidence))
            const firstSolve = res.correct && !state.solved
            setState((prev) => ({
              ...prev,
              attempts: prev.solved ? prev.attempts : prev.attempts + 1,
              solved: prev.solved || res.correct,
              xp: firstSolve ? dailyXp(res.events) : prev.xp,
              streak: res.streak,
              solvers_today: prev.solvers_today + (firstSolve ? 1 : 0),
              total_solved: prev.total_solved + (firstSolve ? 1 : 0),
            }))
            if (res.correct) clearDraft(draftKey)
            return { correct: res.correct, review: res.review, explanation: res.explanation }
          }}
          renderFeedback={(feedback) => <DailyFeedback feedback={feedback} streak={state.streak} xp={state.xp || xpToday} missionId={mission?.id} />}
        />
      )}
    </div>
  )
}

function StreakCard({ state, xpToday, step, days }: {
  state: DailyChallenge; xpToday: number; step: number; days?: { day: string; solved_at: string | null }[]
}) {
  const solvedDays = new Set((days ?? []).filter((d) => d.solved_at).map((d) => d.day))
  const strip = Array.from({ length: STRIP_DAYS }, (_, i) => {
    const date = new Date(`${state.day}T12:00:00`)
    date.setDate(date.getDate() - (STRIP_DAYS - 1 - i))
    return isoDay(date)
  })
  return (
    <section className={cx('panel space-y-3 p-5', state.streak > 0 ? 'panel-gold' : '')}>
      <div className="flex items-center gap-3">
        <Flame size={30} className={state.streak > 0 ? 'text-ember' : 'text-fog'} />
        <div>
          <p className="title-display text-3xl font-extrabold tabular-nums">{state.streak}</p>
          <p className="text-xs text-mist">{state.streak === 1 ? 'dia seguido no desafio' : 'dias seguidos no desafio'} · {state.total_solved} no total</p>
        </div>
      </div>
      <div className="flex gap-1" role="list" aria-label={`Últimos ${STRIP_DAYS} dias`}>
        {strip.map((d) => (
          <span key={d} role="listitem" title={`${fmtDate(d)}: ${solvedDays.has(d) ? 'resolvido' : 'sem desafio'}`}
            className={cx('h-6 flex-1 rounded', solvedDays.has(d) ? 'bg-ember' : d === state.day ? 'bg-white/15 ring-1 ring-ember/60' : 'bg-white/5')} />
        ))}
      </div>
      <p className="text-xs text-fog">
        {state.solved ? `Hoje rendeu ${state.xp} XP.` : `Resolver hoje vale ${xpToday} XP e ${state.coins} moedas.`} Cada dia de sequência soma +{step} XP, até +{step * MAX_BONUS_DAYS}.
      </p>
    </section>
  )
}

function DailyFeedback({ feedback, streak, xp, missionId }: { feedback: Feedback | null; streak: number; xp: number; missionId?: string }) {
  if (!feedback || feedback.kind === 'saved') return null
  if (feedback.kind === 'wrong') {
    return (
      <section className="panel space-y-2 p-5 ring-1 ring-ember/40 animate-rise">
        <p className="flex items-center gap-2 font-semibold text-ember"><X size={18} /> Ainda não.</p>
        {feedback.reasons.length > 0 && (
          <ul className="list-disc space-y-1 pl-5 text-sm text-mist">{feedback.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
        )}
        {missionId && <p className="text-xs text-fog">Travou? A <Link to={`/missao/${missionId}`} className="text-arcane-light hover:underline">missão de origem</Link> ensina o assunto, se ela já estiver liberada para você.</p>}
      </section>
    )
  }
  return (
    <section className="panel space-y-3 p-5 ring-1 ring-life/50 animate-pop">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-life/20 text-life"><Check size={26} /></span>
        <div className="flex-1">
          <p className="title-display text-lg font-bold text-life">{feedback.review ? 'Certo de novo' : 'Desafio do dia resolvido!'}</p>
          <p className="text-sm text-mist">{feedback.review ? 'O XP de hoje já foi pago. Amanhã tem outro.' : `Sequência de ${streak} ${streak === 1 ? 'dia' : 'dias'}. Volte amanhã para mantê-la.`}</p>
        </div>
        {!feedback.review && <XpBadge amount={xp} />}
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
