import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight, Check, ChevronLeft, Flag, Minus, Timer, X } from 'lucide-react'
import { useGame } from '@/features/game/GameProvider'
import { RichText } from '@/features/content/ContextBlock'
import { ExerciseSolver } from '@/features/exercise/ExerciseSolver'
import { KIND_LABEL, clearDraft } from '@/features/exercise/exerciseKinds'
import { useAsync } from '@/hooks/useAsync'
import { engine } from '@/services/engine'
import { ErrorNote, FullScreenLoader, Spinner, XpBadge } from '@/components/ui/Misc'
import type { MockFinishResult, MockTest } from '@/types/events'
import { cx } from '@/utils/format'

export default function MockTestPage() {
  const { testId = '' } = useParams()
  const load = useAsync(() => engine.getMockTest(testId), [testId])
  const [test, setTest] = useState<MockTest | MockFinishResult | null>(null)
  const current = test ?? load.data

  if (load.loading && !current) return <FullScreenLoader inline label="Preparando o simulado..." />
  if (load.error) return <ErrorNote message={load.error} onRetry={load.reload} />
  if (!current) return null
  return current.finished_at
    ? <MockResults test={current} />
    : <RunningTest test={current} onFinished={setTest} />
}

function useCountdown(deadline: string) {
  const [left, setLeft] = useState(() => new Date(deadline).getTime() - Date.now())
  useEffect(() => {
    const id = window.setInterval(() => setLeft(new Date(deadline).getTime() - Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [deadline])
  return Math.max(0, left)
}

function fmtClock(ms: number) {
  const total = Math.ceil(ms / 1000)
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

function RunningTest({ test, onFinished }: { test: MockTest; onFinished: (t: MockFinishResult) => void }) {
  const { content, act } = useGame()
  const [index, setIndex] = useState(0)
  const [answered, setAnswered] = useState(() => new Set(test.answered))
  const [confirming, setConfirming] = useState(false)
  const [finishing, setFinishing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const left = useCountdown(test.deadline)
  const finishedRef = useRef(false)

  const finish = useCallback(async () => {
    if (finishedRef.current) return
    finishedRef.current = true
    setFinishing(true)
    setError(null)
    try {
      const res = await act(() => engine.finishMockTest(test.id))
      test.exercise_ids.forEach((id) => clearDraft(`mock:${test.id}:${id}`))
      onFinished(res)
    } catch (err) {
      finishedRef.current = false
      setError(err instanceof Error ? err.message : String(err))
      setFinishing(false)
    }
  }, [act, onFinished, test.exercise_ids, test.id])

  // Time is up: hand in whatever was answered.
  useEffect(() => {
    if (left === 0) void finish()
  }, [left, finish])

  const exerciseId = test.exercise_ids[index]
  const exercise = content.exercises.find((e) => e.id === exerciseId)
  const urgent = left < 5 * 60 * 1000
  const isLast = index + 1 >= test.exercise_ids.length

  return (
    <div className="space-y-5">
      <header className="panel sticky top-16 z-10 p-4 backdrop-blur-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="eyebrow">Simulado · {content.campaigns.find((c) => c.id === test.campaign_id)?.name}</p>
            <p className="text-sm text-mist">{answered.size} de {test.total} respondidas</p>
          </div>
          <div className={cx('flex items-center gap-2 rounded-xl px-3 py-1.5 font-mono text-xl font-bold tabular-nums ring-1',
            urgent ? 'bg-blood/15 text-[#ff8a96] ring-blood/50 animate-pulse' : 'bg-void/60 text-ink ring-white/10')}
            role="timer" aria-label="Tempo restante">
            <Timer size={18} /> {fmtClock(left)}
          </div>
          {confirming ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-mist">Entregar com {answered.size}/{test.total}?</span>
              <button className="btn btn-blood btn-sm" disabled={finishing} onClick={() => void finish()}>
                {finishing ? <Spinner /> : <Flag size={14} />} Entregar
              </button>
              <button className="btn btn-ghost btn-sm" onClick={() => setConfirming(false)}>Voltar</button>
            </div>
          ) : (
            <button className="btn btn-gold btn-sm" disabled={finishing} onClick={() => setConfirming(true)}><Flag size={14} /> Finalizar</button>
          )}
        </div>
        <nav className="mt-3 flex flex-wrap gap-1.5" aria-label="Questões">
          {test.exercise_ids.map((id, i) => (
            <button key={id} onClick={() => setIndex(i)} aria-current={i === index}
              className={cx('grid size-8 place-items-center rounded-lg text-xs font-bold ring-1 transition',
                i === index ? 'bg-arcane text-white ring-arcane' : answered.has(id) ? 'bg-life/15 text-life ring-life/40' : 'bg-void/50 text-mist ring-white/10 hover:bg-white/5')}>
              {i + 1}
            </button>
          ))}
        </nav>
        {error && <div className="mt-3"><ErrorNote message={error} /></div>}
      </header>

      {exercise ? (
        <ExerciseSolver
          key={exercise.id}
          exercise={exercise}
          draftKey={`mock:${test.id}:${exercise.id}`}
          blind
          submit={async (fingerprint, evidence) => {
            await engine.submitMockAnswer(test.id, exercise.id, fingerprint, evidence)
            setAnswered((prev) => new Set(prev).add(exercise.id))
            return { correct: null }
          }}
          renderFeedback={(feedback) => feedback?.kind === 'saved' && (
            <section className="panel flex flex-col gap-3 p-4 ring-1 ring-arcane/40 animate-rise sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-mist"><span className="font-semibold text-ink">Resposta registrada.</span> Você pode trocar até o tempo acabar.</p>
              {isLast
                ? <button className="btn btn-gold btn-sm" onClick={() => setConfirming(true)}><Flag size={14} /> Finalizar</button>
                : <button className="btn btn-primary btn-sm" onClick={() => setIndex(index + 1)}>Próxima questão <ArrowRight size={14} /></button>}
            </section>
          )}
          note={<p className="text-xs text-fog">Questão {index + 1} · {KIND_LABEL[exercise.kind]}</p>}
        />
      ) : (
        <ErrorNote message="Esta questão não existe mais no conteúdo do jogo." />
      )}
    </div>
  )
}

function MockResults({ test }: { test: MockTest | MockFinishResult }) {
  const { content } = useGame()
  const passPct = content.config.mock_pass_pct ?? 70
  const score = test.score ?? 0
  const pct = Math.round((100 * score) / test.total)
  const passed = pct >= passPct
  const minutesUsed = Math.max(1, Math.round((new Date(test.finished_at!).getTime() - new Date(test.started_at).getTime()) / 60000))

  return (
    <div className="space-y-5">
      <Link to="/simulado" className="inline-flex items-center gap-1 text-sm text-mist hover:text-ink"><ChevronLeft size={16} /> Simulados</Link>
      <section className={cx('panel space-y-3 p-6 text-center animate-pop', passed ? 'panel-gold' : 'panel-blood')}>
        <p className="eyebrow">{content.campaigns.find((c) => c.id === test.campaign_id)?.name}</p>
        <p className="title-display text-5xl font-extrabold tabular-nums">{score}<span className="text-2xl text-mist">/{test.total}</span></p>
        <p className={cx('font-semibold', passed ? 'text-life' : 'text-ember')}>
          {pct}% · {passed ? 'Aprovado' : `Reprovado (precisava de ${passPct}%)`}
        </p>
        <p className="text-xs text-fog">{Math.min(minutesUsed, test.minutes)} de {test.minutes} minutos usados</p>
        {test.xp > 0 && <div className="flex justify-center"><XpBadge amount={test.xp} /></div>}
      </section>

      <section className="panel p-5">
        <p className="eyebrow mb-3">Questão por questão</p>
        <ol className="space-y-2">
          {(test.results ?? []).map((r, i) => {
            const ex = content.exercises.find((e) => e.id === r.exercise_id)
            const mission = ex && content.missions.find((m) => m.id === ex.mission_id)
            const stage = mission && content.stages.find((s) => s.id === mission.stage_id)
            return (
              <li key={r.exercise_id} className="rounded-xl bg-void/40 p-3 ring-1 ring-white/5">
                <div className="flex items-center gap-3">
                  <span className={cx('grid size-7 shrink-0 place-items-center rounded-md',
                    r.correct ? 'bg-life text-void' : r.answered ? 'bg-blood/80 text-white' : 'bg-white/10 text-fog')}
                    aria-label={r.correct ? 'Acertou' : r.answered ? 'Errou' : 'Sem resposta'}>
                    {r.correct ? <Check size={14} strokeWidth={3} /> : r.answered ? <X size={14} strokeWidth={3} /> : <Minus size={14} />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">{i + 1}. {mission?.title ?? r.exercise_id}</p>
                    <p className="text-xs text-mist">{stage?.name} · {ex ? KIND_LABEL[ex.kind] : ''} · {r.correct ? 'acertou' : r.answered ? 'errou' : 'sem resposta'}</p>
                  </div>
                  {!r.correct && mission && <Link to={`/missao/${mission.id}`} className="btn btn-ghost btn-sm">Treinar</Link>}
                </div>
                {r.explanation && <RichText text={r.explanation} className="mt-2 text-xs text-mist" />}
              </li>
            )
          })}
        </ol>
      </section>

      <div className="flex flex-wrap gap-2">
        <Link to="/fraquezas" className="btn btn-primary">Ver o Mapa de Fraquezas <ArrowRight size={15} /></Link>
        <Link to="/simulado" className="btn btn-ghost">Novo simulado</Link>
      </div>
    </div>
  )
}
